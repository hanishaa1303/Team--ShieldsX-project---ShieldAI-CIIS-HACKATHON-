// Dashboard JavaScript functionality

let dashboardCharts = {};

function initializeDashboard(data) {
    initializeCharts(data);
    initializeRealTimeUpdates();
    initializeTextAnalysis();
    setupEventListeners();
}

function initializeCharts(data) {
    // Category Chart
    if (data.categories && Object.keys(data.categories).length > 0) {
        initializeCategoryChart(data.categories);
    }
    
    // Platform Chart
    if (data.platforms && Object.keys(data.platforms).length > 0) {
        initializePlatformChart(data.platforms);
    }
}

function initializeCategoryChart(categories) {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;
    
    const labels = Object.keys(categories);
    const values = Object.values(categories);
    const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
        '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
    ];
    
    dashboardCharts.categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#1a1a1a'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#e6edf3',
                        padding: 20
                    }
                }
            }
        }
    });
}

function initializePlatformChart(platforms) {
    const ctx = document.getElementById('platformChart');
    if (!ctx) return;
    
    const labels = Object.keys(platforms);
    const values = Object.values(platforms);
    
    dashboardCharts.platformChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Threats',
                data: values,
                backgroundColor: '#36A2EB',
                borderColor: '#1a1a1a',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#e6edf3'
                    },
                    grid: {
                        color: '#30363d'
                    }
                },
                x: {
                    ticks: {
                        color: '#e6edf3'
                    },
                    grid: {
                        color: '#30363d'
                    }
                }
            }
        }
    });
}

function initializeRealTimeUpdates() {
    // Refresh dashboard data every 30 seconds
    setInterval(refreshDashboardStats, 30000);
}

function refreshDashboardStats() {
    fetch('/api/dashboard-stats')
        .then(response => response.json())
        .then(data => {
            updateStatCards(data);
            updateRecentActivity(data.recent_activity || []);
        })
        .catch(error => {
            console.error('Error refreshing dashboard stats:', error);
        });
}

function updateStatCards(data) {
    const elements = {
        totalThreats: document.getElementById('totalThreats'),
        activeThreats: document.getElementById('activeThreats'),
        highRiskThreats: document.getElementById('highRiskThreats')
    };
    
    if (elements.totalThreats) {
        elements.totalThreats.textContent = data.total_threats || 0;
    }
    if (elements.activeThreats) {
        elements.activeThreats.textContent = data.active_threats || 0;
    }
    if (elements.highRiskThreats) {
        elements.highRiskThreats.textContent = data.high_risk_threats || 0;
    }
}

function updateRecentActivity(activities) {
    const tbody = document.querySelector('#recentActivity');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (activities.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">No recent activity available</td>
            </tr>
        `;
        return;
    }
    
    activities.forEach(activity => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><code>${activity.id}</code></td>
            <td class="text-truncate" style="max-width: 200px;">${activity.content}</td>
            <td><span class="badge bg-secondary">${activity.platform}</span></td>
            <td><span class="badge bg-info">${activity.category}</span></td>
            <td>
                <span class="badge ${getRiskLevelClass(activity.risk_level)}">
                    ${activity.risk_level}
                </span>
            </td>
            <td class="text-muted">${activity.timestamp}</td>
        `;
        tbody.appendChild(row);
    });
}

function getRiskLevelClass(riskLevel) {
    switch (riskLevel?.toLowerCase()) {
        case 'high':
            return 'bg-danger';
        case 'medium':
            return 'bg-warning';
        case 'low':
            return 'bg-success';
        default:
            return 'bg-secondary';
    }
}

function initializeTextAnalysis() {
    const form = document.getElementById('analyzeForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        analyzeText();
    });
}

