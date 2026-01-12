package com.platform.content.repository;

import com.platform.content.model.UserHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserHistoryRepository extends JpaRepository<UserHistory, Long> {
    List<UserHistory> findTop5ByUserIdOrderByViewedAtDesc(Long userId);
    void deleteByUserId(Long userId);
    void deleteByUserIdAndContentId(Long userId, Long contentId);
    Optional<UserHistory> findByUserIdAndContentId(Long userId, Long contentId);
}
