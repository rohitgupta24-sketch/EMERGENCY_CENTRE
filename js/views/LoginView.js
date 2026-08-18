import { UserDatabase } from '../services/DatabaseService.js';
import { AudioEffects } from '../simulation/AudioEffects.js';

/**
 * Login & Registration View Component with Service Selection
 * Faithful to Stitch Screen: 850232997d7941deb3acdcc0dc187472
 */
export class LoginView {
    constructor(app) {
        this.app = app;
        this.isRegisterMode = false;
    }

    render(container) {
        container.innerHTML = `
            <div class="relative w-full h-full min-h-screen flex flex-col justify-between bg-surface text-text-primary overflow-y-auto">
                <!-- Background Image with Gradient Overlay -->
                <div class="absolute inset-0 z-0 pointer-events-none">
                    <div class="w-full h-full bg-cover bg-center opacity-30" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCXZ2f8VemKImO5fk9eTaxcoNnZ4O64LARXTxo7-VV7vMzQ8EXW3KKd_gVKFBXGuJ9-DMM_9BM7iZOJZq_uzvswquyHYtQc_MB8E2IGsnU9u5Hb-_Wxg7jKI7yOmvTYFTjnEAA0HYQI966VpEO_vIshIcgRpYMeT6PwHSAuEe9KKajKB2PcTvXY-aLTj3Tx3-dahfEAoot9n0rH1HWiYkm8lFS3YautRnkhZVzutakGtwVhGbHOvqSEfM-bZLEXbN6QNA')"></div>
                    <div class="absolute inset-0 bg-gradient-to-t from-surface via-surface/85 to-surface/40"></div>
                </div>

                <!-- Main Auth Container -->
                <main class="relative z-10 flex-1 flex items-center justify-center p-4 py-8">
                    <div class="w-full ${this.isRegisterMode ? 'max-w-xl' : 'max-w-md'} transition-all duration-300">
                        <!-- Brand Header -->
                        <div class="text-center mb-6">
                            <div class="inline-flex items-center justify-center p-3 rounded-2xl bg-status-critical/20 border border-status-critical/40 mb-3 shadow-[0_0_20px_rgba(211,47,47,0.3)]">
                                <span class="material-symbols-outlined text-status-critical text-[36px]">emergency</span>
                            </div>
                            <h1 class="font-headline-lg text-2xl md:text-3xl font-bold text-status-critical tracking-tight">EMERGENCY CENTRE</h1>
                            <p class="font-body-sm text-xs text-text-secondary mt-1">High-Priority Ambulance Dispatch & Route Optimization Database System</p>
                        </div>

                        <!-- Auth Card -->
                        <div class="bg-surface-alt/95 backdrop-blur-xl rounded-xl border border-outline-variant p-6 md:p-8 shadow-2xl relative overflow-hidden">
                            <div class="absolute top-0 left-0 w-full h-1 bg-status-critical"></div>
                            
                            <!-- Mode Switcher Tabs -->
                            <div class="flex border-b border-surface-container-highest mb-6">
                                <button id="tab-sign-in" class="flex-1 pb-3 text-xs font-label-caps font-bold transition-all border-b-2 ${!this.isRegisterMode ? 'border-status-critical text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}">
                                    <span class="flex items-center justify-center gap-1.5">
                                        <span class="material-symbols-outlined text-sm">login</span> Sign In
                                    </span>
                                </button>
                                <button id="tab-register" class="flex-1 pb-3 text-xs font-label-caps font-bold transition-all border-b-2 ${this.isRegisterMode ? 'border-status-critical text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}">
                                    <span class="flex items-center justify-center gap-1.5">
                                        <span class="material-symbols-outlined text-sm">person_add</span> Register Account & Services
                                    </span>
                                </button>
                            </div>

                            ${!this.isRegisterMode ? this._renderLoginForm() : this._renderRegisterForm()}
                        </div>
                    </div>
                </main>

                <!-- Footer Component -->
                <footer class="relative z-10 bg-surface-container-lowest border-t border-outline-variant w-full flex flex-col md:flex-row justify-between items-center px-6 py-4 gap-2 text-xs text-on-surface-variant">
                    <div class="text-status-critical font-bold flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-sm">database</span>
                        Emergency Centre User & Service Database
                    </div>
                    <div class="flex items-center gap-4">
                        <span class="font-mono text-[11px] text-text-secondary">DATABASE STATUS: <b class="text-status-success">ONLINE (SYNCED)</b></span>
                        <span class="font-mono text-[11px] text-text-secondary">v4.3 SECURE</span>
                    </div>
                </footer>
            </div>
        `;

        this._setupEvents(container);
    }

