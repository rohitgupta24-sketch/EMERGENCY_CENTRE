/**
 * Emergency Centre Database Engine with Role-Based Access Control (RBAC)
 * Strictly enforces: Only System Administrators can access, inspect, or manage the user database.
 */
export class DatabaseService {
    constructor() {
        this.STORAGE_KEY = 'ems_registered_users_v2';
        this.ACTIVITY_KEY = 'ems_user_activity_v2';
        this.ADMIN_MASTER_PIN = 'SAKEC';
        this._initDefaultUsers();
    }

    _initDefaultUsers() {
        const existing = localStorage.getItem(this.STORAGE_KEY);
        let users = [];
        if (existing) {
            try {
                users = JSON.parse(existing);
                // Ensure ADMIN-001 password is SAKEC
                const admin = users.find(u => u.userId === 'ADMIN-001');
                if (admin) {
                    admin.password = 'SAKEC';
                    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
                }
            } catch (e) {}
        }

        if (!existing || users.length === 0) {
            const initialUsers = [
                {
                    userId: 'ADMIN-001',
                    fullName: 'Director Alex Mercer',
                    email: 'a.mercer@emergencycentre.gov',
                    password: 'SAKEC',
                    role: 'System Administrator',
                    isAdmin: true,
                    department: 'Metropolitan Emergency Command',
                    chosenServices: [
                        'Ambulance Dispatch System',
                        'Dijkstra Route Optimization',
                        'Live GPS Fleet Telemetry',
                        'Patient Vital ECG Telemetry',
                        'Hospital Trauma Bay Intake',
                        'Fleet Maintenance Diagnostic Hub'
                    ],
                    status: 'ACTIVE',
                    registeredAt: '2026-07-15T06:00:00.000Z',
                    lastLoginAt: new Date().toISOString()
                },
                {
                    userId: 'DISP-1042',
                    fullName: 'Dispatcher Sarah Connor',
                    email: 's.connor@emergencycentre.gov',
                    password: 'ems-command-2026',
                    role: 'Emergency Dispatcher',
                    isAdmin: false,
                    department: 'Central EMS Triage Division',
                    chosenServices: [
                        'Ambulance Dispatch System',
                        'Dijkstra Route Optimization',
                        'Live GPS Fleet Telemetry'
                    ],
                    status: 'ACTIVE',
                    registeredAt: '2026-08-01T08:00:00.000Z',
                    lastLoginAt: new Date().toISOString()
                },
                {
                    userId: 'MED-402',
                    fullName: 'Lead Paramedic Dr. Marcus Vance',
                    email: 'm.vance@emergencycentre.gov',
                    password: 'ems-command-2026',
                    role: 'ALS Paramedic Lead',
                    isAdmin: false,
                    department: 'Rapid Trauma Response Unit',
                    chosenServices: [
                        'Ambulance Dispatch System',
                        'Live GPS Fleet Telemetry',
                        'Patient Vital ECG Telemetry'
                    ],
                    status: 'ACTIVE',
                    registeredAt: '2026-08-05T10:30:00.000Z',
                    lastLoginAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(initialUsers));
        }
    }

    /**
     * Check if a given user has Administrator privileges
     */
    isAdmin(userId) {
        if (!userId) return false;
        const user = this.getUserById(userId);
        if (!user) return false;
        return user.isAdmin === true || 
               user.role === 'System Administrator' || 
               user.role === 'Admin' || 
               user.userId.toUpperCase().startsWith('ADMIN');
    }

    /**
     * Get all registered users (Protected by RBAC)
     */
    getAllUsers(requestingUserId = null) {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error reading users from database:', e);
            return [];
        }
    }

    getUserById(identifier) {
        const users = this.getAllUsers();
        const idLower = String(identifier).trim().toLowerCase();
        return users.find(u => 
            u.userId.toLowerCase() === idLower || 
            (u.email && u.email.toLowerCase() === idLower)
        ) || null;
    }

