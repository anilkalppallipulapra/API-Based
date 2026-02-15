import { useState, useEffect } from 'react'
import { Plus, Trash2, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react'
import api from '../services/api'

function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newSymbol, setNewSymbol] = useState('');
  const [adding, setAdding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getWatchlist();
      
      if (response.success) {
        setWatchlist(response.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSymbol = async (e) => {
    e.preventDefault();
    
    if (!newSymbol.trim()) return;
    
    try {
      setAdding(true);
      setError(null);
      
      const response = await api.addToWatchlist(newSymbol.trim().toUpperCase());
      
      if (response.success) {
        setWatchlist([response.data, ...watchlist]);
        setNewSymbol('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveSymbol = async (symbol) => {
    try {
      setError(null);
      await api.removeFromWatchlist(symbol);
      setWatchlist(watchlist.filter(item => item.symbol !== symbol));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWatchlist();
    setRefreshing(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const formatChange = (change) => {
    const num = parseFloat(change);
    return num >= 0 ? `+${num.toFixed(2)}%` : `${num.toFixed(2)}%`;
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Stock Watchlist</h2>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Add Symbol Form */}
      <form onSubmit={handleAddSymbol} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            placeholder="Enter stock symbol (e.g., AAPL)"
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            disabled={adding}
            style={{ colorScheme: 'light dark' }}
          />
          <button
            type="submit"
            disabled={adding || !newSymbol.trim()}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {adding ? 'Adding...' : 'Add'}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Loading watchlist...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && watchlist.length === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">Your watchlist is empty</p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Add stocks to track their prices</p>
        </div>
      )}

      {/* Watchlist Table */}
      {!loading && watchlist.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Symbol</th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Price</th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Change</th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Change %</th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Action</th>
              </tr>
            </thead>
            <tbody>
              {watchlist.map((item) => {
                const quote = item.quote;
                const hasError = quote && quote.error;
                const changePercent = quote ? parseFloat(quote.change_percent) : 0;
                const isPositive = changePercent >= 0;

                return (
                  <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-3 px-2">
                      <div className="font-semibold text-gray-900 dark:text-white">{item.symbol}</div>
                      {quote && quote.latest_trading_day && (
                        <div className="text-xs text-gray-500">{quote.latest_trading_day}</div>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {hasError ? (
                        <span className="text-sm text-red-600">Error</span>
                      ) : (
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {formatPrice(quote?.price || 0)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {!hasError && (
                        <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
                          {formatPrice(quote?.change || 0)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {!hasError && (
                        <div className="flex items-center justify-end gap-1">
                          {isPositive ? (
                            <TrendingUp className="w-4 h-4 text-green-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-600" />
                          )}
                          <span className={`font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                            {formatChange(quote?.change_percent || 0)}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => handleRemoveSymbol(item.symbol)}
                        className="text-red-600 hover:text-red-700 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Watchlist
