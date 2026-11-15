// Examples Website Pages Template Helper

export function getBaseCSS() {
  return `
    :root {
      --bg: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
      --card-bg: rgba(30, 41, 59, 0.7);
      --card-border: rgba(255, 255, 255, 0.08);
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-hover: #4f46e5;
      --primary-glow: rgba(99, 102, 241, 0.3);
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
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .container {
      width: 100%;
      max-width: 500px;
      animation: fadeIn 0.4s ease;
    }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 24px;
      padding: 40px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
      backdrop-filter: var(--glass-blur);
    }

    h2 {
      font-size: 2.2rem;
      font-weight: 700;
      text-align: center;
      margin-bottom: 8px;
      background: linear-gradient(to right, #a5b4fc, #6366f1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .subtitle {
      color: var(--text-muted);
      text-align: center;
      margin-bottom: 30px;
      font-size: 0.95rem;
    }

    .input-group {
      margin-bottom: 20px;
    }

    .input-group label {
      display: block;
      margin-bottom: 8px;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .input-field {
      width: 100%;
      background: rgba(15, 23, 42, 0.5);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 12px 16px;
      color: white;
      font-family: inherit;
      font-size: 1rem;
      outline: none;
      transition: border-color 0.3s, box-shadow 0.3s;
    }

    .input-field:focus {
      border-color: var(--primary);
      box-shadow: 0 0 10px var(--primary-glow);
    }

    .btn {
      width: 100%;
      background: var(--primary);
      color: white;
      border: none;
      border-radius: 12px;
      padding: 14px;
      font-family: inherit;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
    }

    .btn:hover {
      background: var(--primary-hover);
      transform: translateY(-1px);
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--card-border);
    }

    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .btn-danger {
      background: var(--accent-red);
    }
    .btn-danger:hover {
      background: #dc2626;
    }

    .social-login-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      margin-top: 25px;
      border-top: 1px solid rgba(255,255,255,0.06);
      padding-top: 25px;
    }

    .social-btn {
      width: 100%;
      background: rgba(255,255,255,0.03);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 12px;
      color: white;
      font-family: inherit;
      font-size: 0.95rem;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.3s;
    }

    .social-btn:hover {
      background: rgba(255,255,255,0.08);
    }

    .link-text {
      text-align: center;
      margin-top: 20px;
      font-size: 0.9rem;
      color: var(--text-muted);
    }

    .link-text a {
      color: var(--primary);
      text-decoration: none;
      font-weight: 500;
    }

    .link-text a:hover {
      text-decoration: underline;
    }

    /* Message Alert */
    .alert {
      padding: 12px 16px;
      border-radius: 10px;
      margin-bottom: 20px;
      font-size: 0.9rem;
      display: none;
    }

    .alert-error {
      background: rgba(239, 68, 68, 0.15);
      color: var(--accent-red);
      border: 1px solid rgba(239, 68, 68, 0.2);
    }

    .alert-success {
      background: rgba(16, 185, 129, 0.15);
      color: var(--accent-green);
      border: 1px solid rgba(16, 185, 129, 0.2);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
}

export function getHomeHTML(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Auth - Home</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    ${getBaseCSS()}
    .hero-title {
      font-size: 3rem;
      font-weight: 800;
      text-align: center;
      background: linear-gradient(to right, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 15px;
    }
    .features-list {
      margin: 25px 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
      text-align: left;
    }
    .feature-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.95rem;
      color: #cbd5e1;
    }
    .feature-icon {
      color: var(--accent-green);
      font-size: 1.2rem;
    }
  </style>
</head>
<body>
  <div class="container" style="max-width: 600px;">
    <div class="card" style="text-align: center;">
      <span style="font-size: 3.5rem;">🔐</span>
      <h1 class="hero-title">Crystal Auth</h1>
      <p class="subtitle">Complete Secure Authentication Showcase running on SQLite SQL Database</p>
      
      <div class="features-list">
        <div class="feature-item"><span class="feature-icon">✓</span> Pluggable Local SQL (SQLite) Storage Connector</div>
        <div class="feature-item"><span class="feature-icon">✓</span> Register & Verification Email Console Mocking</div>
        <div class="feature-item"><span class="feature-icon">✓</span> Multi-Factor Authentication (TOTP 2FA Verification)</div>
        <div class="feature-item"><span class="feature-icon">✓</span> Role-Based Client Protection Guards (RBAC)</div>
        <div class="feature-item"><span class="feature-icon">✓</span> Live Monitoring Admin Dashboard</div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 15px; margin-top: 30px;">
        <button onclick="location.href='/login'" class="btn">Sign In to Dashboard</button>
        <button onclick="location.href='/register'" class="btn btn-secondary">Create New Account</button>
        <button onclick="location.href='/admin'" class="btn btn-secondary" style="border-color: rgba(99, 102, 241, 0.4); color: #a5b4fc;">🛡️ Open Admin Console</button>
      </div>
    </div>
  </div>
</body>
</html>
  `;
}

