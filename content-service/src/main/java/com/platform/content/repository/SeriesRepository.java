package com.platform.content.repository;

import com.platform.content.model.Series;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeriesRepository extends JpaRepository<Series, Long> {
    List<Series> findByTitleContainingIgnoreCase(String title);
    
    // Navigation
    Series findFirstByIdLessThanOrderByIdDesc(Long id);
    Series findFirstByIdGreaterThanOrderByIdAsc(Long id);
}
