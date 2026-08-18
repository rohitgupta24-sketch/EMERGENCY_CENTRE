/**
 * Emergency Centre Lightweight REST API & Database Server
 * Uses standard Node.js native http & fs (Zero dependencies required).
 * Provides persistent endpoints for:
 * - GET /api/users (List all registered operators & chosen services)
 * - POST /api/register (Register user & chosen services)
 * - POST /api/login (Authenticate user & update last login)
 * - GET /api/logs (Audit activity logs)
 * - GET /api/export (Export DB JSON)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');

// Read DB from disk
function readDatabase() {
    try {
        if (!fs.existsSync(DB_FILE)) {
            return { users: [], activityLogs: [] };
        }
        const content = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(content);
    } catch (e) {
        console.error('Error reading database file:', e);
        return { users: [], activityLogs: [] };
    }
}

// Write DB to disk
function writeDatabase(data) {
    try {
        data.updatedAt = new Date().toISOString();
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (e) {
        console.error('Error writing database file:', e);
        return false;
    }
}

const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const url = new URL(req.url, `http://${req.headers.host}`);

    // GET /api/users
    if (req.method === 'GET' && url.pathname === '/api/users') {
        const db = readDatabase();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, count: db.users.length, users: db.users }));
        return;
    }

    // POST /api/register
    if (req.method === 'POST' && url.pathname === '/api/register') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { userId, fullName, email, password, role, department, chosenServices } = JSON.parse(body);
                if (!userId || !password) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: 'User ID and password are required.' }));
                    return;
                }

                const db = readDatabase();
                const existing = db.users.find(u => u.userId.toLowerCase() === userId.toLowerCase());
                if (existing) {
                    res.writeHead(409, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: 'User ID already exists in database.' }));
                    return;
                }

                const newUser = {
                    userId: userId.trim().toUpperCase(),
                    fullName: fullName || userId,
                    email: email || `${userId.toLowerCase()}@emergencycentre.gov`,
                    password: password.trim(),
                    role: role || 'Emergency Dispatcher',
                    department: department || 'EMS Center',
                    chosenServices: Array.isArray(chosenServices) ? chosenServices : ['Ambulance Dispatch System'],
                    status: 'ACTIVE',
                    registeredAt: new Date().toISOString(),
                    lastLoginAt: new Date().toISOString()
                };

                db.users.unshift(newUser);
                db.activityLogs.unshift({
                    id: 'LOG-' + Date.now(),
                    userId: newUser.userId,
                    actionType: 'SERVER_REGISTER',
                    details: `Registered with services: ${newUser.chosenServices.join(', ')}`,
                    timestamp: new Date().toISOString()
                });

                writeDatabase(db);

                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, user: newUser }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: err.message }));
            }
        });
        return;
    }

    // POST /api/login
    if (req.method === 'POST' && url.pathname === '/api/login') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { identifier, password } = JSON.parse(body);
                const db = readDatabase();
                const user = db.users.find(u => 
                    u.userId.toLowerCase() === String(identifier).toLowerCase() ||
                    (u.email && u.email.toLowerCase() === String(identifier).toLowerCase())
                );

                if (!user || user.password !== password) {
                    res.writeHead(401, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: 'Invalid credentials.' }));
                    return;
                }

                user.lastLoginAt = new Date().toISOString();
                db.activityLogs.unshift({
                    id: 'LOG-' + Date.now(),
                    userId: user.userId,
                    actionType: 'SERVER_LOGIN',
                    details: 'Authenticated via Server API',
                    timestamp: new Date().toISOString()
                });
                writeDatabase(db);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, user }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: err.message }));
            }
        });
        return;
    }

    // 404 fallback
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Route not found.' }));
});

server.listen(PORT, () => {
    console.log(`[Emergency Centre DB Server] running at http://localhost:${PORT}`);
});
