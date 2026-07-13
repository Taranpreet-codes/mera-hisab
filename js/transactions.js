let activeFilters = {
    dateRange: 'month',
    type: 'all',
    wallet: 'all',
    category: 'all',
    search: ''
};

function getTransactions() {
    return JSON.parse(localStorage.getItem("transactions")) || [];
}

function saveTransactions(data) {
    localStorage.setItem("transactions", JSON.stringify(data));
}

function handleSearch(val) {
    activeFilters.search = val;
    renderTransactionsOnly();
}

function setFilter(key, value) {
    activeFilters[key] = value;
    renderFilters();
    renderTransactionsOnly();
}

function renderFilters() {
    const filterDiv = document.getElementById("transactionFilters");
    if (!filterDiv) return;

    const searchBar = document.getElementById("searchBar");
    const currentSearch = searchBar ? searchBar.value : activeFilters.search;

    const dateOptions = [
        { label: "Today", value: "today" },
        { label: "This Week", value: "week" },
        { label: "This Month", value: "month" },
        { label: "All Time", value: "all" }
    ];

    const typeOptions = [
        { label: "All Types", value: "all" },
        { label: "🔴 Expense", value: "expense" },
        { label: "🟢 Received", value: "income" },
        { label: "🟣 Transfer", value: "transfer" }
    ];

    const walletOptions = [
        { label: "All Wallets", value: "all" },
        { label: "💵 Cash", value: "Cash" },
        { label: "📱 GPay", value: "GPay" }
    ];

    const categoryOptions = [
        { label: "All Categories", value: "all" },
        { label: "🍔 Food", value: "Food" },
        { label: "✈️ Travel", value: "Travel" },
        { label: "🛍️ Shopping", value: "Shopping" },
        { label: "📱 Recharge", value: "Recharge" },
        { label: "🎓 College", value: "College" },
        { label: "💄 Beauty", value: "Beauty" },
        { label: "🎬 Entertainment", value: "Entertainment" },
        { label: "📦 Other", value: "Other" }
    ];

    const datePills = dateOptions.map(opt => `
        <button class="filter-pill ${activeFilters.dateRange === opt.value ? 'active' : ''}" 
                onclick="setFilter('dateRange', '${opt.value}')">${opt.label}</button>
    `).join("");

    const typePills = typeOptions.map(opt => `
        <button class="filter-pill ${activeFilters.type === opt.value ? 'active' : ''}" 
                onclick="setFilter('type', '${opt.value}')">${opt.label}</button>
    `).join("");

    const walletPills = walletOptions.map(opt => `
        <button class="filter-pill ${activeFilters.wallet === opt.value ? 'active' : ''}" 
                onclick="setFilter('wallet', '${opt.value}')">${opt.label}</button>
    `).join("");

    const categoryPills = categoryOptions.map(opt => `
        <button class="filter-pill ${activeFilters.category === opt.value ? 'active' : ''}" 
                onclick="setFilter('category', '${opt.value}')">${opt.label}</button>
    `).join("");

    filterDiv.innerHTML = `
        <div class="filter-section">
            <input type="text" id="searchBar" class="search-input" 
                   placeholder="🔍 Search notes or category..." 
                   oninput="handleSearch(this.value)" 
                   value="${currentSearch}" />
            
            <div style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 700; margin-bottom: -4px;">PERIOD</div>
            <div class="filter-group">${datePills}</div>
            
            <div style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 700; margin-bottom: -4px;">TYPE</div>
            <div class="filter-group">${typePills}</div>
            
            <div style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 700; margin-bottom: -4px;">WALLET</div>
            <div class="filter-group">${walletPills}</div>
            
            <div style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 700; margin-bottom: -4px;">CATEGORY</div>
            <div class="filter-group">${categoryPills}</div>
        </div>
    `;
    
    // Maintain cursor focus/position if search input is focused
    if (searchBar === document.activeElement) {
        const newSearchBar = document.getElementById("searchBar");
        newSearchBar.focus();
        newSearchBar.setSelectionRange(currentSearch.length, currentSearch.length);
    }
}

