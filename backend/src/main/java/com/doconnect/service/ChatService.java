package com.doconnect.service;

import com.doconnect.dto.Dto.*;
import com.doconnect.entity.*;
import com.doconnect.repository.*;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private final ChatRoomRepository roomRepo;
    private final ChatMessageRepository messageRepo;
    private final UserRepository userRepo;

    public ChatService(ChatRoomRepository roomRepo, ChatMessageRepository messageRepo, UserRepository userRepo) {
        this.roomRepo    = roomRepo;
        this.messageRepo = messageRepo;
        this.userRepo    = userRepo;
    }

    public List<RoomResponse> getRooms() {
        return roomRepo.findAllByOrderByCreatedAtAsc().stream()
                .map(this::toRoomResponse)
                .collect(Collectors.toList());
    }

    public RoomResponse createRoom(RoomRequest req, Long userId) {
        if (roomRepo.existsByName(req.getName()))
            throw new IllegalArgumentException("Room name already exists");
        User creator = userRepo.findById(userId).orElseThrow();
        ChatRoom room = ChatRoom.builder()
                .name(req.getName())
                .description(req.getDescription())
                .createdBy(creator)
                .build();
        return toRoomResponse(roomRepo.save(room));
    }

    public List<MessageResponse> getMessages(Long roomId) {
        return messageRepo.findTop50ByRoomIdOrderByTimestampDesc(roomId)
                .stream().map(this::toMessageResponse).collect(Collectors.toList());
    }

    public MessageResponse saveMessage(Long roomId, MessagePayload payload) {
        ChatRoom room = roomRepo.findById(roomId).orElse(null);
        User sender = payload.getSenderId() != null
                ? userRepo.findById(payload.getSenderId()).orElse(null)
                : null;

        ChatMessage msg = ChatMessage.builder()
                .content(payload.getContent())
                .room(room)
                .sender(sender)
                .senderName(payload.getSenderName())
                .build();
        return toMessageResponse(messageRepo.save(msg));
    }

    private RoomResponse toRoomResponse(ChatRoom r) {
        RoomResponse res = new RoomResponse();
        res.setId(r.getId());
        res.setName(r.getName());
        res.setDescription(r.getDescription());
        res.setCreatedAt(r.getCreatedAt());
        res.setMemberCount(0);
        return res;
    }

    private MessageResponse toMessageResponse(ChatMessage m) {
        MessageResponse res = new MessageResponse();
        res.setId(m.getId());
        res.setContent(m.getContent());
        res.setSenderName(m.getSenderName());
        res.setTimestamp(m.getTimestamp());
        return res;
    }
}
