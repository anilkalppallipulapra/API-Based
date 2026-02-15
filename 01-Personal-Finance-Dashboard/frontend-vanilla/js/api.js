/**
 * API Client for Personal Finance Dashboard
 * Handles all communication with the Flask backend
 */

const API_BASE_URL = 'http://localhost:5000/api';

class APIClient {
    /**
     * Make HTTP request to backend
     */
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Request failed');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    
    // Health check
    
    async healthCheck() {
        return this.request('/health');
    }
    
    // Watchlist endpoints
    
    async getWatchlist() {
        return this.request('/watchlist');
    }
    
    async addToWatchlist(symbol, type = 'stock') {
        return this.request('/watchlist', {
            method: 'POST',
            body: JSON.stringify({ symbol, type }),
        });
    }
    
    async removeFromWatchlist(symbol) {
        return this.request(`/watchlist/${symbol}`, {
            method: 'DELETE',
        });
    }
    
    // Stock endpoints
    
    async getStockQuote(symbol) {
        return this.request(`/stocks/quote/${symbol}`);
    }
    
    // Currency endpoints
    
    async getExchangeRate(fromCurrency, toCurrency) {
        return this.request(`/currency/rate?from=${fromCurrency}&to=${toCurrency}`);
    }
    
    async convertCurrency(amount, fromCurrency, toCurrency) {
        return this.request('/currency/convert', {
            method: 'POST',
            body: JSON.stringify({
                amount: parseFloat(amount),
                from: fromCurrency,
                to: toCurrency,
            }),
        });
    }
    
    async getSupportedCurrencies() {
        return this.request('/currency/list');
    }
    
    // News endpoints
    
    async getFinancialNews(query = 'stock market', pageSize = 10) {
        return this.request(`/news/financial?query=${encodeURIComponent(query)}&pageSize=${pageSize}`);
    }
    
    async getTopHeadlines(category = 'business', pageSize = 10) {
        return this.request(`/news/headlines?category=${category}&pageSize=${pageSize}`);
    }
    
    // Cache management
    
    async clearCache() {
        return this.request('/cache/clear', {
            method: 'POST',
        });
    }
}

// Create singleton instance
const api = new APIClient();
