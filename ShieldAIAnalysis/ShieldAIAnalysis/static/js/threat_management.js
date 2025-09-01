// Threat Management JavaScript functionality

let currentThreats = [];
let filteredThreats = [];

function initializeThreatManagement() {
    setupEventListeners();
    initializeFilters();
    loadThreatData();
}

function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(applyFilters, 300));
    }
    
    // Filter selectors
    const filters = ['statusFilter', 'severityFilter', 'platformFilter'];
    filters.forEach(filterId => {
        const element = document.getElementById(filterId);
        if (element) {
            element.addEventListener('change', applyFilters);
        }
    });
    
    // Filter buttons
    const applyBtn = document.getElementById('applyFilters');
    const clearBtn = document.getElementById('clearFilters');
    
    if (applyBtn) {
        applyBtn.addEventListener('click', applyFilters);
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', clearFilters);
    }
    
    // Refresh button
    const refreshBtn = document.getElementById('refreshThreats');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshThreats);
    }
    
    // New threat form
    const newThreatForm = document.getElementById('newThreatForm');
    if (newThreatForm) {
        newThreatForm.addEventListener('submit', handleNewThreatSubmit);
    }
}

function loadThreatData() {
    // Load current threats data from the page
    const table = document.getElementById('threatsTable');
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr[data-threat-id]');
    currentThreats = Array.from(rows).map(row => extractThreatDataFromRow(row));
    filteredThreats = [...currentThreats];
}

function extractThreatDataFromRow(row) {
    const cells = row.cells;
    return {
        id: row.dataset.threatId,
        threat_id: cells[0].textContent.trim(),
        content: cells[1].querySelector('.text-truncate')?.textContent.trim() || '',
        source: cells[2].textContent.trim(),
        platform: cells[3].textContent.trim(),
        severity: cells[4].querySelector('.badge')?.textContent.trim().toLowerCase() || '',
        status: cells[5].querySelector('.badge')?.textContent.trim().toLowerCase().replace(' ', '_') || '',
        created_at: cells[6].textContent.trim(),
        element: row
    };
}

function applyFilters() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('statusFilter')?.value || '';
    const severityFilter = document.getElementById('severityFilter')?.value || '';
    const platformFilter = document.getElementById('platformFilter')?.value || '';
    
    filteredThreats = currentThreats.filter(threat => {
        let matches = true;
        
        // Search term filter
        if (searchTerm) {
            const searchableText = `${threat.content} ${threat.source} ${threat.threat_id}`.toLowerCase();
            matches = matches && searchableText.includes(searchTerm);
        }
        
        // Status filter
        if (statusFilter) {
            matches = matches && threat.status === statusFilter;
        }
        
        // Severity filter
        if (severityFilter) {
            matches = matches && threat.severity === severityFilter;
        }
        
        // Platform filter
        if (platformFilter) {
            const platformText = threat.platform.toLowerCase();
            matches = matches && platformText.includes(platformFilter.toLowerCase());
        }
        
        return matches;
    });
    
    updateThreatTable();
    updateFilterResults();
}

function updateThreatTable() {
    currentThreats.forEach(threat => {
        const isVisible = filteredThreats.some(ft => ft.id === threat.id);
        threat.element.style.display = isVisible ? '' : 'none';
    });
    
    // Show "no results" message if no threats match
    const tbody = document.querySelector('#threatsTable tbody');
    const noResultsRow = tbody.querySelector('.no-results-row');
    
    if (filteredThreats.length === 0 && currentThreats.length > 0) {
        if (!noResultsRow) {
            const row = document.createElement('tr');
            row.className = 'no-results-row';
            row.innerHTML = `
                <td colspan="8" class="text-center text-muted py-4">
                    <i class="fas fa-search me-2"></i>No threats match the current filters
                </td>
            `;
            tbody.appendChild(row);
        }
        noResultsRow.style.display = '';
    } else if (noResultsRow) {
        noResultsRow.style.display = 'none';
    }
}

function updateFilterResults() {
    // Update stats based on filtered results
    const stats = calculateFilteredStats();
    updateStatsCards(stats);
}

function calculateFilteredStats() {
    return {
        total: filteredThreats.length,
        active: filteredThreats.filter(t => t.status === 'active').length,
        high_severity: filteredThreats.filter(t => t.severity === 'high').length,
        resolved: filteredThreats.filter(t => t.status === 'resolved').length
    };
}

