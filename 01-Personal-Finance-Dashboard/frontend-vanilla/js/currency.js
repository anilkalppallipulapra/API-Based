/**
 * Currency Converter Module
 * Handles currency conversion functionality
 */

class CurrencyConverter {
    constructor() {
        this.currencies = [
            'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY',
            'INR', 'MXN', 'BRL', 'ZAR', 'NZD', 'SGD', 'HKD', 'SEK',
            'NOK', 'DKK', 'PLN', 'THB', 'IDR', 'MYR', 'PHP', 'CZK'
        ];
        
        // DOM elements
        this.amountInput = document.getElementById('currency-amount');
        this.fromSelect = document.getElementById('currency-from');
        this.toSelect = document.getElementById('currency-to');
        this.convertBtn = document.getElementById('convert-btn');
        this.swapBtn = document.getElementById('swap-currencies-btn');
        this.errorEl = document.getElementById('currency-error');
        this.resultEl = document.getElementById('currency-result');
        this.convertedAmountEl = document.getElementById('converted-amount');
        this.exchangeRateEl = document.getElementById('exchange-rate');
        this.lastUpdateEl = document.getElementById('last-update');
        
        this.init();
    }
    
    init() {
        // Populate currency dropdowns
        this.populateCurrencies();
        
        // Set default values
        this.fromSelect.value = 'USD';
        this.toSelect.value = 'EUR';
        
        // Event listeners
        this.convertBtn.addEventListener('click', () => this.handleConvert());
        this.swapBtn.addEventListener('click', () => this.handleSwap());
        this.amountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleConvert();
        });
        
        // Initial conversion
        this.handleConvert();
    }
    
    populateCurrencies() {
        const options = this.currencies.map(curr => 
            `<option value="${curr}">${curr}</option>`
        ).join('');
        
        this.fromSelect.innerHTML = options;
        this.toSelect.innerHTML = options;
    }
    
    async handleConvert() {
        const amount = parseFloat(this.amountInput.value);
        
        if (!amount || amount <= 0) {
            this.showError('Please enter a valid amount');
            return;
        }
        
        try {
            this.convertBtn.disabled = true;
            this.convertBtn.innerHTML = `
                <span class="btn-spinner"></span>
                Converting...
            `;
            this.hideError();
            this.hideResult();
            
            const fromCurrency = this.fromSelect.value;
            const toCurrency = this.toSelect.value;
            
            const response = await api.convertCurrency(amount, fromCurrency, toCurrency);
            
            if (response.success) {
                this.showResult(response.data);
            }
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.convertBtn.disabled = false;
            this.convertBtn.innerHTML = `
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="23 4 23 10 17 10"></polyline>
                    <polyline points="1 20 1 14 7 14"></polyline>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                </svg>
                Convert
            `;
        }
    }
    
    handleSwap() {
        const fromValue = this.fromSelect.value;
        const toValue = this.toSelect.value;
        
        this.fromSelect.value = toValue;
        this.toSelect.value = fromValue;
        
        this.hideResult();
    }
    
    showResult(data) {
        this.convertedAmountEl.textContent = `${this.formatNumber(data.converted_amount)} ${data.to}`;
        this.exchangeRateEl.textContent = `1 ${data.from} = ${this.formatNumber(data.rate)} ${data.to}`;
        
        if (data.last_update) {
            const date = new Date(data.last_update);
            this.lastUpdateEl.textContent = `Last updated: ${date.toLocaleString()}`;
        } else {
            this.lastUpdateEl.textContent = '';
        }
        
        this.resultEl.classList.remove('hidden');
    }
    
    hideResult() {
        this.resultEl.classList.add('hidden');
    }
    
    showError(message) {
        this.errorEl.textContent = message;
        this.errorEl.classList.remove('hidden');
    }
    
    hideError() {
        this.errorEl.classList.add('hidden');
    }
    
    formatNumber(num) {
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(num);
    }
}

// Initialize currency converter (will be called from app.js)
let currencyConverter;
