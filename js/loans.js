/* Udhaar (Loans) Tracker */

// ----- Data Layer -----
function getUdhaar() {
    return JSON.parse(localStorage.getItem("loans")) || [];
}

function saveUdhaar(data) {
    localStorage.setItem("loans", JSON.stringify(data));
}

// ----- Balance Helpers -----
function getUser() {
    return JSON.parse(localStorage.getItem("meraHisaabUser")) || { cash: 0, gpay: 0 };
}

function setUser(user) {
    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
}

function adjustBalance(wallet, delta) {
    const user = getUser();
    if (wallet === "Cash") {
        user.cash += delta;
    } else if (wallet === "GPay") {
        user.gpay += delta;
    }
    setUser(user);
    // Update dashboard balances if visible
    if (window.updateBalances) window.updateBalances();
}

// ----- UI Rendering -----
function showLoansScreen() {
    const udhaar = getUdhaar();
    const user = getUser();

    // Calculate aggregates
    let totalLent = 0, totalBorrowed = 0;
    udhaar.forEach(l => {
        if (l.type === "Lent") totalLent += l.amount;
        else totalBorrowed += l.amount;
    });
    const net = totalBorrowed - totalLent; // positive means user is owed less than they owe

    // Header summary
    const summaryHtml = `
        <div class="udhaar-summary">
            <div class="summary-item"><span class="label">Lent</span><span class="value">${formatCurrency(totalLent)}</span></div>
            <div class="summary-item"><span class="label">Borrowed</span><span class="value">${formatCurrency(totalBorrowed)}</span></div>
            <div class="summary-item net ${net >= 0 ? 'positive' : 'negative'}"><span class="label">Net</span><span class="value">${formatCurrency(net)}</span></div>
        </div>
    `;

    // Controls (add new loan)
    const controlsHtml = `
        <div class="udhaar-controls card">
            <h3>Create New Entry</h3>
            <input id="person" placeholder="Person Name" />
            <input id="loanAmount" type="number" placeholder="Amount (₹)" min="1" />
            <select id="loanType">
                <option value="Borrowed">Borrowed (you received)</option>
                <option value="Lent">Lent (you gave)</option>
            </select>
            <select id="loanWallet">
                <option value="Cash">Cash</option>
                <option value="GPay">GPay</option>
            </select>
            <button class="add" onclick="addUdhaar()">Add</button>
        </div>
    `;

    // Filter & Search UI
    const filterHtml = `
        <div class="udhaar-filters">
            <input class="search-input" id="udhaarSearch" type="text" placeholder="Search by name..." oninput="filterUdhaar()" />
            <div class="filter-group">
                <button class="filter-pill active" data-filter="all" onclick="setUdhaarFilter('all')">All</button>
                <button class="filter-pill" data-filter="Lent" onclick="setUdhaarFilter('Lent')">Lent</button>
                <button class="filter-pill" data-filter="Borrowed" onclick="setUdhaarFilter('Borrowed')">Borrowed</button>
            </div>
        </div>
    `;

    // Loan list
    const listHtml = renderUdhaarList(udhaar);

    // Assemble screen
    app.innerHTML = `
        ${getTopBar()}
        <div class="setup-container" style="min-height: auto; padding: 24px 20px;">
            <h1 style="font-size:2rem;">🤝 Udhaar Tracker</h1>
            ${summaryHtml}
            ${controlsHtml}
            ${filterHtml}
            <div class="udhaar-list card">
                ${listHtml}
            </div>
            <button class="cancel" onclick="showDashboard()" style="margin-top:12px;">← Back to Dashboard</button>
        </div>
    `;

    // Initialize filter state
    window._udhaarFilter = 'all';
    window._udhaarSearch = '';
}

function renderUdhaarList(data) {
    const filtered = data.filter(l => {
        const matchesFilter = window._udhaarFilter === 'all' || l.type === window._udhaarFilter;
        const matchesSearch = l.person.toLowerCase().includes(window._udhaarSearch.toLowerCase());
        return matchesFilter && matchesSearch;
    });
    if (filtered.length === 0) {
        return `<div class="empty-state">No matching entries.</div>`;
    }
    return filtered.map((loan, idx) => `
        <div class="udhaar-card ${loan.type === 'Lent' ? 'lent' : 'borrowed'}">
            <div class="udhaar-info">
                <div class="person">${loan.person}</div>
                <div class="amount">${formatCurrency(loan.amount)}</div>
                <div class="type-wallet"><span class="type">${loan.type}</span> • <span class="wallet">${loan.wallet}</span></div>
            </div>
            <button class="settle-btn" title="Settle" onclick="settleUdhaar(${idx})">✔️</button>
        </div>
    `).join('');
}

function addUdhaar() {
    const person = document.getElementById('person').value.trim();
    const amount = Number(document.getElementById('loanAmount').value);
    const type = document.getElementById('loanType').value;
    const wallet = document.getElementById('loanWallet').value;

    if (!person) { alert('Enter a person name.'); return; }
    if (!amount || amount <= 0) { alert('Enter a valid amount.'); return; }
    if (!wallet) { alert('Select a wallet.'); return; }

    // Balance validation
    if (type === 'Lent') {
        const user = getUser();
        const balance = wallet === 'Cash' ? user.cash : user.gpay;
        if (balance < amount) { alert('Insufficient funds in selected wallet.'); return; }
        adjustBalance(wallet, -amount);
    } else { // Borrowed
        adjustBalance(wallet, amount);
    }

    const udhaar = getUdhaar();
    udhaar.push({ person, amount, type, wallet });
    saveUdhaar(udhaar);
    showLoansScreen();
}

function settleUdhaar(index) {
    const udhaar = getUdhaar();
    const entry = udhaar[index];
    if (!entry) return;
    if (!confirm(`Settle this ${entry.type.toLowerCase()} entry of ${formatCurrency(entry.amount)} with ${entry.person}?`)) return;

    // Reverse balance impact
    if (entry.type === 'Lent') {
        // When settling a lent entry, user receives money back
        adjustBalance(entry.wallet, entry.amount);
    } else {
        // Settling a borrowed entry means returning money
        const user = getUser();
        const balance = entry.wallet === 'Cash' ? user.cash : user.gpay;
        if (balance < entry.amount) {
            alert('Insufficient funds to settle this borrowed loan.');
            return;
        }
        adjustBalance(entry.wallet, -entry.amount);
    }

    // Remove entry
    udhaar.splice(index, 1);
    saveUdhaar(udhaar);
    showLoansScreen();
}

function setUdhaarFilter(filter) {
    window._udhaarFilter = filter;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p.dataset.filter === filter));
    // Re-render list
    const listContainer = document.querySelector('.udhaar-list');
    if (listContainer) listContainer.innerHTML = renderUdhaarList(getUdhaar());
}

function filterUdhaar() {
    window._udhaarSearch = document.getElementById('udhaarSearch').value;
    const listContainer = document.querySelector('.udhaar-list');
    if (listContainer) listContainer.innerHTML = renderUdhaarList(getUdhaar());
}

// Helper to format currency (uses utils if available)
function formatCurrency(val) {
    if (window.formatCurrency) return window.formatCurrency(val);
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
}