function updateStatsCards(stats) {
    // Only update if we have filtered results different from original
    if (filteredThreats.length !== currentThreats.length) {
        // You could update stats cards here to show filtered results
        console.log('Filtered stats:', stats);
    }
}

function clearFilters() {
    // Clear all filter inputs
    document.getElementById('searchInput').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('severityFilter').value = '';
    document.getElementById('platformFilter').value = '';
    
    // Reapply filters (which will show all threats)
    applyFilters();
}

function refreshThreats() {
    const refreshBtn = document.getElementById('refreshThreats');
    if (refreshBtn) {
        refreshBtn.innerHTML = '<i class="fas fa-spin fa-sync-alt me-1"></i>Refreshing...';
        refreshBtn.disabled = true;
    }
    
    // Reload the page to get fresh data
    setTimeout(() => {
        window.location.reload();
    }, 1000);
}

function handleNewThreatSubmit(e) {
    e.preventDefault();
    
    const formData = {
        text: document.getElementById('threatContent').value,
        source: document.getElementById('threatSource').value || 'manual_entry',
        platform: document.getElementById('threatPlatform').value || 'unknown',
        location: document.getElementById('threatLocation').value || ''
    };
    
    if (!formData.text.trim()) {
        showAlert('Please enter threat content to analyze', 'warning');
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spin fa-cog me-2"></i>Analyzing...';
    submitBtn.disabled = true;
    
    fetch('/api/analyze-text', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(result => {
        if (result.error) {
            showAlert('Error analyzing threat: ' + result.error, 'danger');
        } else {
            if (result.threat_detected) {
                showAlert('Threat detected and saved successfully!', 'success');
                // Close modal and refresh data
                bootstrap.Modal.getInstance(document.getElementById('newThreatModal')).hide();
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                showAlert('No threat detected in the provided content', 'info');
            }
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showAlert('Error analyzing threat', 'danger');
    })
    .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function initializeFilters() {
    // Set up advanced filtering options
    setupDateFilters();
    setupBulkActions();
}

function setupDateFilters() {
    // Add date range filtering capability
    const dateFilters = document.createElement('div');
    dateFilters.className = 'col-md-4';
    dateFilters.innerHTML = `
        <div class="input-group">
            <input type="date" class="form-control" id="startDate" placeholder="Start Date">
            <input type="date" class="form-control" id="endDate" placeholder="End Date">
        </div>
    `;
    
    // This would be added to the filters row if needed
}

function setupBulkActions() {
    // Add bulk action capabilities
    const bulkActions = document.createElement('div');
    bulkActions.className = 'mt-3';
    bulkActions.innerHTML = `
        <div class="d-flex align-items-center gap-2">
            <input type="checkbox" class="form-check-input" id="selectAll">
            <label for="selectAll" class="form-check-label">Select All</label>
            <div class="ms-3">
                <select class="form-select form-select-sm" id="bulkAction" style="width: auto;">
                    <option value="">Bulk Actions</option>
                    <option value="mark_reviewed">Mark as Reviewed</option>
                    <option value="mark_resolved">Mark as Resolved</option>
                    <option value="delete">Delete Selected</option>
                </select>
            </div>
            <button class="btn btn-sm btn-primary" id="applyBulkAction">Apply</button>
        </div>
    `;
    
    // This would be added to the table if bulk actions are needed
}

// Utility functions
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
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

function exportThreats(format = 'csv') {
    const exportData = {
        threats: filteredThreats.map(threat => ({
            id: threat.threat_id,
            content: threat.content,
            source: threat.source,
            platform: threat.platform,
            severity: threat.severity,
            status: threat.status,
            created_at: threat.created_at
        })),
        format: format,
        filters: getCurrentFilters()
    };
    
    fetch('/api/threats/export', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(exportData)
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
        a.download = `threats_export_${new Date().toISOString().split('T')[0]}.${format}`;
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
        search: document.getElementById('searchInput')?.value || '',
        status: document.getElementById('statusFilter')?.value || '',
        severity: document.getElementById('severityFilter')?.value || '',
        platform: document.getElementById('platformFilter')?.value || ''
    };
}

// Export functions for global use
window.threatManagementFunctions = {
    initializeThreatManagement,
    applyFilters,
    clearFilters,
    exportThreats,
    showAlert
};
