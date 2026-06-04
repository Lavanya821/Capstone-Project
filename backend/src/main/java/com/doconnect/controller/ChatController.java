package com.doconnect.controller;

import com.doconnect.dto.Dto.*;
import com.doconnect.security.UserPrincipal;
import com.doconnect.service.ChatService;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messaging;

    public ChatController(ChatService chatService, SimpMessagingTemplate messaging) {
        this.chatService = chatService;
        this.messaging   = messaging;
    }

    @GetMapping("/rooms")
    public List<RoomResponse> getRooms() { return chatService.getRooms(); }

    @PostMapping("/rooms")
    public RoomResponse createRoom(@RequestBody RoomRequest req, @AuthenticationPrincipal UserPrincipal p) {
        return chatService.createRoom(req, p.getId());
    }

    @GetMapping("/rooms/{roomId}/messages")
    public List<MessageResponse> getMessages(@PathVariable Long roomId) {
        return chatService.getMessages(roomId);
    }

    // WebSocket message handler
    @org.springframework.messaging.handler.annotation.MessageMapping("/chat/{roomId}")
    public void handleMessage(@DestinationVariable Long roomId, @Payload MessagePayload payload) {
        payload.setRoomId(roomId);
        MessageResponse saved = chatService.saveMessage(roomId, payload);
        // Broadcast to all subscribers of this room
        messaging.convertAndSend("/topic/room/" + roomId, saved);
    }
}
