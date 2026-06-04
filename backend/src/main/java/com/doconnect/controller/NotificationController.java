package com.doconnect.controller;

import com.doconnect.entity.Notification;
import com.doconnect.repository.NotificationRepository;
import com.doconnect.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notifRepo;
    public NotificationController(NotificationRepository notifRepo) { this.notifRepo = notifRepo; }

    @GetMapping
    public List<Notification> getAll(@AuthenticationPrincipal UserPrincipal p) {
        return notifRepo.findByRecipientIdOrderByCreatedAtDesc(p.getId());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id) {
        notifRepo.findById(id).ifPresent(n -> { n.setRead(true); notifRepo.save(n); });
        return ResponseEntity.ok().build();
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal UserPrincipal p) {
        notifRepo.findByRecipientIdOrderByCreatedAtDesc(p.getId())
                .forEach(n -> { n.setRead(true); notifRepo.save(n); });
        return ResponseEntity.ok().build();
    }
}
