/* ============================================================
   theme.js — Light / Dark theme toggle for Mera Hisaab
   Runs immediately on script load to prevent FOUC
   ============================================================ */

(function () {
    const STORAGE_KEY = 'meraTheme';
    const DEFAULT = 'dark';

    /* Apply theme to <html> element immediately */
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);

        /* Update PWA theme-color meta */
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.content = theme === 'light' ? '#f0ebff' : '#0B081A';
        }

        /* Update toggle button icon if it already exists in DOM */
        const btn = document.getElementById('themeToggleBtn');
        if (btn) {
            btn.textContent = theme === 'light' ? '🌙' : '☀️';
            btn.title = theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode';
        }
    }

    /* Read saved preference and apply before paint */
    const saved = localStorage.getItem(STORAGE_KEY) || DEFAULT;
    applyTheme(saved);

    /* Global function for toggle button onclick */
    window.toggleTheme = function () {
        const current = document.documentElement.getAttribute('data-theme') || DEFAULT;
        const next = current === 'dark' ? 'light' : 'dark';
        localStorage.setItem(STORAGE_KEY, next);

        /* Animate the button */
        const btn = document.getElementById('themeToggleBtn');
        if (btn) {
            btn.classList.add('spinning');
            setTimeout(() => btn.classList.remove('spinning'), 400);
        }

        applyTheme(next);
    };

    /* Helper used by every screen to inject the top bar */
    window.getTopBar = function (activeScreen) {
        const theme = document.documentElement.getAttribute('data-theme') || DEFAULT;
        const icon = theme === 'light' ? '🌙' : '☀️';
        const tip = theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode';
        return `
            <div class="top-bar">
                <span class="top-bar-title">💜 Mera Hisaab</span>
                <button id="themeToggleBtn"
                        class="theme-toggle-btn"
                        onclick="toggleTheme()"
                        title="${tip}"
                        aria-label="Toggle theme">${icon}</button>
            </div>
        `;
    };
})();
