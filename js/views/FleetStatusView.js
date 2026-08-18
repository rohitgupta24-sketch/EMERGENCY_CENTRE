import { AudioEffects } from '../simulation/AudioEffects.js';

/**
 * Fleet Status & Telemetry View Component
 * Faithful to Stitch Screen: 86b74baaae38485d8dacdfb35bbdda1c
 */
export class FleetStatusView {
    constructor(app, engine) {
        this.app = app;
        this.engine = engine;
        this.currentFilter = 'ALL';
        this.searchQuery = '';
        this.unsubscribe = null;
    }

    render(container) {
        container.innerHTML = `
            <div class="w-full h-full flex flex-col p-4 md:p-6 overflow-y-auto bg-surface text-on-surface">
                <!-- Header & Status HUD -->
                <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
                    <div>
                        <h1 class="font-headline-lg text-2xl md:text-3xl font-bold text-text-primary flex items-center gap-2">
                            <span class="material-symbols-outlined text-status-critical">ambulance</span>
                            EMS Fleet Command Status
                        </h1>
                        <p class="text-xs text-text-secondary mt-1">Real-time vehicle telemetry, crew certifications, and deployment telemetry.</p>
                    </div>

                    <!-- HUD Pill -->
                    <div class="flex gap-4 bg-surface-alt p-3.5 border border-surface-container-highest rounded-xl shadow-lg">
                        <div class="flex flex-col">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Active Units</span>
                            <span id="fleet-hud-active" class="font-data-display text-lg font-bold text-primary">24<span class="text-text-secondary text-xs">/30</span></span>
                        </div>
                        <div class="w-px bg-surface-container-highest mx-1"></div>
                        <div class="flex flex-col">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Critical Issues</span>
                            <span id="fleet-hud-critical" class="font-data-display text-lg font-bold text-status-critical">2</span>
                        </div>
                        <div class="w-px bg-surface-container-highest mx-1"></div>
                        <div class="flex flex-col">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Avg Response</span>
                            <span class="font-data-display text-lg font-bold text-text-primary">6m 12s</span>
                        </div>
                    </div>
                </div>

                <!-- Toolbar: Search & Filter Tabs -->
                <div class="flex flex-col md:flex-row gap-3 bg-surface-container p-3.5 rounded-xl border border-surface-container-highest mb-6 shadow-md">
                    <div class="relative flex-1">
                        <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-[20px]">search</span>
                        <input id="fleet-search-input" class="w-full bg-surface border border-surface-container-highest text-on-surface rounded-lg pl-10 pr-4 py-2.5 focus:border-tertiary text-xs font-body-sm transition-colors" placeholder="Search by Unit ID (e.g. MED-104), Crew Paramedic, or Station..." type="text"/>
                    </div>
                    <div class="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide" id="filter-tabs-container">
                        <button class="fleet-filter-btn px-3.5 py-2 bg-surface-bright border border-tertiary text-primary rounded-lg font-label-caps text-xs whitespace-nowrap shadow transition-colors" data-filter="ALL">ALL (30)</button>
                        <button class="fleet-filter-btn px-3.5 py-2 bg-surface border border-status-success/40 text-status-success rounded-lg font-label-caps text-xs whitespace-nowrap hover:bg-surface-bright transition-colors" data-filter="AVAILABLE">AVAILABLE</button>
                        <button class="fleet-filter-btn px-3.5 py-2 bg-surface border border-map-blue/40 text-map-blue rounded-lg font-label-caps text-xs whitespace-nowrap hover:bg-surface-bright transition-colors" data-filter="EN_ROUTE">EN ROUTE</button>
                        <button class="fleet-filter-btn px-3.5 py-2 bg-surface border border-status-critical/40 text-status-critical rounded-lg font-label-caps text-xs whitespace-nowrap hover:bg-surface-bright transition-colors" data-filter="ON_SCENE">ON SCENE</button>
                        <button class="fleet-filter-btn px-3.5 py-2 bg-surface border border-surface-container-highest text-text-secondary rounded-lg font-label-caps text-xs whitespace-nowrap hover:bg-surface-bright transition-colors" data-filter="MAINTENANCE">OFFLINE (MAINTENANCE)</button>
                    </div>
                </div>

                <!-- Fleet Cards Grid -->
                <div id="fleet-grid-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-12">
                    <!-- Populated dynamically -->
                </div>
            </div>
        `;

        this._setupEvents(container);
        this._subscribeToSimulation(container);
    }

