const app = document.getElementById("app");

checkApp();

function checkApp() {
    const user = localStorage.getItem("meraHisaabUser");
    if (!user) {
        showSetupScreen();
    } else {
        showPinScreen();
    }
}

function showPinScreen() {
    app.innerHTML = `
        <div class="setup-container">
            <h1>Mera Hisaab</h1>
            <p>Enter PIN</p>
            <input id="loginPin" type="password" maxlength="4" placeholder="PIN" />
            <button onclick="verifyPin()">Unlock</button>
        </div>
    `;
}

function verifyPin() {
    const user = JSON.parse(localStorage.getItem("meraHisaabUser"));
    const pin = document.getElementById("loginPin").value;
    if (pin === user.pin) {
        showDashboard();
    } else {
        alert("Wrong PIN");
    }
}

function showSetupScreen() {
    app.innerHTML = `
        <div class="setup-container">
            <h1>Mera Hisaab</h1>
            <p>Har Rupaye Da Hisaab</p>
            <input id="name" placeholder="Your Name" />
            <input id="email" placeholder="Email" />
            <input id="password" type="password" placeholder="Password" />
            <input id="pin" type="password" maxlength="4" placeholder="4 Digit PIN" />
            <input id="cash" type="number" placeholder="Opening Cash" />
            <input id="gpay" type="number" placeholder="Opening GPay" />
            <input id="emergency" type="number" placeholder="Emergency Fund" />
            <button onclick="registerUser()">Create Account</button>
        </div>
    `;
}

function registerUser() {
    const user = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
        pin: document.getElementById("pin").value,
        cash: Number(document.getElementById("cash").value) || 0,
        gpay: Number(document.getElementById("gpay").value) || 0,
        emergency: Number(document.getElementById("emergency").value) || 0
    };

    localStorage.setItem("meraHisaabUser", JSON.stringify(user));
    alert("Account Created 💜");
    showDashboard();
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").then(() => {
            console.log("PWA Ready 💜");
        });
    });
}