export function getRegisterHTML(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Auth - Register</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>${getBaseCSS()}</style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h2>Register</h2>
      <p class="subtitle">Create your secure local account</p>

      <div id="alert-msg" class="alert alert-error"></div>
      <div id="success-msg" class="alert alert-success"></div>

      <form id="register-form" onsubmit="handleRegister(event)">
        <div class="input-group">
          <label for="username">Username</label>
          <input type="text" id="username" class="input-field" placeholder="john_doe" required minlength="3">
        </div>
        <div class="input-group">
          <label for="email">Email Address</label>
          <input type="email" id="email" class="input-field" placeholder="john@domain.com" required>
        </div>
        <div class="input-group">
          <label for="password">Password</label>
          <input type="password" id="password" class="input-field" placeholder="••••••••" required>
          <span style="font-size: 0.75rem; color: var(--text-muted); margin-top: 5px; display: block;">Must include uppercase, lowercase, number, and special character.</span>
        </div>
        <button type="submit" class="btn">Register Account</button>
      </form>

      <p class="link-text">Already have an account? <a href="/login">Login here</a></p>
    </div>
  </div>

  <script>
    async function handleRegister(e) {
      e.preventDefault();
      const alertDiv = document.getElementById('alert-msg');
      const successDiv = document.getElementById('success-msg');
      alertDiv.style.display = 'none';
      successDiv.style.display = 'none';

      const username = document.getElementById('username').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const res = await fetch('/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password })
        });

        const data = await res.json();
        
        if (!res.ok) {
          alertDiv.textContent = data.message || 'Registration failed.';
          alertDiv.style.display = 'block';
          return;
        }

        successDiv.innerHTML = '<strong>Success!</strong> ' + data.message + '<br><br><span style="font-size: 0.85rem; opacity: 0.8;">Check the SQLite server logs/terminal console to find your simulated verification URL.</span>';
        successDiv.style.display = 'block';
        document.getElementById('register-form').reset();
      } catch (err) {
        alertDiv.textContent = 'Server connection failed.';
        alertDiv.style.display = 'block';
      }
    }
  </script>
