# News Dashboard with AI Summarizer

A modern, responsive, and aesthetic dark-themed News Dashboard featuring AI-powered summarization. The application fetches top headlines across multiple categories (General, Business, Technology, Sports, Health) or search queries, processes content into 3 concise bullet points using the Google Gemini API, and allows users to persist summaries to a database with authentication.

---

## 🌟 Features

- **Cyberpunk Dark Theme UI**: Built with custom Vanilla CSS (glassmorphic styling, neon gradients, smooth hover scales, and responsive flex/grid layouts). No Tailwind clutters.
- **AI 3-Point Summarization**: Communicates with the Google Gemini API (`gemini-pro`) to distill long articles into three action-oriented bullets.
- **Dual Security Modes**: Calls Gemini from the client or proxies securely through the Express server to keep your API keys hidden.
- **Smart NewsAPI Caching**: Uses a memory-based session cache for news lookups, saving API call quota and ensuring fast tab-swapping speeds.
- **User Authentication**: Secure JWT-based user login and registration to unlock personalized summaries databases.
- **Graceful Fallback Systems**:
  - **Offline News Catalog**: Works immediately with simulated categories and searches if `VITE_NEWS_API_KEY` is omitted.
  - **Simulated AI Summaries**: Generates context-based summaries if `GEMINI_API_KEY` is omitted.
  - **In-Memory Mock Database**: Transitions the Express backend to a mock database state if MongoDB is not active on the machine.

---

## 📂 Project Structure

```text
├── frontend/                  # React (Vite) App
│   ├── src/
│   │   ├── components/        # UI Widgets (Navbar, CategoryTabs, Cards, Modals)
│   │   ├── pages/             # Pages (Home, MySummaries)
│   │   ├── services/          # API Services (NewsAPI, Gemini, Backend Auth/Save)
│   │   ├── App.jsx            # Router and Toast Provider
│   │   ├── index.css          # Custom Vanilla CSS Design System
│   │   └── main.jsx           # Mount file
│   └── package.json           # Frontend Scripts & Deps
│
├── backend/                   # Node.js + Express + Mongoose
│   ├── config/                # DB Connection Config
│   ├── controllers/           # Auth, User, Summarizer Controllers
│   ├── middleware/            # JWT validation middlewares
│   ├── models/                # User & SavedArticle schemas
│   ├── routes/                # Server Routes
│   ├── server.js              # Server entrypoint
│   └── package.json           # Backend Scripts & Deps
│
├── package.json               # Monorepo Scripts (Root runner)
└── .env                       # Combined Environment config
```

---

## 🚀 Setup & Execution

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **NPM**: v9.0.0 or higher
- **MongoDB** (Optional): A local database daemon or cloud URI. If not detected, the backend will launch in **Resilient Mock Mode** using in-memory databases.

### 2. Configure Environment Variables
Copy `.env.example` at the root directory into a new `.env` file:
```bash
cp .env.example .env
```
Provide the keys as required:
- `GEMINI_API_KEY`: Google AI Studio API Key.
- `VITE_NEWS_API_KEY`: NewsAPI.org key (Optional - required for live news headlines).

### 3. Install Dependencies
Run the install command from the root directory to install packages across the monorepo:
```bash
npm run install-all
```

### 4. Running the Application

To start **both** the backend server and frontend client concurrently:
```bash
npm run dev
```
- **Frontend URL**: http://localhost:5173
- **Backend URL**: http://localhost:5000

#### Or run them separately:
- **Run Backend Only**:
  ```bash
  npm run backend
  ```
- **Run Frontend Only**:
  ```bash
  npm run frontend
  ```

---

## 🧪 Visual & Code Verification

- Built with modern Javascript (ES Modules format).
- Tested against React Vite production compilers to ensure error-free distributions.
- Handled error responses (empty searches, missing keys, offline states) using custom styled warning blocks instead of browser `alert()` popups.
