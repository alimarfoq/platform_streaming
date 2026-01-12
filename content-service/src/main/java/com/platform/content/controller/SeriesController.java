package com.platform.content.controller;

import com.platform.content.model.Content;
import com.platform.content.model.Series;
import com.platform.content.repository.ContentRepository;
import com.platform.content.repository.SeriesRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/series")
@CrossOrigin(origins = "http://localhost:3000")
public class SeriesController {

    @Autowired
    private SeriesRepository seriesRepository;
    
    @Autowired
    private ContentRepository contentRepository;

    @GetMapping
    public ResponseEntity<Page<Series>> getAllSeries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(seriesRepository.findAll(pageable));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Series> getSeries(@PathVariable Long id) {
        return seriesRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/{id}/episodes")
    public ResponseEntity<Page<Content>> getSeriesEpisodes(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "title") String sort) {
        
        if (!seriesRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(sort));
        return ResponseEntity.ok(contentRepository.findBySeriesId(id, pageable));
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Series>> searchSeries(@RequestParam String q) {
        if (q == null || q.trim().isEmpty()) {
            return ResponseEntity.ok(seriesRepository.findAll());
        }
        return ResponseEntity.ok(seriesRepository.findByTitleContainingIgnoreCase(q));
    }
    
    @GetMapping("/{id}/adjacent")
    public ResponseEntity<java.util.Map<String, Series>> getAdjacentSeries(@PathVariable Long id) {
        java.util.Map<String, Series> response = new java.util.HashMap<>();
        
        Series prev = seriesRepository.findFirstByIdLessThanOrderByIdDesc(id);
        if (prev != null) response.put("prev", prev);
        
        Series next = seriesRepository.findFirstByIdGreaterThanOrderByIdAsc(id);
        if (next != null) response.put("next", next);
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping
    public ResponseEntity<Series> createSeries(@RequestBody Series series) {
        return ResponseEntity.ok(seriesRepository.save(series));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Series> updateSeries(@PathVariable Long id, @RequestBody Series seriesDetails) {
        return seriesRepository.findById(id)
                .map(series -> {
                    series.setTitle(seriesDetails.getTitle());
                    series.setDescription(seriesDetails.getDescription());
                    series.setThumbnailUrl(seriesDetails.getThumbnailUrl());
                    return ResponseEntity.ok(seriesRepository.save(series));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSeries(@PathVariable Long id) {
        System.out.println("Attempting to delete series with ID: " + id);
        return seriesRepository.findById(id)
                .map(series -> {
                    seriesRepository.delete(series);
                    System.out.println("Successfully deleted series: " + id);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElseGet(() -> {
                    System.out.println("Series not found for deletion: " + id);
                    return ResponseEntity.notFound().build();
                });
    }

    @GetMapping("/thumbnail/{id}")
    public ResponseEntity<org.springframework.core.io.Resource> streamThumbnail(@PathVariable Long id) {
        java.util.Optional<Series> seriesOpt = seriesRepository.findById(id);
        if (seriesOpt.isPresent()) {
            Series series = seriesOpt.get();
            String thumbnailUrl = series.getThumbnailUrl();
            if (thumbnailUrl != null && !thumbnailUrl.isEmpty()) {
                try {
                    // Use FileSystemResource for better local path support
                    org.springframework.core.io.Resource resource = new org.springframework.core.io.FileSystemResource(thumbnailUrl);
                    if (resource.exists() && resource.isReadable()) {
                        return ResponseEntity.ok()
                                .contentType(org.springframework.http.MediaTypeFactory.getMediaType(resource).orElse(org.springframework.http.MediaType.IMAGE_JPEG))
                                .body(resource);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }
        return ResponseEntity.notFound().build();
    }
}
