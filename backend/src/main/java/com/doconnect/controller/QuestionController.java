package com.doconnect.controller;

import com.doconnect.dto.Dto.*;
import com.doconnect.security.UserPrincipal;
import com.doconnect.service.QuestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    private final QuestionService questionService;
    public QuestionController(QuestionService qs) { this.questionService = qs; }

    @GetMapping
    public List<QuestionResponse> getAll(
            @RequestParam(required = false, defaultValue = "Newest") String filter,
            @RequestParam(required = false) String tag) {
        return questionService.getAll(filter, tag);
    }

    @GetMapping("/{id}")
    public QuestionResponse getById(@PathVariable Long id) {
        return questionService.getById(id);
    }

    @PostMapping
    public ResponseEntity<QuestionResponse> create(@RequestBody QuestionRequest req,
                                                   @AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(questionService.create(req, p.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<QuestionResponse> update(@PathVariable Long id,
                                                   @RequestBody QuestionRequest req,
                                                   @AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(questionService.update(id, req, p.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @AuthenticationPrincipal UserPrincipal p) {
        questionService.delete(id, p.getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<QuestionResponse> search(@RequestParam String q) {
        return questionService.search(q);
    }

    @GetMapping("/{id}/similar")
    public List<QuestionResponse> similar(@PathVariable Long id) {
        return questionService.getSimilar(id);
    }

    @PostMapping("/predict-tags")
    public TagPredictResponse predictTags(@RequestBody TagPredictRequest req) {
        return questionService.predictTags(req.getText());
    }

    @PostMapping("/{id}/vote")
    public QuestionResponse vote(@PathVariable Long id, @RequestBody VoteRequest req) {
        return questionService.vote(id, req.getVote());
    }
}
