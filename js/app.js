import { GlobalEngine } from './simulation/SimulationEngine.js';
import { UserDatabase } from './services/DatabaseService.js';
import { LoginView } from './views/LoginView.js';
import { DispatchView } from './views/DispatchView.js';
import { LiveMapView } from './views/LiveMapView.js';
import { RouteOptimizationView } from './views/RouteOptimizationView.js';
import { FleetStatusView } from './views/FleetStatusView.js';
import { DsaLabView } from './views/DsaLabView.js';
import { DatabaseView } from './views/DatabaseView.js';
import { AudioEffects } from './simulation/AudioEffects.js';

class EmergencyCentreApp {
    constructor() {
        this.engine = GlobalEngine;
        this.currentUser = localStorage.getItem('ems_user') || 'ADMIN-001';
        this.userData = UserDatabase.getUserById(this.currentUser) || {
            userId: this.currentUser,
            fullName: 'Director Alex Mercer',
            role: 'System Administrator',
            isAdmin: true,
            department: 'Metropolitan Emergency Command',
            chosenServices: ['Ambulance Dispatch System', 'Dijkstra Route Optimization']
        };
        this.isAuthenticated = Boolean(localStorage.getItem('ems_authenticated'));
        this.currentViewName = this.isAuthenticated ? 'dispatch' : 'login';
        this.currentViewInstance = null;

        this.views = {
            login: new LoginView(this),
            dispatch: new DispatchView(this, this.engine),
            'live-map': new LiveMapView(this, this.engine),
            routes: new RouteOptimizationView(this, this.engine),
            fleet: new FleetStatusView(this, this.engine),
            'dsa-lab': new DsaLabView(this, this.engine),
            database: new DatabaseView(this)
        };

        this._init();
    }

    _init() {
        window.addEventListener('hashchange', () => {
            const route = window.location.hash.replace('#', '') || (this.isAuthenticated ? 'dispatch' : 'login');
            this.navigate(route, false);
        });

        const initialRoute = window.location.hash.replace('#', '') || (this.isAuthenticated ? 'dispatch' : 'login');
        this.navigate(initialRoute, false);
    }

    loginUser(personnelId, userObj = null) {
        this.currentUser = personnelId;
        this.userData = userObj || UserDatabase.getUserById(personnelId) || {
            userId: personnelId,
            fullName: 'Authorized Operator',
            role: 'Emergency Dispatcher',
            isAdmin: UserDatabase.isAdmin(personnelId),
            department: 'Central EMS',
            chosenServices: ['Ambulance Dispatch System', 'Dijkstra Route Optimization']
        };
        this.isAuthenticated = true;
        localStorage.setItem('ems_user', personnelId);
        localStorage.setItem('ems_authenticated', 'true');
        AudioEffects.playDispatchChime();
        this.showToast(`Logged In: ${this.userData.fullName} (${this.userData.role})`, 'success');
        this.navigate('dispatch');
    }

    logoutUser() {
        this.isAuthenticated = false;
        localStorage.removeItem('ems_authenticated');
        AudioEffects.playRadioClick();
        this.showToast('Operator Logged Out Securely', 'info');
        this.navigate('login');
    }

    navigate(viewName, updateHash = true) {
        if (!this.views[viewName]) {
            viewName = this.isAuthenticated ? 'dispatch' : 'login';
        }

        if (!this.isAuthenticated && viewName !== 'login') {
            viewName = 'login';
        }

        if (updateHash) {
            window.location.hash = viewName;
        }

        if (this.currentViewInstance && typeof this.currentViewInstance.destroy === 'function') {
            this.currentViewInstance.destroy();
        }

        this.currentViewName = viewName;
        this.currentViewInstance = this.views[viewName];

        const appRoot = document.getElementById('app-root');
        if (!appRoot) return;

        if (viewName === 'login') {
            appRoot.innerHTML = `<div id="view-container" class="w-full h-full"></div>`;
            this.currentViewInstance.render(document.getElementById('view-container'));
        } else {
            this._renderAppShell(appRoot);
            const viewContainer = document.getElementById('view-container');
            this.currentViewInstance.render(viewContainer);
            this._updateNavHighlight();
        }
    }

