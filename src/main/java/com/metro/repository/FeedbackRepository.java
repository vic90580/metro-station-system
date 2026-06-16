package com.metro.repository;

import com.metro.model.Feedback;
import com.metro.model.Station;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 回饋資料存取層
 *
 * 提供回饋資料的 CRUD 操作
 */
@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    
    /**
     * 根據車站查詢回饋
     *
     * @param station 車站
     * @return 該車站的所有回饋
     */
    List<Feedback> findByStationOrderByCreatedAtDesc(Station station);
    
    /**
     * 根據車站 ID 查詢回饋
     *
     * @param stationId 車站 ID
     * @return 該車站的所有回饋
     */
    @Query("SELECT f FROM Feedback f WHERE f.station.id = :stationId ORDER BY f.createdAt DESC")
    List<Feedback> findByStationIdOrderByCreatedAtDesc(Long stationId);
    
    /**
     * 根據分類查詢回饋
     *
     * @param category 分類
     * @return 該分類的所有回饋
     */
    List<Feedback> findByCategoryOrderByCreatedAtDesc(String category);
    
    /**
     * 計算車站的平均評分
     *
     * @param stationId 車站 ID
     * @return 平均評分
     */
    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.station.id = :stationId")
    Double calculateAverageRatingByStationId(Long stationId);
    
    /**
     * 計算車站的回饋總數
     *
     * @param stationId 車站 ID
     * @return 回饋總數
     */
    Long countByStationId(Long stationId);
}

// Made with Bob