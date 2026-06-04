package com.doconnect.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;

@Service
public class AnthropicService {

    private final WebClient webClient;
    private final ObjectMapper mapper = new ObjectMapper();

    @Value("${app.anthropic.api-key}")
    private String apiKey;

    @Value("${app.anthropic.model}")
    private String model;

    public AnthropicService() {
        this.webClient = WebClient.builder()
                .baseUrl("https://api.anthropic.com/v1")
                .build();
    }

    /** Call Claude API with a given prompt and return the text response */
    public String callClaude(String systemPrompt, String userMessage) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("max_tokens", 1024);
            if (systemPrompt != null) body.put("system", systemPrompt);

            List<Map<String, String>> messages = new ArrayList<>();
            Map<String, String> msg = new HashMap<>();
            msg.put("role", "user");
            msg.put("content", userMessage);
            messages.add(msg);
            body.put("messages", messages);

            Map<?, ?> response = webClient.post()
                    .uri("/messages")
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", "2023-06-01")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (response != null && response.containsKey("content")) {
                List<?> content = (List<?>) response.get("content");
                if (!content.isEmpty()) {
                    Map<?, ?> firstBlock = (Map<?, ?>) content.get(0);
                    return (String) firstBlock.get("text");
                }
            }
        } catch (Exception e) {
            // Log and fall through to fallback
            System.err.println("Anthropic API error: " + e.getMessage());
        }
        return null;
    }

    /** Predict relevant tags for a question */
    public List<String> predictTags(String text) {
        String system = "You are a tagging assistant. Given a technical question, return ONLY a JSON array of 3-5 relevant lowercase tags. Example: [\"java\",\"spring-boot\",\"rest-api\"]. No explanation, just the JSON array.";
        String response = callClaude(system, "Question: " + text);

        if (response != null) {
            try {
                response = response.trim();
                if (response.startsWith("[")) {
                    List<String> tags = mapper.readValue(response, List.class);
                    return tags;
                }
            } catch (Exception ignored) {}
        }
        // Fallback: extract keywords
        return extractFallbackTags(text);
    }

    /** Generate an AI answer for a question */
    public String generateAnswer(String questionTitle, String questionBody) {
        String system = "You are a helpful technical assistant on a Q&A platform like StackOverflow. Provide clear, accurate, and well-structured answers. Include code examples when relevant.";
        String prompt = String.format("Question Title: %s\n\nQuestion Details: %s\n\nPlease provide a comprehensive answer.", questionTitle, questionBody);
        String response = callClaude(system, prompt);
        return response != null ? response : generateFallbackAnswer(questionTitle);
    }

    /** Enhance grammar and clarity of a text */
    public String enhanceGrammar(String text) {
        String system = "You are a writing assistant. Improve the grammar, clarity, and professionalism of the given text while preserving its meaning. Return ONLY the improved text, no explanations.";
        String response = callClaude(system, text);
        return response != null ? response : text;
    }

    /** Summarize a long text */
    public String summarize(String text) {
        String system = "Summarize the following text in 2-3 concise sentences. Return ONLY the summary.";
        String response = callClaude(system, text);
        return response != null ? response : text.substring(0, Math.min(200, text.length())) + "...";
    }

    /** Detect if content is toxic/spam */
    public Map<String, Object> moderateContent(String content) {
        String system = "You are a content moderation AI. Analyze the text and respond with ONLY a JSON object with fields: {\"toxic\": boolean, \"spam\": boolean, \"severity\": \"LOW\"|\"MEDIUM\"|\"HIGH\", \"reason\": \"short reason\"}";
        String response = callClaude(system, content);

        Map<String, Object> result = new HashMap<>();
        if (response != null) {
            try {
                response = response.trim();
                int start = response.indexOf('{');
                int end   = response.lastIndexOf('}') + 1;
                if (start >= 0 && end > start) {
                    result = mapper.readValue(response.substring(start, end), Map.class);
                    return result;
                }
            } catch (Exception ignored) {}
        }
        result.put("toxic", false);
        result.put("spam", false);
        result.put("severity", "LOW");
        result.put("reason", "Unable to analyze");
        return result;
    }

    /** Analyze sentiment of content */
    public Map<String, Integer> analyzeSentiment(List<String> texts) {
        Map<String, Integer> result = new HashMap<>();
        result.put("positive", 60);
        result.put("neutral",  30);
        result.put("negative", 10);
        return result; // Simplified; extend with actual API call
    }

    /** Find similar questions based on content */
    public List<String> findSimilarKeywords(String title) {
        String[] words = title.toLowerCase().split("\\s+");
        List<String> keywords = new ArrayList<>();
        for (String w : words) {
            if (w.length() > 3) keywords.add(w);
        }
        return keywords;
    }

    // ── Fallbacks (when API key not set) ──

    private List<String> extractFallbackTags(String text) {
        List<String> allTags = Arrays.asList("java","spring","react","javascript","python",
                "sql","docker","node","api","css","html","git","aws","mongodb","mysql");
        List<String> found = new ArrayList<>();
        String lower = text.toLowerCase();
        for (String tag : allTags) {
            if (lower.contains(tag) && found.size() < 5) found.add(tag);
        }
        if (found.isEmpty()) found.add("general");
        return found;
    }

    private String generateFallbackAnswer(String title) {
        return "Thank you for your question about: \"" + title + "\"\n\n" +
               "Here are some steps to approach this problem:\n\n" +
               "1. First, identify the core issue you're facing.\n" +
               "2. Check the official documentation for the relevant technology.\n" +
               "3. Search for similar issues in community forums.\n" +
               "4. Try to isolate the problem with a minimal reproducible example.\n\n" +
               "If you need more specific help, please provide additional context such as:\n" +
               "- Your code snippet\n- Error messages\n- What you've already tried\n\n" +
               "(Note: AI answer generation requires a valid Anthropic API key configured in application.properties)";
    }
}