</body>
</html>
  `;
}

export function getLoginHTML(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Auth - Login</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>${getBaseCSS()}</style>
</head>
<body>
  <div class="container">
    <!-- Login Form Card -->
    <div id="login-card" class="card">
      <h2>Sign In</h2>
      <p class="subtitle">Access your account dashboard</p>

      <div id="alert-msg" class="alert alert-error"></div>

      <!-- Standard Form -->
      <form id="login-form" onsubmit="handleLogin(event)">
        <div class="input-group">
          <label for="email">Email Address</label>
          <input type="email" id="email" class="input-field" placeholder="john@domain.com" required>
        </div>
        <div class="input-group">
          <label for="password">Password</label>
          <input type="password" id="password" class="input-field" placeholder="••••••••" required>
        </div>
        <button type="submit" class="btn">Login</button>
      </form>

      <!-- Social Logins -->
      <div class="social-login-grid">
        <button onclick="triggerSocialLogin('google')" class="social-btn">
          Google Sign In
        </button>
        <button onclick="triggerSocialLogin('github')" class="social-btn">
          GitHub Sign In
        </button>
      </div>

      <p class="link-text">Don't have an account? <a href="/register">Create one</a></p>
    </div>

    <!-- MFA Code Verification Card (Hidden initially) -->
    <div id="mfa-card" class="card" style="display: none;">
      <h2>Two-Factor Challenge</h2>
      <p class="subtitle">Enter the 6-digit verification code from your authenticator app.</p>

      <div id="mfa-alert-msg" class="alert alert-error"></div>

      <form id="mfa-form" onsubmit="handleMfaLogin(event)">
        <div class="input-group">
          <label for="mfa-code">6-Digit Code</label>
          <input type="text" id="mfa-code" class="input-field" placeholder="000 000" maxlength="6" required pattern="\\d{6}" style="text-align: center; font-size: 1.5rem; letter-spacing: 5px;">
        </div>
        <button type="submit" class="btn">Verify & Continue</button>
        <button type="button" onclick="cancelMfa()" class="btn btn-secondary" style="margin-top: 10px;">Back to Login</button>
      </form>
    </div>
  </div>

  <script>
    let activeMfaToken = null;

    async function handleLogin(e) {
      e.preventDefault();
      const alertDiv = document.getElementById('alert-msg');
      alertDiv.style.display = 'none';

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const res = await fetch('/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const json = await res.json();
        
        if (!res.ok) {
          alertDiv.textContent = json.message || 'Login failed.';
          alertDiv.style.display = 'block';
          return;
        }

        const data = json.data;
        
        if (data.requiresMfa) {
          // Switch UI to 2FA Card
          activeMfaToken = data.mfaToken;
          document.getElementById('login-card').style.display = 'none';
          document.getElementById('mfa-card').style.display = 'block';
        } else {
          // Direct login
          localStorage.setItem('accessToken', data.tokens.accessToken);
          localStorage.setItem('user', JSON.stringify(data.user));
          location.href = '/dashboard';
        }
      } catch (err) {
        alertDiv.textContent = 'Server connection failed.';
        alertDiv.style.display = 'block';
      }
    }

    async function handleMfaLogin(e) {
      e.preventDefault();
      const alertDiv = document.getElementById('mfa-alert-msg');
      alertDiv.style.display = 'none';

      const code = document.getElementById('mfa-code').value;

      try {
        const res = await fetch('/auth/2fa/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mfaToken: activeMfaToken, code })
        });

        const json = await res.json();

        if (!res.ok) {
          alertDiv.textContent = json.message || 'MFA validation failed.';
          alertDiv.style.display = 'block';
          return;
        }

        const data = json.data;
        localStorage.setItem('accessToken', data.tokens.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        location.href = '/dashboard';
      } catch (err) {
        alertDiv.textContent = 'MFA server communication failed.';
        alertDiv.style.display = 'block';
      }
    }

    function cancelMfa() {
      activeMfaToken = null;
      document.getElementById('mfa-card').style.display = 'none';
      document.getElementById('login-card').style.display = 'block';
      document.getElementById('mfa-form').reset();
    }

    function triggerSocialLogin(provider) {
      location.href = '/auth/oauth/' + provider;
    }
  </script>
</body>
</html>
  `;
}