function analyzeText() {
    const textInput = document.getElementById('analyzeText');
    const sourceInput = document.getElementById('analyzeSource');
    const platformInput = document.getElementById('analyzePlatform');
    const resultDiv = document.getElementById('analysisResult');
    const resultContent = document.getElementById('resultContent');
    
    const text = textInput.value.trim();
    if (!text) {
        showAlert('Please enter text to analyze', 'warning');
        return;
    }
    
    // Show loading state
    resultContent.innerHTML = `
        <div class="text-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Analyzing...</span>
            </div>
            <p class="mt-2">Analyzing text for threats...</p>
        </div>
    `;
    resultDiv.style.display = 'block';
    
    const data = {
        text: text,
        source: sourceInput.value || 'manual_analysis',
        platform: platformInput.value || 'unknown'
    };
    
    fetch('/api/analyze-text', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        displayAnalysisResult(result);
    })
    .catch(error => {
        console.error('Error analyzing text:', error);
        resultContent.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Error analyzing text. Please try again.
            </div>
        `;
    });
}

function displayAnalysisResult(result) {
    const resultContent = document.getElementById('resultContent');
    
    if (result.error) {
        resultContent.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <i class="fas fa-exclamation-triangle me-2"></i>
                ${result.error}
            </div>
        `;
        return;
    }
    
    const threatDetected = result.threat_detected;
    const categories = result.categories || [];
    const confidence = result.confidence || 0;
    const sentiment = result.sentiment_label || 'neutral';
    const sentimentScore = result.sentiment_score || 0;
    
    let html = `
        <div class="row">
            <div class="col-md-6">
                <h6>Threat Detection</h6>
                <span class="badge ${threatDetected ? 'bg-danger' : 'bg-success'} fs-6">
                    ${threatDetected ? 'THREAT DETECTED' : 'NO THREAT DETECTED'}
                </span>
            </div>
            <div class="col-md-6">
                <h6>Confidence</h6>
                <div class="progress mb-2">
                    <div class="progress-bar ${confidence > 0.7 ? 'bg-danger' : confidence > 0.4 ? 'bg-warning' : 'bg-success'}" 
                         style="width: ${confidence * 100}%"></div>
                </div>
                <small class="text-muted">${(confidence * 100).toFixed(1)}%</small>
            </div>
        </div>
    `;
    
    if (categories.length > 0) {
        html += `
            <div class="mt-3">
                <h6>Detected Categories</h6>
                <div class="d-flex flex-wrap gap-1">
                    ${categories.map(cat => `<span class="badge bg-warning">${cat}</span>`).join('')}
                </div>
            </div>
        `;
    }
    
    html += `
        <div class="mt-3">
            <div class="row">
                <div class="col-md-6">
                    <h6>Sentiment Analysis</h6>
                    <span class="badge ${getSentimentClass(sentiment)}">${sentiment.toUpperCase()}</span>
                    <small class="text-muted d-block">Score: ${sentimentScore.toFixed(2)}</small>
                </div>
                <div class="col-md-6">
                    <h6>Threat ID</h6>
                    ${result.threat_id ? `<code>${result.threat_id}</code>` : '<span class="text-muted">Not saved</span>'}
                </div>
            </div>
        </div>
    `;
    
    if (threatDetected) {
        html += `
            <div class="mt-3">
                <div class="alert alert-warning" role="alert">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    This content has been flagged as a potential threat and saved to the system for further review.
                </div>
            </div>
        `;
    }
    
    resultContent.innerHTML = html;
}

function getSentimentClass(sentiment) {
    switch (sentiment?.toLowerCase()) {
        case 'positive':
            return 'bg-success';
        case 'negative':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

function setupEventListeners() {
    // Refresh button
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            this.innerHTML = '<i class="fas fa-spin fa-sync-alt me-1"></i>Refreshing...';
            this.disabled = true;
            
            refreshDashboardStats();
            
            setTimeout(() => {
                this.innerHTML = '<i class="fas fa-sync-alt me-1"></i>Refresh';
                this.disabled = false;
            }, 2000);
        });
    }
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const container = document.querySelector('.container-fluid');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Export functions for global use
window.dashboardFunctions = {
    initializeDashboard,
    refreshDashboardStats,
    analyzeText,
    showAlert
};
