package com.doconnect.service;

import com.doconnect.dto.Dto.*;
import com.doconnect.entity.Question;
import com.doconnect.entity.User;
import com.doconnect.repository.QuestionRepository;
import com.doconnect.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    private final QuestionRepository questionRepo;
    private final UserRepository userRepo;
    private final AnthropicService aiService;

    public QuestionService(QuestionRepository questionRepo, UserRepository userRepo, AnthropicService aiService) {
        this.questionRepo = questionRepo;
        this.userRepo     = userRepo;
        this.aiService    = aiService;
    }

    public List<QuestionResponse> getAll(String filter, String tag) {
        List<Question> questions;
        if (tag != null && !tag.isBlank()) {
            questions = questionRepo.findByTag(tag);
        } else if ("Top Voted".equals(filter)) {
            questions = questionRepo.findTopVoted();
        } else if ("Unanswered".equals(filter)) {
            questions = questionRepo.findUnanswered();
        } else {
            questions = questionRepo.findAllByOrderByCreatedAtDesc();
        }
        return questions.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public QuestionResponse getById(Long id) {
        Question q = questionRepo.findById(id).orElseThrow();
        q.setViewCount(q.getViewCount() + 1);
        questionRepo.save(q);
        return toResponse(q);
    }

    public QuestionResponse create(QuestionRequest req, Long authorId) {
        User author = userRepo.findById(authorId).orElseThrow();
        Question q = Question.builder()
                .title(req.getTitle())
                .body(req.getBody())
                .tags(req.getTags() != null ? req.getTags() : new ArrayList<>())
                .author(author)
                .build();
        return toResponse(questionRepo.save(q));
    }

    public QuestionResponse update(Long id, QuestionRequest req, Long userId) {
        Question q = questionRepo.findById(id).orElseThrow();
        if (!q.getAuthor().getId().equals(userId))
            throw new IllegalArgumentException("Not authorized");
        q.setTitle(req.getTitle());
        q.setBody(req.getBody());
        if (req.getTags() != null) q.setTags(req.getTags());
        return toResponse(questionRepo.save(q));
    }

    public void delete(Long id, Long userId) {
        Question q = questionRepo.findById(id).orElseThrow();
        if (!q.getAuthor().getId().equals(userId))
            throw new IllegalArgumentException("Not authorized");
        questionRepo.delete(q);
    }

    public List<QuestionResponse> search(String keyword) {
        return questionRepo.searchByKeyword(keyword).stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<QuestionResponse> getSimilar(Long id) {
        Question q = questionRepo.findById(id).orElseThrow();
        List<String> keywords = aiService.findSimilarKeywords(q.getTitle());
        Set<Question> similar = new LinkedHashSet<>();
        for (String kw : keywords) {
            questionRepo.searchByKeyword(kw).forEach(found -> {
                if (!found.getId().equals(id)) similar.add(found);
            });
        }
        return similar.stream().limit(5).map(this::toResponse).collect(Collectors.toList());
    }

    public TagPredictResponse predictTags(String text) {
        List<String> tags = aiService.predictTags(text);
        TagPredictResponse res = new TagPredictResponse();
        res.setTags(tags);
        return res;
    }

    public QuestionResponse vote(Long id, int vote) {
        Question q = questionRepo.findById(id).orElseThrow();
        q.setVotes(q.getVotes() + vote);
        return toResponse(questionRepo.save(q));
    }

    public QuestionResponse toResponse(Question q) {
        QuestionResponse r = new QuestionResponse();
        r.setId(q.getId());
        r.setTitle(q.getTitle());
        r.setBody(q.getBody());
        r.setTags(q.getTags());
        r.setAuthor(AuthService.toSummary(q.getAuthor()));
        r.setVotes(q.getVotes());
        r.setAnswerCount(q.getAnswers() != null ? q.getAnswers().size() : 0);
        r.setStatus(q.getStatus().name());
        r.setFlagged(q.isFlagged());
        r.setCreatedAt(q.getCreatedAt());
        r.setUpdatedAt(q.getUpdatedAt());
        return r;
    }
}