export function getDashboardHTML(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Auth - Dashboard</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    ${getBaseCSS()}
    .dashboard-grid {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      padding: 12px 0;
    }
    .info-row:last-child {
      border: none;
    }
    .info-label {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .info-value {
      font-weight: 500;
    }
    .mfa-box {
      background: rgba(255,255,255,0.02);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      padding: 20px;
      margin-top: 20px;
    }
    .backup-codes-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 15px;
      background: rgba(15,23,42,0.4);
      padding: 12px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 0.9rem;
      border: 1px solid rgba(255,255,255,0.05);
    }
  </style>
</head>
<body>
  <div class="container" style="max-width: 600px;">
    <div class="card">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
        <h2>User Hub</h2>
        <button onclick="handleLogout()" class="btn btn-secondary" style="width: auto; padding: 8px 16px; font-size: 0.9rem;">Sign Out</button>
      </div>

      <div id="alert-msg" class="alert alert-error"></div>
      <div id="success-msg" class="alert alert-success"></div>

      <!-- User Information Grid -->
      <div class="dashboard-grid">
        <div class="info-row">
          <span class="info-label">Account ID</span>
          <span class="info-value" id="user-id">-</span>
        </div>
        <div class="info-row">
          <span class="info-label">Username</span>
          <span class="info-value" id="user-username">-</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email Address</span>
          <span class="info-value" id="user-email">-</span>
        </div>
        <div class="info-row">
          <span class="info-label">System Role</span>
          <span class="info-value" id="user-role" style="text-transform: capitalize;">-</span>
        </div>
      </div>

      <!-- MFA Controller Card -->
      <div id="mfa-section" class="mfa-box">
        <h3 style="font-size: 1.1rem; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
          <span>🛡️</span> Multi-Factor Authentication
        </h3>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">
          Secure your local database account using standard 2FA application tokens.
        </p>
        
        <div id="mfa-disabled-block">
          <span style="display: inline-block; margin-bottom: 15px; font-size: 0.85rem; color: var(--accent-red); font-weight: 500;">Status: Disabled</span>
          <button onclick="startMfaSetup()" class="btn">Configure 2FA Token</button>
        </div>

        <div id="mfa-enabled-block" style="display: none;">
          <span style="display: inline-block; margin-bottom: 15px; font-size: 0.85rem; color: var(--accent-green); font-weight: 500;">Status: Active & Secure</span>
          <button onclick="disableMfaSetup()" class="btn btn-danger">Deactivate 2FA Settings</button>
        </div>
      </div>

      <!-- Dynamic setup modal fields -->
      <div id="mfa-setup-wizard" class="mfa-box" style="display: none; border-color: var(--primary);">
        <h3 style="font-size: 1.1rem; margin-bottom: 15px;">2FA Setup Wizard</h3>
        
        <!-- STEP 1: Enter password to proceed -->
        <div id="mfa-wizard-step1">
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">Please verify your account password to generate authentication keys.</p>
          <div class="input-group">
            <label for="wizard-password">Password Check</label>
            <input type="password" id="wizard-password" class="input-field" placeholder="••••••••">
          </div>
          <button onclick="requestMfaKeys()" class="btn">Generate Security Keys</button>
          <button onclick="closeWizard()" class="btn btn-secondary" style="margin-top:10px;">Cancel</button>
        </div>

        <!-- STEP 2: Render QR Code and Scan -->
        <div id="mfa-wizard-step2" style="display: none; text-align: center;">
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">Scan this QR code using Google Authenticator / Authy app:</p>
          
          <img id="mfa-qr-code-img" src="" alt="MFA QR Code" style="background: white; padding: 10px; border-radius: 12px; width: 180px; height: 180px; margin: 15px auto;">
          
          <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 5px;">MFA Secret Key: <code id="mfa-secret-text" style="color: white; font-weight: bold;"></code></p>
          
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 15px; margin-bottom: 15px;">Save these backup recovery codes safely. You can use them if you lose your phone:</p>
          <div id="mfa-backup-codes" class="backup-codes-grid"></div>

          <div class="input-group" style="text-align: left; margin-top: 20px;">
            <label for="wizard-otp-code">Enter Code From App</label>
            <input type="text" id="wizard-otp-code" class="input-field" placeholder="000000" maxlength="6" style="text-align: center; font-size: 1.3rem; letter-spacing: 3px;">
          </div>
          <button onclick="finalizeMfaVerification()" class="btn">Verify & Activate 2FA</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const token = localStorage.getItem('accessToken');
    if (!token) {
      location.href = '/login';
    }

    // Load initial user details
    async function loadUserProfile() {
      try {
        const res = await fetch('/api/profile', {
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
          }
        });

        if (!res.ok) {
          handleLogout();
          return;
        }

        const json = await res.json();
        const profile = json.user;

        document.getElementById('user-id').textContent = profile.userId;
        document.getElementById('user-username').textContent = profile.username;
        document.getElementById('user-email').textContent = profile.email;
        document.getElementById('user-role').textContent = profile.role;

        // Sync local storage user
        localStorage.setItem('user', JSON.stringify(profile));

        // Fetch complete user parameters (from local state or custom endpoint)
        // Since we mapped user details to JWT, we can query profile parameters. 
        // We can request configuration state dynamically.
        // Let's assume we read verified state of MFA from endpoint or profile
        // Let's update MFA interface blocks accordingly
        // Wait, does JWT payload profile contain mfaEnabled? Yes, token payload userId is queried.
        // Let's add user dashboard lookup or let's create a custom settings state fetch
        syncMfaDisplay(profile.mfaEnabled);
      } catch (err) {
        console.error(err);
      }
    }

    function syncMfaDisplay(enabled) {
      if (enabled) {
        document.getElementById('mfa-disabled-block').style.display = 'none';
        document.getElementById('mfa-enabled-block').style.display = 'block';
      } else {
        document.getElementById('mfa-disabled-block').style.display = 'block';
        document.getElementById('mfa-enabled-block').style.display = 'none';
      }
    }

    document.addEventListener("DOMContentLoaded", () => {
      loadUserProfile();
    });

    function startMfaSetup() {
      document.getElementById('mfa-section').style.display = 'none';
      document.getElementById('mfa-setup-wizard').style.display = 'block';
      document.getElementById('mfa-wizard-step1').style.display = 'block';
      document.getElementById('mfa-wizard-step2').style.display = 'none';
    }

    function closeWizard() {
      document.getElementById('mfa-setup-wizard').style.display = 'none';
      document.getElementById('mfa-section').style.display = 'block';
      document.getElementById('wizard-password').value = '';
    }

    async function requestMfaKeys() {
      const password = document.getElementById('wizard-password').value;
      const alertDiv = document.getElementById('alert-msg');
      alertDiv.style.display = 'none';

      if (!password) return;

      try {
        const res = await fetch('/auth/2fa/enable', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ password })
        });

        const json = await res.json();
        if (!res.ok) {
          alertDiv.textContent = json.message || 'MFA initialization failed.';
          alertDiv.style.display = 'block';
          return;
        }

        const keys = json.data;
        document.getElementById('mfa-qr-code-img').src = keys.qrCode;
        document.getElementById('mfa-secret-text').textContent = keys.secret;
        
        const backupContainer = document.getElementById('mfa-backup-codes');
        backupContainer.innerHTML = '';
        keys.backupCodes.forEach(code => {
          const span = document.createElement('span');
          span.textContent = code;
          backupContainer.appendChild(span);
        });

        // Advance to step 2
        document.getElementById('mfa-wizard-step1').style.display = 'none';
        document.getElementById('mfa-wizard-step2').style.display = 'block';
      } catch (err) {
        alertDiv.textContent = 'MFA Server configuration failed.';
        alertDiv.style.display = 'block';
      }
    }

    async function finalizeMfaVerification() {
      const code = document.getElementById('wizard-otp-code').value;
      const alertDiv = document.getElementById('alert-msg');
      const successDiv = document.getElementById('success-msg');
      alertDiv.style.display = 'none';
      successDiv.style.display = 'none';

      if (!code) return;

      try {
        const res = await fetch('/auth/2fa/verify', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ code })
        });

        const json = await res.json();
        if (!res.ok) {
          alertDiv.textContent = json.message || 'Invalid activation code entered.';
          alertDiv.style.display = 'block';
          return;
        }

        successDiv.textContent = 'MFA Enabled successfully! Your account is now secure.';
        successDiv.style.display = 'block';
        closeWizard();
        loadUserProfile(); // Reload profile details
      } catch (err) {
        alertDiv.textContent = 'Server activation failed.';
        alertDiv.style.display = 'block';
      }
    }

    async function disableMfaSetup() {
      const password = prompt('Please verify your password to disable Two-Factor Authentication:');
      if (!password) return;
      const code = prompt('Enter the current 6-digit verification code from your authenticator app:');
      if (!code) return;

      const alertDiv = document.getElementById('alert-msg');
      const successDiv = document.getElementById('success-msg');
      alertDiv.style.display = 'none';
      successDiv.style.display = 'none';

      try {
        const res = await fetch('/auth/2fa/disable', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ code, password })
        });

        const json = await res.json();
        if (!res.ok) {
          alertDiv.textContent = json.message || 'Failed to deactivate 2FA.';
          alertDiv.style.display = 'block';
          return;
        }

        successDiv.textContent = 'Two-Factor Authentication has been successfully deactivated.';
        successDiv.style.display = 'block';
        loadUserProfile();
      } catch (err) {
        alertDiv.textContent = 'Server request failed.';
        alertDiv.style.display = 'block';
      }
    }

    function handleLogout() {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      location.href = '/login';
    }
  </script>