    _renderAppShell(root) {
        const isAdmin = UserDatabase.isAdmin(this.currentUser);
        const servicesBadge = (this.userData.chosenServices && this.userData.chosenServices.length > 0)
            ? this.userData.chosenServices[0]
            : 'Dispatch Service';

        root.innerHTML = `
            <div class="w-full h-screen flex flex-col bg-surface text-on-surface overflow-hidden antialiased select-none font-body-lg">
                <!-- TopAppBar Shared Component -->
                <header class="bg-surface border-b border-surface-container-highest flex items-center justify-between px-4 md:px-6 h-16 shrink-0 z-50 shadow-md">
                    <!-- Brand Identity -->
                    <div class="flex items-center gap-3 cursor-pointer" id="brand-logo-btn">
                        <div class="p-2 rounded-lg bg-status-critical/15 border border-status-critical/30 flex items-center justify-center shadow-[0_0_12px_rgba(211,47,47,0.3)]">
                            <span class="material-symbols-outlined text-status-critical text-[24px]">emergency</span>
                        </div>
                        <div>
                            <h1 class="font-headline-md text-base md:text-lg font-bold text-status-critical tracking-tight leading-none">EMERGENCY CENTRE</h1>
                            <span class="text-[9px] font-mono text-text-secondary uppercase tracking-widest block mt-0.5">DISPATCH & ROUTE OPTIMIZATION</span>
                        </div>
                    </div>

                    <!-- Desktop Navigation Links -->
                    <nav class="hidden lg:flex items-center gap-1 font-label-caps text-xs h-full">
                        <a href="#dispatch" data-nav="dispatch" class="nav-link flex items-center gap-2 px-3 h-full transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-bright">
                            <span class="material-symbols-outlined text-[18px]">dashboard</span>
                            <span>Dispatch</span>
                        </a>
                        <a href="#live-map" data-nav="live-map" class="nav-link flex items-center gap-2 px-3 h-full transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-bright">
                            <span class="material-symbols-outlined text-[18px]">map</span>
                            <span>Live Map</span>
                        </a>
                        <a href="#routes" data-nav="routes" class="nav-link flex items-center gap-2 px-3 h-full transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-bright">
                            <span class="material-symbols-outlined text-[18px]">route</span>
                            <span>Routes</span>
                        </a>
                        <a href="#fleet" data-nav="fleet" class="nav-link flex items-center gap-2 px-3 h-full transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-bright">
                            <span class="material-symbols-outlined text-[18px]">ambulance</span>
                            <span>Fleet</span>
                        </a>
                        <a href="#dsa-lab" data-nav="dsa-lab" class="nav-link flex items-center gap-2 px-3 h-full transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-bright">
                            <span class="material-symbols-outlined text-[18px] text-tertiary">account_tree</span>
                            <span class="text-tertiary font-bold">DSA Lab</span>
                        </a>
                        
                        <!-- ADMIN-ONLY NAVIGATION TAB -->
                        ${isAdmin ? `
                            <a href="#database" data-nav="database" class="nav-link flex items-center gap-1.5 px-3 h-full transition-colors text-status-critical hover:bg-surface-bright border-l border-surface-container-highest ml-1">
                                <span class="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                                <span class="font-bold">Database (Admin)</span>
                            </a>
                        ` : ''}
                    </nav>

                    <!-- Trailing Operator / Notification Cluster -->
                    <div class="flex items-center gap-3">
                        <button id="btn-quick-alert" class="text-on-surface-variant hover:bg-surface-bright transition-colors p-2 rounded-full relative" title="Simulate 911 Call">
                            <span class="material-symbols-outlined text-primary text-[22px]">notifications_active</span>
                            <span class="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-status-critical border-2 border-surface animate-ping"></span>
                        </button>

                        <div class="flex items-center gap-2.5 bg-surface-alt py-1.5 px-3 rounded-lg border ${isAdmin ? 'border-status-critical/50 shadow-[0_0_12px_rgba(211,47,47,0.2)]' : 'border-surface-container-highest'}">
                            <div class="w-7 h-7 rounded-full ${isAdmin ? 'bg-status-critical/20 text-status-critical border border-status-critical/50' : 'bg-surface-bright text-tertiary'} flex items-center justify-center font-bold text-xs font-mono">
                                ${this.currentUser.substring(0, 2)}
                            </div>
                            <div class="hidden sm:flex flex-col text-left">
                                <div class="flex items-center gap-1.5">
                                    <span class="font-mono text-xs font-bold text-text-primary leading-tight">${this.userData.fullName || this.currentUser}</span>
                                    <span class="text-[9px] px-1.5 py-0.2 rounded ${isAdmin ? 'bg-status-critical/20 text-status-critical font-bold' : 'bg-tertiary-container text-on-tertiary-container'} font-mono">${isAdmin ? 'ADMIN CLEARANCE' : servicesBadge}</span>
                                </div>
                                <span class="text-[9px] ${isAdmin ? 'text-status-critical font-bold' : 'text-status-success'} font-mono uppercase">${this.userData.role || 'AUTHORIZED'}</span>
                            </div>
                            <button id="btn-logout" class="ml-1 text-text-secondary hover:text-status-critical transition-colors p-1" title="Sign Out">
                                <span class="material-symbols-outlined text-base">logout</span>
                            </button>
                        </div>
                    </div>
                </header>

                <!-- Dynamic View Canvas -->
                <main id="view-container" class="flex-1 w-full overflow-hidden relative"></main>

                <!-- Mobile Bottom Navigation Bar -->
                <nav class="lg:hidden bg-surface-container border-t border-surface-container-highest flex justify-around items-center h-16 px-2 shrink-0 z-50">
                    <a href="#dispatch" data-nav="dispatch" class="mobile-nav-link flex flex-col items-center justify-center text-text-secondary text-[10px] w-12">
                        <span class="material-symbols-outlined text-[18px]">dashboard</span>
                        <span>Dispatch</span>
                    </a>
                    <a href="#live-map" data-nav="live-map" class="mobile-nav-link flex flex-col items-center justify-center text-text-secondary text-[10px] w-12">
                        <span class="material-symbols-outlined text-[18px]">map</span>
                        <span>Map</span>
                    </a>
                    <a href="#routes" data-nav="routes" class="mobile-nav-link flex flex-col items-center justify-center text-text-secondary text-[10px] w-12">
                        <span class="material-symbols-outlined text-[18px]">route</span>
                        <span>Routes</span>
                    </a>
                    <a href="#fleet" data-nav="fleet" class="mobile-nav-link flex flex-col items-center justify-center text-text-secondary text-[10px] w-12">
                        <span class="material-symbols-outlined text-[18px]">ambulance</span>
                        <span>Fleet</span>
                    </a>
                    <a href="#dsa-lab" data-nav="dsa-lab" class="mobile-nav-link flex flex-col items-center justify-center text-tertiary text-[10px] w-12 font-bold">
                        <span class="material-symbols-outlined text-[18px]">account_tree</span>
                        <span>DSA</span>
                    </a>
                    ${isAdmin ? `
                        <a href="#database" data-nav="database" class="mobile-nav-link flex flex-col items-center justify-center text-status-critical text-[10px] w-12 font-bold">
                            <span class="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                            <span>Admin DB</span>
                        </a>
                    ` : ''}
                </nav>
            </div>
        `;

        root.querySelector('#brand-logo-btn')?.addEventListener('click', () => this.navigate('dispatch'));
        root.querySelector('#btn-logout')?.addEventListener('click', () => this.logoutUser());
        root.querySelector('#btn-quick-alert')?.addEventListener('click', () => {
            this.engine._spawnRandomEmergencyCall();
            this.showToast('🚨 Incoming High-Priority 911 Emergency Alert Dispatched to Triage Queue', 'error');
        });
    }

