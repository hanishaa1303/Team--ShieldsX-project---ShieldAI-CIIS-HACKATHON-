import os
import pickle
import logging
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.multioutput import MultiOutputClassifier
from sklearn.metrics import accuracy_score
from textblob import TextBlob
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
import re
from datetime import datetime

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet')

logger = logging.getLogger(__name__)

class TextPreprocessor:
    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
    
    def clean_text(self, text: str) -> str:
        """Clean and preprocess text for analysis"""
        if not isinstance(text, str):
            return ""
        
        # Convert to lowercase
        text = text.lower()
        
        # Remove URLs, mentions, hashtags
        text = re.sub(r'http\S+|www\S+|https\S+|@\w+|#\w+', '', text)
        
        # Remove special characters and digits
        text = re.sub(r'[^a-zA-Z\s]', '', text)
        
        # Tokenize
        tokens = word_tokenize(text)
        
        # Remove stopwords and lemmatize
        tokens = [
            self.lemmatizer.lemmatize(token) 
            for token in tokens 
            if token not in self.stop_words and len(token) > 2
        ]
        
        return ' '.join(tokens)

class ThreatDetectionModel:
    def __init__(self):
        self.preprocessor = TextPreprocessor()
        self.model = None
        self.is_trained = False
        self.model_path = 'threat_model.pkl'
        self.threat_categories = [
            'education', 'communal_hate', 'anti_institution', 'misinformation',
            'separatist', 'innovation', 'normal_news', 'public_service'
        ]
        
        # Try to load existing model
        self.load_model()
    
    def train_model(self, dataset_path: str = None):
        """Train the threat detection model"""
        try:
            logger.info("Starting model training...")
            
            # Use provided dataset or default
            if dataset_path is None:
                dataset_path = 'data/training_data.csv'
            
            if not os.path.exists(dataset_path):
                logger.error(f"Dataset not found at {dataset_path}")
                return {"success": False, "error": "Training dataset not found"}
            
            # Load and prepare data
            df = pd.read_csv(dataset_path)
            
            # Ensure required columns exist
            if 'text' not in df.columns or 'category' not in df.columns:
                logger.error("Dataset must contain 'text' and 'category' columns")
                return {"success": False, "error": "Invalid dataset format"}
            
            df = df.dropna(subset=['text', 'category'])
            
            # Preprocess text
            df['cleaned_text'] = df['text'].apply(self.preprocessor.clean_text)
            
            # Prepare features and labels
            X = df['cleaned_text'].values
            
            # Create multi-label targets
            y = np.zeros((len(df), len(self.threat_categories)))
            for i, category in enumerate(df['category']):
                category = str(category).strip().lower()
                if category in self.threat_categories:
                    y[i, self.threat_categories.index(category)] = 1
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Create and train pipeline
            pipeline = Pipeline([
                ('tfidf', TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
                ('clf', MultiOutputClassifier(RandomForestClassifier(n_estimators=100, random_state=42)))
            ])
            
            pipeline.fit(X_train, y_train)
            
            # Evaluate model
            y_pred = pipeline.predict(X_test)
            accuracy = accuracy_score(y_test, y_pred)
            
            # Save model
            with open(self.model_path, 'wb') as f:
                pickle.dump(pipeline, f)
            
            self.model = pipeline
            self.is_trained = True
            
            logger.info(f"Model training completed with accuracy: {accuracy:.3f}")
            return {"success": True, "accuracy": accuracy}
            
        except Exception as e:
            logger.error(f"Model training failed: {e}")
            return {"success": False, "error": str(e)}
    
    def load_model(self) -> bool:
        """Load pre-trained model"""
        try:
            if os.path.exists(self.model_path):
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                self.is_trained = True
                logger.info("Model loaded successfully")
                return True
            else:
                logger.info("No pre-trained model found")
                return False
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            return False
    
    def analyze_text(self, text: str, confidence_threshold: float = 0.7):
        """Analyze text for threats"""
        if not self.is_trained:
            if not self.load_model():
                # Try to train model if no pre-trained model exists
                train_result = self.train_model()
                if not train_result.get("success", False):
                    return {"error": "Model not available and training failed"}
        
        try:
            # Preprocess text
            cleaned_text = self.preprocessor.clean_text(text)
            
            if not cleaned_text.strip():
                return {
                    "threat_detected": False,
                    "categories": [],
                    "threat_categories": [],
                    "sentiment_score": 0.0,
                    "sentiment_label": "neutral",
                    "confidence": 0.0
                }
            
            # Get predictions
            predictions = self.model.predict([cleaned_text])[0]
            probabilities = None
            
            # Try to get probabilities if available
            try:
                probabilities = self.model.predict_proba([cleaned_text])
                if probabilities:
                    # Extract max probability for each category
                    max_probs = [max(prob[:, 1]) if prob.shape[1] > 1 else prob[0, 0] 
                               for prob in probabilities]
            except:
                # If probabilities not available, use binary predictions
                max_probs = predictions.astype(float)
            
            # Identify detected categories
            detected_categories = []
            threat_predictions = []
            
            for i, (category, pred, prob) in enumerate(zip(self.threat_categories, predictions, max_probs if probabilities else predictions)):
                if pred == 1 and prob >= confidence_threshold:
                    detected_categories.append(category)
                    threat_predictions.append({
                        "category": category,
                        "confidence": float(prob)
                    })
            
            # Sentiment analysis
            blob = TextBlob(text)
            sentiment_score = blob.sentiment.polarity
            
            if sentiment_score > 0.1:
                sentiment_label = "positive"
            elif sentiment_score < -0.1:
                sentiment_label = "negative"
            else:
                sentiment_label = "neutral"
            
            # Overall confidence
            overall_confidence = max(max_probs) if max_probs else 0.0
            
            return {
                "threat_detected": len(threat_predictions) > 0,
                "categories": detected_categories,
                "threat_categories": threat_predictions,
                "sentiment_score": float(sentiment_score),
                "sentiment_label": sentiment_label,
                "confidence": float(overall_confidence)
            }
            
        except Exception as e:
            logger.error(f"Text analysis failed: {e}")
            return {"error": f"Analysis failed: {str(e)}"}
    
    def get_model_status(self):
        """Get current model status"""
        return {
            "is_trained": self.is_trained,
            "model_exists": os.path.exists(self.model_path),
            "categories": self.threat_categories
        }
