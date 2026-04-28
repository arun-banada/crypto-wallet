const API_BASE = '/wallet';
let currentUser = null;

// UI Elements
const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const toastEl = document.getElementById('toast');

// Utility: Show Toast
function showToast(message, isError = false) {
    toastEl.textContent = message;
    toastEl.className = `toast show ${isError ? 'error' : 'success'}`;
    setTimeout(() => {
        toastEl.className = 'toast hidden';
    }, 3000);
}

// Utility: Switch Login/Register Tabs
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`${tab}-form`).classList.add('active');
}

// Utility: Send POST Request with URLSearchParams
async function postData(endpoint, data) {
    const params = new URLSearchParams();
    for (const key in data) {
        params.append(key, data[key]);
    }
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
    });
    
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Request failed');
    return result;
}

// Handle Login & Register
async function handleAuth(e, type) {
    e.preventDefault();
    const prefix = type === 'login' ? 'login' : 'reg';
    const username = document.getElementById(`${prefix}-user`).value.trim();
    const password = document.getElementById(`${prefix}-pass`).value.trim();

    try {
        const user = await postData(`/${type}`, { username, password });
        currentUser = user;
        showToast(`Welcome ${username}!`);
        showDashboard();
    } catch (error) {
        showToast(error.message, true);
    }
}

// Show Dashboard
function showDashboard() {
    authScreen.classList.add('hidden');
    dashboardScreen.classList.remove('hidden');
    
    document.getElementById('dash-username').textContent = currentUser.username;
    document.getElementById('dash-address').textContent = `Address: ${currentUser.walletAddress}`;
    updateBalance(currentUser.balance);
    
    loadHistory();
}

function updateBalance(bal) {
    document.getElementById('dash-balance').textContent = `$${parseFloat(bal).toFixed(2)}`;
}

// Logout
function logout() {
    currentUser = null;
    dashboardScreen.classList.add('hidden');
    authScreen.classList.remove('hidden');
    
    document.getElementById('login-form').reset();
    document.getElementById('register-form').reset();
    document.getElementById('send-form').reset();
}

// Handle Send Money
async function handleSend(e) {
    e.preventDefault();
    const to = document.getElementById('send-to').value.trim();
    const amount = parseFloat(document.getElementById('send-amount').value);

    try {
        await postData('/send', { from: currentUser.username, to, amount });
        showToast(`Successfully sent $${amount} to ${to}`);
        
        // Update local balance
        currentUser.balance -= amount;
        updateBalance(currentUser.balance);
        
        document.getElementById('send-form').reset();
        loadHistory();
    } catch (error) {
        showToast(error.message, true);
    }
}

// Load Transaction History
async function loadHistory() {
    try {
        const response = await fetch(`${API_BASE}/history?username=${currentUser.username}`);
        if (!response.ok) throw new Error('Failed to fetch history');
        const history = await response.json();
        
        const listEl = document.getElementById('history-list');
        listEl.innerHTML = '';
        
        if (history.length === 0) {
            listEl.innerHTML = '<div style="text-align:center; color:var(--text-muted); margin-top:20px;">No transactions yet</div>';
            return;
        }

        history.forEach(tx => {
            const isSender = tx.sender === currentUser.username;
            const amountClass = isSender ? 'sent' : 'received';
            const amountPrefix = isSender ? '-' : '+';
            const actionText = isSender ? `Sent to ${tx.receiver}` : `Received from ${tx.sender}`;
            const date = new Date(tx.timestamp).toLocaleString(undefined, {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            listEl.innerHTML += `
                <div class="tx-item">
                    <div class="tx-info">
                        <strong>${actionText}</strong>
                        <span>${date}</span>
                    </div>
                    <div class="tx-amount ${amountClass}">
                        ${amountPrefix}$${parseFloat(tx.amount).toFixed(2)}
                    </div>
                </div>
            `;
        });
    } catch (error) {
        showToast('Error loading history', true);
    }
}
