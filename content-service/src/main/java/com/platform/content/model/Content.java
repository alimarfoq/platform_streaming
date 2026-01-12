package com.platform.content.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "contents")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Content {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    private String description;
    private String videoUrl;
    private String thumbnailUrl;
    private String seriesName;  // For grouping episodes (e.g., "Dungeon Meshi")
    private Long userId;
    
    @ManyToOne
    @JoinColumn(name = "series_id")
    private Series series;
    
    
    @Enumerated(EnumType.STRING)
    private ContentType type = ContentType.VIDEO;
    
    private Long views = 0L;
    private Long likes = 0L;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum ContentType {
        VIDEO, LIVE, SHORT
    }
}





