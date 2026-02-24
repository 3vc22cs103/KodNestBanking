const API_BASE = 'http://localhost:5000/api';

// --- Utility: Show Messaging ---
function showMessage(text, isError = true) {
    const msgDiv = document.getElementById('message');
    msgDiv.textContent = text;
    msgDiv.className = isError ? 'error' : 'success';
    msgDiv.style.display = 'block';
    setTimeout(() => { msgDiv.style.display = 'none'; }, 5000);
}

// --- Toggle Forms ---
const showLoginBtn = document.getElementById('show-login');
const showRegBtn = document.getElementById('show-register');
const regForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');

if (showLoginBtn) {
    showLoginBtn.onclick = (e) => {
        e.preventDefault();
        regForm.style.display = 'none';
        loginForm.style.display = 'block';
    };
}
if (showRegBtn) {
    showRegBtn.onclick = (e) => {
        e.preventDefault();
        regForm.style.display = 'block';
        loginForm.style.display = 'none';
    };
}

// --- Registration Logic ---
const btnRegister = document.getElementById('btn-register');
if (btnRegister) {
    btnRegister.onclick = async () => {
        const data = {
            uid: document.getElementById('reg-uid').value,
            username: document.getElementById('reg-username').value,
            email: document.getElementById('reg-email').value,
            phone: document.getElementById('reg-phone').value,
            password: document.getElementById('reg-password').value,
            role: document.getElementById('reg-role').value
        };

        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (result.success) {
                showMessage(result.message, false);
                // Redirect to login form after 2 seconds
                setTimeout(() => {
                    regForm.style.display = 'none';
                    loginForm.style.display = 'block';
                }, 2000);
            } else {
                showMessage(result.message);
            }
        } catch (err) {
            showMessage('Network error. Is the server running?');
        }
    };
}

// --- Login Logic ---
const btnLogin = document.getElementById('btn-login');
if (btnLogin) {
    btnLogin.onclick = async () => {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username, password })
            });
            const result = await res.json();
            if (result.success) {
                // Store username and token (backup for when cookies are blocked)
                localStorage.setItem('kodbank_user', username);
                localStorage.setItem('kodbank_token', result.token);
                window.location.href = 'userdashboard.html';
            } else {
                showMessage(result.message);
            }
        } catch (err) {
            showMessage('Login failed. Server error.');
        }
    };
}

// --- Dashboard Logic ---
const btnCheckBalance = document.getElementById('btn-check-balance');
if (btnCheckBalance) {
    // Set welcome message
    const storedUser = localStorage.getItem('kodbank_user');
    if (storedUser) document.getElementById('welcome-user').textContent = `Welcome back, ${storedUser}!`;

    btnCheckBalance.onclick = async () => {
        try {
            const token = localStorage.getItem('kodbank_token');
            const res = await fetch(`${API_BASE}/user/balance`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });

            // To ensure it works even if cookies are tricky in some dev setups, 
            // the server also returns the token in JSON which we could have stored,
            // but the requirement says "store in cookie" and backend "gets token from request".

            const result = await res.json();
            if (result.success) {
                const balDiv = document.getElementById('balance-container');
                const balVal = document.getElementById('balance-val');
                balVal.textContent = `$${result.balance.toLocaleString()}`;
                balDiv.style.display = 'block';

                // --- Party Popper Animation ---
                confetti({
                    particleCount: 150,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#6366f1', '#10b981', '#ffffff']
                });
            } else {
                showMessage(result.message + ' Redirecting to login...');
                setTimeout(() => { window.location.href = 'index.html'; }, 3000);
            }
        } catch (err) {
            showMessage('Error fetching balance.');
        }
    };
}

// --- Logout ---
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.onclick = async () => {
        await fetch(`${API_BASE}/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        localStorage.removeItem('kodbank_user');
        localStorage.removeItem('kodbank_token');
        window.location.href = 'index.html';
    };
}