    _setupEvents(container) {
        const searchInput = container.querySelector('#fleet-search-input');
        const filterBtns = container.querySelectorAll('.fleet-filter-btn');

        searchInput.addEventListener('input', () => {
            this.searchQuery = searchInput.value.toLowerCase().trim();
            this._renderGrid(container);
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentFilter = btn.dataset.filter;
                filterBtns.forEach(b => {
                    b.className = 'fleet-filter-btn px-3.5 py-2 bg-surface border border-surface-container-highest text-text-secondary rounded-lg font-label-caps text-xs whitespace-nowrap hover:bg-surface-bright transition-colors';
                });
                btn.className = 'fleet-filter-btn px-3.5 py-2 bg-surface-bright border border-tertiary text-primary rounded-lg font-label-caps text-xs whitespace-nowrap shadow transition-colors';
                this._renderGrid(container);
            });
        });
    }

    _subscribeToSimulation(container) {
        const update = (state) => {
            const hudActive = container.querySelector('#fleet-hud-active');
            const hudCritical = container.querySelector('#fleet-hud-critical');

            if (hudActive) hudActive.innerHTML = `${state.stats.deployedUnits}<span class="text-text-secondary text-xs">/30</span>`;
            if (hudCritical) hudCritical.textContent = state.stats.criticalIncidents;

            this._renderGrid(container);
        };

        this.unsubscribe = this.engine.subscribe(update);
        this._renderGrid(container);
    }

    _renderGrid(container) {
        const grid = container.querySelector('#fleet-grid-container');
        if (!grid) return;

        const allUnits = this.engine.fleet.getAllUnits();
        let filtered = allUnits;

        if (this.currentFilter === 'AVAILABLE') {
            filtered = allUnits.filter(u => u.status === 'AVAILABLE');
        } else if (this.currentFilter === 'EN_ROUTE') {
            filtered = allUnits.filter(u => u.status === 'EN_ROUTE_INCIDENT' || u.status === 'EN_ROUTE_HOSPITAL');
        } else if (this.currentFilter === 'ON_SCENE') {
            filtered = allUnits.filter(u => u.status === 'ON_SCENE' || u.status === 'HOSPITAL_TRANSFER');
        } else if (this.currentFilter === 'MAINTENANCE') {
            filtered = allUnits.filter(u => u.status === 'MAINTENANCE');
        }

        if (this.searchQuery) {
            filtered = filtered.filter(u => 
                u.callSign.toLowerCase().includes(this.searchQuery) ||
                (u.crewLead && u.crewLead.toLowerCase().includes(this.searchQuery)) ||
                (u.destinationName && u.destinationName.toLowerCase().includes(this.searchQuery)) ||
                u.stationId.toLowerCase().includes(this.searchQuery)
            );
        }

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-12 text-center text-text-secondary">
                    <span class="material-symbols-outlined text-[48px] opacity-40">search_off</span>
                    <p class="mt-2 text-sm">No ambulance fleet units match your filter criteria.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered.map(unit => {
            const isAvailable = unit.status === 'AVAILABLE';
            const isEnRoute = unit.status === 'EN_ROUTE_INCIDENT' || unit.status === 'EN_ROUTE_HOSPITAL';
            const isOnScene = unit.status === 'ON_SCENE';
            const isMaintenance = unit.status === 'MAINTENANCE';

            let statusBorder = 'border-surface-container-highest';
            let statusBadge = 'border border-status-success text-status-success';
            let statusText = 'AVAILABLE';

            if (isEnRoute) {
                statusBorder = 'border-map-blue shadow-[0_0_15px_rgba(21,126,248,0.15)]';
                statusBadge = 'bg-map-blue text-white font-bold';
                statusText = 'EN ROUTE';
            } else if (isOnScene) {
                statusBorder = 'border-status-critical shadow-[0_0_15px_rgba(211,47,47,0.15)]';
                statusBadge = 'bg-status-critical text-white font-bold';
                statusText = 'ON SCENE';
            } else if (isMaintenance) {
                statusBorder = 'border-surface-container-highest opacity-60';
                statusBadge = 'bg-surface-container-highest text-text-secondary';
                statusText = 'MAINTENANCE';
            }

            const fuelColor = unit.fuel > 50 ? 'bg-status-success' : (unit.fuel > 20 ? 'bg-status-warning' : 'bg-status-critical');

            return `
                <div class="bg-surface-alt border ${statusBorder} rounded-xl overflow-hidden flex flex-col hover:bg-surface-bright transition-colors cursor-pointer group shadow-xl" data-callsign="${unit.callSign}">
                    <!-- Card Header -->
                    <div class="bg-surface border-b border-surface-container-highest p-3 flex justify-between items-center">
                        <div class="flex items-center gap-2">
                            <span class="material-symbols-outlined text-text-primary text-[20px]">ambulance</span>
                            <span class="font-headline-md text-base font-bold text-text-primary">${unit.callSign}</span>
                            <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-container text-tertiary">${unit.type}</span>
                        </div>
                        <span class="font-label-caps text-[10px] px-2 py-0.5 rounded ${statusBadge}">${statusText}</span>
                    </div>

                    <!-- Card Body -->
                    <div class="p-4 flex flex-col gap-3 text-xs">
                        <div class="flex justify-between items-center">
                            <span class="text-text-secondary">Destination</span>
                            <span class="text-text-primary font-bold truncate max-w-[160px]">${unit.destinationName || 'Base Standby'}</span>
                        </div>

                        <div class="flex justify-between items-center">
                            <span class="text-text-secondary">ETA / Time</span>
                            <span class="font-data-display ${isEnRoute ? 'text-map-blue font-bold' : 'text-text-secondary'}">
                                ${isEnRoute ? (unit.etaSeconds ? `${Math.floor(unit.etaSeconds / 60)}m ${Math.floor(unit.etaSeconds % 60)}s` : '03:15') : (isOnScene ? 'ON SCENE' : '00:00')}
                            </span>
                        </div>

                        <div class="h-px w-full bg-surface-container-highest my-0.5"></div>

                        <!-- Crew Details -->
                        <div class="flex flex-col gap-1">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase">Assigned Crew</span>
                            <div class="flex justify-between text-[11px]">
                                <span class="text-on-surface">${unit.crewLead}</span>
                                <span class="text-text-secondary font-mono">${unit.crewLeadCert}</span>
                            </div>
                            <div class="flex justify-between text-[11px]">
                                <span class="text-on-surface">${unit.crewSecond}</span>
                                <span class="text-text-secondary font-mono">${unit.crewSecondCert}</span>
                            </div>
                        </div>

                        <!-- Fuel Bar -->
                        <div class="mt-1 bg-surface p-2 rounded-lg border border-surface-container-highest flex items-center justify-between">
                            <span class="text-text-secondary text-[11px]">Fuel: <b class="text-text-primary font-mono">${unit.fuel}%</b></span>
                            <div class="w-28 bg-surface-container h-2 rounded-full overflow-hidden">
                                <div class="${fuelColor} h-full" style="width: ${unit.fuel}%;"></div>
                            </div>
                        </div>

                        <!-- Card Action Buttons -->
                        <div class="pt-2 flex gap-2">
                            ${isAvailable ? `
                                <button class="btn-card-dispatch flex-1 bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-[10px] py-2 rounded-lg transition-all shadow font-bold" data-callsign="${unit.callSign}">
                                    DISPATCH UNIT
                                </button>
                            ` : (isEnRoute || isOnScene ? `
                                <button class="btn-card-recall flex-1 bg-surface hover:bg-surface-bright border border-surface-container-highest text-status-warning font-label-caps text-[10px] py-2 rounded-lg transition-all" data-callsign="${unit.callSign}">
                                    RECALL TO BASE
                                </button>
                            ` : `
                                <button class="btn-card-ready flex-1 bg-status-success/20 hover:bg-status-success/30 text-status-success border border-status-success/30 font-label-caps text-[10px] py-2 rounded-lg transition-all" data-callsign="${unit.callSign}">
                                    SET TO AVAILABLE
                                </button>
                            `)}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Action button handlers
        grid.querySelectorAll('.btn-card-dispatch').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pending = this.engine.incidentManager.getPendingIncidents();
                if (pending.length > 0) {
                    const res = this.engine.incidentManager.dispatchIncidentWithDijkstra(pending[0].id, btn.dataset.callsign);
                    AudioEffects.playDispatchChime();
                    this.app.showToast(res.message, res.success ? 'success' : 'error');
                } else {
                    this.app.showToast('No pending incidents to dispatch. Report a new emergency call.', 'info');
                }
            });
        });

        grid.querySelectorAll('.btn-card-recall').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.engine.fleet.recallUnit(btn.dataset.callsign);
                AudioEffects.playRadioClick();
                this.app.showToast(`Unit ${btn.dataset.callsign} recalled to station.`, 'info');
            });
        });

        grid.querySelectorAll('.btn-card-ready').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const unit = this.engine.fleet.getUnit(btn.dataset.callsign);
                if (unit) {
                    unit.status = 'AVAILABLE';
                    unit.fuel = 100;
                    this.app.showToast(`Unit ${unit.callSign} returned to active available service.`, 'success');
                }
            });
        });
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
    }
}
