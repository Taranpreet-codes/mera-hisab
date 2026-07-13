/* ============================================================
   balancesheet.js — Full Balance Sheet for Mera Hisaab
   Reads from same localStorage as transactions.js
   ============================================================ */

/* ---- State ------------------------------------------------- */
let bsState = {
    dateRange: 'all',   // 'month' | '3month' | 'year' | 'all'
    txType: 'all',      // 'all' | 'income' | 'expense'
    wallet: 'all',      // 'all' | 'Cash' | 'GPay'
    sortAsc: false      // false = newest first
};

/* ---- Helpers ----------------------------------------------- */

/**
 * Compute original opening balances by reverse-replaying all transactions
 * from the current user.cash / user.gpay state.
 */
function bsGetOpeningBalances() {
    const user = JSON.parse(localStorage.getItem('meraHisaabUser'));
    const transactions = getTransactions(); // oldest-first array

    let cashBal = user.cash;
    let gpayBal = user.gpay;

    // Walk backwards to undo every transaction
    [...transactions].reverse().forEach(tx => {
        if (tx.type === 'expense') {
            if (tx.account === 'Cash') cashBal += tx.amount;
            else gpayBal += tx.amount;
        } else if (tx.type === 'income') {
            if (tx.account === 'Cash') cashBal -= tx.amount;
            else gpayBal -= tx.amount;
        } else if (tx.type === 'transfer') {
            const parts = tx.category.split(' → ');
            const from = parts[0];
            const to = parts[1];
            if (from === 'Cash') { cashBal += tx.amount; gpayBal -= tx.amount; }
            else { gpayBal += tx.amount; cashBal -= tx.amount; }
        }
    });

    return { openingCash: cashBal, openingGPay: gpayBal };
}

/**
 * Attach _cashBal and _gpayBal snapshots to each transaction (oldest-first).
 * Returns enriched array; caller should reverse for display.
 */
function bsComputeRunningBalances(transactions) {
    const { openingCash, openingGPay } = bsGetOpeningBalances();
    let cashBal = openingCash;
    let gpayBal = openingGPay;

    return transactions.map(tx => {
        const enriched = { ...tx };

        if (tx.type === 'expense') {
            if (tx.account === 'Cash') cashBal -= tx.amount;
            else gpayBal -= tx.amount;
        } else if (tx.type === 'income') {
            if (tx.account === 'Cash') cashBal += tx.amount;
            else gpayBal += tx.amount;
        } else if (tx.type === 'transfer') {
            const parts = tx.category.split(' → ');
            const from = parts[0];
            if (from === 'Cash') { cashBal -= tx.amount; gpayBal += tx.amount; }
            else { gpayBal -= tx.amount; cashBal += tx.amount; }
        }

        enriched._cashBal = cashBal;
        enriched._gpayBal = gpayBal;
        return enriched;
    });
}

/** Filter transactions by date range */
function bsFilterByDate(transactions, range) {
    const now = new Date();
    return transactions.filter(tx => {
        if (!tx.date) return true;
        const d = new Date(tx.date);
        if (range === 'month') {
            return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        } else if (range === '3month') {
            const cutoff = new Date(now.getFullYear(), now.getMonth() - 2, 1);
            return d >= cutoff;
        } else if (range === 'year') {
            return d.getFullYear() === now.getFullYear();
        }
        return true; // 'all'
    });
}

/** Apply all active filters */
function bsApplyFilters(enrichedTxs) {
    let filtered = bsFilterByDate(enrichedTxs, bsState.dateRange);

    if (bsState.txType !== 'all') {
        filtered = filtered.filter(tx => tx.type === bsState.txType);
    }

    if (bsState.wallet !== 'all') {
        filtered = filtered.filter(tx => {
            if (tx.type === 'transfer') {
                return tx.category.includes(bsState.wallet);
            }
            return tx.account === bsState.wallet;
        });
    }

    return filtered;
}

/* ---- Render helpers ---------------------------------------- */

function bsTypeBadge(type) {
    if (type === 'income') return '<span class="bs-badge bs-badge-credit">CREDIT</span>';
    if (type === 'expense') return '<span class="bs-badge bs-badge-debit">DEBIT</span>';
    return '<span class="bs-badge bs-badge-transfer">TRANSFER</span>';
}

