from app import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    full_name = db.Column(db.String(100))
    role = db.Column(db.String(20), default='analyst')
    department = db.Column(db.String(50))
    phone = db.Column(db.String(20))
    status = db.Column(db.String(20), default='active')
    last_login = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    created_threats = db.relationship('Threat', foreign_keys='Threat.detected_by', backref='detector', lazy='dynamic')
    created_reports = db.relationship('Report', foreign_keys='Report.created_by', backref='creator', lazy='dynamic')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def __repr__(self):
        return f'<User {self.username}>'

class Threat(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    threat_id = db.Column(db.String(50), unique=True, nullable=False)
    content = db.Column(db.Text, nullable=False)
    source = db.Column(db.String(100))
    platform = db.Column(db.String(50))
    location = db.Column(db.String(100))
    severity = db.Column(db.String(20), default='medium')
    status = db.Column(db.String(20), default='active')
    threat_categories = db.Column(db.Text)  # JSON string
    confidence_scores = db.Column(db.Text)  # JSON string
    sentiment_score = db.Column(db.Float)
    sentiment_label = db.Column(db.String(20))
    detected_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    reviewed_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    reviewer = db.relationship('User', foreign_keys=[reviewed_by], backref='reviewed_threats')
    
    def __repr__(self):
        return f'<Threat {self.threat_id}>'

class Report(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    report_id = db.Column(db.String(50), unique=True, nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    report_type = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default='draft')
    priority = db.Column(db.String(20), default='medium')
    assigned_to = db.Column(db.Integer, db.ForeignKey('user.id'))
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    file_path = db.Column(db.String(255))
    report_metadata = db.Column(db.Text)  # JSON string
    start_date = db.Column(db.Date)
    end_date = db.Column(db.Date)
    parameters = db.Column(db.Text)  # JSON string
    results = db.Column(db.Text)  # JSON string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    assignee = db.relationship('User', foreign_keys=[assigned_to], backref='assigned_reports')
    
    def __repr__(self):
        return f'<Report {self.report_id}>'
