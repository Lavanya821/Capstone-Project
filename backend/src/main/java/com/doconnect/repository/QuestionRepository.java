package com.doconnect.repository;

import com.doconnect.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    @Query("SELECT q FROM Question q WHERE LOWER(q.title) LIKE LOWER(CONCAT('%',:kw,'%')) OR LOWER(q.body) LIKE LOWER(CONCAT('%',:kw,'%'))")
    List<Question> searchByKeyword(@Param("kw") String keyword);

    @Query("SELECT q FROM Question q JOIN q.tags t WHERE t = :tag")
    List<Question> findByTag(@Param("tag") String tag);

    List<Question> findByAuthorId(Long authorId);

    @Query("SELECT q FROM Question q ORDER BY q.votes DESC")
    List<Question> findTopVoted();

    @Query("SELECT q FROM Question q WHERE SIZE(q.answers) = 0")
    List<Question> findUnanswered();

    @Query("SELECT q FROM Question q ORDER BY q.createdAt DESC")
    List<Question> findAllByOrderByCreatedAtDesc();

    @Query("SELECT q FROM Question q WHERE q.flagged = true")
    List<Question> findFlagged();

    @Query("SELECT t, COUNT(t) as cnt FROM Question q JOIN q.tags t GROUP BY t ORDER BY cnt DESC")
    List<Object[]> findTagCounts();
}
