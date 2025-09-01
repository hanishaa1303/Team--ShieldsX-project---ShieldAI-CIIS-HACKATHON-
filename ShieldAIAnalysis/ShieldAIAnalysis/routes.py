from flask import Blueprint, render_template, request, jsonify, session, redirect, url_for
from auth import login_required
from models import User, Threat, Report
from app import db, threat_model, data_processor
from datetime import datetime
import logging
import json

main_bp = Blueprint('main', __name__)
logger = logging.getLogger(__name__)

@main_bp.route('/')
def home():
    return render_template('homepage.html')

@main_bp.route('/dashboard')
@login_required
def dashboard():
    """Main dashboard with overview statistics"""
    try:
        stats = data_processor.get_dashboard_stats()
        
        # Get user-specific data
        user = User.query.get(session['user_id'])
        user_threats = Threat.query.filter_by(detected_by=user.id).count()
        
        return render_template('dashboard.html', 
                             stats=stats, 
                             user_threats=user_threats)
    except Exception as e:
        logger.error(f"Dashboard error: {e}")
        return render_template('dashboard.html', stats={}, user_threats=0)

@main_bp.route('/analytics')
@login_required
def analytics():
    """Analytics page with detailed charts and insights"""
    try:
        analytics_data = data_processor.get_analytics_data()
        return render_template('analytics.html', analytics=analytics_data)
    except Exception as e:
        logger.error(f"Analytics error: {e}")
        return render_template('analytics.html', analytics={})

@main_bp.route('/threat-management')
@login_required
def threat_management():
    """Threat management page"""
    try:
        # Get threats from database
        threats = Threat.query.order_by(Threat.created_at.desc()).limit(50).all()
        
        # Calculate statistics
        total_threats = Threat.query.count()
        active_threats = Threat.query.filter_by(status='active').count()
        high_severity = Threat.query.filter_by(severity='high').count()
        
        stats = {
            'total': total_threats,
            'active': active_threats,
            'high_severity': high_severity,
            'resolved': Threat.query.filter_by(status='resolved').count()
        }
        
        return render_template('threat_management.html', threats=threats, stats=stats)
    except Exception as e:
        logger.error(f"Threat management error: {e}")
        return render_template('threat_management.html', threats=[], stats={})

@main_bp.route('/reports')
@login_required
def reports():
    """Reports page"""
    try:
        user_reports = Report.query.filter_by(created_by=session['user_id']).order_by(Report.created_at.desc()).all()
        all_reports = Report.query.order_by(Report.created_at.desc()).limit(20).all()
        
        return render_template('reports.html', user_reports=user_reports, all_reports=all_reports)
    except Exception as e:
        logger.error(f"Reports error: {e}")
        return render_template('reports.html', user_reports=[], all_reports=[])

@main_bp.route('/settings')
@login_required
def settings():
    """Settings page"""
    user = User.query.get(session['user_id'])
    model_status = threat_model.get_model_status()
    
    return render_template('settings.html', user=user, model_status=model_status)

@main_bp.route('/users')
@login_required
def users():
    """User management page (admin only)"""
    current_user = User.query.get(session['user_id'])
    
    if current_user.role != 'admin':
        return redirect(url_for('main.dashboard'))
    
    users_list = User.query.order_by(User.created_at.desc()).all()
    return render_template('users.html', users=users_list)

# API Routes
@main_bp.route('/api/analyze-text', methods=['POST'])
@login_required
def analyze_text():
    """API endpoint to analyze text for threats"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        
        if not text.strip():
            return jsonify({'error': 'Text is required'}), 400
        
        # Analyze text using threat detection model
        result = threat_model.analyze_text(text)
        
        if 'error' in result:
            return jsonify(result), 500
        
        # Save threat if detected
        if result.get('threat_detected', False):
            threat_id = f"THR-{datetime.now().strftime('%Y%m%d%H%M%S')}"
            
            threat = Threat(
                threat_id=threat_id,
                content=text,
                source=data.get('source', 'manual_analysis'),
                platform=data.get('platform', 'unknown'),
                location=data.get('location', ''),
                severity='high' if result.get('confidence', 0) > 0.8 else 'medium',
                threat_categories=json.dumps(result.get('categories', [])),
                confidence_scores=json.dumps([t.get('confidence', 0) for t in result.get('threat_categories', [])]),
                sentiment_score=result.get('sentiment_score', 0),
                sentiment_label=result.get('sentiment_label', 'neutral'),
                detected_by=session['user_id']
            )
            
            db.session.add(threat)
            db.session.commit()
            
            result['threat_id'] = threat_id
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"Text analysis error: {e}")
        return jsonify({'error': 'Analysis failed'}), 500

@main_bp.route('/api/threats/<int:threat_id>/update', methods=['POST'])
@login_required
def update_threat(threat_id):
    """Update threat status or details"""
    try:
        threat = Threat.query.get_or_404(threat_id)
        data = request.get_json()
        
        # Update allowed fields
        if 'status' in data:
            threat.status = data['status']
        if 'severity' in data:
            threat.severity = data['severity']
        if 'reviewed_by' in data:
            threat.reviewed_by = session['user_id']
        
        threat.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Threat updated successfully'})
        
    except Exception as e:
        logger.error(f"Threat update error: {e}")
        return jsonify({'error': 'Update failed'}), 500

@main_bp.route('/api/create-report', methods=['POST'])
@login_required
def create_report():
    """Create a new report"""
    try:
        data = request.get_json()
        
        report_id = f"RPT-{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        report = Report(
            report_id=report_id,
            title=data.get('title', ''),
            description=data.get('description', ''),
            report_type=data.get('report_type', 'general'),
            priority=data.get('priority', 'medium'),
            created_by=session['user_id'],
            start_date=datetime.strptime(data.get('start_date'), '%Y-%m-%d').date() if data.get('start_date') else None,
            end_date=datetime.strptime(data.get('end_date'), '%Y-%m-%d').date() if data.get('end_date') else None,
            parameters=json.dumps(data.get('parameters', {}))
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({'success': True, 'report_id': report_id})
        
    except Exception as e:
        logger.error(f"Report creation error: {e}")
        return jsonify({'error': 'Report creation failed'}), 500

@main_bp.route('/api/dashboard-stats')
@login_required
def get_dashboard_stats():
    """Get dashboard statistics via API"""
    try:
        stats = data_processor.get_dashboard_stats()
        return jsonify(stats)
    except Exception as e:
        logger.error(f"Dashboard stats error: {e}")
        return jsonify({'error': 'Failed to load stats'}), 500

@main_bp.route('/api/train-model', methods=['POST'])
@login_required
def train_model():
    """Train or retrain the threat detection model"""
    current_user = User.query.get(session['user_id'])
    
    if current_user.role != 'admin':
        return jsonify({'error': 'Unauthorized'}), 403
    
    try:
        result = threat_model.train_model()
        return jsonify(result)
    except Exception as e:
        logger.error(f"Model training error: {e}")
        return jsonify({'error': 'Training failed'}), 500
