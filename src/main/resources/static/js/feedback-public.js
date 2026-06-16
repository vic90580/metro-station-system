// API 基礎 URL
const API_URL = '/api/stations';
const FEEDBACK_API_URL = '/api/feedbacks';

// 頁面載入時執行
document.addEventListener('DOMContentLoaded', function() {
    loadStations();
    setupFormSubmit();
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
        populateStationSelect(stations);
    } catch (error) {
        console.error('載入車站錯誤:', error);
        showAlert('載入車站資料失敗,請重新整理頁面', 'danger');
    }
}

/**
 * 填充車站選單
 */
function populateStationSelect(stations) {
    const select = document.getElementById('stationSelect');
    const defaultOption = '<option value="">請選擇車站</option>';
    
    // 按照路線分組
    const redLineStations = stations.filter(s => s.line === '紅線');
    const orangeLineStations = stations.filter(s => s.line === '橘線');
    
    let options = '';
    
    if (redLineStations.length > 0) {
        options += '<optgroup label="🔴 紅線">';
        redLineStations.forEach(station => {
            options += `<option value="${station.id}">${escapeHtml(station.code)} - ${escapeHtml(station.name)}</option>`;
        });
        options += '</optgroup>';
    }
    
    if (orangeLineStations.length > 0) {
        options += '<optgroup label="🟠 橘線">';
        orangeLineStations.forEach(station => {
            options += `<option value="${station.id}">${escapeHtml(station.code)} - ${escapeHtml(station.name)}</option>`;
        });
        options += '</optgroup>';
    }
    
    select.innerHTML = defaultOption + options;
}

/**
 * 設定表單提交事件
 */
function setupFormSubmit() {
    const form = document.getElementById('feedbackForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // 驗證評分是否已選擇
        const selectedRating = document.querySelector('input[name="rating"]:checked');
        if (!selectedRating) {
            showAlert('請選擇滿意度評分', 'warning');
            return;
        }
        
        // 取得表單資料
        const feedback = {
            station: {
                id: parseInt(document.getElementById('stationSelect').value)
            },
            passengerName: document.getElementById('passengerName').value.trim(),
            category: document.getElementById('category').value,
            content: document.getElementById('content').value.trim(),
            rating: parseInt(selectedRating.value)
        };
        
        // 顯示載入狀態
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> 提交中...';
        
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
            
            // 提交成功
            showThankYouMessage();
            form.reset();
            
        } catch (error) {
            console.error('提交回饋錯誤:', error);
            showAlert(error.message || '提交回饋失敗,請稍後再試', 'danger');
            
            // 恢復按鈕狀態
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    });
}

/**
 * 顯示感謝訊息
 */
function showThankYouMessage() {
    const formCard = document.querySelector('.feedback-form-card');
    const thankYouCard = document.getElementById('thankYouMessage');
    
    // 隱藏表單,顯示感謝訊息
    formCard.style.display = 'none';
    thankYouCard.style.display = 'block';
    
    // 滾動到頂部
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
    
    // 播放成功音效(可選)
    playSuccessSound();
}

/**
 * 播放成功音效
 */
function playSuccessSound() {
    // 使用 Web Audio API 播放簡單的成功音效
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        // 如果音效播放失敗,靜默處理
        console.log('音效播放失敗:', error);
    }
}

/**
 * 顯示提示訊息
 */
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.style.minWidth = '300px';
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
 * 跳脫 HTML 特殊字元
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 評分按鈕互動效果
 */
document.addEventListener('DOMContentLoaded', function() {
    const ratingButtons = document.querySelectorAll('.rating-btn');
    
    ratingButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 移除所有按鈕的選中效果
            ratingButtons.forEach(btn => {
                btn.classList.remove('selected');
            });
            
            // 添加選中效果
            this.classList.add('selected');
            
            // 添加動畫效果
            this.style.animation = 'none';
            setTimeout(() => {
                this.style.animation = 'bounceIn 0.5s ease-out';
            }, 10);
        });
    });
});

/**
 * 表單驗證增強
 */
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('feedbackForm');
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                this.classList.add('is-invalid');
            } else {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        });
        
        input.addEventListener('input', function() {
            if (this.value.trim() !== '') {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        });
    });
});

/**
 * 字數統計
 */
document.addEventListener('DOMContentLoaded', function() {
    const contentTextarea = document.getElementById('content');
    const formText = contentTextarea.nextElementSibling;
    
    if (contentTextarea && formText) {
        const originalText = formText.textContent;
        
        contentTextarea.addEventListener('input', function() {
            const length = this.value.length;
            const maxLength = 500;
            
            if (length > 0) {
                formText.textContent = `${originalText} (已輸入 ${length} 字${length > maxLength ? ',超過建議長度' : ''})`;
                
                if (length > maxLength) {
                    formText.classList.add('text-warning');
                } else {
                    formText.classList.remove('text-warning');
                }
            } else {
                formText.textContent = originalText;
                formText.classList.remove('text-warning');
            }
        });
    }
});

/**
 * 自動儲存草稿(使用 localStorage)
 */
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('feedbackForm');
    const DRAFT_KEY = 'feedback_draft';
    
    // 載入草稿
    function loadDraft() {
        try {
            const draft = localStorage.getItem(DRAFT_KEY);
            if (draft) {
                const data = JSON.parse(draft);
                
                if (data.passengerName) document.getElementById('passengerName').value = data.passengerName;
                if (data.stationId) document.getElementById('stationSelect').value = data.stationId;
                if (data.category) document.getElementById('category').value = data.category;
                if (data.content) document.getElementById('content').value = data.content;
                if (data.rating) {
                    const ratingInput = document.getElementById(`rating${data.rating}`);
                    if (ratingInput) ratingInput.checked = true;
                }
                
                showAlert('已載入上次未完成的草稿', 'info');
            }
        } catch (error) {
            console.error('載入草稿失敗:', error);
        }
    }
    
    // 儲存草稿
    function saveDraft() {
        try {
            const data = {
                passengerName: document.getElementById('passengerName').value,
                stationId: document.getElementById('stationSelect').value,
                category: document.getElementById('category').value,
                content: document.getElementById('content').value,
                rating: document.querySelector('input[name="rating"]:checked')?.value || null,
                timestamp: new Date().toISOString()
            };
            
            localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('儲存草稿失敗:', error);
        }
    }
    
    // 清除草稿
    function clearDraft() {
        try {
            localStorage.removeItem(DRAFT_KEY);
        } catch (error) {
            console.error('清除草稿失敗:', error);
        }
    }
    
    // 載入草稿
    setTimeout(loadDraft, 1000);
    
    // 自動儲存草稿
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('change', saveDraft);
        input.addEventListener('input', debounce(saveDraft, 1000));
    });
    
    // 提交成功後清除草稿
    form.addEventListener('submit', function() {
        setTimeout(clearDraft, 1000);
    });
});

/**
 * 防抖函數
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Made with Bob
