# 🚇 捷運站管理系統 (Metro Station Management System)

一個功能完整的捷運站管理系統,包含乘客回饋功能。使用 Spring Boot 3.2.0 + Java 17 開發。

## ✨ 功能特色

### 管理後台
- 📊 **統計儀表板**: 即時顯示回饋總數、平均評分、類別分布
- 📝 **回饋管理**: 新增、查看、刪除乘客回饋
- 🔍 **進階篩選**: 依站點、類別、評分篩選回饋
- 📋 **回饋列表**: 完整的回饋記錄展示

### 公開前台
- 🎨 **美觀介面**: 漸層背景設計,流暢動畫效果
- 📱 **響應式設計**: 支援手機、平板、桌機
- 💾 **草稿自動儲存**: 使用 LocalStorage 防止資料遺失
- ⭐ **評分系統**: 1-5 星評分機制
- 🔴🟠 **站點分組**: 依紅線/橘線分組顯示

## 🛠️ 技術棧

### 後端
- **框架**: Spring Boot 3.2.0
- **語言**: Java 17
- **資料庫**: H2 (開發環境)
- **ORM**: Spring Data JPA / Hibernate
- **建置工具**: Maven

### 前端
- **核心**: 原生 JavaScript (ES6+)
- **UI 框架**: Bootstrap 5
- **API 通訊**: Fetch API
- **儲存**: LocalStorage

## 📦 快速開始

### 前置需求
- Java 17 或更高版本
- Maven 3.6+ (或使用內建的 Maven Wrapper)

### 安裝與執行

1. **Clone 專案**
```bash
git clone https://github.com/vic90580/metro-station-system.git
cd metro-station-system
```

2. **執行應用程式**
```bash
# 使用 Maven Wrapper (推薦)
./mvnw spring-boot:run

# 或使用本地 Maven
mvn spring-boot:run
```

3. **開啟瀏覽器**
- 管理後台: http://localhost:8080
- 公開回饋頁面: http://localhost:8080/feedback.html
- H2 資料庫控制台: http://localhost:8080/h2-console

### H2 資料庫連線資訊
- **JDBC URL**: `jdbc:h2:mem:metrostation`
- **Username**: `sa`
- **Password**: (空白)

## 📁 專案結構

```
metro-station-system/
├── src/
│   ├── main/
│   │   ├── java/com/metro/
│   │   │   ├── controller/          # REST API 控制器
│   │   │   │   ├── FeedbackController.java
│   │   │   │   └── StationController.java
│   │   │   ├── model/               # 實體類別
│   │   │   │   ├── Feedback.java
│   │   │   │   └── Station.java
│   │   │   ├── repository/          # 資料存取層
│   │   │   │   ├── FeedbackRepository.java
│   │   │   │   └── StationRepository.java
│   │   │   ├── service/             # 服務層
│   │   │   │   ├── FeedbackService.java
│   │   │   │   └── StationService.java
│   │   │   └── StationApplication.java
│   │   └── resources/
│   │       ├── static/              # 前端資源
│   │       │   ├── css/
│   │       │   │   ├── style.css
│   │       │   │   └── feedback-public.css
│   │       │   ├── js/
│   │       │   │   ├── app.js
│   │       │   │   └── feedback-public.js
│   │       │   ├── index.html       # 管理後台
│   │       │   └── feedback.html    # 公開前台
│   │       ├── application.yml      # 應用程式設定
│   │       └── data.sql            # 初始資料
│   └── test/                        # 測試檔案
├── pom.xml                          # Maven 設定
└── README.md
```

## 🔌 API 端點

### 站點管理
- `GET /api/stations` - 取得所有站點
- `GET /api/stations/{id}` - 取得特定站點
- `POST /api/stations` - 建立新站點
- `PUT /api/stations/{id}` - 更新站點
- `DELETE /api/stations/{id}` - 刪除站點

### 回饋管理
- `GET /api/feedbacks` - 取得所有回饋
- `GET /api/feedbacks/{id}` - 取得特定回饋
- `POST /api/feedbacks` - 建立新回饋
- `DELETE /api/feedbacks/{id}` - 刪除回饋
- `GET /api/feedbacks/statistics` - 取得統計資料
- `GET /api/feedbacks/station/{stationId}` - 依站點查詢
- `GET /api/feedbacks/category/{category}` - 依類別查詢
- `GET /api/feedbacks/rating/{rating}` - 依評分查詢

## 📊 資料庫結構

### Station (站點)
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | Long | 主鍵 |
| name | String | 站點名稱 |
| code | String | 站點代碼 |
| line | String | 路線 (RED/ORANGE) |
| createdAt | LocalDateTime | 建立時間 |

### Feedback (回饋)
| 欄位 | 型別 | 說明 |
|------|------|------|
| id | Long | 主鍵 |
| station_id | Long | 站點外鍵 |
| passengerName | String | 乘客姓名 |
| category | String | 類別 (建議/抱怨/讚美/其他) |
| content | String | 回饋內容 |
| rating | Integer | 評分 (1-5) |
| createdAt | LocalDateTime | 建立時間 |

## 🎯 使用範例

### 提交回饋 (API)
```bash
curl -X POST http://localhost:8080/api/feedbacks \
  -H "Content-Type: application/json" \
  -d '{
    "station": {"id": 1},
    "passengerName": "王小明",
    "category": "建議",
    "content": "希望能增加更多座位",
    "rating": 4
  }'
```

### 查詢統計資料
```bash
curl http://localhost:8080/api/feedbacks/statistics
```

## 🚀 部署建議

### 生產環境設定
1. 將 H2 資料庫改為 PostgreSQL 或 MySQL
2. 設定環境變數管理敏感資訊
3. 啟用 HTTPS
4. 設定 CORS 政策
5. 加入身份驗證機制

### Docker 部署
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/*.jar app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
```

## 🧪 測試

```bash
# 執行所有測試
./mvnw test

# 執行特定測試
./mvnw test -Dtest=StationServiceTest
```

## 📝 開發筆記

### 已知問題
- H2 資料庫為記憶體模式,重啟後資料會遺失
- 目前無身份驗證機制,建議生產環境加入

### 未來改進
- [ ] 加入管理員登入功能
- [ ] 回饋回覆功能
- [ ] 郵件通知
- [ ] 圖片上傳
- [ ] 匯出報表 (Excel/PDF)
- [ ] 多語言支援
- [ ] 行動 APP

## 🤝 貢獻

歡迎提交 Issue 或 Pull Request!

## 📄 授權

MIT License

## 👨‍💻 作者

**Bob** - Software Engineer

## 🙏 致謝

感謝所有貢獻者和使用者的支持!

---

**專案連結**: https://github.com/vic90580/metro-station-system

如有任何問題,歡迎開 Issue 討論! 🎉