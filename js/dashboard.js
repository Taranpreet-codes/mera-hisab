function showDashboard() {
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const total = user.cash + user.gpay;
    const transactions = getTransactions();

    let monthlyReceived = 0;
    let monthlySpent = 0;

    transactions.forEach(t => {
        if (t.type === "income") {
            monthlyReceived += t.amount;
        }
        if (t.type === "expense") {
            monthlySpent += t.amount;
        }
    });

    const monthlySaved = monthlyReceived - monthlySpent;
    
    // Calculate Savings Rate
    let savingsRate = 0;
    if (monthlyReceived > 0) {
        savingsRate = Math.round((monthlySaved / monthlyReceived) * 100);
    }

    // Calculate Category Totals & Top Spender
    const categoryTotals = getCategoryTotals();
    let topCategory = "None";
    let topAmount = 0;

    for (const cat in categoryTotals) {
        if (categoryTotals[cat] > topAmount) {
            topAmount = categoryTotals[cat];
            topCategory = cat;
        }
    }

    const categoryEmojis = {
        "Food": "🍔",
        "Travel": "✈️",
        "Shopping": "🛍️",
        "Recharge": "📱",
        "College": "🎓",
        "Beauty": "💄",
        "Entertainment": "🎬",
        "Other": "📦"
    };
    const topEmoji = categoryEmojis[topCategory] || "💰";

    // Generate SVG Donut Chart Slices & Legend
    let circlesHtml = "";
    let legendHtml = "";
    const colors = {
        "Food": "#fb7185",        // Rose
        "Travel": "#60a5fa",      // Blue
        "Shopping": "#fbbf24",    // Amber
        "Recharge": "#34d399",    // Emerald
        "College": "#c084fc",     // Purple
        "Beauty": "#f472b6",      // Pink
        "Entertainment": "#f43f5e", // Dark Rose
        "Other": "#94a3b8"        // Slate
    };

    if (monthlySpent > 0) {
        let accumulatedPercent = 0;
        const circumference = 314.159265; // 2 * Math.PI * 50

        for (const cat in categoryTotals) {
            const amount = categoryTotals[cat];
            if (amount <= 0) continue;

            const percent = (amount / monthlySpent) * 100;
            const color = colors[cat] || colors["Other"];
            
            // offset calculation for SVG stroke
            const offset = circumference - (accumulatedPercent / 100) * circumference;
            const strokeDash = `${(percent / 100) * circumference} ${circumference}`;

            circlesHtml += `
                <circle class="donut-segment" 
                        cx="75" cy="75" r="50" 
                        fill="transparent" 
                        stroke="${color}" 
                        stroke-width="14"
                        stroke-dasharray="${strokeDash}" 
                        stroke-dashoffset="${offset}">
                </circle>
            `;

            legendHtml += `
                <div class="legend-item">
                    <span class="legend-dot" style="background-color: ${color}"></span>
                    <span class="legend-text">${categoryEmojis[cat] || "📦"} ${cat}</span>
                    <span class="legend-value">${formatCurrency(amount)}</span>
                </div>
            `;

            accumulatedPercent += percent;
        }
    }

    let chartHtml = "";
    if (monthlySpent > 0) {
        chartHtml = `
            <div class="chart-container">
                <h3 style="font-size: 1rem; width: 100%; text-align: left; margin-bottom: 5px; font-weight: 700; color: var(--text-primary);">Expense Analysis</h3>
                <div class="chart-wrapper">
                    <svg class="chart-svg" width="150" height="150" viewBox="0 0 150 150">
                        <circle class="donut-ring" cx="75" cy="75" r="50"></circle>
                        ${circlesHtml}
                    </svg>
                    <div class="chart-label">
                        <div class="value" style="font-size: 1.15rem; font-weight: 800;">${formatCurrency(monthlySpent)}</div>
                        <div class="label" style="font-size: 0.65rem; color: var(--text-secondary);">Total Spent</div>
                    </div>
                </div>
                <div class="chart-legend">
                    ${legendHtml}
                </div>
            </div>
        `;
    } else {
        chartHtml = `
            <div class="chart-container" style="justify-content: center; align-items: center; padding: 40px 20px; text-align: center;">
                <span style="font-size: 2rem; margin-bottom: 8px;">📊</span>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">No expenses recorded yet to show analysis.</p>
            </div>
        `;
    }

    // Render Dashboard
    app.innerHTML = `
        ${getTopBar()}
        <div class="dashboard">
            <div class="hero-card">
                <h2>💜 Mera Hisaab Pro</h2>
                <p>Sat Sri Akal, ${user.name} 👋</p>
                <h1>${formatCurrency(total)}</h1>
                <p>Available Balance</p>
            </div>

            <div class="balance-grid">
                <div class="mini-card">
                    <span class="icon">💵</span>
                    <h4>Cash</h4>
                    <h2>${formatCurrency(user.cash)}</h2>
                </div>

                <div class="mini-card">
                    <span class="icon">📱</span>
                    <h4>GPay</h4>
                    <h2>${formatCurrency(user.gpay)}</h2>
                </div>

                <div class="mini-card">
                    <span class="icon">📈</span>
                    <h4>Received</h4>
                    <h2 style="color: var(--success);">${formatCurrency(monthlyReceived)}</h2>
                </div>

                <div class="mini-card">
                    <span class="icon">📉</span>
                    <h4>Spent</h4>
                    <h2 style="color: var(--danger);">${formatCurrency(monthlySpent)}</h2>
                </div>

                <div class="mini-card">
                    <span class="icon">🎉</span>
                    <h4>Savings Rate</h4>
                    <h2>${savingsRate}%</h2>
                </div>

                <div class="mini-card">
                    <span class="icon">🔒</span>
                    <h4>Emergency</h4>
                    <h2>${formatCurrency(user.emergency)}</h2>
                </div>

                <div class="mini-card" style="grid-column: span 2;">
                    <span class="icon">🔥</span>
                    <h4>Top Expense Category</h4>
                    <h2>${topCategory !== "None" ? `${topEmoji} ${topCategory} (${formatCurrency(topAmount)})` : "None"}</h2>
                </div>
            </div>

            <button class="bs-dashboard-btn" onclick="showBalanceSheet()">📊 Balance Sheet</button>

            ${chartHtml}
            ${renderTrendChart()}

            <div class="actions">
                <button onclick="showExpenseForm()">➕ Expense</button>
                <button onclick="showIncomeForm()">💸 Received</button>
                <button onclick="showTransferForm()">🔄 Transfer</button>
                <button onclick="showBudgetScreen()">🎯 Budget</button>
                <button onclick="showGoalsScreen()">🎯 Goals</button>
                <button onclick="showLoansScreen()">🤝 Udhaar</button>
                <button onclick="showSettings()">⚙️ Settings</button>
            </div>

            <h3 class="section-title">Recent Transactions</h3>
            <div id="transactionFilters"></div>
            <div id="transactionList"></div>

            <div class="bottom-nav">
                <button class="active" onclick="showDashboard()">
                    <span>🏠</span><br>Home
                </button>
                <button onclick="showExpenseForm()">
                    <span>💸</span><br>Money
                </button>
                <button onclick="showGoalsScreen()">
                    <span>🎯</span><br>Goals
                </button>
                <button onclick="showSettings()">
                    <span>⚙</span><br>Settings
                </button>
            </div>
        </div>
    `;

    renderTransactions();
}

