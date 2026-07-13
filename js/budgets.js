function getBudgets() {
    return JSON.parse(localStorage.getItem("budgets")) || {};
}

function saveBudgets(data) {
    localStorage.setItem("budgets", JSON.stringify(data));
}

function showBudgetScreen() {
    const budgets = getBudgets();
    const categoryTotals = getCategoryTotals(); // Monthly totals from analytics.js
    const budgetCategories = ["Food", "Travel", "Shopping", "Recharge", "College", "Beauty", "Entertainment", "Other"];
    
    let trackerHtml = "";
    let inputsHtml = "";
    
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

    budgetCategories.forEach(cat => {
        const key = cat.toLowerCase();
        const limit = budgets[key] || 0;
        const spent = categoryTotals[cat] || 0;
        const emoji = categoryEmojis[cat] || "📦";

        // Build HTML for settings inputs
        inputsHtml += `
            <div style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600; margin-left: 4px;">
                    ${emoji} ${cat} Limit
                </label>
                <input id="${key}Budget" type="number" placeholder="No limit" value="${limit || ''}" />
            </div>
        `;

        // If a budget limit is set (> 0), show it in the progress tracker
        if (limit > 0) {
            const percent = Math.round((spent / limit) * 100);
            const cappedPercent = Math.min(100, percent);
            
            let colorClass = "green";
            if (percent >= 95) {
                colorClass = "red";
            } else if (percent >= 70) {
                colorClass = "yellow";
            }

            trackerHtml += `
                <div class="budget-item" style="margin-bottom: 14px;">
                    <div class="budget-info">
                        <span>${emoji} ${cat}</span>
                        <span>Spent: ${formatCurrency(spent)} / Limit: ${formatCurrency(limit)}</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill ${colorClass}" style="width: ${cappedPercent}%;"></div>
                    </div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary); text-align: right; margin-top: 2px; font-weight: 500;">
                        ${percent}% consumed
                    </div>
                </div>
            `;
        }
    });

    if (!trackerHtml) {
        trackerHtml = `
            <div style="text-align: center; padding: 20px 10px; color: var(--text-secondary); font-size: 0.9rem;">
                No active budgets. Enter limits below to start monitoring category consumption!
            </div>
        `;
    }

    app.innerHTML = `
        ${getTopBar()}
        <div class="setup-container" style="min-height: auto; padding: 24px 20px;">
            <h1 style="font-size: 2rem; text-align: left; margin-bottom: 16px;">🎯 Budget Monitor</h1>
            
            <div class="card" style="margin-bottom: 24px; padding: 20px;">
                <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 16px; color: var(--text-primary);">
                    Current Month Consumption
                </h3>
                <div class="budget-tracker">
                    ${trackerHtml}
                </div>
            </div>

            <div class="card" style="padding: 20px;">
                <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 16px; color: var(--text-primary);">
                    Set Spending Limits
                </h3>
                <div style="max-height: 320px; overflow-y: auto; padding-right: 4px; margin-bottom: 16px;">
                    ${inputsHtml}
                </div>
                
                <button onclick="saveBudgetData()" style="margin-bottom: 10px;">Save Limits</button>
                <button class="cancel" onclick="showDashboard()" style="background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-primary); box-shadow: none;">
                    Back
                </button>
            </div>
        </div>
    `;
}

function saveBudgetData() {
    const budgets = {};
    const budgetCategories = ["Food", "Travel", "Shopping", "Recharge", "College", "Beauty", "Entertainment", "Other"];
    
    budgetCategories.forEach(cat => {
        const key = cat.toLowerCase();
        const limitVal = Number(document.getElementById(`${key}Budget`).value);
        budgets[key] = limitVal > 0 ? limitVal : 0;
    });

    saveBudgets(budgets);
    alert("Budgets Updated 💜");
    showDashboard();
}