    _renderLoginForm() {
        return `
            <form id="login-form" class="space-y-4">
                <div>
                    <label class="block font-body-sm text-xs font-semibold text-on-surface uppercase tracking-wider mb-2" for="personnel-id">Personnel ID / Email</label>
                    <div class="relative">
                        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">badge</span>
                        <input class="w-full bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 font-data-display text-sm text-text-primary focus:border-tertiary transition-all" id="personnel-id" name="personnel-id" placeholder="e.g. DISP-1042" required type="text" value="DISP-1042"/>
                    </div>
                </div>

                <div>
                    <label class="block font-body-sm text-xs font-semibold text-on-surface uppercase tracking-wider mb-2" for="password">Password</label>
                    <div class="relative">
                        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">lock</span>
                        <input class="w-full bg-surface-container border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 font-body-lg text-sm text-text-primary focus:border-tertiary transition-all" id="password" name="password" placeholder="••••••••" required type="password" value="ems-command-2026"/>
                    </div>
                </div>

                <!-- Quick Database User Badges -->
                <div class="pt-1">
                    <span class="text-[10px] font-mono text-text-secondary block mb-1.5">PRE-LOADED DATABASE ACCOUNTS:</span>
                    <div class="grid grid-cols-3 gap-2">
                        <button type="button" class="demo-role-btn bg-surface hover:bg-surface-bright border border-outline-variant hover:border-tertiary text-left p-2 rounded text-[11px] transition-colors" data-id="DISP-1042">
                            <div class="font-bold text-tertiary">DISP-1042</div>
                            <div class="text-text-secondary text-[9px]">Chief Dispatcher</div>
                        </button>
                        <button type="button" class="demo-role-btn bg-surface hover:bg-surface-bright border border-outline-variant hover:border-tertiary text-left p-2 rounded text-[11px] transition-colors" data-id="MED-402">
                            <div class="font-bold text-status-warning">MED-402</div>
                            <div class="text-text-secondary text-[9px]">Field Paramedic</div>
                        </button>
                        <button type="button" class="demo-role-btn bg-surface hover:bg-surface-bright border border-outline-variant hover:border-tertiary text-left p-2 rounded text-[11px] transition-colors" data-id="ADMIN-001">
                            <div class="font-bold text-status-critical">ADMIN-001</div>
                            <div class="text-text-secondary text-[9px]">System Admin</div>
                        </button>
                    </div>
                </div>

                <div class="pt-2">
                    <button id="submit-login-btn" class="w-full bg-status-critical hover:bg-inverse-primary text-text-primary font-headline-md text-sm font-bold py-3 rounded-lg shadow-lg transition-all flex justify-center items-center gap-2 active:scale-[0.98]" type="submit">
                        <span>Sign In & Verify Database</span>
                        <span class="material-symbols-outlined text-[18px]">login</span>
                    </button>
                </div>
            </form>
        `;
    }

