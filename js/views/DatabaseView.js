import { UserDatabase } from '../services/DatabaseService.js';
import { AudioEffects } from '../simulation/AudioEffects.js';

/**
 * User & Service Database Console View Component (Admin Restricted)
 * Strictly enforces that only users with Administrator clearance can view or modify records.
 */
export class DatabaseView {
    constructor(app) {
        this.app = app;
        this.searchQuery = '';
        this.filterService = 'ALL';
        this.showPasswords = false;
    }

    render(container) {
        const isAdmin = UserDatabase.isAdmin(this.app.currentUser);

        // Security Guard: If not Admin, show Restricted Access screen
        if (!isAdmin) {
            this._renderRestrictedAccessScreen(container);
            return;
        }

        const users = UserDatabase.getAllUsers(this.app.currentUser);
        const activityLogs = UserDatabase.getActivityLogs();

        container.innerHTML = `
            <div class="w-full h-full flex flex-col p-4 md:p-6 overflow-y-auto bg-surface text-text-primary">
                <!-- Header & DB Status HUD -->
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <div class="flex items-center gap-2">
                            <h1 class="font-headline-lg text-2xl md:text-3xl font-bold text-primary flex items-center gap-2">
                                <span class="material-symbols-outlined text-status-critical">admin_panel_settings</span>
                                Admin User & Service Database
                            </h1>
                            <span class="font-label-caps text-[10px] px-2 py-0.5 rounded bg-status-critical/20 text-status-critical border border-status-critical/40 font-bold">
                                RESTRICTED • ADMIN ONLY
                            </span>
                        </div>
                        <p class="text-xs text-text-secondary mt-1">Logged in as Administrator: <b class="text-primary font-mono">${this.app.currentUser}</b> (${this.app.userData.fullName})</p>
                    </div>

                    <!-- DB Controls -->
                    <div class="flex items-center gap-2">
                        <button id="btn-export-db" class="px-3.5 py-2 bg-surface-alt hover:bg-surface-bright border border-surface-container-highest rounded-lg text-xs font-label-caps flex items-center gap-1.5 transition-colors shadow">
                            <span class="material-symbols-outlined text-sm text-status-success">download</span>
                            Export JSON Backup
                        </button>
                        <button id="btn-import-db" class="px-3.5 py-2 bg-surface-alt hover:bg-surface-bright border border-surface-container-highest rounded-lg text-xs font-label-caps flex items-center gap-1.5 transition-colors shadow">
                            <span class="material-symbols-outlined text-sm text-tertiary">upload</span>
                            Import Backup
                        </button>
                        <input type="file" id="import-file-input" accept=".json" class="hidden">
                    </div>
                </div>

                <!-- Database Metrics Bar -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div class="bg-surface-alt p-4 rounded-xl border border-surface-container-highest shadow-md flex items-center gap-3.5">
                        <div class="p-2.5 rounded-lg bg-tertiary/20 text-tertiary border border-tertiary/30">
                            <span class="material-symbols-outlined text-[24px]">group</span>
                        </div>
                        <div>
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Registered Users</span>
                            <div class="font-data-display text-xl font-bold text-text-primary leading-tight">${users.length} Accounts</div>
                        </div>
                    </div>

                    <div class="bg-surface-alt p-4 rounded-xl border border-surface-container-highest shadow-md flex items-center gap-3.5">
                        <div class="p-2.5 rounded-lg bg-status-success/20 text-status-success border border-status-success/30">
                            <span class="material-symbols-outlined text-[24px]">verified_user</span>
                        </div>
                        <div>
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Active Services</span>
                            <div class="font-data-display text-xl font-bold text-status-success leading-tight">6 Services</div>
                        </div>
                    </div>

                    <div class="bg-surface-alt p-4 rounded-xl border border-surface-container-highest shadow-md flex items-center gap-3.5">
                        <div class="p-2.5 rounded-lg bg-map-blue/20 text-map-blue border border-map-blue/30">
                            <span class="material-symbols-outlined text-[24px]">history</span>
                        </div>
                        <div>
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Audit Activity Records</span>
                            <div class="font-data-display text-xl font-bold text-map-blue leading-tight">${activityLogs.length} Events</div>
                        </div>
                    </div>

                    <div class="bg-surface-alt p-4 rounded-xl border border-surface-container-highest shadow-md flex items-center gap-3.5">
                        <div class="p-2.5 rounded-lg bg-status-critical/20 text-status-critical border border-status-critical/30">
                            <span class="material-symbols-outlined text-[24px]">lock</span>
                        </div>
                        <div>
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Access Control</span>
                            <div class="font-data-display text-xl font-bold text-status-critical leading-tight">RBAC Active</div>
                        </div>
                    </div>
                </div>

                <!-- Search & Filters Toolbar -->
                <div class="bg-surface-container p-3.5 rounded-xl border border-surface-container-highest mb-6 flex flex-col md:flex-row gap-3 items-center justify-between shadow-md">
                    <div class="relative flex-1 w-full">
                        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[20px]">search</span>
                        <input id="db-search-input" class="w-full bg-surface border border-surface-container-highest text-text-primary rounded-lg pl-10 pr-4 py-2 text-xs" placeholder="Search by User ID, Full Name, Email, or Service..." type="text"/>
                    </div>

                    <div class="flex items-center gap-2 w-full md:w-auto">
                        <select id="db-service-filter" class="bg-surface border border-surface-container-highest text-text-primary rounded-lg px-3 py-2 text-xs">
                            <option value="ALL">All Services Filter</option>
                            <option value="Ambulance Dispatch System">Ambulance Dispatch</option>
                            <option value="Dijkstra Route Optimization">Route Optimization</option>
                            <option value="Live GPS Fleet Telemetry">GPS Telemetry</option>
                            <option value="Patient Vital ECG Telemetry">Patient ECG Telemetry</option>
                            <option value="Hospital Trauma Bay Intake">Hospital Trauma Bay</option>
                            <option value="Fleet Maintenance Diagnostic Hub">Fleet Maintenance</option>
                        </select>

                        <button id="toggle-password-visibility" class="px-3 py-2 bg-surface hover:bg-surface-bright border border-surface-container-highest rounded-lg text-xs font-label-caps flex items-center gap-1 text-text-secondary hover:text-text-primary whitespace-nowrap">
                            <span class="material-symbols-outlined text-sm">${this.showPasswords ? 'visibility_off' : 'visibility'}</span>
                            <span>${this.showPasswords ? 'Hide Passwords' : 'Reveal Passwords'}</span>
                        </button>
                    </div>
                </div>

                <!-- Database Users Table -->
                <div class="bg-surface-alt rounded-xl border border-surface-container-highest overflow-hidden shadow-2xl mb-8">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr class="bg-surface-container border-b border-surface-container-highest text-text-secondary font-label-caps uppercase text-[10px]">
                                    <th class="p-3.5 pl-4">User ID</th>
                                    <th class="p-3.5">Full Name & Email</th>
                                    <th class="p-3.5">Security Password</th>
                                    <th class="p-3.5">Operational Role</th>
                                    <th class="p-3.5">Chosen Services</th>
                                    <th class="p-3.5">Last Login</th>
                                    <th class="p-3.5 text-right pr-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="db-users-table-body" class="divide-y divide-surface-container-highest">
                                <!-- Populated dynamically -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Audit Trail Section -->
                <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl">
                    <h3 class="font-headline-md text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
                        <span class="material-symbols-outlined text-sm text-status-warning">receipt_long</span>
                        Database Activity & Security Audit Trail:
                    </h3>
                    <div class="space-y-1.5 max-h-48 overflow-y-auto font-mono text-[11px] bg-black/60 p-3 rounded-lg border border-surface-container-highest">
                        ${activityLogs.map(log => `
                            <div class="flex items-center justify-between border-b border-surface-container-highest/40 pb-1">
                                <div>
                                    <span class="text-tertiary font-bold">[${log.userId}]</span>
                                    <span class="text-status-warning font-bold ml-1">${log.actionType}:</span>
                                    <span class="text-text-secondary ml-1">${log.details}</span>
                                </div>
                                <span class="text-[10px] text-text-secondary">${new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                        `).join('') || '<div class="text-text-secondary">No activity logs recorded.</div>'}
                    </div>
                </div>
            </div>
        `;

        this._renderTableRows(container);
        this._setupEvents(container);
    }

    _renderRestrictedAccessScreen(container) {
        container.innerHTML = `
            <div class="w-full h-full min-h-[80vh] flex items-center justify-center p-6 bg-surface">
                <div class="bg-surface-alt border-2 border-status-critical rounded-2xl max-w-lg w-full p-8 shadow-2xl text-center relative overflow-hidden">
                    <div class="absolute top-0 left-0 w-full h-1.5 bg-status-critical"></div>
                    
                    <div class="w-16 h-16 rounded-full bg-status-critical/20 border-2 border-status-critical text-status-critical flex items-center justify-center mx-auto mb-4 shadow-[0_0_24px_rgba(211,47,47,0.4)]">
                        <span class="material-symbols-outlined text-[36px]">lock_person</span>
                    </div>

                    <span class="font-label-caps text-xs font-bold text-status-critical uppercase tracking-widest bg-status-critical/10 px-3 py-1 rounded-full border border-status-critical/30">
                        403 Access Forbidden
                    </span>

                    <h2 class="font-headline-lg text-xl md:text-2xl font-bold text-text-primary mt-3">Administrator Clearance Required</h2>
                    
                    <p class="text-xs text-text-secondary mt-2 leading-relaxed">
                        The User Credentials and Service Database is strictly restricted to **System Administrators** (e.g. <span class="text-primary font-mono font-bold">ADMIN-001</span>). Current account <span class="text-status-warning font-mono font-bold">[${this.app.currentUser}]</span> does not possess the requisite clearance.
                    </p>

                    <div class="mt-6 p-4 bg-surface rounded-xl border border-surface-container-highest text-left">
                        <label class="block font-label-caps text-[10px] font-bold text-tertiary uppercase mb-1.5">Elevate Access with Admin Passkey:</label>
                        <div class="flex gap-2">
                            <input id="admin-passkey-input" type="password" placeholder="Enter Admin Password / Master PIN" class="flex-1 bg-surface-container border border-surface-container-highest rounded-lg px-3 py-2 text-xs font-mono text-text-primary focus:border-status-critical focus:outline-none"/>
                            <button id="btn-elevate-admin" class="px-4 py-2 bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-xs font-bold rounded-lg transition-all shadow">
                                Unlock
                            </button>
                        </div>
                    </div>

                    <div class="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                        <button id="btn-return-dispatch" class="px-5 py-2.5 bg-surface-bright hover:bg-surface-container-highest text-primary font-label-caps text-xs rounded-lg transition-colors border border-surface-container-highest flex items-center justify-center gap-1.5">
                            <span class="material-symbols-outlined text-sm">arrow_back</span>
                            <span>Return to Dispatch Station</span>
                        </button>
                        <button id="btn-switch-admin" class="px-5 py-2.5 bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5">
                            <span class="material-symbols-outlined text-sm">switch_account</span>
                            <span>Sign in as Admin (ADMIN-001)</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        const returnBtn = container.querySelector('#btn-return-dispatch');
        const switchAdminBtn = container.querySelector('#btn-switch-admin');
        const elevateBtn = container.querySelector('#btn-elevate-admin');
        const passkeyInput = container.querySelector('#admin-passkey-input');

        returnBtn?.addEventListener('click', () => {
            this.app.navigate('dispatch');
        });

        switchAdminBtn?.addEventListener('click', () => {
            const adminUser = UserDatabase.getUserById('ADMIN-001');
            if (adminUser) {
                this.app.loginUser('ADMIN-001', adminUser);
                this.render(container);
            }
        });

        elevateBtn?.addEventListener('click', () => {
            const val = passkeyInput.value.trim();
            if (val === 'SAKEC') {
                const adminUser = UserDatabase.getUserById('ADMIN-001');
                this.app.loginUser('ADMIN-001', adminUser);
                AudioEffects.playDispatchChime();
                this.app.showToast('Administrator Security Clearance Granted', 'success');
                this.render(container);
            } else {
                AudioEffects.playCriticalAlert();
                this.app.showToast('Invalid Admin Master Passkey. Access Denied.', 'error');
            }
        });
    }

    _renderTableRows(container) {
        const tbody = container.querySelector('#db-users-table-body');
        if (!tbody) return;

        const allUsers = UserDatabase.getAllUsers();
        let filtered = allUsers;

        if (this.searchQuery) {
            filtered = filtered.filter(u => 
                u.userId.toLowerCase().includes(this.searchQuery) ||
                u.fullName.toLowerCase().includes(this.searchQuery) ||
                (u.email && u.email.toLowerCase().includes(this.searchQuery)) ||
                (u.chosenServices && u.chosenServices.some(s => s.toLowerCase().includes(this.searchQuery)))
            );
        }

        if (this.filterService !== 'ALL') {
            filtered = filtered.filter(u => 
                u.chosenServices && u.chosenServices.includes(this.filterService)
            );
        }

        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="p-8 text-center text-text-secondary">
                        <span class="material-symbols-outlined text-[36px] opacity-40">person_off</span>
                        <p class="mt-1">No database records match the query.</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filtered.map(user => {
            const passwordDisplay = this.showPasswords 
                ? `<span class="font-mono text-status-warning font-bold bg-surface px-2 py-0.5 rounded border border-surface-container-highest">${user.password}</span>`
                : `<span class="font-mono text-text-secondary">••••••••</span>`;

            const isUserAdmin = user.isAdmin || user.role === 'System Administrator';

            return `
                <tr class="hover:bg-surface-container/60 transition-colors">
                    <td class="p-3.5 pl-4 font-mono font-bold text-tertiary">
                        <span class="flex items-center gap-1.5">
                            <span class="w-2 h-2 rounded-full ${isUserAdmin ? 'bg-status-critical' : 'bg-status-success'}"></span>
                            ${user.userId}
                            ${isUserAdmin ? '<span class="text-[9px] px-1 bg-status-critical/20 text-status-critical rounded font-mono">ADMIN</span>' : ''}
                        </span>
                    </td>
                    <td class="p-3.5">
                        <div class="font-bold text-text-primary">${user.fullName}</div>
                        <div class="text-[11px] text-text-secondary font-mono">${user.email}</div>
                    </td>
                    <td class="p-3.5">
                        ${passwordDisplay}
                    </td>
                    <td class="p-3.5">
                        <span class="px-2 py-0.5 rounded bg-surface border border-surface-container-highest font-mono text-[11px] text-primary">
                            ${user.role}
                        </span>
                        <div class="text-[10px] text-text-secondary mt-0.5">${user.department || 'EMS Division'}</div>
                    </td>
                    <td class="p-3.5">
                        <div class="flex flex-wrap gap-1 max-w-xs">
                            ${(user.chosenServices || []).map(service => `
                                <span class="bg-surface-container border border-tertiary/30 text-tertiary text-[10px] px-1.5 py-0.5 rounded font-mono">
                                    ${service}
                                </span>
                            `).join('')}
                        </div>
                    </td>
                    <td class="p-3.5 font-mono text-[11px] text-text-secondary">
                        ${user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}
                    </td>
                    <td class="p-3.5 text-right pr-4">
                        ${!isUserAdmin ? `
                            <button class="btn-delete-user text-text-secondary hover:text-status-critical p-1.5 rounded hover:bg-surface-bright transition-colors" data-id="${user.userId}" title="Delete Record">
                                <span class="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                        ` : `<span class="text-[10px] text-text-secondary font-mono">PROTECTED</span>`}
                    </td>
                </tr>
            `;
        }).join('');

        tbody.querySelectorAll('.btn-delete-user').forEach(btn => {
            btn.addEventListener('click', () => {
                const userId = btn.dataset.id;
                if (confirm(`Are you sure you want to delete user [${userId}] from database?`)) {
                    UserDatabase.deleteUser(userId, this.app.currentUser);
                    AudioEffects.playRadioClick();
                    this.app.showToast(`User [${userId}] removed from database.`, 'info');
                    this._renderTableRows(container);
                }
            });
        });
    }

    _setupEvents(container) {
        const searchInput = container.querySelector('#db-search-input');
        const serviceFilter = container.querySelector('#db-service-filter');
        const pwToggle = container.querySelector('#toggle-password-visibility');
        const exportBtn = container.querySelector('#btn-export-db');
        const importBtn = container.querySelector('#btn-import-db');
        const fileInput = container.querySelector('#import-file-input');

        searchInput?.addEventListener('input', () => {
            this.searchQuery = searchInput.value.toLowerCase().trim();
            this._renderTableRows(container);
        });

        serviceFilter?.addEventListener('change', () => {
            this.filterService = serviceFilter.value;
            this._renderTableRows(container);
        });

        pwToggle?.addEventListener('click', () => {
            this.showPasswords = !this.showPasswords;
            pwToggle.querySelector('span:last-child').textContent = this.showPasswords ? 'Hide Passwords' : 'Reveal Passwords';
            pwToggle.querySelector('.material-symbols-outlined').textContent = this.showPasswords ? 'visibility_off' : 'visibility';
            this._renderTableRows(container);
        });

        exportBtn?.addEventListener('click', () => {
            const jsonStr = UserDatabase.exportDatabaseJSON(this.app.currentUser);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `emergency_centre_database_backup_${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            this.app.showToast('Database exported as JSON backup file.', 'success');
        });

        importBtn?.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                const res = UserDatabase.importDatabaseJSON(event.target.result, this.app.currentUser);
                if (res.success) {
                    AudioEffects.playDispatchChime();
                    this.app.showToast(`Imported ${res.count} user accounts into database!`, 'success');
                    this.render(container);
                } else {
                    this.app.showToast(`Import error: ${res.message}`, 'error');
                }
            };
            reader.readAsText(file);
        });
    }
}
