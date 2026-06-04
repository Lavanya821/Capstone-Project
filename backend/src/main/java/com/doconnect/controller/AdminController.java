package com.doconnect.controller;

import com.doconnect.dto.Dto.*;
import com.doconnect.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    public AdminController(AdminService adminService) { this.adminService = adminService; }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN','MODERATOR')")
    public StatsResponse getStats() { return adminService.getStats(); }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserSummary> getUsers() { return adminService.getUsers(); }

    @PutMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public UserSummary updateRole(@PathVariable Long id, @RequestBody RoleUpdateRequest req) {
        return adminService.updateUserRole(id, req.getRole());
    }

    @GetMapping("/flagged")
    @PreAuthorize("hasAnyRole('ADMIN','MODERATOR')")
    public List<FlaggedItem> getFlagged() { return adminService.getFlaggedContent(); }

    @PostMapping("/moderate/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MODERATOR')")
    public ResponseEntity<Void> moderate(@PathVariable Long id, @RequestBody ModerateRequest req) {
        adminService.moderateContent(id, req.getAction());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/trending")
    @PreAuthorize("hasAnyRole('ADMIN','MODERATOR')")
    public List<TrendingTag> getTrending() { return adminService.getTrending(); }
}
