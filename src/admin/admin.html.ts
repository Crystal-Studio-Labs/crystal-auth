export function getAdminHTML(basePath: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Auth - Admin Console</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-gradient: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      --card-bg: rgba(30, 41, 59, 0.7);
      --card-border: rgba(255, 255, 255, 0.08);
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-hover: #4f46e5;
      --primary-glow: rgba(99, 102, 241, 0.35);
      --accent-green: #10b981;
      --accent-red: #ef4444;
      --accent-yellow: #f59e0b;
      --glass-blur: blur(16px);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Outfit', sans-serif;
      background: var(--bg-gradient);
      color: var(--text-main);
      min-height: 100vh;
      overflow-x: hidden;
    }

    /* Secret Login Overlay */
    #auth-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.95);
      backdrop-filter: blur(12px);
      z-index: 9999;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: opacity 0.4s ease;
    }

    .auth-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 20px;
      padding: 40px;
      width: 100%;
      max-width: 440px;
      text-align: center;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
      backdrop-filter: var(--glass-blur);
    }

    .auth-card h2 {
      font-size: 2rem;
      margin-bottom: 10px;
      background: linear-gradient(to right, #a5b4fc, #6366f1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .auth-card p {
      color: var(--text-muted);
      margin-bottom: 25px;
      font-size: 0.95rem;
    }

    .auth-input-group {
      margin-bottom: 20px;
      text-align: left;
    }

    .auth-input-group label {
      display: block;
      margin-bottom: 8px;
      font-size: 0.85rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .glass-input {
      width: 100%;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 12px 16px;
      color: white;
      font-family: inherit;
      font-size: 1rem;
      outline: none;
      transition: border-color 0.3s;
    }

    .glass-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 10px var(--primary-glow);
    }

    .glass-btn {
      width: 100%;
      background: var(--primary);
      color: white;
      border: none;
      border-radius: 10px;
      padding: 14px;
      font-family: inherit;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.3s, transform 0.2s;
    }

    .glass-btn:hover {
      background: var(--primary-hover);
      transform: translateY(-1px);
    }

    /* Main UI Layout */
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
      border-bottom: 1px solid var(--card-border);
      padding-bottom: 20px;
    }

    .logo-container h1 {
      font-size: 2.2rem;
      font-weight: 700;
      background: linear-gradient(to right, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo-container p {
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-top: 4px;
    }

    .logout-btn {
      background: rgba(239, 68, 68, 0.1);
      color: var(--accent-red);
      border: 1px solid rgba(239, 68, 68, 0.2);
      padding: 10px 20px;
      border-radius: 10px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s;
    }

    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.25);
    }

    /* Tabs */
    .tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
    }

    .tab-btn {
      background: rgba(30, 41, 59, 0.4);
      border: 1px solid var(--card-border);
      color: var(--text-muted);
      padding: 12px 24px;
      border-radius: 12px;
      font-family: inherit;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s;
    }

    .tab-btn.active, .tab-btn:hover {
      background: rgba(99, 102, 241, 0.15);
      border-color: var(--primary);
      color: white;
    }

    /* Cards & Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      padding: 24px;
      backdrop-filter: var(--glass-blur);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .stat-card .label {
      color: var(--text-muted);
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .stat-card .value {
      font-size: 2.2rem;
      font-weight: 700;
    }

    .stat-card .meta {
      font-size: 0.85rem;
      color: var(--accent-green);
      display: flex;
      align-items: center;
      gap: 5px;
    }

    /* Sections */
    .section-panel {
      display: none;
    }

    .section-panel.active {
      display: block;
      animation: fadeIn 0.4s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* Glass table Container */
    .table-container {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 18px;
      overflow: hidden;
      backdrop-filter: var(--glass-blur);
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      background: rgba(15, 23, 42, 0.4);
      padding: 16px 24px;
      font-size: 0.85rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 1px;
      border-bottom: 1px solid var(--card-border);
    }

    td {
      padding: 18px 24px;
      border-bottom: 1px solid var(--card-border);
      font-size: 0.95rem;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tr:hover {
      background: rgba(255, 255, 255, 0.02);
    }

    /* Pills & Badges */
    .pill {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .pill-green { background: rgba(16, 185, 129, 0.15); color: var(--accent-green); border: 1px solid rgba(16, 185, 129, 0.2); }
    .pill-red { background: rgba(239, 68, 68, 0.15); color: var(--accent-red); border: 1px solid rgba(239, 68, 68, 0.2); }
    .pill-yellow { background: rgba(245, 158, 11, 0.15); color: var(--accent-yellow); border: 1px solid rgba(245, 158, 11, 0.2); }
    .pill-blue { background: rgba(59, 130, 246, 0.15); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.2); }

    /* Actions buttons */
    .action-btn {
      background: rgba(255,255,255,0.05);
      border: 1px solid var(--card-border);
      color: white;
      padding: 6px 12px;
      border-radius: 8px;
      font-family: inherit;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.3s;
      margin-right: 5px;
    }

    .action-btn:hover {
      background: var(--primary);
      border-color: var(--primary);
    }

    .action-btn.delete:hover {
      background: var(--accent-red);
      border-color: var(--accent-red);
    }

    /* Logs view */
    .log-row {
      font-family: 'Courier New', Courier, monospace;
      font-size: 0.85rem;
      color: #cbd5e1;
    }

    .log-details {
      color: var(--text-muted);
      font-style: italic;
    }
  </style>
</head>
<body>

  <!-- Secret Verification Modal -->
  <div id="auth-overlay">
    <div class="auth-card">
      <h2>Access Control Console</h2>
      <p>Please authorize yourself by entering the server admin credentials secret configured in options.</p>
      <div class="auth-input-group">
        <label for="admin-secret-field">Admin Secret Key</label>
        <input type="password" id="admin-secret-field" class="glass-input" placeholder="••••••••••••••••">
      </div>
      <button onclick="authorizeConsole()" class="glass-btn">Submit Token</button>
    </div>
  </div>

  <!-- Main Workspace -->
  <div class="container">
    <header>
      <div class="logo-container">
        <h1>🔐 Crystal Auth</h1>
        <p>Dynamic Self-Hosted Authentication Dashboard</p>
      </div>
      <button onclick="logoutConsole()" class="logout-btn">Lock Console</button>
    </header>

    <!-- Nav Tabs -->
    <div class="tabs">
      <button class="tab-btn active" onclick="switchTab('dashboard')">📊 Metrics Overview</button>
      <button class="tab-btn" onclick="switchTab('users')">👥 Accounts Directory</button>
      <button class="tab-btn" onclick="switchTab('logs')">📋 Security Audit Logs</button>
    </div>

    <!-- Metrics Tab -->
    <div id="dashboard" class="section-panel active">
      <div class="stats-grid">
        <div class="stat-card">
          <span class="label">Total Accounts Managed</span>
          <span class="value" id="stat-total-users">-</span>
          <span class="meta" id="stat-verified-users">Verified: -</span>
        </div>
        <div class="stat-card">
          <span class="label">MFA Adoption Rate</span>
          <span class="value" id="stat-mfa-rate">-</span>
          <span class="meta" style="color: #6366f1;">TOTP Engine Active</span>
        </div>
        <div class="stat-card">
          <span class="label">Database Connector</span>
          <span class="value" id="stat-db-adapter" style="font-size: 1.5rem; margin-top: 10px;">-</span>
          <span class="meta" style="color: #c084fc;">IDatabaseAdapter Layer</span>
        </div>
        <div class="stat-card">
          <span class="label">Token Store / Cache</span>
          <span class="value" id="stat-session-adapter" style="font-size: 1.5rem; margin-top: 10px;">-</span>
          <span class="meta" id="stat-system-status">System: Healthy</span>
        </div>
      </div>
    </div>

    <!-- Accounts Directory Tab -->
    <div id="users" class="section-panel">
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Status</th>
              <th>Role</th>
              <th>MFA State</th>
              <th>Lock Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="users-table-body">
            <tr>
              <td colspan="7" style="text-align: center; color: var(--text-muted);">Syncing accounts database...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Security Audit Logs Tab -->
    <div id="logs" class="section-panel">
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Email</th>
              <th>Action Type</th>
              <th>IP Address</th>
              <th>User-Agent</th>
              <th>Details Summary</th>
            </tr>
          </thead>
          <tbody id="logs-table-body">
            <tr>
              <td colspan="6" style="text-align: center; color: var(--text-muted);">Syncing audit logs database...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <script>
    let adminSecret = localStorage.getItem('crystal_admin_secret');
    const API_BASE = '${basePath}';

    document.addEventListener("DOMContentLoaded", () => {
      if (adminSecret) {
        document.getElementById('auth-overlay').style.display = 'none';
        loadAllData();
      }
    });

    function authorizeConsole() {
      const fieldVal = document.getElementById('admin-secret-field').value;
      if (!fieldVal) return;
      adminSecret = fieldVal;
      localStorage.setItem('crystal_admin_secret', adminSecret);
      document.getElementById('auth-overlay').style.display = 'none';
      loadAllData();
    }

    function logoutConsole() {
      localStorage.removeItem('crystal_admin_secret');
      location.reload();
    }

    function switchTab(tabId) {
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      document.querySelectorAll('.section-panel').forEach(panel => panel.classList.remove('active'));
      
      const activeBtn = Array.from(document.querySelectorAll('.tab-btn')).find(b => b.textContent.toLowerCase().includes(tabId === 'users' ? 'accounts' : tabId));
      if (activeBtn) activeBtn.classList.add('active');
      
      document.getElementById(tabId).classList.add('active');
    }

    async function makeRequest(path, options = {}) {
      try {
        const res = await fetch(\`\${API_BASE}\${path}\`, {
          ...options,
          headers: {
            'x-admin-secret': adminSecret,
            'Content-Type': 'application/json',
            ...options.headers
          }
        });
        
        if (res.status === 401) {
          logoutConsole();
          throw new Error('Authentication rejected');
        }
        
        const json = await res.json();
        if (json.status === 'error') {
          alert(json.message);
          throw new Error(json.message);
        }
        return json.data;
      } catch (err) {
        console.error(err);
      }
    }

    async function loadAllData() {
      loadStats();
      loadUsers();
      loadLogs();
    }

    async function loadStats() {
      const stats = await makeRequest('/api/stats');
      if (!stats) return;
      document.getElementById('stat-total-users').textContent = stats.totalUsers;
      document.getElementById('stat-verified-users').textContent = 'Verified: ' + stats.verifiedUsers;
      document.getElementById('stat-mfa-rate').textContent = stats.mfaAdoptionRate + '%';
      document.getElementById('stat-db-adapter').textContent = stats.databaseAdapter.replace('DatabaseAdapter', '');
      document.getElementById('stat-session-adapter').textContent = stats.sessionStoreAdapter.replace('SessionStore', '');
    }

    async function loadUsers() {
      const result = await makeRequest('/api/users');
      if (!result) return;
      
      const tbody = document.getElementById('users-table-body');
      tbody.innerHTML = '';
      
      if (result.users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No user accounts exist in database.</td></tr>';
        return;
      }
      
      result.users.forEach(user => {
        const isLocked = user.lockUntil && new Date(user.lockUntil).getTime() > Date.now();
        const tr = document.createElement('tr');
        
        tr.innerHTML = \`
          <td><strong>\${user.username}</strong></td>
          <td>\${user.email}</td>
          <td><span class="pill \${user.verified ? 'pill-green' : 'pill-yellow'}">\${user.verified ? 'verified' : 'pending'}</span></td>
          <td>
            <select onchange="updateUserRole('\${user.id}', this.value)" style="background: rgba(15,23,42,0.4); border: 1px solid var(--card-border); color: white; padding: 4px 8px; border-radius: 6px; font-family: inherit;">
              <option value="user" \${user.role === 'user' ? 'selected' : ''}>User</option>
              <option value="moderator" \${user.role === 'moderator' ? 'selected' : ''}>Moderator</option>
              <option value="admin" \${user.role === 'admin' ? 'selected' : ''}>Admin</option>
            </select>
          </td>
          <td><span class="pill \${user.mfaEnabled ? 'pill-green' : 'pill-red'}">\${user.mfaEnabled ? 'Enabled' : 'Disabled'}</span></td>
          <td><span class="pill \${isLocked ? 'pill-red' : 'pill-green'}">\${isLocked ? 'Locked' : 'Active'}</span></td>
          <td>
            <button onclick="toggleUserLock('\${user.id}', \${isLocked ? "'unlock'" : "'lock'"})" class="action-btn">\${isLocked ? 'Unlock' : 'Lock'}</button>
            <button onclick="deleteUser('\${user.id}')" class="action-btn delete">Delete</button>
          </td>
        \`;
        tbody.appendChild(tr);
      });
    }

    async function loadLogs() {
      const logs = await makeRequest('/api/logs');
      if (!logs) return;
      
      const tbody = document.getElementById('logs-table-body');
      tbody.innerHTML = '';
      
      if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No security events logged yet.</td></tr>';
        return;
      }
      
      logs.forEach(log => {
        const dateStr = new Date(log.createdAt).toLocaleString();
        const tr = document.createElement('tr');
        
        let actionClass = 'pill-blue';
        if (log.action.includes('success')) actionClass = 'pill-green';
        if (log.action.includes('failed')) actionClass = 'pill-yellow';
        if (log.action.includes('lockout')) actionClass = 'pill-red';
        
        tr.innerHTML = \`
          <td class="log-row">\${dateStr}</td>
          <td>\${log.email}</td>
          <td><span class="pill \${actionClass}">\${log.action}</span></td>
          <td class="log-row">\${log.ipAddress}</td>
          <td class="log-details" style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="\${log.userAgent}">\${log.userAgent}</td>
          <td class="log-details">\${log.details || ''}</td>
        \`;
        tbody.appendChild(tr);
      });
    }

    async function updateUserRole(userId, role) {
      const res = await makeRequest(\`/api/users/\${userId}/role\`, {
        method: 'POST',
        body: JSON.stringify({ role })
      });
      if (res) loadAllData();
    }

    async function toggleUserLock(userId, action) {
      const res = await makeRequest(\`/api/users/\${userId}/lock\`, {
        method: 'POST',
        body: JSON.stringify({ action })
      });
      if (res) loadAllData();
    }

    async function deleteUser(userId) {
      if (!confirm('Are you sure you want to permanently delete this user account? This cannot be undone.')) return;
      const res = await makeRequest(\`/api/users/\${userId}/delete\`, {
        method: 'POST'
      });
      if (res) loadAllData();
    }
  </script>
</body>
</html>
  `;
}
