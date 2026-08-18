import { AudioEffects } from '../simulation/AudioEffects.js';

/**
 * Dispatch Command Station View Component
 * Faithful to Stitch Screen: 7b93bcc0fd404076b277efe2ac6f0578
 */
export class DispatchView {
    constructor(app, engine) {
        this.app = app;
        this.engine = engine;
        this.unsubscribe = null;
    }

    render(container) {
        container.innerHTML = `
            <div class="w-full h-full flex flex-col md:flex-row overflow-hidden relative">
                <!-- Sidebar: Dispatch Stack (Level 1 & 2 Cards) -->
                <aside class="w-full md:w-sidebar-width bg-surface-alt border-r border-surface-container-highest flex flex-col shrink-0 z-20 h-full overflow-hidden shadow-xl">
                    <!-- Sidebar Header -->
                    <div class="p-4 border-b border-surface-container-highest flex justify-between items-center bg-surface-container-low">
                        <div>
                            <h2 class="font-headline-md text-base font-bold text-text-primary flex items-center gap-2">
                                <span class="material-symbols-outlined text-status-critical text-[20px]">view_timeline</span>
                                Active Incidents
                            </h2>
                            <span class="text-[11px] text-text-secondary font-mono">Priority Queue Triage (Min-Heap)</span>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <button id="btn-undo-dispatch" title="Undo Last Dispatch (Stack Pop)" class="px-2 py-1 bg-surface-container hover:bg-surface-bright border border-surface-container-highest text-text-secondary hover:text-text-primary rounded text-xs flex items-center gap-1 transition-all">
                                <span class="material-symbols-outlined text-sm">undo</span>
                                <span class="font-label-caps text-[10px]">UNDO</span>
                            </button>
                            <button id="btn-new-incident" class="px-2.5 py-1 bg-status-critical hover:bg-inverse-primary text-text-primary rounded text-xs flex items-center gap-1 transition-all shadow font-bold">
                                <span class="material-symbols-outlined text-sm">add</span>
                                <span class="font-label-caps text-[10px]">NEW</span>
                            </button>
                        </div>
                    </div>

                    <!-- Triage Queue Quick Actions -->
                    <div class="p-3 bg-surface-container-highest/40 border-b border-surface-container-highest flex items-center justify-between gap-2">
                        <button id="btn-quick-autodispatch" class="flex-1 bg-tertiary-container hover:brightness-110 text-on-tertiary-container font-label-caps text-[11px] font-bold py-2 px-3 rounded flex items-center justify-center gap-1.5 transition-all shadow">
                            <span class="material-symbols-outlined text-[16px]">bolt</span>
                            <span>AUTO-DISPATCH TOP PRIORITY (DIJKSTRA)</span>
                        </button>
                    </div>

                    <!-- Scrollable Incident Cards List -->
                    <div id="incidents-feed-list" class="flex-1 overflow-y-auto p-3 space-y-3">
                        <!-- Dynamic rendered cards -->
                    </div>
                </aside>

                <!-- Main Fluid Area (Interactive Radar Map + Real-time HUD) -->
                <main class="flex-1 flex flex-col relative bg-surface-container-lowest overflow-hidden">
                    <!-- Status HUD Overlays -->
                    <div class="absolute top-4 left-4 right-4 z-30 flex gap-3 pointer-events-none md:flex-row flex-col">
                        <!-- HUD Metric 1: Critical -->
                        <div class="bg-surface-container/90 backdrop-blur-md border border-surface-variant rounded-xl p-3 flex-1 flex items-center gap-3.5 pointer-events-auto shadow-2xl">
                            <div class="bg-status-critical/20 p-2.5 rounded-lg text-status-critical flex items-center justify-center border border-status-critical/30">
                                <span class="material-symbols-outlined text-[24px]">emergency</span>
                            </div>
                            <div>
                                <div class="font-label-caps text-[11px] text-text-secondary tracking-wider">ACTIVE CRITICAL</div>
                                <div id="hud-active-critical" class="font-data-display text-2xl font-bold text-status-critical leading-tight">03</div>
                            </div>
                        </div>

                        <!-- HUD Metric 2: Units Deployed -->
                        <div class="bg-surface-container/90 backdrop-blur-md border border-surface-variant rounded-xl p-3 flex-1 flex items-center gap-3.5 pointer-events-auto shadow-2xl">
                            <div class="bg-tertiary/20 p-2.5 rounded-lg text-tertiary flex items-center justify-center border border-tertiary/30">
                                <span class="material-symbols-outlined text-[24px]">ambulance</span>
                            </div>
                            <div>
                                <div class="font-label-caps text-[11px] text-text-secondary tracking-wider">UNITS DEPLOYED</div>
                                <div id="hud-units-deployed" class="font-data-display text-2xl font-bold text-text-primary leading-tight">
                                    08<span class="text-base text-text-secondary">/30</span>
                                </div>
                            </div>
                        </div>

                        <!-- HUD Metric 3: Avg Response -->
                        <div class="bg-surface-container/90 backdrop-blur-md border border-surface-variant rounded-xl p-3 flex-1 flex items-center gap-3.5 pointer-events-auto shadow-2xl">
                            <div class="bg-status-success/20 p-2.5 rounded-lg text-status-success flex items-center justify-center border border-status-success/30">
                                <span class="material-symbols-outlined text-[24px]">timer</span>
                            </div>
                            <div>
                                <div class="font-label-caps text-[11px] text-text-secondary tracking-wider">AVG RESPONSE TIME</div>
                                <div class="font-data-display text-2xl font-bold text-text-primary leading-tight">
                                    06:12<span class="text-xs text-text-secondary ml-1 font-normal">min</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Dispatch Radar Canvas View -->
                    <div class="absolute inset-0 z-10 w-full h-full bg-surface">
                        <!-- Dark High-Tech City Grid Background -->
                        <div class="absolute inset-0 bg-cover bg-center opacity-35" style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuCfdRD6ZX_zpTfe7Way86RHdjrlL4_sE8IpXe2rPaz_mAo4VF8Dvi_TW2pyE8RIbj6mhBg7xChR2yZEdHYkCqVScFnHAnOR75FNJUHmGKhuzy-3vdJE9XQA-o3MugRD4PVruqZMoByAPt-LGydiQBjn7Gb_fX1ldabDpKW4dKpiIQjuoVZaKr9I2kXOnQzXv4LvG5sP82mLtecfYb-qQp_2cNTKAM_0vW_2MxkeoEeyFhRw2P4zsnpv')"></div>
                        <div class="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-surface/60 pointer-events-none"></div>

                        <!-- Grid overlay -->
                        <div class="absolute inset-0 pointer-events-none opacity-10" style="background-size: 32px 32px; background-image: linear-gradient(to right, rgba(255, 255, 255, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.2) 1px, transparent 1px);"></div>

                        <!-- Animated Dispatch Radar SVGs -->
                        <svg id="dispatch-svg-canvas" class="absolute inset-0 w-full h-full pointer-events-none z-10">
                            <!-- Dynamic route strokes -->
                        </svg>

                        <!-- Dynamic Radar Nodes & Markers -->
                        <div id="dispatch-markers-layer" class="absolute inset-0 w-full h-full z-20 pointer-events-auto">
                            <!-- Dynamic markers populated by update() -->
                        </div>

                        <!-- Mini Floating Tactical Action Bar -->
                        <div class="absolute bottom-6 right-6 z-30 flex items-center gap-3 bg-surface-alt/90 backdrop-blur-md border border-surface-container-highest p-2 rounded-xl shadow-2xl">
                            <button id="btn-nav-to-livemap" class="px-3.5 py-2 bg-surface-bright hover:bg-surface-container-highest text-primary font-label-caps text-xs rounded-lg flex items-center gap-2 border border-surface-container-highest transition-colors">
                                <span class="material-symbols-outlined text-[18px]">map</span>
                                <span>FULL INTERACTIVE GPS MAP</span>
                            </button>
                            <button id="btn-trigger-mci" class="px-3.5 py-2 bg-status-critical/20 hover:bg-status-critical/30 text-status-critical border border-status-critical/40 font-label-caps text-xs rounded-lg flex items-center gap-1.5 transition-colors">
                                <span class="material-symbols-outlined text-[18px]">warning</span>
                                <span>SIMULATE MASS CASUALTY</span>
                            </button>
                        </div>
                    </div>
                </main>
            </div>

            <!-- New Incident Modal -->
            <div id="incident-modal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden items-center justify-center p-4">
                <div class="bg-surface-alt border border-surface-container-highest rounded-xl max-w-lg w-full p-6 shadow-2xl relative">
                    <div class="flex justify-between items-center mb-4 border-b border-surface-container-highest pb-3">
                        <h3 class="font-headline-md text-lg font-bold text-status-critical flex items-center gap-2">
                            <span class="material-symbols-outlined">add_alert</span>
                            Report Emergency 911 Incident
                        </h3>
                        <button id="close-incident-modal" class="text-text-secondary hover:text-text-primary p-1">
                            <span class="material-symbols-outlined">close</span>
                        </button>
                    </div>

                    <form id="create-incident-form" class="space-y-4">
                        <div>
                            <label class="block text-xs font-semibold text-text-secondary uppercase mb-1">Emergency Title / Call Type</label>
                            <input id="form-inc-title" class="w-full bg-surface border border-surface-container-highest text-text-primary rounded-lg p-2.5 text-sm" placeholder="e.g. Multi-Vehicle Highway Collision" required type="text"/>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="block text-xs font-semibold text-text-secondary uppercase mb-1">Triage Severity</label>
                                <select id="form-inc-severity" class="w-full bg-surface border border-surface-container-highest text-text-primary rounded-lg p-2.5 text-sm">
                                    <option value="CRITICAL">CRITICAL (Code Red)</option>
                                    <option value="HIGH" selected>HIGH (Code Yellow)</option>
                                    <option value="MEDIUM">MEDIUM (Code Green)</option>
                                    <option value="STABLE">STABLE (Non-Emergency)</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-text-secondary uppercase mb-1">City Sector Node</label>
                                <select id="form-inc-node" class="w-full bg-surface border border-surface-container-highest text-text-primary rounded-lg p-2.5 text-sm">
                                    <option value="INT-1">Broadway & Canal St</option>
                                    <option value="INT-2">1042 Lincoln Blvd, Sector 4</option>
                                    <option value="INT-5">742 Evergreen Terrace, Sector 4G</option>
                                    <option value="INT-6">14th St & 8th Ave</option>
                                    <option value="INT-12">I-95 Northbound, Exit 12</option>
                                    <option value="INT-14">West Side Highway & 23rd St</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-text-secondary uppercase mb-1">Street Address Description</label>
                            <input id="form-inc-location" class="w-full bg-surface border border-surface-container-highest text-text-primary rounded-lg p-2.5 text-sm" placeholder="e.g. 742 Evergreen Terrace, Apt 3B" required type="text"/>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-text-secondary uppercase mb-1">Caller / Dispatcher Notes</label>
                            <textarea id="form-inc-details" rows="2" class="w-full bg-surface border border-surface-container-highest text-text-primary rounded-lg p-2.5 text-sm" placeholder="Field symptoms, caller descriptions, hazardous materials..."></textarea>
                        </div>

                        <div class="pt-2 flex justify-end gap-2">
                            <button type="button" id="cancel-incident-modal" class="px-4 py-2 bg-surface hover:bg-surface-bright border border-surface-container-highest text-text-secondary rounded-lg text-xs">Cancel</button>
                            <button type="submit" class="px-5 py-2 bg-status-critical hover:bg-inverse-primary text-text-primary font-bold rounded-lg text-xs flex items-center gap-1.5 shadow">
                                <span class="material-symbols-outlined text-sm">send</span>
                                Enqueue Incident (O(log N))
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        this._setupEvents(container);
        this._subscribeToEngine(container);
    }

    _setupEvents(container) {
        const modal = container.querySelector('#incident-modal');
        const openModalBtn = container.querySelector('#btn-new-incident');
        const closeModalBtn = container.querySelector('#close-incident-modal');
        const cancelModalBtn = container.querySelector('#cancel-incident-modal');
        const form = container.querySelector('#create-incident-form');
        const undoBtn = container.querySelector('#btn-undo-dispatch');
        const autoDispatchBtn = container.querySelector('#btn-quick-autodispatch');
        const mciBtn = container.querySelector('#btn-trigger-mci');
        const navMapBtn = container.querySelector('#btn-nav-to-livemap');

        openModalBtn.addEventListener('click', () => {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        });

        const hideModal = () => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        };

        closeModalBtn.addEventListener('click', hideModal);
        cancelModalBtn.addEventListener('click', hideModal);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = container.querySelector('#form-inc-title').value.trim();
            const severity = container.querySelector('#form-inc-severity').value;
            const nodeId = container.querySelector('#form-inc-node').value;
            const location = container.querySelector('#form-inc-location').value.trim();
            const details = container.querySelector('#form-inc-details').value.trim();

            this.engine.incidentManager.createIncident({
                title,
                severity,
                nodeId,
                location,
                details
            });
            AudioEffects.playDispatchChime();
            this.app.showToast(`New Incident Enqueued: ${title}`, 'success');
            hideModal();
            form.reset();
        });

        undoBtn.addEventListener('click', () => {
            const res = this.engine.incidentManager.undoLastDispatch();
            if (res.success) {
                AudioEffects.playRadioClick();
                this.app.showToast(res.message, 'info');
            } else {
                this.app.showToast(res.message, 'warning');
            }
        });

        autoDispatchBtn.addEventListener('click', () => {
            const pending = this.engine.incidentManager.getPendingIncidents();
            if (pending.length === 0) {
                this.app.showToast('No pending incidents in Triage Priority Queue.', 'info');
                return;
            }
            const topIncident = pending[0];
            const res = this.engine.incidentManager.dispatchIncidentWithDijkstra(topIncident.id);
            if (res.success) {
                AudioEffects.playDispatchChime();
                this.app.showToast(res.message, 'success');
            } else {
                this.app.showToast(res.message, 'error');
            }
        });

        mciBtn.addEventListener('click', () => {
            this.engine.triggerMassCasualtyEvent();
            this.app.showToast('MASS CASUALTY INCIDENT SIMULATION TRIGGERED!', 'error');
        });

        navMapBtn.addEventListener('click', () => {
            this.app.navigate('live-map');
        });
    }

    _subscribeToEngine(container) {
        const updateUI = (state) => {
            const feedList = container.querySelector('#incidents-feed-list');
            const hudCritical = container.querySelector('#hud-active-critical');
            const hudUnits = container.querySelector('#hud-units-deployed');
            const markersLayer = container.querySelector('#dispatch-markers-layer');
            const svgCanvas = container.querySelector('#dispatch-svg-canvas');

            if (!feedList) return;

            hudCritical.textContent = state.stats.criticalIncidents.toString().padStart(2, '0');
            hudUnits.innerHTML = `${state.stats.deployedUnits.toString().padStart(2, '0')}<span class="text-base text-text-secondary">/30</span>`;

            // Render Incident Cards
            const allIncidents = state.incidents;
            feedList.innerHTML = allIncidents.map(inc => {
                const isCritical = inc.severity === 'CRITICAL';
                const isHigh = inc.severity === 'HIGH';
                const borderColor = isCritical ? 'border-status-critical' : (isHigh ? 'border-status-warning' : 'border-tertiary');
                const barColor = isCritical ? 'bg-status-critical' : (isHigh ? 'bg-status-warning' : 'bg-tertiary');
                const badgeBg = isCritical ? 'bg-error-container text-on-error-container' : (isHigh ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-variant text-on-surface-variant');

                return `
                    <article class="bg-surface-container border ${isCritical ? 'border-2' : ''} ${borderColor} rounded-xl p-3.5 flex flex-col gap-2.5 relative overflow-hidden group hover:bg-surface-bright transition-colors cursor-pointer shadow-lg" data-id="${inc.id}">
                        <div class="absolute top-0 left-0 w-1.5 h-full ${barColor}"></div>
                        
                        <div class="flex justify-between items-start pl-1">
                            <span class="${badgeBg} font-label-caps text-[10px] px-2 py-0.5 rounded font-bold tracking-wider">${inc.severity}</span>
                            <span class="font-data-display text-xs ${isCritical ? 'text-status-critical font-bold animate-pulse' : 'text-text-secondary'}">
                                ${inc.status === 'ON_SCENE' ? 'ON SCENE' : `ETA ${inc.etaMinutes ? inc.etaMinutes.toFixed(1) : '3.0'}m`}
                            </span>
                        </div>

                        <div class="pl-1">
                            <h3 class="font-headline-md text-sm font-semibold text-text-primary leading-snug">${inc.title}</h3>
                            <p class="font-body-sm text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                                <span class="material-symbols-outlined text-[14px]">location_on</span>
                                <span class="truncate">${inc.location}</span>
                            </p>
                        </div>

                        <div class="pl-1 flex justify-between items-center mt-1 pt-2 border-t border-surface-variant">
                            <div class="flex items-center gap-1.5">
                                <span class="material-symbols-outlined text-text-secondary text-[16px]">ambulance</span>
                                <span class="font-data-display text-[11px] ${inc.assignedUnit ? 'text-tertiary font-bold' : 'text-text-secondary'}">
                                    ${inc.assignedUnit ? inc.assignedUnit : 'UNASSIGNED'}
                                </span>
                            </div>

                            ${inc.status === 'PENDING' ? `
                                <button class="btn-dispatch-single bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-[10px] font-bold px-3 py-1.5 rounded transition-all shadow active:scale-95" data-id="${inc.id}">
                                    DISPATCH
                                </button>
                            ` : `
                                <button class="btn-inspect-route bg-surface-variant hover:bg-surface-bright text-text-primary font-label-caps text-[10px] px-3 py-1.5 rounded transition-all" data-id="${inc.id}">
                                    ROUTE
                                </button>
                            `}
                        </div>
                    </article>
                `;
            }).join('');

            // Attach dispatch buttons on cards
            feedList.querySelectorAll('.btn-dispatch-single').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const incId = btn.dataset.id;
                    const res = this.engine.incidentManager.dispatchIncidentWithDijkstra(incId);
                    if (res.success) {
                        AudioEffects.playDispatchChime();
                        this.app.showToast(res.message, 'success');
                    } else {
                        this.app.showToast(res.message, 'error');
                    }
                });
            });

            feedList.querySelectorAll('.btn-inspect-route').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.app.navigate('routes');
                });
            });

            // Render Radar Markers
            if (markersLayer) {
                // Map bounding box normalization for radar canvas (lat 40.70 to 40.77, lng -74.02 to -73.96)
                const minLat = 40.700, maxLat = 40.770;
                const minLng = -74.020, maxLng = -73.960;

                const toScreenPos = (lat, lng) => {
                    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
                    const y = (1 - ((lat - minLat) / (maxLat - minLat))) * 100;
                    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
                };

                let markerHtml = '';
                let svgPaths = '';

                // Active Incidents on Radar
                for (const inc of allIncidents) {
                    const pos = toScreenPos(inc.lat, inc.lng);
                    const isCritical = inc.severity === 'CRITICAL';
                    markerHtml += `
                        <div class="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group" style="top: ${pos.y}%; left: ${pos.x}%;">
                            <div class="relative flex items-center justify-center">
                                ${isCritical ? `<div class="absolute w-8 h-8 bg-status-critical/30 rounded-full animate-ping"></div>` : ''}
                                <div class="${isCritical ? 'bg-status-critical text-on-primary' : 'bg-status-warning text-black'} p-1.5 rounded-full border-2 border-surface shadow-xl z-10">
                                    <span class="material-symbols-outlined text-[16px]">${isCritical ? 'warning' : 'report'}</span>
                                </div>
                            </div>
                            <div class="bg-surface-alt/90 border border-surface-container-highest text-[10px] text-text-primary px-1.5 py-0.5 rounded font-mono mt-1 text-center whitespace-nowrap shadow">
                                ${inc.id}
                            </div>
                        </div>
                    `;
                }

                // Active Ambulances on Radar
                for (const unit of state.units) {
                    if (unit.status === 'AVAILABLE' || unit.status === 'MAINTENANCE') continue;
                    const pos = toScreenPos(unit.currentLocation.lat, unit.currentLocation.lng);
                    markerHtml += `
                        <div class="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer" style="top: ${pos.y}%; left: ${pos.x}%;">
                            <div class="bg-map-blue text-text-primary p-1.5 rounded-full border-2 border-surface shadow-[0_0_12px_rgba(21,126,248,0.8)] animate-pulse flex items-center justify-center">
                                <span class="material-symbols-outlined text-[14px]">ambulance</span>
                            </div>
                            <div class="bg-surface/90 border border-surface-container-highest text-[9px] text-map-blue font-bold px-1 rounded mt-0.5 text-center font-mono">
                                ${unit.callSign}
                            </div>
                        </div>
                    `;
                }

                markersLayer.innerHTML = markerHtml;
            }
        };

        this.unsubscribe = this.engine.subscribe(updateUI);
        updateUI(this.engine.getSystemState());
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
    }
}
