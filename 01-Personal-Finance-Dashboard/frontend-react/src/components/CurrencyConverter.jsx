import { useState, useEffect } from 'react'
import { ArrowLeftRight, RefreshCw } from 'lucide-react'
import api from '../services/api'

function CurrencyConverter() {
  const [amount, setAmount] = useState('100');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currencies, setCurrencies] = useState([
    'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY',
    'INR', 'MXN', 'BRL', 'ZAR', 'NZD', 'SGD', 'HKD', 'SEK',
    'NOK', 'DKK', 'PLN', 'THB', 'IDR', 'MYR', 'PHP', 'CZK'
  ]);

  useEffect(() => {
    // Initial conversion on load
    handleConvert();
  }, []);

  const handleConvert = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await api.convertCurrency(amount, fromCurrency, toCurrency);
      
      if (response.success) {
        setResult(response.data);
      }
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setResult(null);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Currency Converter</h2>

      <div className="space-y-4">
        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleConvert()}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Enter amount"
            step="0.01"
            min="0"
            style={{ colorScheme: 'light dark' }}
          />
        </div>

        {/* Currency Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              From
            </label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              style={{ colorScheme: 'light dark' }}
            >
              {currencies.map((curr) => (
                <option key={curr} value={curr} className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                  {curr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              To
            </label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              style={{ colorScheme: 'light dark' }}
            >
              {currencies.map((curr) => (
                <option key={curr} value={curr} className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                  {curr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleConvert}
            disabled={loading}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Converting...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Convert
              </>
            )}
          </button>
          
          <button
            onClick={handleSwapCurrencies}
            className="btn-secondary flex items-center gap-2"
            title="Swap currencies"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Result Display */}
        {result && !error && (
          <div className="mt-6 p-6 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Converted Amount</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatNumber(result.converted_amount)} {result.to}
              </p>
              <div className="mt-4 pt-4 border-t border-primary-200 dark:border-primary-800">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  1 {result.from} = {formatNumber(result.rate)} {result.to}
                </p>
                {result.last_update && (
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Last updated: {new Date(result.last_update).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CurrencyConverter
