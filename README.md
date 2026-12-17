# ASHRAF-BAG-HOUSE-
Web application and source code for Ashraf Bag House, showcasing bag collections, product listings, inventory/catalog features, and storefront UI.
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>QA & Software Testing Practice Hub</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        body {
            background-color: #f4f7f6;
            color: #333;
            line-height: 1.6;
        }

        /* Header / Navbar */
        header {
            background: #1e293b;
            color: #fff;
            padding: 1rem 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        header h1 {
            font-size: 1.4rem;
            color: #38bdf8;
        }

        nav a {
            color: #fff;
            text-decoration: none;
            margin-left: 20px;
            font-size: 0.95rem;
        }

        nav a:hover {
            color: #38bdf8;
        }

        /* Main Container */
        .container {
            max-width: 1100px;
            margin: 2rem auto;
            padding: 0 1rem;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }

        @media (max-width: 768px) {
            .container {
                grid-template-columns: 1fr;
            }
        }

        .card {
            background: #fff;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .card h2 {
            margin-bottom: 15px;
            color: #1e293b;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 8px;
        }

        /* Form Elements */
        .form-group {
            margin-bottom: 15px;
        }

        label {
            display: block;
            margin-bottom: 5px;
            font-weight: 600;
            font-size: 0.9rem;
        }

        input[type="text"],
        input[type="password"],
        select {
            width: 100%;
            padding: 10px;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            font-size: 0.95rem;
        }

        button {
            background: #0284c7;
            color: #fff;
            border: none;
            padding: 10px 18px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.95rem;
            font-weight: 600;
            transition: background 0.2s;
        }

        button:hover {
            background: #0369a1;
        }

        .btn-danger {
            background: #ef4444;
        }
        .btn-danger:hover {
            background: #dc2626;
        }

        /* Messages */
        .msg-box {
            margin-top: 15px;
            padding: 10px;
            border-radius: 6px;
            display: none;
            font-size: 0.9rem;
            font-weight: 500;
        }

        .success {
            background: #dcfce7;
            color: #166534;
            border: 1px solid #86efac;
        }

        .error {
            background: #fee2e2;
            color: #991b1b;
            border: 1px solid #fca5a5;
        }

        /* Test Cases Table */
        .full-width {
            grid-column: 1 / -1;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }

        th, td {
            text-align: left;
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
        }

        th {
            background: #f8fafc;
            color: #475569;
        }

        .badge {
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: bold;
        }

        .badge-pending { background: #fef08a; color: #854d0e; }
        .badge-pass { background: #bbf7d0; color: #166534; }
        .badge-fail { background: #fecaca; color: #991b1b; }

        footer {
            text-align: center;
            padding: 20px;
            margin-top: 30px;
            color: #64748b;
            font-size: 0.85rem;
        }
    </style>
</head>
<body>

    <!-- Navbar -->
    <header>
        <h1>QA Testing Hub</h1>
        <nav>
            <a href="#login">Login Test</a>
            <a href="#elements">UI Elements</a>
            <a href="#test-suite">Test Suite</a>
        </nav>
    </header>

    <div class="container">
        <!-- 1. Login Form for Testing -->
        <div class="card" id="login">
            <h2>1. Login Form (Testing Practice)</h2>
            <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 15px;">
                Demo Credentials: User: <b>admin</b> | Pass: <b>12345</b>
            </p>
            <form id="loginForm">
                <div class="form-group">
                    <label for="username">Username</label>
                    <input type="text" id="username" placeholder="Enter username">
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" placeholder="Enter password">
                </div>
                <button type="submit" id="loginBtn">Login</button>
            </form>
            <div id="loginMsg" class="msg-box"></div>
        </div>

        <!-- 2. Interactive UI Elements for Automation -->
        <div class="card" id="elements">
            <h2>2. UI Elements & Controls</h2>
            <div class="form-group">
                <label for="browserSelect">Select Testing Browser</label>
                <select id="browserSelect">
                    <option value="Chrome">Google Chrome</option>
                    <option value="Firefox">Mozilla Firefox</option>
                    <option value="Edge">Microsoft Edge</option>
                    <option value="Safari">Apple Safari</option>
                </select>
            </div>

            <div class="form-group">
                <label>
                    <input type="checkbox" id="acceptTerms"> Enable Headless Mode
                </label>
            </div>

            <button onclick="showAlert()">Show Test Alert</button>
            <button class="btn-danger" onclick="resetDemo()">Reset Page</button>
            <div id="uiMsg" class="msg-box success" style="display: block; background: #f1f5f9; color: #334155; border-color: #cbd5e1;">
                Status: Ready for testing...
            </div>
        </div>

        <!-- 3. Automated Test Runner Simulation -->
        <div class="card full-width" id="test-suite">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h2>3. Sample Test Suite Simulator</h2>
                <button onclick="runTests()" id="runBtn">▶ Run All Tests</button>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Test ID</th>
                        <th>Test Scenario</th>
                        <th>Expected Result</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody id="testTableBody">
                    <tr>
                        <td>TC-01</td>
                        <td>Valid Login Credentials</td>
                        <td>User redirects / sees success message</td>
                        <td><span class="badge badge-pending" id="status-0">PENDING</span></td>
                    </tr>
                    <tr>
                        <td>TC-02</td>
                        <td>Invalid Password Check</td>
                        <td>Error banner is displayed</td>
                        <td><span class="badge badge-pending" id="status-1">PENDING</span></td>
                    </tr>
                    <tr>
                        <td>TC-03</td>
                        <td>Browser Dropdown Selection</td>
                        <td>Selected value updates correctly</td>
                        <td><span class="badge badge-pending" id="status-2">PENDING</span></td>
                    </tr>
                    <tr>
                        <td>TC-04</td>
                        <td>Page Load Speed Check</td>
                        <td>Loads under 2 seconds</td>
                        <td><span class="badge badge-pending" id="status-3">PENDING</span></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

    <footer>
        Created for Software Testing & QA Practice | © 2026
    </footer>

    <!-- JavaScript Logic -->
    <script>
        // Login Form Logic
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const user = document.getElementById('username').value.trim();
            const pass = document.getElementById('password').value.trim();
            const msgBox = document.getElementById('loginMsg');

            msgBox.style.display = 'block';
            if (user === 'admin' && pass === '12345') {
                msgBox.className = 'msg-box success';
                msgBox.innerText = '✅ Login Successful! Welcome, Admin.';
            } else {
                msgBox.className = 'msg-box error';
                msgBox.innerText = '❌ Login Failed! Invalid username or password.';
            }
        });

        // UI Elements Logic
        document.getElementById('browserSelect').addEventListener('change', function() {
            document.getElementById('uiMsg').innerText = 'Selected Browser: ' + this.value;
        });

        document.getElementById('acceptTerms').addEventListener('change', function() {
            document.getElementById('uiMsg').innerText = this.checked 
                ? 'Headless Mode: ENABLED' 
                : 'Headless Mode: DISABLED';
        });

        function showAlert() {
            alert('This is a sample JavaScript Alert for Testing!');
        }

        function resetDemo() {
            document.getElementById('loginForm').reset();
            document.getElementById('loginMsg').style.display = 'none';
            document.getElementById('uiMsg').innerText = 'Status: Ready for testing...';
            for (let i = 0; i < 4; i++) {
                const badge = document.getElementById('status-' + i);
                badge.className = 'badge badge-pending';
                badge.innerText = 'PENDING';
            }
        }

        // Simulate Running Tests
        function runTests() {
            const results = ['PASS', 'PASS', 'PASS', 'FAIL'];
            const btn = document.getElementById('runBtn');
            btn.disabled = true;
            btn.innerText = 'Running...';

            results.forEach((result, index) => {
                setTimeout(() => {
                    const badge = document.getElementById('status-' + index);
                    badge.innerText = result;
                    badge.className = result === 'PASS' ? 'badge badge-pass' : 'badge badge-fail';
                    
                    if (index === results.length - 1) {
                        btn.disabled = false;
                        btn.innerText = '▶ Run All Tests';
                    }
                }, (index + 1) * 500);
            });
        }
    </script>
</body>
</html>