    _renderRegisterForm() {
        return `
            <form id="register-form" class="space-y-4 text-xs">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-text-secondary uppercase mb-1">User ID / Badge No. *</label>
                        <input id="reg-userid" class="w-full bg-surface-container border border-outline-variant rounded-lg p-2.5 font-mono text-text-primary" placeholder="e.g. DISP-2001" required type="text"/>
                    </div>
                    <div>
                        <label class="block font-semibold text-text-secondary uppercase mb-1">Full Name *</label>
                        <input id="reg-fullname" class="w-full bg-surface-container border border-outline-variant rounded-lg p-2.5 text-text-primary" placeholder="e.g. Captain James Gordon" required type="text"/>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-text-secondary uppercase mb-1">Email Address *</label>
                        <input id="reg-email" class="w-full bg-surface-container border border-outline-variant rounded-lg p-2.5 text-text-primary" placeholder="e.g. james@emergencycentre.gov" required type="email"/>
                    </div>
                    <div>
                        <label class="block font-semibold text-text-secondary uppercase mb-1">Password *</label>
                        <input id="reg-password" class="w-full bg-surface-container border border-outline-variant rounded-lg p-2.5 text-text-primary" placeholder="••••••••" required type="password"/>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <label class="block font-semibold text-text-secondary uppercase mb-1">Operational Role</label>
                        <select id="reg-role" class="w-full bg-surface-container border border-outline-variant rounded-lg p-2.5 text-text-primary">
                            <option value="Emergency Dispatcher">Emergency Dispatcher</option>
                            <option value="ALS Paramedic Lead">ALS Paramedic Lead</option>
                            <option value="Trauma Center Specialist">Trauma Center Specialist</option>
                            <option value="Fleet Operations Director">Fleet Operations Director</option>
                            <option value="System Administrator">System Administrator</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-text-secondary uppercase mb-1">Department / Division</label>
                        <input id="reg-dept" class="w-full bg-surface-container border border-outline-variant rounded-lg p-2.5 text-text-primary" placeholder="e.g. Downtown Metro Rescue" type="text" value="Metropolitan EMS Center"/>
                    </div>
                </div>

                <!-- Chosen Services Selection Checklist -->
                <div class="bg-surface p-3.5 rounded-xl border border-surface-container-highest">
                    <label class="block font-bold text-tertiary uppercase text-[11px] mb-2 flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-sm">checklist</span>
                        Select Services to Authorize for this Account:
                    </label>
                    
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <label class="flex items-start gap-2 bg-surface-container p-2 rounded border border-surface-container-highest cursor-pointer hover:border-tertiary">
                            <input type="checkbox" name="service-choice" value="Ambulance Dispatch System" checked class="mt-0.5 accent-status-critical">
                            <div>
                                <span class="font-bold text-text-primary block">Ambulance Dispatch</span>
                                <span class="text-text-secondary text-[10px]">Priority triage, 911 auto-dispatch</span>
                            </div>
                        </label>

                        <label class="flex items-start gap-2 bg-surface-container p-2 rounded border border-surface-container-highest cursor-pointer hover:border-tertiary">
                            <input type="checkbox" name="service-choice" value="Dijkstra Route Optimization" checked class="mt-0.5 accent-tertiary">
                            <div>
                                <span class="font-bold text-text-primary block">Route Optimization</span>
                                <span class="text-text-secondary text-[10px]">Dijkstra AI shortest path & traffic</span>
                            </div>
                        </label>

                        <label class="flex items-start gap-2 bg-surface-container p-2 rounded border border-surface-container-highest cursor-pointer hover:border-tertiary">
                            <input type="checkbox" name="service-choice" value="Live GPS Fleet Telemetry" checked class="mt-0.5 accent-map-blue">
                            <div>
                                <span class="font-bold text-text-primary block">Live GPS Telemetry</span>
                                <span class="text-text-secondary text-[10px]">Real-time vehicle map tracking</span>
                            </div>
                        </label>

                        <label class="flex items-start gap-2 bg-surface-container p-2 rounded border border-surface-container-highest cursor-pointer hover:border-tertiary">
                            <input type="checkbox" name="service-choice" value="Patient Vital ECG Telemetry" checked class="mt-0.5 accent-status-success">
                            <div>
                                <span class="font-bold text-text-primary block">Patient ECG Telemetry</span>
                                <span class="text-text-secondary text-[10px]">Heart rate, SpO2, vitals monitor</span>
                            </div>
                        </label>

                        <label class="flex items-start gap-2 bg-surface-container p-2 rounded border border-surface-container-highest cursor-pointer hover:border-tertiary">
                            <input type="checkbox" name="service-choice" value="Hospital Trauma Bay Intake" class="mt-0.5 accent-tertiary">
                            <div>
                                <span class="font-bold text-text-primary block">Hospital Bay Intake</span>
                                <span class="text-text-secondary text-[10px]">Trauma capacity coordination</span>
                            </div>
                        </label>

                        <label class="flex items-start gap-2 bg-surface-container p-2 rounded border border-surface-container-highest cursor-pointer hover:border-tertiary">
                            <input type="checkbox" name="service-choice" value="Fleet Maintenance Diagnostic Hub" class="mt-0.5 accent-status-warning">
                            <div>
                                <span class="font-bold text-text-primary block">Fleet Maintenance Hub</span>
                                <span class="text-text-secondary text-[10px]">Diagnostic logs & fuel monitoring</span>
                            </div>
                        </label>
                    </div>
                </div>

                <div class="pt-2">
                    <button id="submit-register-btn" class="w-full bg-status-success hover:bg-status-success/80 text-text-primary font-headline-md text-xs font-bold py-3 rounded-lg shadow-lg transition-all flex justify-center items-center gap-2 active:scale-[0.98]" type="submit">
                        <span class="material-symbols-outlined text-[18px]">how_to_reg</span>
                        <span>Create Account & Save in Database</span>
                    </button>
                </div>
            </form>
        `;
    }

