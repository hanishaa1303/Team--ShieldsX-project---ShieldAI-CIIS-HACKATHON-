# ShieldAI - AI-Powered Threat Detection Platform

## Overview

ShieldAI is a comprehensive cybersecurity platform that leverages artificial intelligence and machine learning to detect, analyze, and manage security threats in real-time. The platform provides a web-based interface for security analysts and administrators to monitor threats, generate reports, and collaborate on threat response activities. Built with Flask and featuring a machine learning-powered threat detection engine, ShieldAI offers automated threat classification, sentiment analysis, and comprehensive dashboard analytics for enterprise security operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Web Framework Architecture
The application uses Flask as the primary web framework with a modular blueprint-based architecture. The main application is split into logical components including authentication (`auth.py`), main routes (`routes.py`), and specialized threat detection modules. This separation provides clear boundaries between different functional areas and enables easier maintenance and testing.

### Database Architecture
The system utilizes SQLAlchemy ORM with support for multiple database backends through environment configuration. The default setup uses SQLite for development with easy migration to PostgreSQL for production. The database schema includes three core models: User (authentication and role management), Threat (threat data and analysis results), and Report (analytics and reporting functionality). The schema supports role-based access control with fields for user departments, permissions, and activity tracking.

### Machine Learning Integration
The threat detection engine is built around a scikit-learn pipeline combining TF-IDF vectorization with Random Forest classification. The system includes a dedicated TextPreprocessor class that handles text cleaning, tokenization, lemmatization, and stop word removal using NLTK. The ThreatDetectionModel supports multi-label classification for threat categories and includes sentiment analysis capabilities using TextBlob. The model can be retrained with new data and supports confidence scoring for prediction reliability.

### Authentication and Authorization
User authentication is implemented using Flask sessions with password hashing via Werkzeug's security utilities. The system supports role-based access control with multiple user roles (admin, analyst) and department-based organization. Session management includes automatic logout and secure session configuration with environment-based secret keys.

### Frontend Architecture
The frontend uses Bootstrap with a dark theme optimized for security operations. The template system is built on Jinja2 with a base template providing consistent navigation and styling. Interactive features are implemented using vanilla JavaScript with Chart.js for data visualization. The interface includes real-time dashboard updates, threat management tables, analytics charts, and modal-based forms for data entry.

### Data Processing Pipeline
The DataProcessor class handles all data operations including sample data generation, statistical calculations, and analytics preparation. It provides methods for dashboard statistics, trend analysis, and report generation. The system includes built-in data validation and error handling to ensure data integrity throughout the processing pipeline.

## External Dependencies

### Core Framework Dependencies
- **Flask**: Web framework for the main application server
- **Flask-SQLAlchemy**: ORM integration for database operations
- **Werkzeug**: Security utilities for password hashing and WSGI middleware

### Machine Learning Stack
- **scikit-learn**: Machine learning algorithms and model pipeline
- **pandas**: Data manipulation and analysis
- **numpy**: Numerical computing for data processing
- **nltk**: Natural language processing for text preprocessing
- **textblob**: Sentiment analysis and text processing

### Frontend Technologies
- **Bootstrap**: CSS framework for responsive UI components
- **Chart.js**: JavaScript charting library for data visualization
- **Font Awesome**: Icon library for UI elements

### Development and Deployment
- **Python 3.x**: Core runtime environment
- **SQLite/PostgreSQL**: Database backends (configurable via environment)

### Optional Production Dependencies
The system is designed to support additional integrations for production deployments including external threat intelligence feeds, SIEM system connectors, and cloud-based machine learning services for enhanced threat detection capabilities.