function bsWalletBadge(tx) {
    if (tx.type === 'transfer') {
        return `<span class="bs-wallet-badge bs-wallet-transfer">${tx.category}</span>`;
    }
    const w = tx.account;
    if (w === 'Cash') return '<span class="bs-wallet-badge bs-wallet-cash">💵 Cash</span>';
    return '<span class="bs-wallet-badge bs-wallet-gpay">📱 GPay</span>';
}

/** Renders Summary Cards (Section A) */
function bsRenderSummary(filtered) {
    const user = JSON.parse(localStorage.getItem('meraHisaabUser'));
    const totalCredited = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalDebited = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const netBalance = totalCredited - totalDebited;
    const currentWallet = user.cash + user.gpay;

    return `
        <div class="bs-summary-grid">
            <div class="bs-summary-card bs-card-credit">
                <div class="bs-card-icon">💚</div>
                <div class="bs-card-label">Total Credited</div>
                <div class="bs-card-value">${formatCurrency(totalCredited)}</div>
            </div>
            <div class="bs-summary-card bs-card-debit">
                <div class="bs-card-icon">🔴</div>
                <div class="bs-card-label">Total Debited</div>
                <div class="bs-card-value">${formatCurrency(totalDebited)}</div>
            </div>
            <div class="bs-summary-card bs-card-net">
                <div class="bs-card-icon">💜</div>
                <div class="bs-card-label">Net Balance</div>
                <div class="bs-card-value ${netBalance >= 0 ? 'bs-positive' : 'bs-negative'}">${formatCurrency(netBalance)}</div>
            </div>
            <div class="bs-summary-card bs-card-wallet">
                <div class="bs-card-icon">💵</div>
                <div class="bs-card-label">Current Wallet</div>
                <div class="bs-card-value">${formatCurrency(currentWallet)}</div>
            </div>
        </div>
    `;
}

