package com.platform.content.service;

import com.platform.content.model.Content;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    public List<Content> recommend(Content current, List<Content> pool) {
        if (pool == null || pool.isEmpty()) return new ArrayList<>();

        Map<Content, Double> scores = new HashMap<>();
        for (Content candidate : pool) {
            if (candidate.getId().equals(current.getId())) continue;
            
            double score = calculateSimilarity(current, candidate);
            scores.put(candidate, score);
        }

        return scores.entrySet().stream()
                .sorted(Map.Entry.<Content, Double>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    private double calculateSimilarity(Content a, Content b) {
        double score = 0.0;

        // 1. Text Similarity (Title & Description) - Weight: 0.7
        String textA = (a.getTitle() + " " + (a.getDescription() != null ? a.getDescription() : "")).toLowerCase();
        String textB = (b.getTitle() + " " + (b.getDescription() != null ? b.getDescription() : "")).toLowerCase();
        score += cosineSimilarity(textA, textB) * 0.7;

        // 2. Series Match - Weight: 0.2
        if (a.getSeries() != null && b.getSeries() != null && 
            a.getSeries().getId().equals(b.getSeries().getId())) {
            score += 0.2;
        } else if (Objects.equals(a.getSeriesName(), b.getSeriesName()) && a.getSeriesName() != null) {
            score += 0.15;
        }

        // 3. Content Type Match (VIDEO, SHORT, LIVE) - Weight: 0.1
        if (a.getType() == b.getType()) {
            score += 0.1;
        }

        return score;
    }

    private double cosineSimilarity(String textA, String textB) {
        Map<String, Integer> freqA = getWordFrequency(textA);
        Map<String, Integer> freqB = getWordFrequency(textB);

        Set<String> allWords = new HashSet<>(freqA.keySet());
        allWords.addAll(freqB.keySet());

        double dotProduct = 0.0;
        double normA = 0.0;
        double normB = 0.0;

        for (String word : allWords) {
            int valA = freqA.getOrDefault(word, 0);
            int valB = freqB.getOrDefault(word, 0);
            dotProduct += valA * valB;
            normA += Math.pow(valA, 2);
            normB += Math.pow(valB, 2);
        }

        if (normA == 0 || normB == 0) return 0.0;
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    private Map<String, Integer> getWordFrequency(String text) {
        Map<String, Integer> freqs = new HashMap<>();
        if (text == null) return freqs;
        
        String[] words = text.split("\\W+");
        for (String word : words) {
            if (word.length() > 2) { // Ignore short words
                freqs.put(word, freqs.getOrDefault(word, 0) + 1);
            }
        }
        return freqs;
    }
}
