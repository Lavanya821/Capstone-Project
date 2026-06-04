package com.doconnect.controller;

import com.doconnect.dto.Dto.*;
import com.doconnect.security.UserPrincipal;
import com.doconnect.service.AnswerService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/answers")
public class AnswerController {

    private final AnswerService answerService;
    public AnswerController(AnswerService as) { this.answerService = as; }

    @GetMapping("/question/{questionId}")
    public List<AnswerResponse> getByQuestion(@PathVariable Long questionId) {
        return answerService.getByQuestion(questionId);
    }

    @PostMapping
    public ResponseEntity<AnswerResponse> create(@RequestBody AnswerRequest req,
                                                  @AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(answerService.create(req, p.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AnswerResponse> update(@PathVariable Long id, @RequestBody AnswerUpdateRequest req,
                                                  @AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(answerService.update(id, req, p.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal p) {
        answerService.delete(id, p.getId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<AnswerResponse> accept(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal p) {
        return ResponseEntity.ok(answerService.accept(id, p.getId()));
    }

    @PostMapping("/{id}/vote")
    public ResponseEntity<AnswerResponse> vote(@PathVariable Long id, @RequestBody VoteRequest req) {
        return ResponseEntity.ok(answerService.vote(id, req.getVote()));
    }

    @PostMapping("/ai-suggest")
    public ResponseEntity<AiTextResponse> aiSuggest(@RequestBody AiAnswerRequest req) {
        return ResponseEntity.ok(answerService.getAiSuggestion(req.getQuestionId()));
    }

    @PostMapping("/enhance")
    public ResponseEntity<AiTextResponse> enhance(@RequestBody TextRequest req) {
        return ResponseEntity.ok(answerService.enhance(req.getText()));
    }

    @PostMapping("/summarize")
    public ResponseEntity<AiTextResponse> summarize(@RequestBody TextRequest req) {
        return ResponseEntity.ok(answerService.summarize(req.getText()));
    }
}