</body>
</html>
  `;
}

export function getVerifyHTML(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Crystal Auth - Email Verification</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>${getBaseCSS()}</style>
</head>
<body>
  <div class="container">
    <div class="card" style="text-align: center;">
      <span id="loading-spinner" style="font-size: 3rem; display: inline-block; animation: spin 2s linear infinite; margin-bottom: 20px;">🔄</span>
      <h2 id="verify-title">Verifying Your Email...</h2>
      <p id="verify-desc" class="subtitle">Connecting to our SQL security engine...</p>

      <button id="dashboard-btn" onclick="location.href='/login'" class="btn" style="display: none; margin-top: 20px;">Go to Login</button>
    </div>
  </div>

  <script>
    document.addEventListener("DOMContentLoaded", async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');

      const title = document.getElementById('verify-title');
      const desc = document.getElementById('verify-desc');
      const spinner = document.getElementById('loading-spinner');
      const btn = document.getElementById('dashboard-btn');

      if (!token) {
        spinner.innerHTML = '❌';
        title.textContent = 'Missing Token';
        desc.textContent = 'The email verification token is missing in the request.';
        return;
      }

      try {
        const res = await fetch('/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        });

        const json = await res.json();

        if (res.ok) {
          spinner.innerHTML = '✅';
          title.textContent = 'Verified!';
          desc.textContent = json.message || 'Your email address was successfully verified. You can now login.';
          btn.style.display = 'block';
        } else {
          spinner.innerHTML = '❌';
          title.textContent = 'Verification Failed';
          desc.textContent = json.message || 'Invalid or expired verification URL.';
        }
      } catch (err) {
        spinner.innerHTML = '❌';
        title.textContent = 'Connection Error';
        desc.textContent = 'Failed to communicate with authentication servers.';
      }
    });
  </script>
  <style>
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  </style>
</body>
</html>
  `;
}
