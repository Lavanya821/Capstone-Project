package com.doconnect.repository;

import com.doconnect.entity.Answer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnswerRepository extends JpaRepository<Answer, Long> {
    List<Answer> findByQuestionIdOrderByAcceptedDescVotesDesc(Long questionId);
    List<Answer> findByAuthorId(Long authorId);
    long countByQuestionId(Long questionId);
    List<Answer> findByFlaggedTrue();
}
