package com.platform.content.controller;

import com.platform.content.model.Content;
import com.platform.content.model.UserHistory;
import com.platform.content.model.UserLike;
import com.platform.content.repository.ContentRepository;
import com.platform.content.repository.UserHistoryRepository;
import com.platform.content.repository.UserLikeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/")
@CrossOrigin(origins = "http://localhost:3000")
public class ContentController {
    
    @Autowired
    private ContentRepository contentRepository;

    @Autowired
    private UserLikeRepository userLikeRepository;

    @Autowired
    private UserHistoryRepository userHistoryRepository;
    
    @GetMapping
    public ResponseEntity<List<Content>> getAllContent() {
        return ResponseEntity.ok(contentRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Content> getContent(@PathVariable Long id) {
        Optional<Content> content = contentRepository.findById(id);
        return content.map(ResponseEntity::ok)
                     .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Content>> getContentByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(contentRepository.findByUserId(userId));
    }
    
    @PostMapping
    public ResponseEntity<Content> createContent(@RequestBody Content content) {
        return ResponseEntity.ok(contentRepository.save(content));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Content> updateContent(@PathVariable Long id, @RequestBody Content content) {
        if (contentRepository.existsById(id)) {
            content.setId(id);
            return ResponseEntity.ok(contentRepository.save(content));
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContent(@PathVariable Long id) {
        if (contentRepository.existsById(id)) {
            contentRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/stream/{id}")
    public ResponseEntity<org.springframework.core.io.Resource> streamVideo(@PathVariable Long id) {
        return streamFile(id, true);
    }

    @GetMapping("/thumbnail/{id}")
    public ResponseEntity<org.springframework.core.io.Resource> streamThumbnail(@PathVariable Long id) {
        return streamFile(id, false);
    }

    private ResponseEntity<org.springframework.core.io.Resource> streamFile(Long id, boolean isVideo) {
        Optional<Content> contentOpt = contentRepository.findById(id);
        if (contentOpt.isPresent()) {
            Content content = contentOpt.get();
            String fileUrl = isVideo ? content.getVideoUrl() : content.getThumbnailUrl();
            if (fileUrl != null && !fileUrl.isEmpty()) {
                try {
                    org.springframework.core.io.Resource resource = new org.springframework.core.io.FileSystemResource(fileUrl);
                    if (resource.exists() && resource.isReadable()) {
                        return ResponseEntity.ok()
                                .contentType(org.springframework.http.MediaTypeFactory.getMediaType(resource).orElse(org.springframework.http.MediaType.APPLICATION_OCTET_STREAM))
                                .body(resource);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/popular")
    public ResponseEntity<List<Content>> getPopularContent() {
        return ResponseEntity.ok(contentRepository.findTop5ByOrderByViewsDesc());
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Content>> searchContent(@RequestParam String q) {
        if (q == null || q.trim().isEmpty()) {
            return ResponseEntity.ok(contentRepository.findAll());
        }
        return ResponseEntity.ok(contentRepository.findByTitleContainingIgnoreCase(q));
    }
    
    @GetMapping("/filter")
    public ResponseEntity<List<Content>> filterByType(@RequestParam String type) {
        try {
            Content.ContentType contentType = Content.ContentType.valueOf(type.toUpperCase());
            return ResponseEntity.ok(contentRepository.findByType(contentType));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Content Service is running");
    }
    @PutMapping("/{id}/like")
    @Transactional
    public ResponseEntity<Content> toggleLike(@PathVariable Long id, @RequestParam Long userId) {
        Optional<Content> contentOpt = contentRepository.findById(id);
        if (contentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Content content = contentOpt.get();
        
        Optional<UserLike> existingLike = userLikeRepository.findByUserIdAndContentId(userId, id);
        if (existingLike.isPresent()) {
            // Unlike
            userLikeRepository.deleteByUserIdAndContentId(userId, id);
            content.setLikes(Math.max(0, content.getLikes() - 1));
        } else {
            // Like
            UserLike like = new UserLike();
            like.setUserId(userId);
            like.setContentId(id);
            userLikeRepository.save(like);
            content.setLikes(content.getLikes() + 1);
        }
        
        return ResponseEntity.ok(contentRepository.save(content));
    }
    
    @PutMapping("/{id}/view")
    @Transactional
    public ResponseEntity<Content> incrementView(@PathVariable Long id, @RequestParam(required = false) Long userId) {
        Optional<Content> contentOpt = contentRepository.findById(id);
        if (contentOpt.isPresent()) {
            Content content = contentOpt.get();
            content.setViews(content.getViews() + 1);
            
            if (userId != null) {
                Optional<UserHistory> existingHistory = userHistoryRepository.findByUserIdAndContentId(userId, id);
                if (existingHistory.isPresent()) {
                    UserHistory history = existingHistory.get();
                    history.setViewedAt(java.time.LocalDateTime.now());
                    userHistoryRepository.save(history);
                } else {
                    UserHistory history = new UserHistory();
                    history.setUserId(userId);
                    history.setContentId(id);
                    userHistoryRepository.save(history);
                }
            }
            
            return ResponseEntity.ok(contentRepository.save(content));
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/history/{userId}")
    public ResponseEntity<List<Content>> getUserHistory(@PathVariable Long userId) {
        List<UserHistory> historyItems = userHistoryRepository.findTop5ByUserIdOrderByViewedAtDesc(userId);
        List<Long> contentIds = historyItems.stream()
                .map(UserHistory::getContentId)
                .collect(Collectors.toList());
        
        List<Content> contents = contentRepository.findAllById(contentIds);
        List<Content> sortedContents = contentIds.stream()
                .map(contentId -> contents.stream().filter(c -> c.getId().equals(contentId)).findFirst().orElse(null))
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toList());
                
        return ResponseEntity.ok(sortedContents);
    }

    @DeleteMapping("/history/{userId}")
    @Transactional
    public ResponseEntity<Void> clearHistory(@PathVariable Long userId) {
        userHistoryRepository.deleteByUserId(userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/history/{userId}/{contentId}")
    @Transactional
    public ResponseEntity<Void> removeFromHistory(@PathVariable Long userId, @PathVariable Long contentId) {
        userHistoryRepository.deleteByUserIdAndContentId(userId, contentId);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/liked/{userId}")
    public ResponseEntity<List<Content>> getLikedContent(@PathVariable Long userId) {
        List<UserLike> likes = userLikeRepository.findByUserId(userId);
        List<Long> contentIds = likes.stream().map(UserLike::getContentId).collect(Collectors.toList());
        List<Content> likedContent = contentRepository.findAllById(contentIds);
        return ResponseEntity.ok(likedContent);
    }
    
    @GetMapping("/{id}/check-like")
    public ResponseEntity<Boolean> checkLike(@PathVariable Long id, @RequestParam Long userId) {
        return ResponseEntity.ok(userLikeRepository.findByUserIdAndContentId(userId, id).isPresent());
    }

    @Autowired
    private com.platform.content.service.RecommendationService recommendationService;

    @GetMapping("/{id}/recommendations")
    public ResponseEntity<List<Content>> getRecommendations(@PathVariable Long id) {
        Optional<Content> contentOpt = contentRepository.findById(id);
        if (contentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Content currentContent = contentOpt.get();

        // 1. Build a pool of candidates
        List<Content> candidates = contentRepository.findAll();
        
        // 2. Use ML Recommendation Service to rank and pick top 5
        List<Content> recommendations = recommendationService.recommend(currentContent, candidates);

        return ResponseEntity.ok(recommendations);
    }
}





