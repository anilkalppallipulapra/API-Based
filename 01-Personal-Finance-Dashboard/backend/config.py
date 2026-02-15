"""
Configuration management for Personal Finance Dashboard
Loads environment variables and provides configuration settings
"""

import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class Config:
    """Application configuration class"""
    
    # API Keys
    ALPHA_VANTAGE_API_KEY = os.getenv('ALPHA_VANTAGE_API_KEY', '')
    EXCHANGE_RATE_API_KEY = os.getenv('EXCHANGE_RATE_API_KEY', '')
    NEWS_API_KEY = os.getenv('NEWS_API_KEY', '')
    
    # API Base URLs
    ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query'
    EXCHANGE_RATE_BASE_URL = 'https://v6.exchangerate-api.com/v6'
    NEWS_API_BASE_URL = 'https://newsapi.org/v2'
    
    # Database
    DATABASE_PATH = 'finance_dashboard.db'
    
    # Flask Settings
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('DEBUG', 'True').lower() == 'true'
    
    # CORS Settings
    CORS_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000', 'http://127.0.0.1:3000', 'http://[::]:3000']
    
    # Cache Settings (in seconds)
    STOCK_CACHE_DURATION = 60  # 1 minute
    CURRENCY_CACHE_DURATION = 3600  # 1 hour
    NEWS_CACHE_DURATION = 1800  # 30 minutes
    
    @staticmethod
    def validate_api_keys():
        """Validate that all required API keys are present"""
        missing_keys = []
        
        if not Config.ALPHA_VANTAGE_API_KEY:
            missing_keys.append('ALPHA_VANTAGE_API_KEY')
        if not Config.EXCHANGE_RATE_API_KEY:
            missing_keys.append('EXCHANGE_RATE_API_KEY')
        if not Config.NEWS_API_KEY:
            missing_keys.append('NEWS_API_KEY')
        
        if missing_keys:
            raise ValueError(
                f"Missing required API keys: {', '.join(missing_keys)}. "
                "Please check your .env file."
            )
        
        return True
