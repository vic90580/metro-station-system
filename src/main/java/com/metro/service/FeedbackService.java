package com.metro.service;

import com.metro.model.Feedback;
import com.metro.model.Station;
import com.metro.repository.FeedbackRepository;
import com.metro.repository.StationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 回饋服務層
 *
 * 處理回饋相關的業務邏輯
 */
@Service
@Transactional
public class FeedbackService {
    
    private final FeedbackRepository feedbackRepository;
    private final StationRepository stationRepository;
    
    public FeedbackService(FeedbackRepository feedbackRepository, StationRepository stationRepository) {
        this.feedbackRepository = feedbackRepository;
        this.stationRepository = stationRepository;
    }
    
    /**
     * 取得所有回饋
     *
     * @return 所有回饋列表
     */
    public List<Feedback> getAllFeedbacks() {
        return feedbackRepository.findAll();
    }
    
    /**
     * 根據 ID 取得回饋
     *
     * @param id 回饋 ID
     * @return 回饋資料
     */
    public Feedback getFeedbackById(Long id) {
        return feedbackRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("找不到 ID 為 " + id + " 的回饋"));
    }
    
    /**
     * 根據車站 ID 取得回饋
     *
     * @param stationId 車站 ID
     * @return 該車站的所有回饋
     */
    public List<Feedback> getFeedbacksByStationId(Long stationId) {
        return feedbackRepository.findByStationIdOrderByCreatedAtDesc(stationId);
    }
    
    /**
     * 根據分類取得回饋
     *
     * @param category 分類
     * @return 該分類的所有回饋
     */
    public List<Feedback> getFeedbacksByCategory(String category) {
        return feedbackRepository.findByCategoryOrderByCreatedAtDesc(category);
    }
    
    /**
     * 建立新回饋
     *
     * @param feedback 回饋資料
     * @return 建立的回饋
     */
    public Feedback createFeedback(Feedback feedback) {
        // 驗證必填欄位
        if (feedback.getStation() == null || feedback.getStation().getId() == null) {
            throw new RuntimeException("必須指定車站");
        }
        
        if (feedback.getPassengerName() == null || feedback.getPassengerName().trim().isEmpty()) {
            throw new RuntimeException("乘客姓名不能為空");
        }
        
        if (feedback.getCategory() == null || feedback.getCategory().trim().isEmpty()) {
            throw new RuntimeException("回饋分類不能為空");
        }
        
        if (feedback.getContent() == null || feedback.getContent().trim().isEmpty()) {
            throw new RuntimeException("回饋內容不能為空");
        }
        
        if (feedback.getRating() == null || feedback.getRating() < 1 || feedback.getRating() > 5) {
            throw new RuntimeException("評分必須在 1-5 之間");
        }
        
        // 確認車站存在
        Station station = stationRepository.findById(feedback.getStation().getId())
                .orElseThrow(() -> new RuntimeException("找不到指定的車站"));
        
        feedback.setStation(station);
        
        return feedbackRepository.save(feedback);
    }
    
    /**
     * 刪除回饋
     *
     * @param id 回饋 ID
     */
    public void deleteFeedback(Long id) {
        if (!feedbackRepository.existsById(id)) {
            throw new RuntimeException("找不到 ID 為 " + id + " 的回饋");
        }
        feedbackRepository.deleteById(id);
    }
    
    /**
     * 取得回饋統計資料
     *
     * @return 統計資料
     */
    public Map<String, Object> getFeedbackStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalFeedbacks = feedbackRepository.count();
        stats.put("totalFeedbacks", totalFeedbacks);
        
        // 按分類統計
        Map<String, Long> categoryStats = new HashMap<>();
        categoryStats.put("設施問題", (long) feedbackRepository.findByCategoryOrderByCreatedAtDesc("設施問題").size());
        categoryStats.put("服務品質", (long) feedbackRepository.findByCategoryOrderByCreatedAtDesc("服務品質").size());
        categoryStats.put("清潔衛生", (long) feedbackRepository.findByCategoryOrderByCreatedAtDesc("清潔衛生").size());
        categoryStats.put("安全問題", (long) feedbackRepository.findByCategoryOrderByCreatedAtDesc("安全問題").size());
        categoryStats.put("其他建議", (long) feedbackRepository.findByCategoryOrderByCreatedAtDesc("其他建議").size());
        stats.put("categoryStats", categoryStats);
        
        return stats;
    }
    
    /**
     * 取得車站的回饋統計
     *
     * @param stationId 車站 ID
     * @return 統計資料
     */
    public Map<String, Object> getStationFeedbackStatistics(Long stationId) {
        Map<String, Object> stats = new HashMap<>();
        
        Long count = feedbackRepository.countByStationId(stationId);
        Double avgRating = feedbackRepository.calculateAverageRatingByStationId(stationId);
        
        stats.put("feedbackCount", count != null ? count : 0);
        stats.put("averageRating", avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);
        
        return stats;
    }
}

// Made with Bob