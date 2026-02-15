/**
 * Main Application
 * Initializes all modules and handles backend connection
 */

class App {
    constructor() {
        this.isBackendConnected = false;
        
        // DOM elements
        this.connectionErrorEl = document.getElementById('connection-error');
        this.mainContentEl = document.getElementById('main-content');
        this.retryBtn = document.getElementById('retry-connection');
        
        this.init();
    }
    
    async init() {
        // Event listener for retry button
        this.retryBtn.addEventListener('click', () => this.checkBackendConnection());
        
        // Check backend connection with a small delay
        setTimeout(() => {
            this.checkBackendConnection();
        }, 500);
    }
    
    async checkBackendConnection() {
        try {
            await api.healthCheck();
            this.isBackendConnected = true;
            this.showMainContent();
            this.initializeModules();
        } catch (error) {
            this.isBackendConnected = false;
            this.showConnectionError();
            console.error('Backend connection error:', error);
        }
    }
    
    showMainContent() {
        this.connectionErrorEl.classList.add('hidden');
        this.mainContentEl.style.display = 'block';
    }
    
    showConnectionError() {
        this.connectionErrorEl.classList.remove('hidden');
        this.mainContentEl.style.display = 'none';
    }
    
    initializeModules() {
        // Initialize all modules
        watchlist = new Watchlist();
        currencyConverter = new CurrencyConverter();
        newsFeed = new NewsFeed();
        
        console.log('✓ All modules initialized');
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
});
