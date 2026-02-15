import { useState, useEffect } from 'react'
import Header from './components/Header'
import Watchlist from './components/Watchlist'
import CurrencyConverter from './components/CurrencyConverter'
import NewsFeed from './components/NewsFeed'
import api from './services/api'
import './App.css'

function App() {
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    try {
      await api.healthCheck();
      setIsBackendConnected(true);
      setConnectionError(null);
    } catch (error) {
      setIsBackendConnected(false);
      setConnectionError('Unable to connect to backend server. Please ensure the Flask server is running on port 5000.');
      console.error('Backend connection error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {!isBackendConnected ? (
          <div className="card bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h3 className="font-semibold text-red-800 dark:text-red-200">Backend Connection Error</h3>
                <p className="text-sm text-red-600 dark:text-red-300 mt-1">{connectionError}</p>
                <button 
                  onClick={checkBackendConnection}
                  className="mt-3 text-sm bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main content area - 2 columns on large screens */}
            <div className="lg:col-span-2 space-y-6">
              <Watchlist />
              <CurrencyConverter />
            </div>
            
            {/* Sidebar - 1 column on large screens */}
            <div className="lg:col-span-1">
              <NewsFeed />
            </div>
          </div>
        )}
      </main>
      
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            Personal Finance Dashboard - Project #1 of API-Based Collection
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