    _setupEvents(container) {
        const tabSignIn = container.querySelector('#tab-sign-in');
        const tabRegister = container.querySelector('#tab-register');

        tabSignIn?.addEventListener('click', () => {
            this.isRegisterMode = false;
            this.render(container);
        });

        tabRegister?.addEventListener('click', () => {
            this.isRegisterMode = true;
            this.render(container);
        });

        // Sign In submission
        const loginForm = container.querySelector('#login-form');
        if (loginForm) {
            const idInput = container.querySelector('#personnel-id');
            const pwInput = container.querySelector('#password');
            const demoBtns = container.querySelectorAll('.demo-role-btn');

            demoBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const chosenId = btn.dataset.id;
                    idInput.value = chosenId;
                    pwInput.value = chosenId === 'ADMIN-001' ? 'SAKEC' : 'ems-command-2026';
                });
            });

            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const identifier = idInput.value.trim();
                const password = pwInput.value.trim();

                const authResult = UserDatabase.authenticate(identifier, password);
                if (authResult.success) {
                    this.app.loginUser(authResult.user.userId, authResult.user);
                } else {
                    AudioEffects.playCriticalAlert();
                    this.app.showToast(authResult.message, 'error');
                }
            });
        }

        // Registration submission
        const regForm = container.querySelector('#register-form');
        if (regForm) {
            regForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const userId = container.querySelector('#reg-userid').value.trim();
                const fullName = container.querySelector('#reg-fullname').value.trim();
                const email = container.querySelector('#reg-email').value.trim();
                const password = container.querySelector('#reg-password').value.trim();
                const role = container.querySelector('#reg-role').value;
                const department = container.querySelector('#reg-dept').value.trim();

                const checkedBoxes = container.querySelectorAll('input[name="service-choice"]:checked');
                const chosenServices = Array.from(checkedBoxes).map(cb => cb.value);

                if (chosenServices.length === 0) {
                    this.app.showToast('Please select at least one authorized service.', 'warning');
                    return;
                }

                const regResult = UserDatabase.registerUser({
                    userId,
                    fullName,
                    email,
                    password,
                    role,
                    department,
                    chosenServices
                });

                if (regResult.success) {
                    AudioEffects.playDispatchChime();
                    this.app.showToast(`Account #${userId} saved to database!`, 'success');
                    this.app.loginUser(regResult.user.userId, regResult.user);
                } else {
                    this.app.showToast(regResult.message, 'error');
                }
            });
        }
    }
}
