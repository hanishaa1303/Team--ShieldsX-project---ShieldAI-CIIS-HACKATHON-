// Analytics JavaScript functionality

let analyticsCharts = {};

function initializeAnalytics(data) {
    initializeAnalyticsCharts(data);
    setupAnalyticsEventListeners();
    initializeDataTables();
}

function initializeAnalyticsCharts(data) {
    initializeTimelineChart(data);
    initializeRiskChart(data);
    initializeRegionalChart(data);
    initializeCategoryTrendsChart(data);
}

function initializeTimelineChart(data) {
    const ctx = document.getElementById('timelineChart');
    if (!ctx) return;
    
    // Generate sample timeline data if not available
    const timelineData = data.timeline_data || generateSampleTimelineData();
    
    analyticsCharts.timelineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: timelineData.dates || [],
            datasets: [
                {
                    label: 'Threats Detected',
                    data: timelineData.counts || [],
                    borderColor: '#FF6384',
                    backgroundColor: 'rgba(255, 99, 132, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'High Risk',
                    data: timelineData.high_risk || [],
                    borderColor: '#FF9F40',
                    backgroundColor: 'rgba(255, 159, 64, 0.1)',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#e6edf3'
                    }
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

function initializeRiskChart(data) {
    const ctx = document.getElementById('riskChart');
    if (!ctx) return;
    
    const riskData = data.risk_distribution || { High: 25, Medium: 45, Low: 30 };
    
    analyticsCharts.riskChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(riskData),
            datasets: [{
                data: Object.values(riskData),
                backgroundColor: ['#DC3545', '#FFC107', '#28A745'],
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
                        padding: 15
                    }
                }
            }
        }
    });
}

function initializeRegionalChart(data) {
    const ctx = document.getElementById('regionalChart');
    if (!ctx) return;
    
    const regionalData = data.regional_analysis || {};
    const labels = Object.keys(regionalData);
    const values = Object.values(regionalData);
    
    analyticsCharts.regionalChart = new Chart(ctx, {
        type: 'horizontalBar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Threats by Region',
                data: values,
                backgroundColor: [
                    '#36A2EB', '#FF6384', '#FFCE56', '#4BC0C0', '#9966FF'
                ].slice(0, labels.length),
                borderWidth: 1,
                borderColor: '#1a1a1a'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    ticks: {
                        color: '#e6edf3'
                    }
                },
                x: {
                    beginAtZero: true,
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

function initializeCategoryTrendsChart(data) {
    const ctx = document.getElementById('categoryTrendsChart');
    if (!ctx) return;
    
    const categoryData = data.category_trends || {};
    const labels = Object.keys(categoryData);
    const values = Object.values(categoryData);
    
    analyticsCharts.categoryTrendsChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Category Distribution',
                data: values,
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                borderColor: '#36A2EB',
                borderWidth: 2,
                pointBackgroundColor: '#36A2EB',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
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
                r: {
                    beginAtZero: true,
                    ticks: {
                        color: '#e6edf3'
                    },
                    grid: {
                        color: '#30363d'
                    },
                    angleLines: {
                        color: '#30363d'
                    },
                    pointLabels: {
                        color: '#e6edf3'
                    }
                }
            }
        }
    });
}

function generateSampleTimelineData() {
    const dates = [];
    const counts = [];
    const highRisk = [];
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
        
        const count = Math.floor(Math.random() * 50) + 10;
        counts.push(count);
        highRisk.push(Math.floor(count * 0.3));
    }
    
    return { dates, counts, high_risk: highRisk };
}

function setupAnalyticsEventListeners() {
    // Time range selector
    const timeRangeSelect = document.getElementById('timeRange');
    if (timeRangeSelect) {
        timeRangeSelect.addEventListener('change', function() {
            updateChartsForTimeRange(this.value);
        });
    }
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            filterAnalyticsTable(this.value);
        });
    }
}

function updateChartsForTimeRange(days) {
    console.log(`Updating charts for ${days} days`);
    
    // In a real application, you would fetch new data based on the time range
    // For now, we'll just update the timeline chart with sample data
    
    if (analyticsCharts.timelineChart) {
        const newData = generateTimelineDataForDays(parseInt(days));
        analyticsCharts.timelineChart.data.labels = newData.dates;
        analyticsCharts.timelineChart.data.datasets[0].data = newData.counts;
        analyticsCharts.timelineChart.data.datasets[1].data = newData.high_risk;
        analyticsCharts.timelineChart.update();
    }
}

function generateTimelineDataForDays(days) {
    const dates = [];
    const counts = [];
    const highRisk = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
        
        const count = Math.floor(Math.random() * 50) + 10;
        counts.push(count);
        highRisk.push(Math.floor(count * 0.3));
    }
    
    return { dates, counts, high_risk: highRisk };
}

function filterAnalyticsTable(searchTerm) {
    const table = document.getElementById('analyticsTable');
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    const term = searchTerm.toLowerCase();
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(term) ? '' : 'none';
    });
}

function initializeDataTables() {
    // Add sorting functionality to the analytics table
    const table = document.getElementById('analyticsTable');
    if (!table) return;
    
    const headers = table.querySelectorAll('th[data-sortable]');
    headers.forEach(header => {
        header.style.cursor = 'pointer';
        header.addEventListener('click', function() {
            sortTable(table, this);
        });
    });
}

function sortTable(table, header) {
    const columnIndex = Array.from(header.parentNode.children).indexOf(header);
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    const isAscending = header.classList.contains('sort-asc');
    
    // Remove existing sort classes
    header.parentNode.querySelectorAll('th').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
    });
    
    // Add new sort class
    header.classList.add(isAscending ? 'sort-desc' : 'sort-asc');
    
    // Sort rows
    rows.sort((a, b) => {
        const aValue = a.cells[columnIndex].textContent.trim();
        const bValue = b.cells[columnIndex].textContent.trim();
        
        // Try to parse as numbers
        const aNum = parseFloat(aValue.replace(/[^\d.-]/g, ''));
        const bNum = parseFloat(bValue.replace(/[^\d.-]/g, ''));
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return isAscending ? bNum - aNum : aNum - bNum;
        } else {
            return isAscending ? 
                bValue.localeCompare(aValue) : 
                aValue.localeCompare(bValue);
        }
    });
    
    // Reorder rows in DOM
    rows.forEach(row => tbody.appendChild(row));
}

function exportAnalytics(format, startDate, endDate) {
    console.log(`Exporting analytics in ${format} format from ${startDate} to ${endDate}`);
    
    // In a real application, this would trigger a server-side export
    const data = {
        format: format,
        start_date: startDate,
        end_date: endDate,
        filters: getCurrentFilters()
    };
    
    fetch('/api/analytics/export', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (response.ok) {
            return response.blob();
        }
        throw new Error('Export failed');
    })
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics_export.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    })
    .catch(error => {
        console.error('Export error:', error);
        showAlert('Export failed. Please try again.', 'danger');
    });
}

function getCurrentFilters() {
    return {
        time_range: document.getElementById('timeRange')?.value || '30',
        search_term: document.getElementById('searchInput')?.value || ''
    };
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
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Export functions for global use
window.analyticsFunctions = {
    initializeAnalytics,
    updateChartsForTimeRange,
    exportAnalytics,
    showAlert
};
