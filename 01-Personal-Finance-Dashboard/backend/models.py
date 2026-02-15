"""
Data models for Personal Finance Dashboard
Defines the structure of watchlist items and cached data
"""

from datetime import datetime
from typing import Optional, Dict, Any


class WatchlistItem:
    """Model for a stock/crypto watchlist item"""
    
    def __init__(
        self,
        symbol: str,
        item_type: str = 'stock',
        item_id: Optional[int] = None,
        created_at: Optional[datetime] = None
    ):
        self.id = item_id
        self.symbol = symbol.upper()
        self.item_type = item_type  # 'stock' or 'crypto'
        self.created_at = created_at or datetime.now()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'symbol': self.symbol,
            'type': self.item_type,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    @staticmethod
    def from_db_row(row: tuple) -> 'WatchlistItem':
        """Create WatchlistItem from database row"""
        return WatchlistItem(
            item_id=row[0],
            symbol=row[1],
            item_type=row[2],
            created_at=datetime.fromisoformat(row[3]) if row[3] else None
        )


class CachedData:
    """Model for cached API data"""
    
    def __init__(
        self,
        cache_key: str,
        data: str,
        cached_at: Optional[datetime] = None
    ):
        self.cache_key = cache_key
        self.data = data
        self.cached_at = cached_at or datetime.now()
    
    def is_expired(self, duration_seconds: int) -> bool:
        """Check if cached data has expired"""
        if not self.cached_at:
            return True
        
        age = (datetime.now() - self.cached_at).total_seconds()
        return age > duration_seconds
    
    @staticmethod
    def from_db_row(row: tuple) -> 'CachedData':
        """Create CachedData from database row"""
        return CachedData(
            cache_key=row[0],
            data=row[1],
            cached_at=datetime.fromisoformat(row[2]) if row[2] else None
        )
