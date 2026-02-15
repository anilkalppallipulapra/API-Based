# Personal Finance Dashboard

A real-time personal finance dashboard that tracks investment portfolios, monitors stock prices, displays financial news, and provides currency conversion - all in one unified interface.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![Python](https://img.shields.io/badge/python-3.14-blue.svg)
![React](https://img.shields.io/badge/react-18.2-blue.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Frontend Versions](#frontend-versions)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

- **Stock Watchlist**: Track multiple stocks with real-time price updates
- **Price Monitoring**: View current prices, daily changes, and percentage movements
- **Currency Converter**: Convert between 24+ currencies with live exchange rates
- **Financial News**: Stay updated with the latest business and financial news
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Data Caching**: Intelligent caching to respect API rate limits
- **Dark Mode**: Beautiful dark theme for comfortable viewing

## 🛠 Tech Stack

### Backend
- **Python 3.14**
- **Flask** - Lightweight web framework
- **SQLite** - Embedded database for watchlist and caching
- **Requests** - HTTP library for API calls

### Frontend (React Version)
- **React 18.2** - Modern UI library
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Charting library (future enhancement)
- **Lucide React** - Beautiful icon library

### APIs Used (All Free Tier)
- **Alpha Vantage API** - Stock market data (25 requests/day)
- **ExchangeRate-API** - Currency conversion (1500 requests/month)
- **NewsAPI** - Financial news (100 requests/day)

## 🏗 Architecture

**Three-tier Architecture**:
1. **Presentation Layer**: React frontend (port 5173)
2. **API Layer**: Flask REST API (port 5000)
3. **Data Layer**: SQLite database

**Design Patterns**:
- Repository Pattern (data access)
- Service Layer Pattern (business logic)
- MVC Pattern (frontend)
- Singleton Pattern (API clients)

**Principles**: SOLID, DRY, Separation of Concerns

## 📁 Project Structure

```
01-personal-finance-dashboard/
├── README.md
├── .env.example
├── .gitignore
│
├── backend/                      # Flask Backend (Shared)
│   ├── app.py                    # Main Flask application
│   ├── config.py                 # Configuration management
│   ├── database.py               # SQLite database operations
│   ├── api_services.py           # External API integrations
│   ├── models.py                 # Data models
│   ├── requirements.txt          # Python dependencies
│   └── .env                      # Environment variables (not in git)
│
├── frontend-react/               # React Version
│   ├── src/
│   │   ├── components/           # React components
│   │   │   ├── Header.jsx
│   │   │   ├── Watchlist.jsx
│   │   │   ├── CurrencyConverter.jsx
│   │   │   └── NewsFeed.jsx
│   │   ├── services/
│   │   │   └── api.js            # API client
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # Entry point
│   │   └── index.css             # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── frontend-vanilla/             # Vanilla JS Version (Coming Soon)
    └── (To be created after React version)
```

## 🚀 Setup Instructions

### Prerequisites

- Python 3.14 or higher
- Node.js 18+ and npm
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd API-Based/01-personal-finance-dashboard
```

### 2. Get API Keys (Free)

You'll need three free API keys:

1. **Alpha Vantage** (Stock Data)
   - Visit: https://www.alphavantage.co/support/#api-key
   - Click "Get your free API key today"
   - Fill in the form and get your key

2. **ExchangeRate-API** (Currency Conversion)
   - Visit: https://www.exchangerate-api.com/
   - Click "Get Free Key"
   - Sign up and copy your API key

3. **NewsAPI** (Financial News)
   - Visit: https://newsapi.org/register
   - Register for a free account
   - Copy your API key from the dashboard

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env    # Windows
cp .env.example .env      # macOS/Linux

# Edit .env and add your API keys
notepad .env              # Windows
nano .env                 # macOS/Linux
```

**Edit `.env` file and add your API keys:**

```
ALPHA_VANTAGE_API_KEY=your_actual_key_here
EXCHANGE_RATE_API_KEY=your_actual_key_here
NEWS_API_KEY=your_actual_key_here
```

### 4. Frontend Setup (React)

```bash
# Navigate to frontend-react directory (from project root)
cd frontend-react

# Install dependencies
npm install
```

## 🎯 Running the Application

You need to run **both** the backend and frontend servers.

### Terminal 1: Start Backend

```bash
cd backend
python app.py
```

You should see:
```
✓ All API keys validated successfully

🚀 Starting Personal Finance Dashboard API...
📊 Server running on http://localhost:5000
💾 Database: finance_dashboard.db

Press CTRL+C to stop
```

### Terminal 2: Start Frontend

```bash
cd frontend-react
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Access the Application

Open your browser and go to: **http://localhost:5173**

## 📡 API Endpoints

### Health Check
- `GET /api/health` - Check API status

### Watchlist
- `GET /api/watchlist` - Get all watchlist items with quotes
- `POST /api/watchlist` - Add item to watchlist
- `DELETE /api/watchlist/:symbol` - Remove item from watchlist

### Stocks
- `GET /api/stocks/quote/:symbol` - Get stock quote

### Currency
- `GET /api/currency/rate?from=USD&to=EUR` - Get exchange rate
- `POST /api/currency/convert` - Convert currency amount
- `GET /api/currency/list` - Get supported currencies

### News
- `GET /api/news/financial?query=stock&pageSize=10` - Get financial news
- `GET /api/news/headlines?category=business&pageSize=10` - Get top headlines

### Cache
- `POST /api/cache/clear` - Clear all cached data

## 🎨 Frontend Versions

This project includes two frontend implementations:

### 1. React Version (Current)
- Modern component-based architecture
- React hooks for state management
- Vite for fast development
- Tailwind CSS for styling
- **Location**: `frontend-react/`

### 2. Vanilla JS Version (Coming Soon)
- Pure JavaScript (ES6+)
- No build tools required
- Lightweight and simple
- **Location**: `frontend-vanilla/`

Both versions use the **same Flask backend**.

## 📸 Screenshots

### Main Dashboard
![Dashboard Screenshot](https://via.placeholder.com/800x600?text=Dashboard+Screenshot)

### Stock Watchlist
![Watchlist Screenshot](https://via.placeholder.com/800x400?text=Watchlist+Screenshot)

### Currency Converter
![Converter Screenshot](https://via.placeholder.com/800x400?text=Currency+Converter+Screenshot)

*Note: Add actual screenshots after running the application*

## 🔧 Troubleshooting

### Backend Issues

**Problem**: "Missing required API keys" error
```
Solution: Make sure .env file exists in backend/ directory with all three API keys
```

**Problem**: "Address already in use" error
```
Solution: Port 5000 is already in use. Kill the process or change port in app.py
```

### Frontend Issues

**Problem**: "Cannot connect to backend"
```
Solution: Ensure Flask backend is running on port 5000
```

**Problem**: npm install fails
```
Solution: Delete node_modules and package-lock.json, then run npm install again
```

## 🚀 Future Enhancements

- [ ] Add portfolio value tracking
- [ ] Historical price charts using Recharts
- [ ] Price alerts and notifications
- [ ] User authentication
- [ ] Multiple portfolios support
- [ ] Export data to CSV/PDF
- [ ] Mobile app version

## 🤝 Contributing

This is a personal portfolio project, but suggestions and feedback are welcome!

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👤 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your Profile](https://linkedin.com/in/yourprofile)

## 🙏 Acknowledgments

- Alpha Vantage for stock market data
- ExchangeRate-API for currency data
- NewsAPI for financial news
- React and Flask communities

---

**Part of the API-Based Projects Collection** - Project #1 of 16

Built with ❤️ to demonstrate full-stack development skills and API integration expertise.
