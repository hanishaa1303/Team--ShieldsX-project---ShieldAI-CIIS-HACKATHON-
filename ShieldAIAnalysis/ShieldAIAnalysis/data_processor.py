import pandas as pd
import numpy as np
import os
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any

logger = logging.getLogger(__name__)

class DataProcessor:
    def __init__(self):
        self.data_path = 'data/training_data.csv'
        self.ensure_data_exists()
    
    def ensure_data_exists(self):
        """Ensure training data exists, create sample if not"""
        if not os.path.exists('data'):
            os.makedirs('data')
        
        if not os.path.exists(self.data_path):
            self.create_sample_data()
    
    def create_sample_data(self):
        """Create sample training data for demonstration"""
        logger.info("Creating sample training data...")
        
        sample_data = {
            'id': list(range(1, 41)),
            'text': [
                # Education
                "New university opens with advanced research facilities",
                "Student scholarship program launched for underprivileged",
                "Online learning platform gains popularity among students",
                "Educational technology revolution in rural schools",
                "Teacher training program shows promising results",
                
                # Normal News
                "Weather forecast predicts mild temperatures this week",
                "Local sports team wins championship after tough season",
                "New restaurant opens downtown with innovative menu",
                "City council approves new park development project",
                "Traffic improvements reduce commute times significantly",
                
                # Public Service
                "Emergency services respond quickly to natural disaster",
                "Public transportation system receives major upgrade",
                "Healthcare workers honored for outstanding service",
                "Fire department launches community safety program",
                "Police community outreach program builds trust",
                
                # Innovation
                "Breakthrough in renewable energy technology announced",
                "AI research leads to medical diagnosis improvements",
                "Startup develops revolutionary waste management solution",
                "Tech company creates jobs in local community",
                "Scientific discovery could change climate research",
                
                # Communal Hate (examples of what to detect)
                "Hate speech targeting religious minorities spreads online",
                "Discriminatory content against ethnic communities rises",
                "Social media posts incite violence between groups",
                "Inflammatory rhetoric divides community along racial lines",
                "Extremist groups promote intolerance and division",
                
                # Anti-Institution
                "Conspiracy theories undermine trust in government",
                "False claims about election integrity spread rapidly",
                "Misinformation about public health measures circulates",
                "Anti-vaccination rhetoric creates public health risks",
                "Extremist content targets democratic institutions",
                
                # Misinformation
                "False news stories mislead public about current events",
                "Doctored images spread incorrect information online",
                "Fake statistics manipulate public opinion on issues",
                "Misleading headlines distort factual reporting",
                "Fabricated quotes attributed to public figures",
                
                # Separatist
                "Extremist groups promote territorial independence illegally",
                "Violent separatist movements threaten national unity",
                "Radical factions call for armed resistance",
                "Anti-government militias recruit new members",
                "Seditious content encourages civil disobedience"
            ],
            'category': [
                'education', 'education', 'education', 'education', 'education',
                'normal_news', 'normal_news', 'normal_news', 'normal_news', 'normal_news',
                'public_service', 'public_service', 'public_service', 'public_service', 'public_service',
                'innovation', 'innovation', 'innovation', 'innovation', 'innovation',
                'communal_hate', 'communal_hate', 'communal_hate', 'communal_hate', 'communal_hate',
                'anti_institution', 'anti_institution', 'anti_institution', 'anti_institution', 'anti_institution',
                'misinformation', 'misinformation', 'misinformation', 'misinformation', 'misinformation',
                'separatist', 'separatist', 'separatist', 'separatist', 'separatist'
            ],
            'platform': np.random.choice(['twitter', 'facebook', 'instagram', 'telegram', 'whatsapp'], 40),
            'region': np.random.choice(['north', 'south', 'east', 'west', 'central'], 40),
            'risk_keywords_count': np.random.randint(0, 5, 40),
            'follower_count': np.random.randint(100, 50000, 40),
            'timestamp': [
                (datetime.now() - timedelta(days=np.random.randint(0, 365))).strftime('%Y-%m-%d %H:%M:%S')
                for _ in range(40)
            ]
        }
        
        df = pd.DataFrame(sample_data)
        df.to_csv(self.data_path, index=False)
        logger.info(f"Sample data created at {self.data_path}")
    
    def load_data(self) -> pd.DataFrame:
        """Load training data"""
        try:
            if os.path.exists(self.data_path):
                return pd.read_csv(self.data_path)
            else:
                self.create_sample_data()
                return pd.read_csv(self.data_path)
        except Exception as e:
            logger.error(f"Error loading data: {e}")
            return pd.DataFrame()
    
    def get_dashboard_stats(self) -> Dict[str, Any]:
        """Get statistics for dashboard"""
        df = self.load_data()
        
        if df.empty:
            return {
                'total_threats': 0,
                'active_threats': 0,
                'platforms': {},
                'regions': {},
                'categories': {},
                'recent_activity': []
            }
        
        # Calculate threat levels based on risk keywords
        high_risk = df[df['risk_keywords_count'] > 2] if 'risk_keywords_count' in df.columns else df.head(0)
        
        return {
            'total_threats': len(df),
            'active_threats': len(high_risk),
            'high_risk_threats': len(high_risk),
            'platforms': df['platform'].value_counts().to_dict() if 'platform' in df.columns else {},
            'regions': df['region'].value_counts().to_dict() if 'region' in df.columns else {},
            'categories': df['category'].value_counts().to_dict() if 'category' in df.columns else {},
            'recent_activity': self.get_recent_activity(df)
        }
    
    def get_recent_activity(self, df: pd.DataFrame, limit: int = 10) -> List[Dict]:
        """Get recent threat activity"""
        if df.empty or 'timestamp' not in df.columns:
            return []
        
        try:
            # Convert timestamp to datetime
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            recent = df.sort_values('timestamp', ascending=False).head(limit)
            
            activity = []
            for _, row in recent.iterrows():
                activity.append({
                    'id': f"THR-{row.get('id', 'UNK'):03d}",
                    'content': row.get('text', '')[:100] + "..." if len(str(row.get('text', ''))) > 100 else row.get('text', ''),
                    'platform': row.get('platform', 'unknown'),
                    'category': row.get('category', 'unknown'),
                    'risk_level': 'High' if row.get('risk_keywords_count', 0) > 2 else 'Medium',
                    'timestamp': row['timestamp'].strftime('%Y-%m-%d %H:%M')
                })
            
            return activity
        except Exception as e:
            logger.error(f"Error getting recent activity: {e}")
            return []
    
    def get_analytics_data(self) -> Dict[str, Any]:
        """Get data for analytics page"""
        df = self.load_data()
        
        if df.empty:
            return {
                'platform_distribution': {},
                'category_trends': {},
                'regional_analysis': {},
                'risk_distribution': {},
                'timeline_data': {}
            }
        
        try:
            return {
                'platform_distribution': df['platform'].value_counts().to_dict() if 'platform' in df.columns else {},
                'category_trends': df['category'].value_counts().to_dict() if 'category' in df.columns else {},
                'regional_analysis': df['region'].value_counts().to_dict() if 'region' in df.columns else {},
                'risk_distribution': self.calculate_risk_distribution(df),
                'timeline_data': self.get_timeline_data(df)
            }
        except Exception as e:
            logger.error(f"Error getting analytics data: {e}")
            return {}
    
    def calculate_risk_distribution(self, df: pd.DataFrame) -> Dict[str, int]:
        """Calculate risk level distribution"""
        if 'risk_keywords_count' not in df.columns:
            return {'High': 0, 'Medium': 0, 'Low': 0}
        
        high_risk = len(df[df['risk_keywords_count'] > 2])
        medium_risk = len(df[(df['risk_keywords_count'] >= 1) & (df['risk_keywords_count'] <= 2)])
        low_risk = len(df[df['risk_keywords_count'] == 0])
        
        return {
            'High': high_risk,
            'Medium': medium_risk,
            'Low': low_risk
        }
    
    def get_timeline_data(self, df: pd.DataFrame) -> Dict[str, List]:
        """Get timeline data for charts"""
        if df.empty or 'timestamp' not in df.columns:
            return {'dates': [], 'counts': []}
        
        try:
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            df['date'] = df['timestamp'].dt.date
            
            timeline = df.groupby('date').size().reset_index(name='count')
            timeline = timeline.sort_values('date').tail(30)  # Last 30 days
            
            return {
                'dates': [str(date) for date in timeline['date'].tolist()],
                'counts': timeline['count'].tolist()
            }
        except Exception as e:
            logger.error(f"Error getting timeline data: {e}")
            return {'dates': [], 'counts': []}
