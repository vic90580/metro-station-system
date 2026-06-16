package com.metro.controller;

import com.metro.model.Feedback;
import com.metro.service.FeedbackService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 回饋 REST API 控制器
 * 
 * 提供回饋管理的 RESTful API
 */
@RestController
@RequestMapping("/api/feedbacks")
@CrossOrigin(origins = "*")
public class FeedbackController {
    
    private final FeedbackService feedbackService;
    
    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }
    
    /**
     * 取得所有回饋
     * 
     * @return 所有回饋列表
     */
    @GetMapping
    public ResponseEntity<List<Feedback>> getAllFeedbacks() {
        List<Feedback> feedbacks = feedbackService.getAllFeedbacks();
        return ResponseEntity.ok(feedbacks);
    }
    
    /**
     * 根據 ID 取得回饋
     * 
     * @param id 回饋 ID
     * @return 回饋資料
     */
    @GetMapping("/{id}")
    public ResponseEntity<Feedback> getFeedbackById(@PathVariable Long id) {
        try {
            Feedback feedback = feedbackService.getFeedbackById(id);
            return ResponseEntity.ok(feedback);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * 根據車站 ID 取得回饋
     * 
     * @param stationId 車站 ID
     * @return 該車站的所有回饋
     */
    @GetMapping("/station/{stationId}")
    public ResponseEntity<List<Feedback>> getFeedbacksByStationId(@PathVariable Long stationId) {
        List<Feedback> feedbacks = feedbackService.getFeedbacksByStationId(stationId);
        return ResponseEntity.ok(feedbacks);
    }
    
    /**
     * 根據分類取得回饋
     * 
     * @param category 分類
     * @return 該分類的所有回饋
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Feedback>> getFeedbacksByCategory(@PathVariable String category) {
        List<Feedback> feedbacks = feedbackService.getFeedbacksByCategory(category);
        return ResponseEntity.ok(feedbacks);
    }
    
    /**
     * 建立新回饋
     * 
     * @param feedback 回饋資料
     * @return 建立的回饋
     */
    @PostMapping
    public ResponseEntity<?> createFeedback(@RequestBody Feedback feedback) {
        try {
            Feedback createdFeedback = feedbackService.createFeedback(feedback);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdFeedback);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    /**
     * 刪除回饋
     * 
     * @param id 回饋 ID
     * @return 無內容回應
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFeedback(@PathVariable Long id) {
        try {
            feedbackService.deleteFeedback(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    /**
     * 取得回饋統計資料
     * 
     * @return 統計資料
     */
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getFeedbackStatistics() {
        Map<String, Object> stats = feedbackService.getFeedbackStatistics();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * 取得車站的回饋統計
     * 
     * @param stationId 車站 ID
     * @return 統計資料
     */
    @GetMapping("/statistics/station/{stationId}")
    public ResponseEntity<Map<String, Object>> getStationFeedbackStatistics(@PathVariable Long stationId) {
        Map<String, Object> stats = feedbackService.getStationFeedbackStatistics(stationId);
        return ResponseEntity.ok(stats);
    }
}

// Made with Bob