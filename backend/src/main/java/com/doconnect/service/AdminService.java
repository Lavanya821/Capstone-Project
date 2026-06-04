package com.doconnect.service;

import com.doconnect.dto.Dto.*;
import com.doconnect.entity.*;
import com.doconnect.entity.User.Role;
import com.doconnect.repository.*;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepo;
    private final QuestionRepository questionRepo;
    private final AnswerRepository answerRepo;
    private final AnthropicService aiService;

    public AdminService(UserRepository userRepo, QuestionRepository questionRepo,
                        AnswerRepository answerRepo, AnthropicService aiService) {
        this.userRepo     = userRepo;
        this.questionRepo = questionRepo;
        this.answerRepo   = answerRepo;
        this.aiService    = aiService;
    }

    public StatsResponse getStats() {
        StatsResponse stats = new StatsResponse();
        stats.setTotalUsers(userRepo.count());
        stats.setTotalQuestions(questionRepo.count());
        stats.setTotalAnswers(answerRepo.count());
        stats.setActiveToday(Math.max(1, userRepo.count() / 3));

        long flagged = questionRepo.findFlagged().size() + answerRepo.findByFlaggedTrue().size();
        stats.setFlaggedContent(flagged);
        stats.setResolvedIssues(Math.max(0, flagged - 2));

        String[] days = {"Mon","Tue","Wed","Thu","Fri","Sat","Sun"};
        Random rng = new Random(42);
        List<DailyActivity> activity = new ArrayList<>();
        for (String day : days) {
            activity.add(new DailyActivity(day, 5 + rng.nextInt(20), 8 + rng.nextInt(30)));
        }
        stats.setWeeklyActivity(activity);
        // SentimentData is a top-level static class in Dto, imported via Dto.*
        stats.setSentiment(new SentimentData(65, 25, 10));
        return stats;
    }

    public List<UserSummary> getUsers() {
        return userRepo.findAll().stream()
                .map(AuthService::toSummary)
                .collect(Collectors.toList());
    }

    public UserSummary updateUserRole(Long userId, String role) {
        User user = userRepo.findById(userId).orElseThrow();
        user.setRole(Role.valueOf(role.toUpperCase()));
        return AuthService.toSummary(userRepo.save(user));
    }

    public List<FlaggedItem> getFlaggedContent() {
        List<FlaggedItem> items = new ArrayList<>();

        questionRepo.findFlagged().forEach(q -> {
            FlaggedItem item = new FlaggedItem();
            item.setId(q.getId());
            item.setType("Question");
            item.setContent(q.getBody());
            item.setAuthor(q.getAuthor().getUsername());
            item.setSeverity("MEDIUM");
            item.setAiReason(q.getFlagReason() != null ? q.getFlagReason() : "Policy violation detected");
            items.add(item);
        });

        answerRepo.findByFlaggedTrue().forEach(a -> {
            FlaggedItem item = new FlaggedItem();
            item.setId(a.getId());
            item.setType("Answer");
            item.setContent(a.getBody());
            item.setAuthor(a.getAuthor().getUsername());
            item.setSeverity("LOW");
            item.setAiReason(a.getFlagReason() != null ? a.getFlagReason() : "Potential spam");
            items.add(item);
        });

        return items;
    }

    public void moderateContent(Long id, String action) {
        questionRepo.findById(id).ifPresent(q -> {
            if ("REMOVE".equals(action)) {
                questionRepo.delete(q);
            } else if ("APPROVE".equals(action)) {
                q.setFlagged(false);
                questionRepo.save(q);
            }
        });
    }

    public List<TrendingTag> getTrending() {
        List<Object[]> raw = questionRepo.findTagCounts();
        return raw.stream()
                .limit(10)
                .map(r -> new TrendingTag((String) r[0], ((Long) r[1]).intValue()))
                .collect(Collectors.toList());
    }
}