    _updateNavHighlight() {
        const desktopLinks = document.querySelectorAll('.nav-link');
        const mobileLinks = document.querySelectorAll('.mobile-nav-link');

        desktopLinks.forEach(link => {
            if (link.dataset.nav === this.currentViewName) {
                link.className = 'nav-link flex items-center gap-2 px-3 h-full transition-colors text-primary border-b-2 border-primary bg-surface-bright font-bold';
            } else {
                link.className = 'nav-link flex items-center gap-2 px-3 h-full transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-bright';
            }
        });

        mobileLinks.forEach(link => {
            if (link.dataset.nav === this.currentViewName) {
                link.className = 'mobile-nav-link flex flex-col items-center justify-center bg-tertiary-container text-on-tertiary-container rounded-full px-2.5 py-1 font-bold text-[10px]';
            } else {
                link.className = 'mobile-nav-link flex flex-col items-center justify-center text-text-secondary text-[10px] w-12';
            }
        });
    }

    showToast(message, type = 'info') {
        let toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            toastContainer.className = 'fixed top-20 right-6 z-50 flex flex-col gap-2 max-w-sm pointer-events-none';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        let typeClasses = 'bg-surface-container-high border-tertiary text-primary';
        let icon = 'info';

        if (type === 'success') {
            typeClasses = 'bg-status-success/20 border-status-success text-white';
            icon = 'check_circle';
        } else if (type === 'error') {
            typeClasses = 'bg-status-critical/20 border-status-critical text-white';
            icon = 'warning';
        } else if (type === 'warning') {
            typeClasses = 'bg-status-warning/20 border-status-warning text-white';
            icon = 'report_problem';
        }

        toast.className = `p-3 rounded-xl border backdrop-blur-xl shadow-2xl flex items-center gap-2.5 text-xs pointer-events-auto transition-all transform translate-x-10 opacity-0 ${typeClasses}`;
        toast.innerHTML = `
            <span class="material-symbols-outlined text-[18px]">${icon}</span>
            <span class="flex-1 font-medium">${message}</span>
        `;

        toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.remove('translate-x-10', 'opacity-0');
        });

        setTimeout(() => {
            toast.classList.add('translate-x-10', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.App = new EmergencyCentreApp();
});
