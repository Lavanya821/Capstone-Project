package com.doconnect.config;

import com.doconnect.entity.*;
import com.doconnect.entity.User.Role;
import com.doconnect.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.ArrayList;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedData(UserRepository userRepo,
                               QuestionRepository questionRepo,
                               AnswerRepository answerRepo,
                               ChatRoomRepository roomRepo,
                               PasswordEncoder encoder) {
        return args -> {
            // Skip seeding if data already exists
            if (userRepo.count() > 0) {
                System.out.println("ℹ️  DoConnect AI: Data already seeded, skipping.");
                return;
            }

            // ── Users ──
            User admin = userRepo.save(User.builder()
                    .username("admin").email("admin@doconnect.ai")
                    .password(encoder.encode("admin123"))
                    .role(Role.ADMIN).reputation(500).build());

            User moderator = userRepo.save(User.builder()
                    .username("moderator").email("mod@doconnect.ai")
                    .password(encoder.encode("mod123"))
                    .role(Role.MODERATOR).reputation(200).build());

            User alice = userRepo.save(User.builder()
                    .username("alice").email("alice@example.com")
                    .password(encoder.encode("user123"))
                    .role(Role.USER).reputation(150).build());

            User bob = userRepo.save(User.builder()
                    .username("bob").email("bob@example.com")
                    .password(encoder.encode("user123"))
                    .role(Role.USER).reputation(80).build());

            User user = userRepo.save(User.builder()
                    .username("user").email("user@example.com")
                    .password(encoder.encode("user123"))
                    .role(Role.USER).reputation(20).build());

            // ── Questions ──
            List<String> tagsQ1 = new ArrayList<>();
            tagsQ1.add("java"); tagsQ1.add("string"); tagsQ1.add("algorithms");
            Question q1 = questionRepo.save(Question.builder()
                    .title("How do I reverse a string in Java?")
                    .body("I need to reverse a string in Java. I've tried using StringBuilder but I'm not sure if that's the most efficient way. What are the different approaches available?")
                    .tags(tagsQ1)
                    .author(alice).votes(15).build());

            List<String> tagsQ2 = new ArrayList<>();
            tagsQ2.add("react"); tagsQ2.add("javascript"); tagsQ2.add("hooks");
            Question q2 = questionRepo.save(Question.builder()
                    .title("What is the difference between React useState and useReducer?")
                    .body("I'm learning React hooks and I'm confused about when to use useState vs useReducer. Can someone explain the differences and when each is appropriate?")
                    .tags(tagsQ2)
                    .author(bob).votes(22).build());

            List<String> tagsQ3 = new ArrayList<>();
            tagsQ3.add("spring-boot"); tagsQ3.add("jwt"); tagsQ3.add("security"); tagsQ3.add("java");
            Question q3 = questionRepo.save(Question.builder()
                    .title("How to configure JWT authentication in Spring Boot?")
                    .body("I'm building a REST API with Spring Boot and need to implement JWT-based authentication. What's the recommended approach for configuring Spring Security with JWT in Spring Boot 3?")
                    .tags(tagsQ3)
                    .author(user).votes(35).build());

            List<String> tagsQ4 = new ArrayList<>();
            tagsQ4.add("sql"); tagsQ4.add("database"); tagsQ4.add("joins");
            Question q4 = questionRepo.save(Question.builder()
                    .title("SQL JOIN types explained with examples")
                    .body("Can someone explain the different types of SQL JOINs (INNER, LEFT, RIGHT, FULL OUTER) with practical examples? I keep confusing LEFT and RIGHT joins.")
                    .tags(tagsQ4)
                    .author(alice).votes(28).build());

            List<String> tagsQ5 = new ArrayList<>();
            tagsQ5.add("docker"); tagsQ5.add("kubernetes"); tagsQ5.add("devops");
            Question q5 = questionRepo.save(Question.builder()
                    .title("Docker vs Kubernetes: when to use which?")
                    .body("I understand what Docker does, but I'm confused about where Kubernetes fits in. When would I use Docker alone vs Docker with Kubernetes?")
                    .tags(tagsQ5)
                    .author(bob).votes(19).build());

            // ── Answers ──
            answerRepo.save(Answer.builder()
                    .body("You can reverse a string in Java using several approaches:\n\n1. StringBuilder:\n```java\nString reversed = new StringBuilder(str).reverse().toString();\n```\n\n2. Character array swap:\n```java\nchar[] chars = str.toCharArray();\nfor (int i = 0, j = chars.length-1; i < j; i++, j--) {\n    char tmp = chars[i]; chars[i] = chars[j]; chars[j] = tmp;\n}\nString reversed = new String(chars);\n```")
                    .question(q1).author(moderator).votes(12).accepted(true).build());

            q1.setStatus(Question.Status.ANSWERED);
            questionRepo.save(q1);

            answerRepo.save(Answer.builder()
                    .body("Use useState for simple values. Use useReducer when state logic is complex, the next state depends on the previous one, or you have multiple related actions.")
                    .question(q2).author(alice).votes(18).accepted(true).build());

            q2.setStatus(Question.Status.ANSWERED);
            questionRepo.save(q2);

            // ── Chat Rooms ──
            roomRepo.save(ChatRoom.builder().name("general").description("General discussion").createdBy(admin).build());
            roomRepo.save(ChatRoom.builder().name("help").description("Get help from the community").createdBy(admin).build());
            roomRepo.save(ChatRoom.builder().name("java").description("Java programming discussions").createdBy(moderator).build());
            roomRepo.save(ChatRoom.builder().name("javascript").description("JS & frontend topics").createdBy(moderator).build());
            roomRepo.save(ChatRoom.builder().name("random").description("Off-topic chat").createdBy(admin).build());

            System.out.println("✅ DoConnect AI: Demo data seeded successfully!");
            System.out.println("   → admin / admin123  (ADMIN)");
            System.out.println("   → moderator / mod123  (MODERATOR)");
            System.out.println("   → user / user123  (USER)");
        };
    }
}
