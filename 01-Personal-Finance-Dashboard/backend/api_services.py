"""
External API integration services
Handles communication with Alpha Vantage, ExchangeRate API, and NewsAPI
"""

import requests
import json
from typing import Dict, Any, List, Optional
from datetime import datetime

from config import Config
from database import DatabaseManager


class APIService:
    """Base class for API services with caching support"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
    
    def get_cached_or_fetch(
        self,
        cache_key: str,
        fetch_function,
        cache_duration: int
    ) -> Dict[str, Any]:
        """Get data from cache or fetch from API"""
        
        # Try to get from cache
        cached = self.db.get_cached_data(cache_key)
        
        if cached and not cached.is_expired(cache_duration):
            return json.loads(cached.data)
        
        # Fetch fresh data
        data = fetch_function()
        
        # Cache it
        if data and not data.get('error'):
            self.db.set_cached_data(cache_key, data)
        
        return data


class StockService(APIService):
    """Service for stock market data using Alpha Vantage API"""
    
    def get_quote(self, symbol: str) -> Dict[str, Any]:
        """Get real-time stock quote"""
        
        cache_key = f"stock_{symbol}"
        
        def fetch():
            try:
                url = Config.ALPHA_VANTAGE_BASE_URL
                params = {
                    'function': 'GLOBAL_QUOTE',
                    'symbol': symbol,
                    'apikey': Config.ALPHA_VANTAGE_API_KEY
                }
                
                response = requests.get(url, params=params, timeout=10)
                response.raise_for_status()
                
                data = response.json()
                
                # Check for API errors
                if 'Error Message' in data:
                    return {'error': 'Invalid symbol or API error'}
                
                if 'Note' in data:
                    return {'error': 'API rate limit reached. Please try again later.'}
                
                if 'Global Quote' not in data or not data['Global Quote']:
                    return {'error': 'No data available for this symbol'}
                
                quote = data['Global Quote']
                
                return {
                    'symbol': symbol.upper(),
                    'price': float(quote.get('05. price', 0)),
                    'change': float(quote.get('09. change', 0)),
                    'change_percent': quote.get('10. change percent', '0%').replace('%', ''),
                    'volume': int(float(quote.get('06. volume', 0))),
                    'latest_trading_day': quote.get('07. latest trading day', ''),
                    'previous_close': float(quote.get('08. previous close', 0))
                }
            
            except requests.RequestException as e:
                return {'error': f'Network error: {str(e)}'}
            except (KeyError, ValueError) as e:
                return {'error': f'Data parsing error: {str(e)}'}
        
        return self.get_cached_or_fetch(cache_key, fetch, Config.STOCK_CACHE_DURATION)
    
    def get_multiple_quotes(self, symbols: List[str]) -> List[Dict[str, Any]]:
        """Get quotes for multiple symbols"""
        return [self.get_quote(symbol) for symbol in symbols]


class CurrencyService(APIService):
    """Service for currency exchange rates using ExchangeRate API"""
    
    def get_exchange_rate(self, from_currency: str, to_currency: str) -> Dict[str, Any]:
        """Get exchange rate between two currencies"""
        
        cache_key = f"currency_{from_currency}_{to_currency}"
        
        def fetch():
            try:
                url = f"{Config.EXCHANGE_RATE_BASE_URL}/{Config.EXCHANGE_RATE_API_KEY}/pair/{from_currency}/{to_currency}"
                
                response = requests.get(url, timeout=10)
                response.raise_for_status()
                
                data = response.json()
                
                if data.get('result') != 'success':
                    return {'error': 'Invalid currency code or API error'}
                
                return {
                    'from': from_currency.upper(),
                    'to': to_currency.upper(),
                    'rate': float(data.get('conversion_rate', 0)),
                    'last_update': data.get('time_last_update_utc', ''),
                }
            
            except requests.RequestException as e:
                return {'error': f'Network error: {str(e)}'}
            except (KeyError, ValueError) as e:
                return {'error': f'Data parsing error: {str(e)}'}
        
        return self.get_cached_or_fetch(cache_key, fetch, Config.CURRENCY_CACHE_DURATION)
    
    def convert(self, amount: float, from_currency: str, to_currency: str) -> Dict[str, Any]:
        """Convert amount from one currency to another"""
        
        rate_data = self.get_exchange_rate(from_currency, to_currency)
        
        if 'error' in rate_data:
            return rate_data
        
        converted_amount = amount * rate_data['rate']
        
        return {
            **rate_data,
            'amount': amount,
            'converted_amount': round(converted_amount, 2)
        }
    
    def get_supported_currencies(self) -> List[str]:
        """Get list of commonly supported currencies"""
        return [
            'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY',
            'INR', 'MXN', 'BRL', 'ZAR', 'NZD', 'SGD', 'HKD', 'SEK',
            'NOK', 'DKK', 'PLN', 'THB', 'IDR', 'MYR', 'PHP', 'CZK'
        ]


class NewsService(APIService):
    """Service for financial news using NewsAPI"""
    
    def get_financial_news(self, query: str = 'stock market', page_size: int = 10) -> Dict[str, Any]:
        """Get latest financial news"""
        
        cache_key = f"news_{query}_{page_size}"
        
        def fetch():
            try:
                url = f"{Config.NEWS_API_BASE_URL}/everything"
                params = {
                    'q': query,
                    'language': 'en',
                    'sortBy': 'publishedAt',
                    'pageSize': page_size,
                    'apiKey': Config.NEWS_API_KEY
                }
                
                response = requests.get(url, params=params, timeout=10)
                response.raise_for_status()
                
                data = response.json()
                
                if data.get('status') != 'ok':
                    return {'error': data.get('message', 'API error')}
                
                articles = []
                for article in data.get('articles', []):
                    articles.append({
                        'title': article.get('title', 'No title'),
                        'description': article.get('description', ''),
                        'url': article.get('url', ''),
                        'source': article.get('source', {}).get('name', 'Unknown'),
                        'published_at': article.get('publishedAt', ''),
                        'image_url': article.get('urlToImage', '')
                    })
                
                return {
                    'total_results': data.get('totalResults', 0),
                    'articles': articles
                }
            
            except requests.RequestException as e:
                return {'error': f'Network error: {str(e)}'}
            except (KeyError, ValueError) as e:
                return {'error': f'Data parsing error: {str(e)}'}
        
        return self.get_cached_or_fetch(cache_key, fetch, Config.NEWS_CACHE_DURATION)
    
    def get_top_headlines(self, category: str = 'business', page_size: int = 10) -> Dict[str, Any]:
        """Get top business headlines"""
        
        cache_key = f"headlines_{category}_{page_size}"
        
        def fetch():
            try:
                url = f"{Config.NEWS_API_BASE_URL}/top-headlines"
                params = {
                    'category': category,
                    'language': 'en',
                    'pageSize': page_size,
                    'apiKey': Config.NEWS_API_KEY
                }
                
                response = requests.get(url, params=params, timeout=10)
                response.raise_for_status()
                
                data = response.json()
                
                if data.get('status') != 'ok':
                    return {'error': data.get('message', 'API error')}
                
                articles = []
                for article in data.get('articles', []):
                    articles.append({
                        'title': article.get('title', 'No title'),
                        'description': article.get('description', ''),
                        'url': article.get('url', ''),
                        'source': article.get('source', {}).get('name', 'Unknown'),
                        'published_at': article.get('publishedAt', ''),
                        'image_url': article.get('urlToImage', '')
                    })
                
                return {
                    'total_results': data.get('totalResults', 0),
                    'articles': articles
                }
            
            except requests.RequestException as e:
                return {'error': f'Network error: {str(e)}'}
            except (KeyError, ValueError) as e:
                return {'error': f'Data parsing error: {str(e)}'}
        
        return self.get_cached_or_fetch(cache_key, fetch, Config.NEWS_CACHE_DURATION)