function renderTransactionsOnly() {
    const transactions = getTransactions();
    const listDiv = document.getElementById("transactionList");
    if (!listDiv) return;

    // Filter transactions
    const filtered = [...transactions]
        .map((t, idx) => ({ ...t, originalIndex: idx }))
        .filter(t => {
            const matchesDate = (function() {
                if (activeFilters.dateRange === 'all') return true;
                if (!t.date) return true;
                
                const txDate = new Date(t.date);
                const now = new Date();
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                
                if (activeFilters.dateRange === 'today') {
                    return txDate.getFullYear() === today.getFullYear() &&
                           txDate.getMonth() === today.getMonth() &&
                           txDate.getDate() === today.getDate();
                } else if (activeFilters.dateRange === 'week') {
                    const sevenDaysAgo = new Date(today);
                    sevenDaysAgo.setDate(today.getDate() - 6);
                    return txDate >= sevenDaysAgo;
                } else if (activeFilters.dateRange === 'month') {
                    return txDate.getFullYear() === today.getFullYear() &&
                           txDate.getMonth() === today.getMonth();
                }
                return true;
            })();

            const matchesType = activeFilters.type === 'all' || t.type === activeFilters.type;
            
            const matchesWallet = activeFilters.wallet === 'all' || 
                t.account === activeFilters.wallet || 
                (t.type === 'transfer' && t.category.includes(activeFilters.wallet));
                
            const matchesCategory = activeFilters.category === 'all' || t.category === activeFilters.category;
            
            const matchesSearch = !activeFilters.search || 
                (t.note && t.note.toLowerCase().includes(activeFilters.search.toLowerCase())) || 
                t.category.toLowerCase().includes(activeFilters.search.toLowerCase()) ||
                String(t.amount).includes(activeFilters.search);
                
            return matchesDate && matchesType && matchesWallet && matchesCategory && matchesSearch;
        });

    if (filtered.length === 0) {
        listDiv.innerHTML = `
            <div class="empty-state">
                No matching transactions found 💜
            </div>
        `;
        return;
    }

    let html = "";
    const categoryEmojis = {
        "Food": "🍔",
        "Travel": "✈️",
        "Shopping": "🛍️",
        "Recharge": "📱",
        "College": "🎓",
        "Beauty": "💄",
        "Entertainment": "🎬",
        "Other": "📦",
        "Dad": "👨",
        "Relative": "👥",
        "Refund": "🔄",
        "Custom": "🏷️"
    };

    filtered.reverse().forEach(t => {
        let typeLabel = "🔴 Expense";
        let amountPrefix = "-";
        
        if (t.type === "income") {
            typeLabel = "🟢 Received";
            amountPrefix = "+";
        } else if (t.type === "transfer") {
            typeLabel = "🟣 Transfer";
            amountPrefix = "";
        }

        const emoji = categoryEmojis[t.category] || (t.type === "transfer" ? "🔄" : "📦");

        html += `
            <div class="transaction-card">
                <div class="transaction-info">
                    <div class="transaction-category">${emoji} ${t.category}</div>
                    <div class="transaction-meta">
                        ${t.type.toUpperCase()} • ${t.account ? `${t.account} • ` : ""}${formatDate(t.date)}
                    </div>
                    ${t.note ? `<div class="transaction-note">${t.note}</div>` : ""}
                </div>
                
                <div class="transaction-right">
                    <div class="transaction-amount ${t.type}">
                        ${amountPrefix}${formatCurrency(t.amount)}
                    </div>
                    <div class="transaction-actions">
                        <button class="btn-action edit" onclick="openEditModal(${t.originalIndex})" title="Edit">✏️</button>
                        <button class="btn-action delete" onclick="confirmDelete(${t.originalIndex})" title="Delete">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    });

    listDiv.innerHTML = html;
}

function renderTransactions() {
    renderFilters();
    renderTransactionsOnly();
}

function revertBalancesLocal(user, t) {
    if (t.type === "expense") {
        if (t.account === "Cash") user.cash += t.amount;
        else user.gpay += t.amount;
    } else if (t.type === "income") {
        if (t.account === "Cash") user.cash -= t.amount;
        else user.gpay -= t.amount;
    } else if (t.type === "transfer") {
        const parts = t.category.split(" → ");
        const from = parts[0];
        const to = parts[1];
        if (from === "Cash") user.cash += t.amount;
        else user.gpay += t.amount;
        if (to === "Cash") user.cash -= t.amount;
        else user.gpay -= t.amount;
    }
}

function applyBalancesLocal(user, t) {
    if (t.type === "expense") {
        if (t.account === "Cash") user.cash -= t.amount;
        else user.gpay -= t.amount;
    } else if (t.type === "income") {
        if (t.account === "Cash") user.cash += t.amount;
        else user.gpay += t.amount;
    } else if (t.type === "transfer") {
        const parts = t.category.split(" → ");
        const from = parts[0];
        const to = parts[1];
        if (from === "Cash") user.cash -= t.amount;
        else user.gpay -= t.amount;
        if (to === "Cash") user.cash += t.amount;
        else user.gpay += t.amount;
    }
}

function updateTransaction(originalIndex, updatedTx) {
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const transactions = getTransactions();
    const originalTx = transactions[originalIndex];

    // Temp revert original balances
    revertBalancesLocal(user, originalTx);

    // Validate balance for updated tx
    if (updatedTx.type === "expense") {
        const wallet = updatedTx.account;
        const bal = wallet === "Cash" ? user.cash : user.gpay;
        if (updatedTx.amount > bal) {
            alert(`Insufficient ${wallet} Balance for this updated expense!`);
            return false;
        }
    } else if (updatedTx.type === "transfer") {
        const from = updatedTx.category.split(" → ")[0];
        const bal = from === "Cash" ? user.cash : user.gpay;
        if (updatedTx.amount > bal) {
            alert(`Insufficient ${from} Balance for this updated transfer!`);
            return false;
        }
    }

    // Apply updated balances
    applyBalancesLocal(user, updatedTx);

    // Save and reload
    transactions[originalIndex] = updatedTx;
    saveTransactions(transactions);
    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
    return true;
}

function confirmDelete(originalIndex) {
    if (!confirm("Are you sure you want to delete this transaction? This will revert account balances.")) {
        return;
    }
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const transactions = getTransactions();
    const t = transactions[originalIndex];

    revertBalancesLocal(user, t);
    
    // Remove transaction
    transactions.splice(originalIndex, 1);
    
    saveTransactions(transactions);
    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
    
    showDashboard();
}

function openEditModal(originalIndex) {
    const transactions = getTransactions();
    const t = transactions[originalIndex];
    
    let modalOverlay = document.createElement("div");
    modalOverlay.className = "modal-overlay";
    modalOverlay.id = "editModal";

    let categoryOptions = "";
    let accountOptions = "";
    
    if (t.type === "expense") {
        const categories = ["Food", "Travel", "Shopping", "Recharge", "College", "Beauty", "Entertainment", "Other"];
        categoryOptions = `
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Category</label>
                <select id="editCategory">
                    ${categories.map(cat => `<option ${t.category === cat ? "selected" : ""}>${cat}</option>`).join("")}
                </select>
            </div>
        `;
        accountOptions = `
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Account</label>
                <select id="editAccount">
                    <option ${t.account === "Cash" ? "selected" : ""}>Cash</option>
                    <option ${t.account === "GPay" ? "selected" : ""}>GPay</option>
                </select>
            </div>
        `;
    } else if (t.type === "income") {
        const sources = ["Dad", "Relative", "Refund", "Custom"];
        categoryOptions = `
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Source</label>
                <select id="editCategory">
                    ${sources.map(src => `<option ${t.category === src ? "selected" : ""}>${src}</option>`).join("")}
                </select>
            </div>
        `;
        accountOptions = `
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Account</label>
                <select id="editAccount">
                    <option ${t.account === "Cash" ? "selected" : ""}>Cash</option>
                    <option ${t.account === "GPay" ? "selected" : ""}>GPay</option>
                </select>
            </div>
        `;
    } else if (t.type === "transfer") {
        const parts = t.category.split(" → ");
        const fromAcc = parts[0];
        const toAcc = parts[1];
        categoryOptions = `
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">From</label>
                <select id="editFrom">
                    <option ${fromAcc === "Cash" ? "selected" : ""}>Cash</option>
                    <option ${fromAcc === "GPay" ? "selected" : ""}>GPay</option>
                </select>
            </div>
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">To</label>
                <select id="editTo">
                    <option ${toAcc === "Cash" ? "selected" : ""}>Cash</option>
                    <option ${toAcc === "GPay" ? "selected" : ""}>GPay</option>
                </select>
            </div>
        `;
    }

    const noteInput = t.type === "expense" ? `
        <div style="display: flex; flex-direction: column; gap: 4px;">
            <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Note</label>
            <input id="editNote" type="text" value="${t.note || ''}" />
        </div>
    ` : "";

    modalOverlay.innerHTML = `
        <div class="modal-content">
            <h3 class="modal-header">Edit ${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</h3>
            
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Amount</label>
                <input id="editAmount" type="number" value="${t.amount}" />
            </div>
            
            ${categoryOptions}
            ${accountOptions}
            ${noteInput}
            
            <div style="display: flex; flex-direction: column; gap: 4px;">
                <label style="font-size: 0.85rem; color: var(--text-secondary); font-weight: 600;">Date</label>
                <input id="editDate" type="date" value="${t.date}" />
            </div>
            
            <div class="modal-footer">
                <button onclick="saveEdit(${originalIndex})">Save Changes</button>
                <button class="cancel" onclick="closeEditModal()">Cancel</button>
            </div>
        </div>
    `;
    document.body.appendChild(modalOverlay);
}

function closeEditModal() {
    const modal = document.getElementById("editModal");
    if (modal) {
        modal.remove();
    }
}

function saveEdit(originalIndex) {
    const transactions = getTransactions();
    const t = transactions[originalIndex];
    
    const amount = Number(document.getElementById("editAmount").value);
    const date = document.getElementById("editDate").value;
    
    if (amount <= 0 || isNaN(amount)) {
        alert("Enter valid amount");
        return;
    }
    
    let updatedTx = {
        type: t.type,
        amount: amount,
        date: date
    };
    
    if (t.type === "expense") {
        updatedTx.category = document.getElementById("editCategory").value;
        updatedTx.account = document.getElementById("editAccount").value;
        updatedTx.note = document.getElementById("editNote").value;
    } else if (t.type === "income") {
        updatedTx.category = document.getElementById("editCategory").value;
        updatedTx.account = document.getElementById("editAccount").value;
    } else if (t.type === "transfer") {
        const from = document.getElementById("editFrom").value;
        const to = document.getElementById("editTo").value;
        if (from === to) {
            alert("Choose different accounts");
            return;
        }
        updatedTx.category = `${from} → ${to}`;
    }
    
    const success = updateTransaction(originalIndex, updatedTx);
    if (success) {
        closeEditModal();
        showDashboard();
    }
}

function showExpenseForm() {
    app.innerHTML = `
        ${getTopBar()}
        <div class="setup-container" style="min-height: auto; padding: 24px 20px;">
            <h1>Add Expense</h1>
            <input id="amount" type="number" placeholder="Amount" />
            <select id="category">
                <option>Food</option>
                <option>Travel</option>
                <option>Shopping</option>
                <option>Recharge</option>
                <option>College</option>
                <option>Beauty</option>
                <option>Entertainment</option>
                <option>Other</option>
            </select>
            <select id="account">
                <option>Cash</option>
                <option>GPay</option>
            </select>
            <input id="date" type="date" value="${new Date().toISOString().split('T')[0]}" />
            <input id="note" placeholder="Note" />
            <button onclick="saveExpense()">Save Expense</button>
            <button onclick="showDashboard()">Back</button>
        </div>
    `;
}

function saveExpense() {
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const amount = Number(document.getElementById("amount").value);
    
    if (amount <= 0 || isNaN(amount)) {
        alert("Enter valid amount");
        return;
    }

    const transaction = {
        type: "expense",
        amount: amount,
        category: document.getElementById("category").value,
        account: document.getElementById("account").value,
        note: document.getElementById("note").value,
        date: document.getElementById("date").value
    };

    if (transaction.account === "Cash") {
        if (transaction.amount > user.cash) {
            alert("Insufficient Cash Balance 💸");
            return;
        }
        user.cash -= transaction.amount;
    } else {
        if (transaction.amount > user.gpay) {
            alert("Insufficient GPay Balance 💸");
            return;
        }
        user.gpay -= transaction.amount;
    }

    const transactions = getTransactions();
    transactions.push(transaction);
    saveTransactions(transactions);

    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
    showDashboard();
}

function showIncomeForm() {
    app.innerHTML = `
        ${getTopBar()}
        <div class="setup-container" style="min-height: auto; padding: 24px 20px;">
            <h1>Money Received</h1>
            <input id="amount" type="number" placeholder="Amount" />
            <select id="source">
                <option>Dad</option>
                <option>Relative</option>
                <option>Refund</option>
                <option>Custom</option>
            </select>
            <select id="account">
                <option>Cash</option>
                <option>GPay</option>
            </select>
            <input id="date" type="date" value="${new Date().toISOString().split('T')[0]}" />
            <button onclick="saveIncome()">Save</button>
            <button onclick="showDashboard()">Back</button>
        </div>
    `;
}

function saveIncome() {
    const amount = Number(document.getElementById("amount").value);
    if (amount <= 0 || isNaN(amount)) {
        alert("Enter valid amount");
        return;
    }
    
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const transaction = {
        type: "income",
        amount: amount,
        category: document.getElementById("source").value,
        account: document.getElementById("account").value,
        date: document.getElementById("date").value
    };

    if (transaction.account === "Cash") {
        user.cash += transaction.amount;
    } else {
        user.gpay += transaction.amount;
    }

    const transactions = getTransactions();
    transactions.push(transaction);
    saveTransactions(transactions);

    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
    showDashboard();
}

function showTransferForm() {
    app.innerHTML = `
        ${getTopBar()}
        <div class="setup-container" style="min-height: auto; padding: 24px 20px;">
            <h1>Transfer Money</h1>
            <input id="amount" type="number" placeholder="Amount" />
            <select id="from">
                <option>Cash</option>
                <option>GPay</option>
            </select>
            <select id="to">
                <option>GPay</option>
                <option>Cash</option>
            </select>
            <input id="date" type="date" value="${new Date().toISOString().split('T')[0]}" />
            <button onclick="saveTransfer()">Transfer</button>
            <button onclick="showDashboard()">Back</button>
        </div>
    `;
}

function saveTransfer() {
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const amount = Number(document.getElementById("amount").value);
    const from = document.getElementById("from").value;
    const to = document.getElementById("to").value;

    if (amount <= 0 || isNaN(amount)) {
        alert("Enter valid amount");
        return;
    }

    if (from === to) {
        alert("Choose different accounts");
        return;
    }

    if (from === "Cash") {
        if (amount > user.cash) {
            alert("Insufficient Cash Balance");
            return;
        }
        user.cash -= amount;
        user.gpay += amount;
    } else {
        if (amount > user.gpay) {
            alert("Insufficient GPay Balance");
            return;
        }
        user.gpay -= amount;
        user.cash += amount;
    }

    const transaction = {
        type: "transfer",
        amount: amount,
        category: `${from} → ${to}`,
        date: document.getElementById("date").value
    };

    const transactions = getTransactions();
    transactions.push(transaction);
    saveTransactions(transactions);

    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
    showDashboard();
}
