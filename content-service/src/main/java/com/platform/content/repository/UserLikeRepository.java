package com.platform.content.repository;

import com.platform.content.model.UserLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserLikeRepository extends JpaRepository<UserLike, Long> {
    Optional<UserLike> findByUserIdAndContentId(Long userId, Long contentId);
    List<UserLike> findByUserId(Long userId);
    void deleteByUserIdAndContentId(Long userId, Long contentId);
}
