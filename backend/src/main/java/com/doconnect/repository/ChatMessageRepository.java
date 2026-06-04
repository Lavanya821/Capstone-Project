package com.doconnect.repository;

import com.doconnect.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByRoomIdOrderByTimestampAsc(Long roomId);
    List<ChatMessage> findTop50ByRoomIdOrderByTimestampDesc(Long roomId);
}