function renderTrendChart() {
    const transactions = getTransactions();
    const monthData = [];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    const now = new Date();
    // Generate the last 6 months buckets
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = d.getFullYear();
        const month = d.getMonth();
        const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
        const monthLabel = `${monthNames[month]} '${String(year).slice(-2)}`;
        monthData.push({ key: monthKey, label: monthLabel, income: 0, expense: 0 });
    }
    
    // Populate income/expense totals per month bucket
    transactions.forEach(t => {
        if (!t.date) return;
        const tKey = t.date.slice(0, 7); // "YYYY-MM"
        const bucket = monthData.find(m => m.key === tKey);
        if (bucket) {
            if (t.type === "income") {
                bucket.income += t.amount;
            } else if (t.type === "expense") {
                bucket.expense += t.amount;
            }
        }
    });
    
    // Calculate scaling factor
    const maxVal = Math.max(1, ...monthData.map(m => Math.max(m.income, m.expense)));
    const chartHeight = 110;
    
    // Build bar elements
    let barsHtml = "";
    monthData.forEach((m, idx) => {
        const xGroup = 35 + idx * 50;
        const incHeight = (m.income / maxVal) * chartHeight;
        const expHeight = (m.expense / maxVal) * chartHeight;
        
        const incY = 130 - incHeight;
        const expY = 130 - expHeight;
        
        // Income bar (green)
        barsHtml += `
            <rect class="trend-bar-income" x="${xGroup}" y="${incY}" width="14" height="${incHeight}" rx="4">
                <title>${m.label} Received: ${formatCurrency(m.income)}</title>
            </rect>
        `;
        // Expense bar (red)
        barsHtml += `
            <rect class="trend-bar-expense" x="${xGroup + 16}" y="${expY}" width="14" height="${expHeight}" rx="4">
                <title>${m.label} Spent: ${formatCurrency(m.expense)}</title>
            </rect>
        `;
        // Month Label text
        barsHtml += `
            <text class="trend-axis-label" x="${xGroup + 15}" y="150" text-anchor="middle">${m.label}</text>
        `;
    });
    
    return `
        <div class="trend-container">
            <h3 class="trend-title">Monthly Trend (Last 6 Months)</h3>
            <div class="trend-legend">
                <div class="trend-legend-item"><span class="trend-legend-dot" style="background-color: #10b981;"></span>Received</div>
                <div class="trend-legend-item"><span class="trend-legend-dot" style="background-color: #ef4444;"></span>Spent</div>
            </div>
            <div class="trend-svg-wrap">
                <svg viewBox="0 0 340 165" class="trend-svg" width="100%" height="165">
                    <!-- Horizontal Grid lines -->
                    <line x1="20" y1="20" x2="330" y2="20" stroke="var(--glass-border)" stroke-dasharray="4,4" />
                    <line x1="20" y1="75" x2="330" y2="75" stroke="var(--glass-border)" stroke-dasharray="4,4" />
                    <line x1="20" y1="130" x2="330" y2="130" stroke="var(--glass-border)" />
                    
                    ${barsHtml}
                </svg>
            </div>
        </div>
    `;
}
