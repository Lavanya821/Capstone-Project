package com.doconnect.service;

import com.doconnect.dto.Dto.*;
import com.doconnect.entity.*;
import com.doconnect.repository.*;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnswerService {

    private final AnswerRepository answerRepo;
    private final QuestionRepository questionRepo;
    private final UserRepository userRepo;
    private final AnthropicService aiService;
    private final NotificationRepository notifRepo;

    public AnswerService(AnswerRepository answerRepo, QuestionRepository questionRepo,
                         UserRepository userRepo, AnthropicService aiService,
                         NotificationRepository notifRepo) {
        this.answerRepo   = answerRepo;
        this.questionRepo = questionRepo;
        this.userRepo     = userRepo;
        this.aiService    = aiService;
        this.notifRepo    = notifRepo;
    }

    public List<AnswerResponse> getByQuestion(Long questionId) {
        return answerRepo.findByQuestionIdOrderByAcceptedDescVotesDesc(questionId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public AnswerResponse create(AnswerRequest req, Long authorId) {
        Question question = questionRepo.findById(req.getQuestionId()).orElseThrow();
        User author = userRepo.findById(authorId).orElseThrow();

        Answer answer = Answer.builder()
                .body(req.getBody())
                .question(question)
                .author(author)
                .build();
        Answer saved = answerRepo.save(answer);

        // Update question status
        question.setStatus(Question.Status.ANSWERED);
        questionRepo.save(question);

        // Notify question author
        if (!question.getAuthor().getId().equals(authorId)) {
            Notification notif = Notification.builder()
                    .recipient(question.getAuthor())
                    .type("ANSWER")
                    .message(author.getUsername() + " answered your question: " + question.getTitle())
                    .link("/questions/" + question.getId())
                    .build();
            notifRepo.save(notif);
        }

        return toResponse(saved);
    }

    public AnswerResponse update(Long id, AnswerUpdateRequest req, Long userId) {
        Answer a = answerRepo.findById(id).orElseThrow();
        if (!a.getAuthor().getId().equals(userId))
            throw new IllegalArgumentException("Not authorized");
        a.setBody(req.getBody());
        return toResponse(answerRepo.save(a));
    }

    public void delete(Long id, Long userId) {
        Answer a = answerRepo.findById(id).orElseThrow();
        if (!a.getAuthor().getId().equals(userId))
            throw new IllegalArgumentException("Not authorized");
        answerRepo.delete(a);
    }

    public AnswerResponse accept(Long id, Long questionAuthorId) {
        Answer a = answerRepo.findById(id).orElseThrow();
        Question q = a.getQuestion();
        if (!q.getAuthor().getId().equals(questionAuthorId))
            throw new IllegalArgumentException("Only question author can accept");

        // Unaccept any previous accepted answer
        answerRepo.findByQuestionIdOrderByAcceptedDescVotesDesc(q.getId())
                .forEach(ans -> { if (ans.isAccepted()) { ans.setAccepted(false); answerRepo.save(ans); } });

        a.setAccepted(true);
        q.setStatus(Question.Status.ANSWERED);
        questionRepo.save(q);

        // Give reputation to answer author
        User answerAuthor = a.getAuthor();
        answerAuthor.setReputation(answerAuthor.getReputation() + 15);
        userRepo.save(answerAuthor);

        return toResponse(answerRepo.save(a));
    }

    public AnswerResponse vote(Long id, int vote) {
        Answer a = answerRepo.findById(id).orElseThrow();
        a.setVotes(a.getVotes() + vote);
        return toResponse(answerRepo.save(a));
    }

    public AiTextResponse getAiSuggestion(Long questionId) {
        Question q = questionRepo.findById(questionId).orElseThrow();
        String ai = aiService.generateAnswer(q.getTitle(), q.getBody());
        AiTextResponse res = new AiTextResponse();
        res.setAnswer(ai);
        res.setSuggestion(ai);
        return res;
    }

    public AiTextResponse enhance(String text) {
        AiTextResponse res = new AiTextResponse();
        res.setEnhanced(aiService.enhanceGrammar(text));
        return res;
    }

    public AiTextResponse summarize(String text) {
        AiTextResponse res = new AiTextResponse();
        res.setSummary(aiService.summarize(text));
        return res;
    }

    public AnswerResponse toResponse(Answer a) {
        AnswerResponse r = new AnswerResponse();
        r.setId(a.getId());
        r.setBody(a.getBody());
        r.setAuthor(AuthService.toSummary(a.getAuthor()));
        r.setVotes(a.getVotes());
        r.setAccepted(a.isAccepted());
        r.setAiGenerated(a.isAiGenerated());
        r.setCreatedAt(a.getCreatedAt());
        return r;
    }
}
