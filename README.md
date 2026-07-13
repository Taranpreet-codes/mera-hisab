# 💜 Mera Hisaab
### *Har Rupaye Da Hisaab*

A fully **offline-capable**, **mobile-first** personal finance web app — track your cash, GPay balance, expenses, income, loans, budgets, and savings goals, all stored locally right on your device.

---

## ✨ Features

### 🌓 Light/Dark Theme Toggle
- Animated, persisted, FOUC-free theme switcher
- Styled top bar header shared across all views

### 🏠 Dashboard
- Displays total available balance (Cash + GPay) at a glance
- Shows monthly **income received**, **spent**, **savings rate**, and **emergency fund**
- Interactive **Monthly Trend SVG bar chart** visualizing the last 6 months of cash inflows/outflows
- Highlights your **top expense category** with an emoji badge
- Interactive **SVG donut chart** breaking down spending by category with a live legend
- Recent transactions list with filters
- Quick-launch **Balance Sheet modal**

### 📊 Balance Sheet Ledger
- **Reverse-engineered opening balances**: Reconstructs your starting balance by replaying transaction history backwards against current wallet states.
- **Dual running balances**: Replays transactions forward in chronological order, providing a row-by-row running balance for both Cash and GPay.
- **Rich filters & sorting**: Slice data by date range, transaction type (income/expense/transfer), and wallet, plus toggle sort order.
- **CSV Export**: Instantly export the full ledger with all running balances to a standard CSV file.

### 💸 Transactions
- Log **expenses** and **income** across multiple categories
- Record **transfers** between Cash and GPay wallets
- **Date Range filters** (Today / Week / Month / All) to quickly filter transactions
- Filter and search through transaction history
- Each transaction captures amount, category, note, wallet, and date

### 🎯 Budget Monitor
- Set monthly spending **limits per category** (Food, Travel, Shopping, Recharge, College, Beauty, Entertainment, Other)
- Color-coded progress bars: 🟢 safe → 🟡 warning (70%) → 🔴 danger (95%+)
- Instantly see percentage consumed for each category

### 🎯 Savings Goals
- Create named savings goals with a target amount
- **Deposit** or **withdraw** from individual goals
- SVG ring progress indicator for each goal
- Auto-celebration alert when a goal is completed 🎉

### 🤝 Udhaar Tracker (Loans)
- Track money you have **lent** and **borrowed** with person names
- Automatically adjusts your Cash/GPay balance when creating/settling entries
- **Net balance** summary at a glance
- Filter by Lent / Borrowed and search by person name
- One-tap settle to close an entry and reverse the balance

### ⚙️ Settings
- **Light/Dark theme select**
- **Change PIN** — update your 4-digit unlock code at any time
- **Export Backup** — download all data (user, transactions, goals, loans) as a JSON file
- **Reset App** — wipe all local data and start fresh

---

## 🔒 Authentication
- On first launch, set up your name, email, password, 4-digit PIN, and opening balances
- Subsequent visits require your **4-digit PIN** to unlock
- All data lives in **`localStorage`** — nothing is sent to a server

---

## 📱 PWA / Offline Support
- Fully installable as a **Progressive Web App** on Android and iOS ("Add to Home Screen")
- Service worker caches all assets using a **Network-First, Cache-Fallback** strategy
- Works completely **offline** after the first load

---

## 🗂️ Project Structure

```
mera hisab/
├── index.html              # App entry point
├── manifest.json           # PWA manifest (name, icons, theme)
├── sw.js                   # Service worker (caching & offline)
├── assets/
│   ├── icon-192.png        # PWA icon (192×192)
│   └── icon-512.png        # PWA icon (512×512)
├── css/
│   └── main.css            # All styles (dark theme, glassmorphism)
└── js/
    ├── app.js              # Entry: auth flow & user registration
    ├── auth.js             # Auth helpers
    ├── theme.js            # Theme toggle management & global top bar
    ├── balancesheet.js     # Balance sheet modal logic & CSV export
    ├── dashboard.js        # Dashboard rendering & SVG donut chart
    ├── transactions.js     # Expense / income / transfer logic
    ├── analytics.js        # Category totals aggregation
    ├── budgets.js          # Budget limits & progress tracking
    ├── goals.js            # Savings goals (deposit / withdraw)
    ├── loans.js            # Udhaar (lend/borrow) tracker
    ├── settings.js         # PIN change, export, reset
    ├── export.js           # Data export helpers
    ├── db.js               # localStorage data layer
    └── utils.js            # Shared helpers (formatCurrency, etc.)
```

---

## 🚀 Getting Started

No build step needed — it is plain HTML, CSS, and JavaScript.

1. **Clone or download** the repository
2. **Open `index.html`** in any modern browser, or serve with a local server:
   ```bash
   # Python (quick local server)
   python -m http.server 8080

   # OR with VS Code Live Server extension
   ```
3. Complete the **one-time setup** (name, PIN, opening balances)
4. That's it — start tracking! 💜

> **Tip:** For the full PWA / offline experience, serve over HTTPS or `localhost`. The service worker requires a secure context.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | Vanilla CSS (custom properties, glassmorphism) |
| Logic | Vanilla JavaScript (ES6+) |
| Typography | Outfit via Google Fonts |
| Charts | Inline SVG (hand-rolled donut chart) |
| Storage | localStorage |
| Offline | Service Worker (PWA) |

---

## 💡 Expense Categories

| Emoji | Category |
|---|---|
| 🍔 | Food |
| ✈️ | Travel |
| 🛍️ | Shopping |
| 📱 | Recharge |
| 🎓 | College |
| 💄 | Beauty |
| 🎬 | Entertainment |
| 📦 | Other |

---

## 📤 Data & Privacy

- **All data is local** — stored in your browser's localStorage, never sent anywhere
- Use **Export Backup** in Settings to save a `mera-hisaab-backup.json` file for safekeeping
- **Reset App** clears everything from localStorage permanently

---

## 📄 License

Personal use project. Feel free to fork and customise for your own hisaab! 💜
