package com.doconnect.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class Dto {

    // ── Auth ──
    @Data public static class LoginRequest  { private String username; private String password; }
    @Data public static class RegisterRequest {
        private String username;
        private String email;
        private String password;
    }
    @Data public static class AuthResponse {
        private String token;
        private Long id;
        private String username;
        private String role;
        public AuthResponse(String token, Long id, String username, String role) {
            this.token = token; this.id = id; this.username = username; this.role = role;
        }
    }

    // ── User ──
    @Data public static class UserSummary {
        private Long id;
        private String username;
        private String email;
        private String role;
        private LocalDateTime createdAt;
        private int reputation;
    }

    // ── Question ──
    @Data public static class QuestionRequest {
        private String title;
        private String body;
        private List<String> tags;
    }
    @Data public static class QuestionResponse {
        private Long id;
        private String title;
        private String body;
        private List<String> tags;
        private UserSummary author;
        private int votes;
        private int answerCount;
        private String status;
        private boolean flagged;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    // ── Answer ──
    @Data public static class AnswerRequest {
        private Long questionId;
        private String body;
    }
    @Data public static class AnswerUpdateRequest { private String body; }
    @Data public static class AnswerResponse {
        private Long id;
        private String body;
        private UserSummary author;
        private int votes;
        private boolean accepted;
        private boolean aiGenerated;
        private LocalDateTime createdAt;
    }

    // ── AI ──
    @Data public static class TagPredictRequest { private String text; }
    @Data public static class TagPredictResponse { private List<String> tags; }
    @Data public static class AiAnswerRequest   { private Long questionId; }
    @Data public static class TextRequest       { private String text; }
    @Data public static class AiTextResponse    { private String answer; private String enhanced; private String summary; private String suggestion; }

    // ── Vote ──
    @Data public static class VoteRequest { private int vote; }

    // ── Chat ──
    @Data public static class RoomRequest { private String name; private String description; }
    @Data public static class RoomResponse {
        private Long id;
        private String name;
        private String description;
        private int memberCount;
        private LocalDateTime createdAt;
    }
    @Data public static class MessagePayload {
        private Long roomId;
        private String content;
        private Long senderId;
        private String senderName;
        private LocalDateTime timestamp;
    }
    @Data public static class MessageResponse {
        private Long id;
        private String content;
        private String senderName;
        private LocalDateTime timestamp;
    }

    // ── Admin ──
    @Data public static class RoleUpdateRequest { private String role; }
    @Data public static class ModerateRequest   { private String action; }
    @Data public static class StatsResponse {
        private long totalUsers;
        private long totalQuestions;
        private long totalAnswers;
        private long activeToday;
        private long flaggedContent;
        private long resolvedIssues;
        private List<DailyActivity> weeklyActivity;
        private SentimentData sentiment;
    }
    @Data public static class DailyActivity {
        private String day; private int questions; private int answers;
        public DailyActivity(String day, int q, int a) { this.day=day; this.questions=q; this.answers=a; }
    }
    @Data public static class SentimentData {
        private int positive; private int neutral; private int negative;
        public SentimentData(int p, int n, int neg) { this.positive=p; this.neutral=n; this.negative=neg; }
    }
    @Data public static class TrendingTag {
        private String tag; private int count;
        public TrendingTag(String tag, int count) { this.tag=tag; this.count=count; }
    }
    @Data public static class FlaggedItem {
        private Long id; private String type; private String content;
        private String author; private String severity; private String aiReason;
    }
}
