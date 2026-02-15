/**
 * Watchlist Module
 * Handles stock watchlist functionality
 */

class Watchlist {
    constructor() {
        this.watchlist = [];
        this.loading = true;
        
        // DOM elements
        this.form = document.getElementById('add-stock-form');
        this.symbolInput = document.getElementById('stock-symbol');
        this.addBtn = document.getElementById('add-stock-btn');
        this.refreshBtn = document.getElementById('refresh-watchlist');
        this.errorEl = document.getElementById('watchlist-error');
        this.loadingEl = document.getElementById('watchlist-loading');
        this.emptyEl = document.getElementById('watchlist-empty');
        this.tableEl = document.getElementById('watchlist-table');
        this.bodyEl = document.getElementById('watchlist-body');
        
        this.init();
    }
    
    init() {
        // Event listeners
        this.form.addEventListener('submit', (e) => this.handleAdd(e));
        this.refreshBtn.addEventListener('click', () => this.loadWatchlist());
        
        // Load initial data
        this.loadWatchlist();
    }
    
    async loadWatchlist() {
        try {
            this.setLoading(true);
            this.hideError();
            
            const response = await api.getWatchlist();
            
            if (response.success) {
                this.watchlist = response.data;
                this.render();
            }
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.setLoading(false);
        }
    }
    
    async handleAdd(e) {
        e.preventDefault();
        
        const symbol = this.symbolInput.value.trim();
        if (!symbol) return;
        
        try {
            this.addBtn.disabled = true;
            this.addBtn.innerHTML = '<span class="btn-spinner"></span> Adding...';
            this.hideError();
            
            const response = await api.addToWatchlist(symbol.toUpperCase());
            
            if (response.success) {
                this.watchlist.unshift(response.data);
                this.symbolInput.value = '';
                this.render();
            }
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.addBtn.disabled = false;
            this.addBtn.innerHTML = `
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Add
            `;
        }
    }
    
    async handleRemove(symbol) {
        try {
            this.hideError();
            await api.removeFromWatchlist(symbol);
            this.watchlist = this.watchlist.filter(item => item.symbol !== symbol);
            this.render();
        } catch (error) {
            this.showError(error.message);
        }
    }
    
    render() {
        if (this.watchlist.length === 0) {
            this.tableEl.classList.add('hidden');
            this.emptyEl.classList.remove('hidden');
            return;
        }
        
        this.emptyEl.classList.add('hidden');
        this.tableEl.classList.remove('hidden');
        
        this.bodyEl.innerHTML = this.watchlist.map(item => {
            const quote = item.quote;
            const hasError = quote && quote.error;
            const changePercent = quote ? parseFloat(quote.change_percent) : 0;
            const isPositive = changePercent >= 0;
            
            return `
                <tr>
                    <td>
                        <div class="stock-symbol">${item.symbol}</div>
                        ${quote && quote.latest_trading_day ? `<div class="stock-date">${quote.latest_trading_day}</div>` : ''}
                    </td>
                    <td class="text-right">
                        ${hasError 
                            ? '<span class="price-negative">Error</span>' 
                            : `<span class="stock-symbol">${this.formatPrice(quote?.price || 0)}</span>`
                        }
                    </td>
                    <td class="text-right">
                        ${!hasError 
                            ? `<span class="${isPositive ? 'price-positive' : 'price-negative'}">${this.formatPrice(quote?.change || 0)}</span>`
                            : ''
                        }
                    </td>
                    <td class="text-right">
                        ${!hasError 
                            ? `<span class="${isPositive ? 'price-positive' : 'price-negative'}">${this.formatChange(quote?.change_percent || 0)}</span>`
                            : ''
                        }
                    </td>
                    <td class="text-right">
                        <button class="btn-remove" onclick="watchlist.handleRemove('${item.symbol}')" title="Remove from watchlist">
                            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    setLoading(loading) {
        this.loading = loading;
        if (loading) {
            this.loadingEl.classList.remove('hidden');
            this.tableEl.classList.add('hidden');
            this.emptyEl.classList.add('hidden');
        } else {
            this.loadingEl.classList.add('hidden');
        }
    }
    
    showError(message) {
        this.errorEl.textContent = message;
        this.errorEl.classList.remove('hidden');
    }
    
    hideError() {
        this.errorEl.classList.add('hidden');
    }
    
    formatPrice(price) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(price);
    }
    
    formatChange(change) {
        const num = parseFloat(change);
        return num >= 0 ? `+${num.toFixed(2)}%` : `${num.toFixed(2)}%`;
    }
}

// Initialize watchlist (will be called from app.js)
let watchlist;