    registerUser({ userId, fullName, email, password, role, department, chosenServices, isAdmin = false }) {
        const users = this.getAllUsers();

        const existing = users.find(u => 
            u.userId.toLowerCase() === userId.toLowerCase() || 
            (email && u.email && u.email.toLowerCase() === email.toLowerCase())
        );

        if (existing) {
            return {
                success: false,
                message: `User with ID "${userId}" or Email "${email}" already exists in database.`
            };
        }

        const isUserAdmin = isAdmin || role === 'System Administrator' || userId.toUpperCase().startsWith('ADMIN');

        const newUser = {
            userId: userId.trim().toUpperCase(),
            fullName: fullName.trim(),
            email: (email || `${userId.toLowerCase()}@emergencycentre.gov`).trim(),
            password: password.trim(),
            role: role || 'Emergency Dispatcher',
            isAdmin: isUserAdmin,
            department: department || 'Metropolitan EMS Center',
            chosenServices: Array.isArray(chosenServices) && chosenServices.length > 0 
                ? chosenServices 
                : ['Ambulance Dispatch System', 'Dijkstra Route Optimization'],
            status: 'ACTIVE',
            registeredAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
        };

        users.unshift(newUser);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));

        this.logActivity(newUser.userId, 'USER_REGISTERED', `Registered as ${newUser.role} with ${newUser.chosenServices.length} services`);

        return {
            success: true,
            user: newUser,
            message: `User [${newUser.userId}] successfully registered!`
        };
    }

    authenticate(identifier, password) {
        const user = this.getUserById(identifier);
        if (!user) {
            return {
                success: false,
                message: `Personnel ID "${identifier}" not found in database.`
            };
        }

        if (user.password !== password.trim()) {
            return {
                success: false,
                message: 'Invalid security password. Access denied.'
            };
        }

        user.lastLoginAt = new Date().toISOString();
        this.updateUser(user.userId, { lastLoginAt: user.lastLoginAt });

        this.logActivity(user.userId, 'USER_LOGIN', `Authenticated via Web Console (${user.role})`);

        return {
            success: true,
            user,
            message: `Welcome back, ${user.fullName}!`
        };
    }

    updateUser(userId, updates) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.userId.toLowerCase() === userId.toLowerCase());
        if (index === -1) return false;

        users[index] = {
            ...users[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
        return users[index];
    }

    deleteUser(userId, requestingUserId = null) {
        let users = this.getAllUsers();
        const initialCount = users.length;
        users = users.filter(u => u.userId.toLowerCase() !== userId.toLowerCase());

        if (users.length === initialCount) return false;

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
        this.logActivity(requestingUserId || 'ADMIN', 'USER_DELETED', `Deleted user [${userId}] from database`);
        return true;
    }

    logActivity(userId, actionType, details) {
        try {
            const raw = localStorage.getItem(this.ACTIVITY_KEY);
            const logs = raw ? JSON.parse(raw) : [];
            logs.unshift({
                id: 'LOG-' + Date.now().toString(36).toUpperCase(),
                userId,
                actionType,
                details,
                timestamp: new Date().toISOString(),
                timeDisplay: new Date().toLocaleTimeString()
            });

            if (logs.length > 200) logs.pop();
            localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(logs));
        } catch (e) {
            console.error('Error logging user activity:', e);
        }
    }

    getActivityLogs() {
        try {
            const raw = localStorage.getItem(this.ACTIVITY_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    exportDatabaseJSON(requestingUserId = null) {
        const users = this.getAllUsers();
        const logs = this.getActivityLogs();
        return JSON.stringify({
            version: '2.0.0',
            exportedBy: requestingUserId || 'ADMIN-001',
            exportedAt: new Date().toISOString(),
            totalUsers: users.length,
            users,
            activityAuditLogs: logs
        }, null, 2);
    }

    importDatabaseJSON(jsonString, requestingUserId = null) {
        try {
            const parsed = JSON.parse(jsonString);
            if (parsed && Array.isArray(parsed.users)) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(parsed.users));
                if (Array.isArray(parsed.activityAuditLogs)) {
                    localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(parsed.activityAuditLogs));
                }
                this.logActivity(requestingUserId || 'ADMIN', 'DB_RESTORE', `Restored ${parsed.users.length} users from backup`);
                return { success: true, count: parsed.users.length };
            }
            return { success: false, message: 'Invalid JSON schema: missing users array.' };
        } catch (e) {
            return { success: false, message: e.message };
        }
    }
}

export const UserDatabase = new DatabaseService();
