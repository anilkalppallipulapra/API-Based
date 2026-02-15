"""
Database operations for Personal Finance Dashboard
Handles SQLite database creation, queries, and data persistence
"""

import sqlite3
from typing import List, Optional
from datetime import datetime
import json

from config import Config
from models import WatchlistItem, CachedData


class DatabaseManager:
    """Manages all database operations"""
    
    def __init__(self, db_path: str = None):
        self.db_path = db_path or Config.DATABASE_PATH
        self.init_database()
    
    def get_connection(self) -> sqlite3.Connection:
        """Get database connection"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_database(self):
        """Initialize database tables"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Create watchlist table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS watchlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                symbol TEXT NOT NULL UNIQUE,
                type TEXT NOT NULL DEFAULT 'stock',
                created_at TEXT NOT NULL
            )
        ''')
        
        # Create cache table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cache (
                cache_key TEXT PRIMARY KEY,
                data TEXT NOT NULL,
                cached_at TEXT NOT NULL
            )
        ''')
        
        conn.commit()
        conn.close()
    
    # Watchlist operations
    
    def add_watchlist_item(self, symbol: str, item_type: str = 'stock') -> WatchlistItem:
        """Add item to watchlist"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        now = datetime.now().isoformat()
        
        try:
            cursor.execute(
                'INSERT INTO watchlist (symbol, type, created_at) VALUES (?, ?, ?)',
                (symbol.upper(), item_type, now)
            )
            conn.commit()
            
            item_id = cursor.lastrowid
            return WatchlistItem(symbol, item_type, item_id, datetime.fromisoformat(now))
        
        except sqlite3.IntegrityError:
            raise ValueError(f"Symbol {symbol} already in watchlist")
        
        finally:
            conn.close()
    
    def get_all_watchlist_items(self) -> List[WatchlistItem]:
        """Get all watchlist items"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT id, symbol, type, created_at FROM watchlist ORDER BY created_at DESC')
        rows = cursor.fetchall()
        conn.close()
        
        return [WatchlistItem.from_db_row(row) for row in rows]
    
    def remove_watchlist_item(self, symbol: str) -> bool:
        """Remove item from watchlist"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM watchlist WHERE symbol = ?', (symbol.upper(),))
        deleted = cursor.rowcount > 0
        
        conn.commit()
        conn.close()
        
        return deleted
    
    def clear_watchlist(self):
        """Clear all watchlist items"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM watchlist')
        conn.commit()
        conn.close()
    
    # Cache operations
    
    def get_cached_data(self, cache_key: str) -> Optional[CachedData]:
        """Get cached data by key"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT cache_key, data, cached_at FROM cache WHERE cache_key = ?', (cache_key,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return CachedData.from_db_row(row)
        return None
    
    def set_cached_data(self, cache_key: str, data: dict):
        """Set cached data"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        now = datetime.now().isoformat()
        data_json = json.dumps(data)
        
        cursor.execute(
            'INSERT OR REPLACE INTO cache (cache_key, data, cached_at) VALUES (?, ?, ?)',
            (cache_key, data_json, now)
        )
        
        conn.commit()
        conn.close()
    
    def clear_cache(self):
        """Clear all cached data"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM cache')
        conn.commit()
        conn.close()
    
    def clear_expired_cache(self, duration_seconds: int):
        """Clear expired cache entries"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT cache_key, data, cached_at FROM cache')
        rows = cursor.fetchall()
        
        expired_keys = []
        for row in rows:
            cached_data = CachedData.from_db_row(row)
            if cached_data.is_expired(duration_seconds):
                expired_keys.append(cached_data.cache_key)
        
        if expired_keys:
            placeholders = ','.join('?' * len(expired_keys))
            cursor.execute(f'DELETE FROM cache WHERE cache_key IN ({placeholders})', expired_keys)
        
        conn.commit()
        conn.close()
