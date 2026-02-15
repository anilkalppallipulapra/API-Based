/**
 * News Feed Module
 * Handles financial news feed functionality
 */

class NewsFeed {
    constructor() {
        this.news = [];
        
        // DOM elements
        this.refreshBtn = document.getElementById('refresh-news');
        this.loadingEl = document.getElementById('news-loading');
        this.errorEl = document.getElementById('news-error');
        this.listEl = document.getElementById('news-list');
        
        this.init();
    }
    
    init() {
        // Event listeners
        this.refreshBtn.addEventListener('click', () => this.loadNews());
        
        // Load initial data
        this.loadNews();
    }
    
    async loadNews() {
        try {
            this.setLoading(true);
            this.hideError();
            
            const response = await api.getTopHeadlines('business', 10);
            
            if (response.success) {
                this.news = response.data.articles;
                this.render();
            }
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.setLoading(false);
        }
    }
    
    render() {
        if (this.news.length === 0) {
            this.listEl.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V7m2 13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path>
                    </svg>
                    <p>No news available</p>
                </div>
            `;
            this.listEl.classList.remove('hidden');
            return;
        }
        
        this.listEl.innerHTML = this.news.map(article => {
            const hasImage = article.image_url && article.image_url.trim() !== '';
            
            return `
                <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="news-item">
                    ${hasImage ? `<img src="${article.image_url}" alt="" class="news-image" onerror="this.style.display='none'">` : ''}
                    <div class="news-content">
                        <h3 class="news-title">${this.escapeHtml(article.title)}</h3>
                        ${article.description ? `<p class="news-description">${this.escapeHtml(article.description)}</p>` : ''}
                        <div class="news-meta">
                            <span class="news-source">${this.escapeHtml(article.source)}</span>
                            <span class="news-time">
                                ${this.formatDate(article.published_at)}
                                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                    <polyline points="15 3 21 3 21 9"></polyline>
                                    <line x1="10" y1="14" x2="21" y2="3"></line>
                                </svg>
                            </span>
                        </div>
                    </div>
                </a>
            `;
        }).join('');
        
        this.listEl.classList.remove('hidden');
    }
    
    setLoading(loading) {
        if (loading) {
            this.loadingEl.classList.remove('hidden');
            this.listEl.classList.add('hidden');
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
    
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 60) {
            return `${diffMins}m ago`;
        } else if (diffHours < 24) {
            return `${diffHours}h ago`;
        } else if (diffDays < 7) {
            return `${diffDays}d ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize news feed (will be called from app.js)
let newsFeed;