/** Renders the Ledger Table (Section B) */
function bsRenderLedger(filtered, walletFilter) {
    const hideCash = walletFilter === 'GPay';
    const hideGPay = walletFilter === 'Cash';

    const sorted = bsState.sortAsc ? [...filtered] : [...filtered].reverse();

    if (sorted.length === 0) {
        return `<div class="bs-empty">No transactions match the current filters 💜</div>`;
    }

    // Desktop table
    let tableRows = sorted.map((tx, i) => {
        const isCash = tx.account === 'Cash' || (tx.type === 'transfer' && tx.category.startsWith('Cash'));
        const isGPay = tx.account === 'GPay' || (tx.type === 'transfer' && tx.category.startsWith('GPay'));
        const cashCellClass = isCash ? 'bs-active-cash' : 'bs-inactive-bal';
        const gpayCellClass = isGPay ? 'bs-active-gpay' : 'bs-inactive-bal';
        const rowClass = i % 2 === 0 ? 'bs-row-even' : 'bs-row-odd';
        const amtPrefix = tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '';
        const amtClass = tx.type === 'income' ? 'bs-amt-credit' : tx.type === 'expense' ? 'bs-amt-debit' : 'bs-amt-transfer';
        const note = tx.note || '—';
        const category = tx.type === 'transfer' ? '🔄 Transfer' : tx.category;

        return `
            <tr class="${rowClass}">
                <td class="bs-td-num">${sorted.length - i}</td>
                <td class="bs-td-date">${formatDate(tx.date)}</td>
                <td>${bsTypeBadge(tx.type)}</td>
                <td>${category}</td>
                <td class="bs-td-note">${note}</td>
                <td>${bsWalletBadge(tx)}</td>
                <td class="${amtClass}">${amtPrefix}${formatCurrency(tx.amount)}</td>
                ${!hideCash ? `<td class="${cashCellClass}">${formatCurrency(tx._cashBal)}</td>` : ''}
                ${!hideGPay ? `<td class="${gpayCellClass}">${formatCurrency(tx._gpayBal)}</td>` : ''}
            </tr>
        `;
    }).join('');

    const sortIcon = bsState.sortAsc ? '↑' : '↓';

    const tableHead = `
        <tr>
            <th>#</th>
            <th>Date <button class="bs-sort-btn" onclick="bsToggleSort()">${sortIcon}</button></th>
            <th>Type</th>
            <th>Category</th>
            <th>Note</th>
            <th>Wallet</th>
            <th>Amount (₹)</th>
            ${!hideCash ? '<th>💵 Cash Bal</th>' : ''}
            ${!hideGPay ? '<th>📱 GPay Bal</th>' : ''}
        </tr>
    `;

    // Mobile card view
    const mobileCards = sorted.map((tx, i) => {
        const amtPrefix = tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '';
        const amtClass = tx.type === 'income' ? 'bs-amt-credit' : tx.type === 'expense' ? 'bs-amt-debit' : 'bs-amt-transfer';
        const category = tx.type === 'transfer' ? '🔄 Transfer' : tx.category;

        return `
            <div class="bs-mobile-card">
                <div class="bs-mobile-top">
                    <span class="bs-mobile-date">${formatDate(tx.date)}</span>
                    <div class="bs-mobile-badges">${bsTypeBadge(tx.type)} ${bsWalletBadge(tx)}</div>
                </div>
                <div class="bs-mobile-cat">${category}${tx.note ? ' · ' + tx.note : ''}</div>
                <div class="bs-mobile-bottom">
                    <span class="${amtClass} bs-mobile-amount">${amtPrefix}${formatCurrency(tx.amount)}</span>
                    <div class="bs-mobile-bals">
                        ${!hideCash ? `<span class="bs-mobile-cash">💵 ${formatCurrency(tx._cashBal)}</span>` : ''}
                        ${!hideGPay ? `<span class="bs-mobile-gpay">📱 ${formatCurrency(tx._gpayBal)}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    return `
        <div class="bs-ledger-wrap">
            <div class="bs-table-scroll">
                <table class="bs-table">
                    <thead>${tableHead}</thead>
                    <tbody>${tableRows}</tbody>
                </table>
            </div>
            <div class="bs-mobile-list">${mobileCards}</div>
        </div>
    `;
}

/** Renders Category Breakdown (Section C) */
function bsRenderCategoryBreakdown(filtered) {
    const expenses = filtered.filter(t => t.type === 'expense');
    const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
    if (totalExpense === 0) {
        return `<div class="bs-empty">No expense data for selected filters.</div>`;
    }

    // Aggregate by category
    const catTotals = {};
    const catCash = {};
    const catGPay = {};

    expenses.forEach(t => {
        const cat = t.category || 'Other';
        catTotals[cat] = (catTotals[cat] || 0) + t.amount;
        if (t.account === 'Cash') catCash[cat] = (catCash[cat] || 0) + t.amount;
        else catGPay[cat] = (catGPay[cat] || 0) + t.amount;
    });

    const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const maxVal = sorted[0][1];

    const rows = sorted.map(([cat, total]) => {
        const pct = Math.round((total / totalExpense) * 100);
        const barWidth = Math.round((total / maxVal) * 100);
        const cashAmt = catCash[cat] || 0;
        const gpayAmt = catGPay[cat] || 0;

        return `
            <div class="bs-cat-row">
                <div class="bs-cat-info">
                    <span class="bs-cat-name">${cat}</span>
                    <span class="bs-cat-pct">${pct}%</span>
                </div>
                <div class="bs-cat-bar-bg">
                    <div class="bs-cat-bar-fill" style="width: ${barWidth}%"></div>
                </div>
                <div class="bs-cat-wallets">
                    <span class="bs-cat-cash">💵 ${formatCurrency(cashAmt)}</span>
                    <span class="bs-cat-gpay">📱 ${formatCurrency(gpayAmt)}</span>
                    <span class="bs-cat-total">${formatCurrency(total)}</span>
                </div>
            </div>
        `;
    }).join('');

    return `<div class="bs-cat-breakdown">${rows}</div>`;
}

/** Renders the filter controls */
function bsRenderFilters() {
    const dateRanges = [
        { label: 'This Month', value: 'month' },
        { label: 'Last 3 Months', value: '3month' },
        { label: 'This Year', value: 'year' },
        { label: 'All Time', value: 'all' }
    ];
    const types = [
        { label: 'All', value: 'all' },
        { label: '💚 Credit', value: 'income' },
        { label: '🔴 Debit', value: 'expense' }
    ];
    const wallets = [
        { label: 'All', value: 'all' },
        { label: '💵 Cash', value: 'Cash' },
        { label: '📱 GPay', value: 'GPay' }
    ];

    const datePills = dateRanges.map(d =>
        `<button class="bs-pill ${bsState.dateRange === d.value ? 'bs-pill-active' : ''}" onclick="bsSetFilter('dateRange','${d.value}')">${d.label}</button>`
    ).join('');

    const typePills = types.map(t =>
        `<button class="bs-pill ${bsState.txType === t.value ? 'bs-pill-active' : ''}" onclick="bsSetFilter('txType','${t.value}')">${t.label}</button>`
    ).join('');

    const walletPills = wallets.map(w =>
        `<button class="bs-pill ${bsState.wallet === w.value ? 'bs-pill-active' : ''}" onclick="bsSetFilter('wallet','${w.value}')">${w.label}</button>`
    ).join('');

    return `
        <div class="bs-filters">
            <div class="bs-filter-row">
                <span class="bs-filter-label">📅 Period</span>
                <div class="bs-pill-group">${datePills}</div>
            </div>
            <div class="bs-filter-row">
                <span class="bs-filter-label">🔖 Type</span>
                <div class="bs-pill-group">${typePills}</div>
            </div>
            <div class="bs-filter-row">
                <span class="bs-filter-label">👛 Wallet</span>
                <div class="bs-pill-group">${walletPills}</div>
            </div>
        </div>
    `;
}

/* ---- Main render ------------------------------------------- */

function bsRender() {
    const panel = document.getElementById('bsPanel');
    if (!panel) return;

    const allTxs = getTransactions(); // oldest-first, raw
    const enriched = bsComputeRunningBalances(allTxs); // still oldest-first with _cashBal/_gpayBal
    const filtered = bsApplyFilters(enriched);

    panel.innerHTML = `
        <div class="bs-header">
            <button class="bs-close-btn" onclick="closeBalanceSheet()" aria-label="Close">✕</button>
            <h2 class="bs-title">📊 Balance Sheet</h2>
            <button class="bs-export-btn" onclick="bsExportCSV()" title="Export CSV">📥 Export CSV</button>
        </div>

        ${bsRenderFilters()}

        <section class="bs-section">
            <h3 class="bs-section-title">Summary</h3>
            ${bsRenderSummary(filtered)}
        </section>

        <section class="bs-section">
            <h3 class="bs-section-title">Ledger — ${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}</h3>
            ${bsRenderLedger(filtered, bsState.wallet)}
        </section>

        <section class="bs-section">
            <h3 class="bs-section-title">Category Breakdown</h3>
            ${bsRenderCategoryBreakdown(filtered)}
        </section>
    `;
}

/* ---- Public API -------------------------------------------- */

window.showBalanceSheet = function () {
    // Reset state
    bsState = { dateRange: 'all', txType: 'all', wallet: 'all', sortAsc: false };

    // Create overlay
    const overlay = document.createElement('div');
    overlay.id = 'bsOverlay';
    overlay.className = 'bs-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Balance Sheet');

    overlay.innerHTML = `<div class="bs-panel" id="bsPanel"></div>`;

    // Close when clicking backdrop
    overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeBalanceSheet();
    });

    document.body.appendChild(overlay);

    // Trigger slide-up animation
    requestAnimationFrame(() => {
        overlay.classList.add('bs-overlay-visible');
    });

    bsRender();
};

