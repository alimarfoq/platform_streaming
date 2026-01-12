package com.platform.content.repository;

import com.platform.content.model.Content;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContentRepository extends JpaRepository<Content, Long> {
    List<Content> findByUserId(Long userId);
    List<Content> findBySeriesId(Long seriesId);
    Page<Content> findBySeriesId(Long seriesId, Pageable pageable);
    List<Content> findByType(Content.ContentType type);
    
    // Trending videos - top 5 by likes
    List<Content> findTop5ByOrderByLikesDesc();

    // Trending videos - top 5 by views
    List<Content> findTop5ByOrderByViewsDesc();

    // Similar content in same series, excluding current video
    List<Content> findTop5BySeriesIdAndIdNot(Long seriesId, Long contentId);
    
    // Search by title (case-insensitive, partial match)
    List<Content> findByTitleContainingIgnoreCase(String title);
}





