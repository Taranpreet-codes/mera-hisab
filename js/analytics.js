function getCategoryTotals() {
    const transactions = getTransactions();
    const currentMonth = getCurrentMonth();
    const totals = {};

    transactions.forEach(t => {
        if (t.type === "expense" && t.date && t.date.startsWith(currentMonth)) {
            totals[t.category] = (totals[t.category] || 0) + t.amount;
        }
    });

    return totals;
}