window.closeBalanceSheet = function () {
    const overlay = document.getElementById('bsOverlay');
    if (!overlay) return;
    overlay.classList.remove('bs-overlay-visible');
    setTimeout(() => overlay.remove(), 350);
};

window.bsSetFilter = function (key, value) {
    bsState[key] = value;
    bsRender();
};

window.bsToggleSort = function () {
    bsState.sortAsc = !bsState.sortAsc;
    bsRender();
};

/* ---- CSV Export -------------------------------------------- */

window.bsExportCSV = function () {
    const allTxs = getTransactions();
    const enriched = bsComputeRunningBalances(allTxs);
    const filtered = bsApplyFilters(enriched);
    const sorted = bsState.sortAsc ? [...filtered] : [...filtered].reverse();

    const headers = ['#', 'Date', 'Type', 'Category', 'Note', 'Wallet', 'Amount (INR)', 'Cash Balance', 'GPay Balance'];

    const rows = sorted.map((tx, i) => {
        const wallet = tx.type === 'transfer' ? tx.category : (tx.account || '');
        const note = (tx.note || '').replace(/,/g, ';');
        const category = tx.type === 'transfer' ? 'Transfer' : (tx.category || '');
        return [
            sorted.length - i,
            tx.date,
            tx.type.toUpperCase(),
            category,
            note,
            wallet,
            tx.amount,
            tx._cashBal.toFixed(2),
            tx._gpayBal.toFixed(2)
        ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mera-hisaab-balance-sheet-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};
