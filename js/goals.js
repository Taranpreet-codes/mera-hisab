function getGoals() {
    return JSON.parse(localStorage.getItem("goals")) || [];
}

function saveGoals(goals) {
    localStorage.setItem("goals", JSON.stringify(goals));
}

function showGoalsScreen() {
    const goals = getGoals();

    let goalsHtml = "";

    if (goals.length === 0) {
        goalsHtml = `
            <div class="empty-state" style="margin-top: 20px;">
                <span style="font-size: 2.5rem; display: block; margin-bottom: 10px;">🎯</span>
                <p>No savings goals yet.</p>
                <p style="font-size: 0.8rem; margin-top: 4px;">Create one above to start tracking!</p>
            </div>
        `;
    } else {
        goalsHtml = `<div class="goals-list">`;

        goals.forEach((goal, index) => {
            const percentage = goal.target > 0
                ? Math.min(100, Math.round((goal.saved / goal.target) * 100))
                : 0;

            const isComplete = percentage >= 100;
            const remaining = Math.max(0, goal.target - goal.saved);

            // SVG ring calculations
            const radius = 27;
            const circumference = 2 * Math.PI * radius; // ~169.65
            const offset = circumference - (percentage / 100) * circumference;
            const ringColor = isComplete ? "#10b981" : "#8b5cf6";

            goalsHtml += `
                <div class="goal-card ${isComplete ? 'completed' : ''}">
                    <div class="goal-ring">
                        <svg width="64" height="64" viewBox="0 0 64 64">
                            <circle class="goal-ring-bg" cx="32" cy="32" r="${radius}"></circle>
                            <circle class="goal-ring-fill" cx="32" cy="32" r="${radius}"
                                stroke="${ringColor}"
                                stroke-dasharray="${circumference}"
                                stroke-dashoffset="${offset}">
                            </circle>
                        </svg>
                        <div class="goal-ring-label">${percentage}%</div>
                    </div>

                    <div class="goal-details">
                        <div class="goal-title">${isComplete ? '✅ ' : ''}${goal.title}</div>
                        <div class="goal-amount">
                            <span>${formatCurrency(goal.saved)}</span> / ${formatCurrency(goal.target)}
                        </div>
                        ${!isComplete ? `<div style="font-size: 0.75rem; color: var(--text-secondary);">${formatCurrency(remaining)} remaining</div>` : `<div style="font-size: 0.75rem; color: #10b981; font-weight: 600;">🎉 Goal Complete!</div>`}

                        ${!isComplete ? `
                        <div class="goal-controls">
                            <input type="number" id="goalInput${index}" placeholder="₹ Amt" min="1" />
                            <button class="goal-btn deposit" onclick="depositGoal(${index})" title="Deposit">+</button>
                            <button class="goal-btn withdraw" onclick="withdrawGoal(${index})" title="Withdraw">−</button>
                        </div>
                        ` : ''}
                    </div>

                    <div class="goal-actions-row">
                        <button class="goal-btn delete-goal" onclick="deleteGoal(${index})" title="Delete Goal">🗑️</button>
                    </div>
                </div>
            `;
        });

        goalsHtml += `</div>`;
    }

    app.innerHTML = `
        ${getTopBar()}
        <div class="setup-container" style="min-height: auto; padding: 24px 20px;">
            <h1 style="font-size: 2rem; text-align: left;">🎯 Savings Goals</h1>

            <div class="card" style="padding: 20px;">
                <h3 style="font-size: 1rem; font-weight: 700; margin-bottom: 12px; color: var(--text-primary);">Create New Goal</h3>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                    <input id="goalTitle" placeholder="Goal Name (e.g., New Phone)" />
                    <input id="goalTarget" type="number" placeholder="Target Amount (₹)" min="1" />
                    <button onclick="addGoal()">Add Goal</button>
                </div>
            </div>

            ${goalsHtml}

            <button class="cancel" onclick="showDashboard()" style="background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-primary); box-shadow: none; margin-top: 10px;">
                ← Back to Dashboard
            </button>
        </div>
    `;
}

function addGoal() {
    const title = document.getElementById("goalTitle").value.trim();
    const target = Number(document.getElementById("goalTarget").value);

    if (!title) {
        alert("Please enter a goal name.");
        return;
    }
    if (target <= 0 || isNaN(target)) {
        alert("Please enter a valid target amount.");
        return;
    }

    const goals = getGoals();
    goals.push({ title, target, saved: 0 });
    saveGoals(goals);
    showGoalsScreen();
}

function depositGoal(index) {
    const input = document.getElementById(`goalInput${index}`);
    const amount = Number(input.value);

    if (amount <= 0 || isNaN(amount)) {
        alert("Enter a valid deposit amount.");
        return;
    }

    const goals = getGoals();
    const goal = goals[index];

    // Cap the deposit to what's remaining
    const remaining = goal.target - goal.saved;
    const actualDeposit = Math.min(amount, remaining);

    goal.saved += actualDeposit;
    saveGoals(goals);

    if (goal.saved >= goal.target) {
        alert(`🎉 Congratulations! You've completed the goal "${goal.title}"!`);
    }

    showGoalsScreen();
}

function withdrawGoal(index) {
    const input = document.getElementById(`goalInput${index}`);
    const amount = Number(input.value);

    if (amount <= 0 || isNaN(amount)) {
        alert("Enter a valid withdrawal amount.");
        return;
    }

    const goals = getGoals();
    const goal = goals[index];

    if (amount > goal.saved) {
        alert(`You can only withdraw up to ${formatCurrency(goal.saved)} from this goal.`);
        return;
    }

    goal.saved -= amount;
    saveGoals(goals);
    showGoalsScreen();
}

function deleteGoal(index) {
    if (!confirm("Are you sure you want to delete this savings goal? This cannot be undone.")) {
        return;
    }

    const goals = getGoals();
    goals.splice(index, 1);
    saveGoals(goals);
    showGoalsScreen();
}
