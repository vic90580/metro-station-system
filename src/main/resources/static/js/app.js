// API 基礎 URL
const API_URL = '/api/stations';
const FEEDBACK_API_URL = '/api/feedbacks';

// 頁面載入時執行
document.addEventListener('DOMContentLoaded', function() {
    loadStations();
    setupFormSubmit();
    loadFeedbacks();
    loadFeedbackStatistics();
    setupFeedbackFormSubmit();
});

/**
 * 載入所有車站
 */
async function loadStations() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('載入車站失敗');
        }
        const stations = await response.json();
        displayStations(stations);
        populateFeedbackStationSelect(stations);
    } catch (error) {
        console.error('載入車站錯誤:', error);
        showError('載入車站資料失敗，請重新整理頁面');
    }
}

/**
 * 顯示車站列表
 */
function displayStations(stations) {
    const tbody = document.getElementById('stationList');
    
    if (stations.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">
                    <i class="bi bi-inbox"></i> 目前沒有車站資料
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = stations.map(station => `
        <tr>
            <td><strong>${escapeHtml(station.code)}</strong></td>
            <td>${escapeHtml(station.name)}</td>
            <td>
                <span class="badge ${station.line === '紅線' ? 'bg-danger' : 'bg-warning text-dark'}">
                    ${escapeHtml(station.line)}
                </span>
            </td>
            <td>${formatDateTime(station.createdAt)}</td>
            <td class="text-center">
                <button class="btn btn-sm btn-outline-danger" onclick="deleteStation(${station.id}, '${escapeHtml(station.name)}')">
                    <i class="bi bi-trash"></i> 刪除
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * 設定表單提交事件
 */
function setupFormSubmit() {
    const form = document.getElementById('stationForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const station = {
            code: document.getElementById('code').value.trim(),
            name: document.getElementById('name').value.trim(),
            line: document.getElementById('line').value
        };
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(station)
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || '新增車站失敗');
            }
            
            // 成功後重置表單並重新載入列表
            form.reset();
            showSuccess('車站新增成功！');
            loadStations();
        } catch (error) {
            console.error('新增車站錯誤:', error);
            showError(error.message || '新增車站失敗，請檢查輸入資料');
        }
    });
}

/**
 * 刪除車站
 */
async function deleteStation(id, name) {
    if (!confirm(`確定要刪除車站「${name}」嗎？`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || '刪除車站失敗');
        }
        
        showSuccess('車站刪除成功！');
        loadStations();
    } catch (error) {
        console.error('刪除車站錯誤:', error);
        showError(error.message || '刪除車站失敗');
    }
}

/**
 * 格式化日期時間
 */
function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * 跳脫 HTML 特殊字元
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 顯示成功訊息
 */
function showSuccess(message) {
    showAlert(message, 'success');
}

/**
 * 顯示錯誤訊息
 */
function showError(message) {
    showAlert(message, 'danger');
}

/**
 * 顯示提示訊息
 */
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // 3 秒後自動移除
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

/**
 * 填充回饋表單的車站選單
 */
function populateFeedbackStationSelect(stations) {
    const select = document.getElementById('feedbackStation');
    const defaultOption = '<option value="">請選擇車站</option>';
    
    const options = stations.map(station =>
        `<option value="${station.id}">${escapeHtml(station.code)} - ${escapeHtml(station.name)} (${escapeHtml(station.line)})</option>`
    ).join('');
    
    select.innerHTML = defaultOption + options;
}

// Made with Bob


/**
 * 載入所有回饋
 */
async function loadFeedbacks() {
    try {
        const response = await fetch(FEEDBACK_API_URL);
        if (!response.ok) {
            throw new Error('載入回饋失敗');
        }
        const feedbacks = await response.json();
        displayFeedbacks(feedbacks);
    } catch (error) {
        console.error('載入回饋錯誤:', error);
        document.getElementById('feedbackList').innerHTML = `
            <div class="alert alert-danger">
                載入回饋資料失敗，請重新整理頁面
            </div>
        `;
    }
}

/**
 * 顯示回饋列表
 */
function displayFeedbacks(feedbacks) {
    const container = document.getElementById('feedbackList');
    
    if (feedbacks.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted py-3">
                <i class="bi bi-inbox"></i> 目前沒有回饋資料
            </div>
        `;
        return;
    }
    
    container.innerHTML = feedbacks.slice(0, 10).map(feedback => `
        <div class="feedback-item card mb-3">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <h6 class="mb-1">
                            <i class="bi bi-person-circle"></i> ${escapeHtml(feedback.passengerName)}
                            <span class="badge bg-secondary ms-2">${escapeHtml(feedback.station.name)}</span>
                        </h6>
                        <small class="text-muted">
                            <i class="bi bi-clock"></i> ${formatDateTime(feedback.createdAt)}
                        </small>
                    </div>
                    <div class="text-end">
                        <span class="badge ${getCategoryBadgeClass(feedback.category)}">
                            ${escapeHtml(feedback.category)}
                        </span>
                        <div class="mt-1">
                            ${generateStarRating(feedback.rating)}
                        </div>
                    </div>
                </div>
                <p class="mb-2">${escapeHtml(feedback.content)}</p>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteFeedback(${feedback.id})">
                    <i class="bi bi-trash"></i> 刪除
                </button>
            </div>
        </div>
    `).join('');
}

/**
 * 載入回饋統計
 */
async function loadFeedbackStatistics() {
    try {
        const response = await fetch(`${FEEDBACK_API_URL}/statistics`);
        if (!response.ok) {
            throw new Error('載入統計失敗');
        }
        const stats = await response.json();
        displayFeedbackStatistics(stats);
    } catch (error) {
        console.error('載入統計錯誤:', error);
    }
}

/**
 * 顯示回饋統計
 */
function displayFeedbackStatistics(stats) {
    document.getElementById('totalFeedbacks').textContent = stats.totalFeedbacks || 0;
    document.getElementById('facilityIssues').textContent = stats.categoryStats['設施問題'] || 0;
    document.getElementById('serviceQuality').textContent = stats.categoryStats['服務品質'] || 0;
    document.getElementById('cleanlinessIssues').textContent = stats.categoryStats['清潔衛生'] || 0;
}

/**
 * 設定回饋表單提交事件
 */
function setupFeedbackFormSubmit() {
    const form = document.getElementById('feedbackForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const selectedRating = document.querySelector('input[name="rating"]:checked');
        if (!selectedRating) {
            showError('請選擇滿意度評分');
            return;
        }
        
        const feedback = {
            station: {
                id: parseInt(document.getElementById('feedbackStation').value)
            },
            passengerName: document.getElementById('passengerName').value.trim(),
            category: document.getElementById('category').value,
            content: document.getElementById('content').value.trim(),
            rating: parseInt(selectedRating.value)
        };
        
        try {
            const response = await fetch(FEEDBACK_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(feedback)
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || '提交回饋失敗');
            }
            
            // 成功後重置表單並重新載入列表
            form.reset();
            showSuccess('回饋提交成功!感謝您的寶貴意見');
            loadFeedbacks();
            loadFeedbackStatistics();
        } catch (error) {
            console.error('提交回饋錯誤:', error);
            showError(error.message || '提交回饋失敗，請檢查輸入資料');
        }
    });
}

/**
 * 刪除回饋
 */
async function deleteFeedback(id) {
    if (!confirm('確定要刪除此回饋嗎?')) {
        return;
    }
    
    try {
        const response = await fetch(`${FEEDBACK_API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || '刪除回饋失敗');
        }
        
        showSuccess('回饋刪除成功!');
        loadFeedbacks();
        loadFeedbackStatistics();
    } catch (error) {
        console.error('刪除回饋錯誤:', error);
        showError(error.message || '刪除回饋失敗');
    }
}

/**
 * 產生星星評分顯示
 */
function generateStarRating(rating) {
    const fullStars = '⭐'.repeat(rating);
    const emptyStars = '☆'.repeat(5 - rating);
    return `<span class="text-warning">${fullStars}${emptyStars}</span>`;
}

/**
 * 取得分類徽章樣式
 */
function getCategoryBadgeClass(category) {
    const badgeMap = {
        '設施問題': 'bg-danger',
        '服務品質': 'bg-success',
        '清潔衛生': 'bg-info',
        '安全問題': 'bg-warning text-dark',
        '其他建議': 'bg-secondary'
    };
    return badgeMap[category] || 'bg-secondary';
}

// Made with Bob
