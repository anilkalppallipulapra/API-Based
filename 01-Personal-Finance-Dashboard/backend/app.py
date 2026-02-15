"""
Flask REST API for Personal Finance Dashboard
Main application entry point with all API endpoints
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

from config import Config
from database import DatabaseManager
from api_services import StockService, CurrencyService, NewsService


# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS
CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

# Initialize services
db_manager = DatabaseManager()
stock_service = StockService(db_manager)
currency_service = CurrencyService(db_manager)
news_service = NewsService(db_manager)


# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Personal Finance Dashboard API is running'
    })


# Watchlist endpoints
@app.route('/api/watchlist', methods=['GET'])
def get_watchlist():
    """Get all watchlist items with current prices"""
    try:
        items = db_manager.get_all_watchlist_items()
        
        # Get current prices for all items
        watchlist_data = []
        for item in items:
            quote = stock_service.get_quote(item.symbol)
            
            watchlist_data.append({
                **item.to_dict(),
                'quote': quote
            })
        
        return jsonify({
            'success': True,
            'data': watchlist_data
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/watchlist', methods=['POST'])
def add_to_watchlist():
    """Add item to watchlist"""
    try:
        data = request.get_json()
        
        if not data or 'symbol' not in data:
            return jsonify({
                'success': False,
                'error': 'Symbol is required'
            }), 400
        
        symbol = data['symbol']
        item_type = data.get('type', 'stock')
        
        # Verify symbol exists by getting a quote
        quote = stock_service.get_quote(symbol)
        if 'error' in quote:
            return jsonify({
                'success': False,
                'error': quote['error']
            }), 400
        
        # Add to database
        item = db_manager.add_watchlist_item(symbol, item_type)
        
        return jsonify({
            'success': True,
            'data': {
                **item.to_dict(),
                'quote': quote
            }
        }), 201
    
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/watchlist/<symbol>', methods=['DELETE'])
def remove_from_watchlist(symbol):
    """Remove item from watchlist"""
    try:
        deleted = db_manager.remove_watchlist_item(symbol)
        
        if not deleted:
            return jsonify({
                'success': False,
                'error': 'Symbol not found in watchlist'
            }), 404
        
        return jsonify({
            'success': True,
            'message': f'{symbol} removed from watchlist'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Stock endpoints
@app.route('/api/stocks/quote/<symbol>', methods=['GET'])
def get_stock_quote(symbol):
    """Get real-time stock quote"""
    try:
        quote = stock_service.get_quote(symbol)
        
        if 'error' in quote:
            return jsonify({
                'success': False,
                'error': quote['error']
            }), 400
        
        return jsonify({
            'success': True,
            'data': quote
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Currency endpoints
@app.route('/api/currency/rate', methods=['GET'])
def get_exchange_rate():
    """Get exchange rate between two currencies"""
    try:
        from_currency = request.args.get('from', 'USD')
        to_currency = request.args.get('to', 'EUR')
        
        rate_data = currency_service.get_exchange_rate(from_currency, to_currency)
        
        if 'error' in rate_data:
            return jsonify({
                'success': False,
                'error': rate_data['error']
            }), 400
        
        return jsonify({
            'success': True,
            'data': rate_data
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/currency/convert', methods=['POST'])
def convert_currency():
    """Convert amount from one currency to another"""
    try:
        data = request.get_json()
        
        if not data or 'amount' not in data or 'from' not in data or 'to' not in data:
            return jsonify({
                'success': False,
                'error': 'amount, from, and to are required'
            }), 400
        
        amount = float(data['amount'])
        from_currency = data['from']
        to_currency = data['to']
        
        result = currency_service.convert(amount, from_currency, to_currency)
        
        if 'error' in result:
            return jsonify({
                'success': False,
                'error': result['error']
            }), 400
        
        return jsonify({
            'success': True,
            'data': result
        })
    
    except ValueError:
        return jsonify({
            'success': False,
            'error': 'Invalid amount'
        }), 400
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/currency/list', methods=['GET'])
def get_supported_currencies():
    """Get list of supported currencies"""
    try:
        currencies = currency_service.get_supported_currencies()
        
        return jsonify({
            'success': True,
            'data': currencies
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# News endpoints
@app.route('/api/news/financial', methods=['GET'])
def get_financial_news():
    """Get latest financial news"""
    try:
        query = request.args.get('query', 'stock market')
        page_size = int(request.args.get('pageSize', 10))
        
        news_data = news_service.get_financial_news(query, page_size)
        
        if 'error' in news_data:
            return jsonify({
                'success': False,
                'error': news_data['error']
            }), 400
        
        return jsonify({
            'success': True,
            'data': news_data
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/news/headlines', methods=['GET'])
def get_top_headlines():
    """Get top business headlines"""
    try:
        category = request.args.get('category', 'business')
        page_size = int(request.args.get('pageSize', 10))
        
        news_data = news_service.get_top_headlines(category, page_size)
        
        if 'error' in news_data:
            return jsonify({
                'success': False,
                'error': news_data['error']
            }), 400
        
        return jsonify({
            'success': True,
            'data': news_data
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Cache management endpoints
@app.route('/api/cache/clear', methods=['POST'])
def clear_cache():
    """Clear all cached data"""
    try:
        db_manager.clear_cache()
        
        return jsonify({
            'success': True,
            'message': 'Cache cleared successfully'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Error handlers
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    # Validate API keys before starting
    try:
        Config.validate_api_keys()
        print("✓ All API keys validated successfully")
    except ValueError as e:
        print(f"✗ API Key Error: {e}")
        print("\nPlease create a .env file with your API keys:")
        print("ALPHA_VANTAGE_API_KEY=your_key_here")
        print("EXCHANGE_RATE_API_KEY=your_key_here")
        print("NEWS_API_KEY=your_key_here")
        exit(1)
    
    print("\n🚀 Starting Personal Finance Dashboard API...")
    print(f"📊 Server running on http://localhost:5000")
    print(f"💾 Database: {Config.DATABASE_PATH}")
    print("\nPress CTRL+C to stop\n")
    
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=Config.DEBUG
    )
