import { AudioEffects } from '../simulation/AudioEffects.js';

/**
 * Route Optimization Engine View Component
 * Faithful to Stitch Screen: 292b83abfc804545b45d6135d363f0d8
 */
export class RouteOptimizationView {
    constructor(app, engine) {
        this.app = app;
        this.engine = engine;
        this.selectedOriginNodeId = 'INT-5';
        this.selectedDestHospitalId = 'HOSP-MERCY';
        this.trafficMultiplier = 1.0;
        this.currentRoutes = null;
        this.selectedRouteKey = 'alpha';
        this.stepGenerator = null;
        this.stepLogHistory = [];
    }

    render(container) {
        this._recalculateRoutes();

        container.innerHTML = `
            <div class="w-full h-full flex flex-col md:flex-row overflow-hidden relative bg-surface">
                <!-- Left Side Panel: Route Optimization Inputs & AI Results -->
                <aside class="w-full md:w-sidebar-width bg-surface-alt border-r border-surface-container-highest flex flex-col shrink-0 z-20 h-full overflow-y-auto shadow-2xl">
                    <div class="p-5 flex flex-col gap-5">
                        <!-- Panel Header -->
                        <div class="border-b border-surface-container-highest pb-3">
                            <h2 class="font-headline-md text-lg font-bold text-primary flex items-center gap-2">
                                <span class="material-symbols-outlined text-tertiary">route</span>
                                Route Optimization
                            </h2>
                            <p class="font-body-sm text-xs text-text-secondary">Dijkstra & AI Pathing Engine for Critical Response Units</p>
                        </div>

                        <!-- Input Controls -->
                        <div class="flex flex-col gap-4">
                            <!-- Emergency Origin -->
                            <div class="flex flex-col gap-1.5">
                                <label class="font-label-caps text-[11px] font-bold text-on-surface-variant flex justify-between">
                                    <span>Origin: Incident Location</span>
                                    <span class="text-status-warning font-mono">#992-B</span>
                                </label>
                                <div class="relative flex items-center">
                                    <span class="material-symbols-outlined absolute left-3 text-status-warning text-[18px]">location_on</span>
                                    <select id="route-origin-select" class="w-full bg-surface border border-surface-container-highest text-primary text-xs pl-10 pr-8 py-2.5 rounded-lg focus:outline-none focus:border-tertiary">
                                        <option value="INT-5" selected>742 Evergreen Terrace, Sector 4G</option>
                                        <option value="INT-2">1042 Lincoln Blvd, Sector 4</option>
                                        <option value="INT-12">I-95 Northbound, Exit 12</option>
                                        <option value="INT-1">Broadway & Canal St</option>
                                        <option value="INT-6">14th St & 8th Ave</option>
                                        <option value="INT-14">West Side Highway & 23rd St</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Target Facility -->
                            <div class="flex flex-col gap-1.5">
                                <label class="font-label-caps text-[11px] font-bold text-on-surface-variant">Destination: Target Facility</label>
                                <div class="relative flex items-center">
                                    <span class="material-symbols-outlined absolute left-3 text-status-success text-[18px]">local_hospital</span>
                                    <select id="route-dest-select" class="w-full bg-surface border border-surface-container-highest text-primary text-xs pl-10 pr-8 py-2.5 rounded-lg focus:outline-none focus:border-tertiary">
                                        <option value="HOSP-MERCY" selected>Mercy General - Level 1 Trauma</option>
                                        <option value="HOSP-CITY">City Central - Burn Unit</option>
                                        <option value="HOSP-STJUDE">St. Jude - Pediatric Speciality</option>
                                        <option value="HOSP-EAST">County East Medical Center</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Real-Time Traffic Slider -->
                            <div class="flex flex-col gap-1.5 bg-surface-container p-3 rounded-lg border border-surface-container-highest">
                                <div class="flex justify-between items-center text-xs">
                                    <span class="text-text-secondary font-mono">Dynamic Traffic Weight:</span>
                                    <span id="traffic-multiplier-label" class="font-bold text-status-warning">1.0x (Normal)</span>
                                </div>
                                <input id="traffic-slider" type="range" min="1.0" max="3.0" step="0.2" value="1.0" class="w-full accent-status-warning cursor-pointer"/>
                            </div>

                            <!-- Calculate Button -->
                            <button id="btn-recalc-pathing" class="w-full bg-surface-bright hover:bg-surface-container-high text-primary font-label-caps text-xs py-3 rounded-lg flex items-center justify-center gap-2 border border-surface-container-highest transition-all shadow active:scale-[0.98]">
                                <span class="material-symbols-outlined text-[18px]">sync</span>
                                <span>RECALCULATE DIJKSTRA SHORTEST PATH</span>
                            </button>
                        </div>

                        <!-- AI Telemetry Results Section -->
                        <div class="flex flex-col gap-3 pt-3 border-t border-surface-container-highest">
                            <div class="flex items-center justify-between">
                                <h3 class="font-label-caps text-xs font-bold text-on-surface-variant flex items-center gap-1.5">
                                    <span class="material-symbols-outlined text-[16px] text-tertiary">psychology</span>
                                    AI & Dijkstra Telemetry Options
                                </h3>
                                <span class="text-[10px] text-status-success font-mono uppercase tracking-widest flex items-center gap-1">
                                    <span class="w-1.5 h-1.5 rounded-full bg-status-success animate-ping"></span> Live
                                </span>
                            </div>

                            <div id="route-options-container" class="flex flex-col gap-3">
                                <!-- Populated dynamically -->
                            </div>
                        </div>

                        <!-- Step-by-Step Dijkstra Visualizer Controller -->
                        <div class="p-3 bg-surface-container border border-surface-container-highest rounded-lg flex flex-col gap-2 mt-2">
                            <div class="flex items-center justify-between">
                                <span class="font-label-caps text-[10px] font-bold text-tertiary uppercase">Dijkstra Step-by-Step Tracer</span>
                                <span class="text-[10px] font-mono text-text-secondary">O((V+E) log V)</span>
                            </div>
                            <div class="flex gap-2">
                                <button id="btn-step-dijkstra" class="flex-1 py-1.5 px-3 bg-tertiary-container hover:brightness-110 text-on-tertiary-container font-label-caps text-xs rounded flex items-center justify-center gap-1 transition-all">
                                    <span class="material-symbols-outlined text-sm">step_into</span>
                                    <span>Execute Next Step</span>
                                </button>
                                <button id="btn-reset-step" class="py-1.5 px-2.5 bg-surface hover:bg-surface-bright text-text-secondary rounded text-xs">
                                    Reset
                                </button>
                            </div>
                            <div id="dijkstra-step-log" class="text-[11px] font-mono text-text-secondary bg-black/60 p-2 rounded max-h-24 overflow-y-auto border border-surface-container-highest">
                                Ready to trace shortest-path relaxation steps.
                            </div>
                        </div>
                    </div>
                </aside>

                <!-- Right Side Canvas: Interactive Path Simulation -->
                <section class="flex-1 relative bg-surface-container-lowest overflow-hidden">
                    <!-- Leaflet Route Preview Map -->
                    <div id="route-preview-map" class="w-full h-full z-10 bg-[#131313]"></div>

                    <!-- Telemetry Legend HUD (Bottom Left) -->
                    <div class="absolute bottom-6 left-6 bg-surface-alt/95 backdrop-blur-md border border-surface-container-highest px-4 py-2.5 rounded-xl flex gap-6 z-30 shadow-2xl">
                        <div class="flex items-center gap-2">
                            <div class="w-3 h-3 bg-status-success rounded-full border border-surface"></div>
                            <span class="font-label-caps text-[10px] text-text-secondary">OPTIMAL PATH</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-3 h-3 bg-status-warning rounded-full border border-surface"></div>
                            <span class="font-label-caps text-[10px] text-text-secondary">CONGESTION ZONE</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-3 h-3 bg-map-blue rounded-full border border-surface"></div>
                            <span class="font-label-caps text-[10px] text-text-secondary">ACTIVE DISPATCH ROUTE</span>
                        </div>
                    </div>
                </section>
            </div>
        `;

        this._initMap(container);
        this._setupEvents(container);
        this._renderRouteCards(container);
    }

    _recalculateRoutes() {
        this.currentRoutes = this.engine.graph.computeRouteOptions(this.selectedOriginNodeId, this.selectedDestHospitalId);
        this.stepGenerator = this.engine.graph.dijkstraStepByStep(this.selectedOriginNodeId, this.selectedDestHospitalId, 'fastest');
        this.stepLogHistory = [];
    }

    _initMap(container) {
        const mapEl = container.querySelector('#route-preview-map');
        if (!mapEl || typeof L === 'undefined') return;

        this.previewMap = L.map(mapEl, {
            center: [40.7350, -73.9900],
            zoom: 13,
            zoomControl: false,
            attributionControl: false
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19,
            subdomains: 'abcd'
        }).addTo(this.previewMap);

        this._drawRouteOnMap();
    }

    _drawRouteOnMap() {
        if (!this.previewMap) return;

        if (this.currentPolyline) {
            this.previewMap.removeLayer(this.currentPolyline);
        }
        if (this.originMarker) {
            this.previewMap.removeLayer(this.originMarker);
        }
        if (this.destMarker) {
            this.previewMap.removeLayer(this.destMarker);
        }

        const selectedRoute = this.currentRoutes[this.selectedRouteKey];
        const originNode = this.engine.graph.nodes.get(this.selectedOriginNodeId);
        const destNode = this.engine.graph.nodes.get(this.selectedDestHospitalId);

        if (originNode) {
            const originIcon = L.divIcon({
                className: 'route-origin-icon',
                html: `
                    <div class="flex flex-col items-center">
                        <div class="bg-status-warning text-black p-2 rounded-full border-2 border-surface shadow-[0_0_15px_rgba(245,124,0,0.8)]">
                            <span class="material-symbols-outlined text-[16px]">location_on</span>
                        </div>
                        <div class="bg-surface-alt border border-status-warning text-[9px] font-bold text-status-warning px-1.5 py-0.5 rounded mt-1">INCIDENT #992-B</div>
                    </div>
                `,
                iconSize: [60, 45],
                iconAnchor: [30, 22]
            });
            this.originMarker = L.marker([originNode.lat, originNode.lng], { icon: originIcon }).addTo(this.previewMap);
        }

        if (destNode) {
            const destIcon = L.divIcon({
                className: 'route-dest-icon',
                html: `
                    <div class="flex flex-col items-center">
                        <div class="bg-status-success text-white p-2 rounded-full border-2 border-surface shadow-[0_0_15px_rgba(46,125,50,0.8)]">
                            <span class="material-symbols-outlined text-[16px]">local_hospital</span>
                        </div>
                        <div class="bg-surface-alt border border-status-success text-[9px] font-bold text-status-success px-1.5 py-0.5 rounded mt-1">${destNode.label.split(' ')[0]}</div>
                    </div>
                `,
                iconSize: [60, 45],
                iconAnchor: [30, 22]
            });
            this.destMarker = L.marker([destNode.lat, destNode.lng], { icon: destIcon }).addTo(this.previewMap);
        }

        if (selectedRoute && selectedRoute.coordinates.length > 0) {
            this.currentPolyline = L.polyline(selectedRoute.coordinates, {
                color: '#157EF8',
                weight: 5,
                opacity: 0.9,
                dashArray: '10, 6'
            }).addTo(this.previewMap);

            this.previewMap.fitBounds(this.currentPolyline.getBounds(), { padding: [40, 40] });
        }
    }

    _renderRouteCards(container) {
        const routeContainer = container.querySelector('#route-options-container');
        if (!routeContainer) return;

        const routes = this.currentRoutes;
        const alpha = routes.alpha;
        const beta = routes.beta;
        const gamma = routes.gamma;

        routeContainer.innerHTML = `
            <!-- Primary Alpha Route (Dijkstra Optimal) -->
            <div class="border-2 ${this.selectedRouteKey === 'alpha' ? 'border-tertiary bg-surface-container' : 'border-surface-container-highest bg-surface'} p-4 rounded-xl flex flex-col gap-3 relative overflow-hidden group shadow-lg cursor-pointer route-select-card" data-key="alpha">
                <div class="flex justify-between items-start z-10">
                    <div class="flex flex-col">
                        <span class="font-label-caps text-xs text-tertiary font-bold">${alpha.name}</span>
                        <span class="font-data-display text-xl font-bold text-primary mt-1 tracking-tight">
                            ${Math.floor(alpha.timeMinutes).toString().padStart(2, '0')}M : ${Math.floor((alpha.timeMinutes % 1) * 60).toString().padStart(2, '0')}S
                        </span>
                    </div>
                    <div class="bg-status-success/20 text-status-success border border-status-success/40 px-2 py-0.5 rounded font-label-caps text-[10px] font-bold flex items-center gap-1 shadow">
                        <span class="material-symbols-outlined text-[12px]">check_circle</span> OPTIMAL
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-2 bg-surface p-2 rounded border border-surface-container-highest text-xs">
                    <div>
                        <span class="text-text-secondary text-[10px]">Distance</span>
                        <div class="font-bold text-text-primary font-mono">${alpha.distanceMiles} mi</div>
                    </div>
                    <div>
                        <span class="text-text-secondary text-[10px]">Traffic Factor</span>
                        <div class="font-bold text-status-warning font-mono">${alpha.trafficDelay}</div>
                    </div>
                </div>

                <button id="btn-dispatch-alpha-unit" class="w-full bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-xs font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow active:scale-[0.98]">
                    <span class="material-symbols-outlined text-[18px]">send</span>
                    <span>DISPATCH NEAREST UNIT VIA THIS ROUTE</span>
                </button>
            </div>

            <!-- Alternate Beta Route -->
            <div class="border ${this.selectedRouteKey === 'beta' ? 'border-tertiary bg-surface-container' : 'border-surface-container-highest bg-surface'} p-3 rounded-xl flex justify-between items-center opacity-75 hover:opacity-100 cursor-pointer transition-all route-select-card" data-key="beta">
                <div>
                    <div class="font-label-caps text-xs text-text-secondary">${beta.name}</div>
                    <div class="font-data-display text-sm font-bold text-primary mt-0.5">
                        ${Math.floor(beta.timeMinutes).toString().padStart(2, '0')}M : ${Math.floor((beta.timeMinutes % 1) * 60).toString().padStart(2, '0')}S
                    </div>
                </div>
                <div class="text-right">
                    <span class="text-[10px] text-text-secondary block">Distance</span>
                    <span class="font-mono text-xs text-text-primary font-bold">${beta.distanceMiles} mi</span>
                </div>
            </div>

            <!-- Alternate Gamma Route -->
            <div class="border ${this.selectedRouteKey === 'gamma' ? 'border-tertiary bg-surface-container' : 'border-surface-container-highest bg-surface'} p-3 rounded-xl flex justify-between items-center opacity-75 hover:opacity-100 cursor-pointer transition-all route-select-card" data-key="gamma">
                <div>
                    <div class="font-label-caps text-xs text-text-secondary">${gamma.name}</div>
                    <div class="font-data-display text-sm font-bold text-status-warning mt-0.5">
                        ${Math.floor(gamma.timeMinutes).toString().padStart(2, '0')}M : ${Math.floor((gamma.timeMinutes % 1) * 60).toString().padStart(2, '0')}S
                    </div>
                </div>
                <div class="text-right">
                    <span class="text-[10px] text-text-secondary block">Distance</span>
                    <span class="font-mono text-xs text-text-primary font-bold">${gamma.distanceMiles} mi</span>
                </div>
            </div>
        `;

        // Card Selection
        routeContainer.querySelectorAll('.route-select-card').forEach(card => {
            card.addEventListener('click', () => {
                this.selectedRouteKey = card.dataset.key;
                this._renderRouteCards(container);
                this._drawRouteOnMap();
            });
        });

        // Dispatch CTA
        const dispatchBtn = container.querySelector('#btn-dispatch-alpha-unit');
        if (dispatchBtn) {
            dispatchBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pending = this.engine.incidentManager.getPendingIncidents();
                const targetIncident = pending[0] || this.engine.incidentManager.getActiveIncidents()[0];

                if (targetIncident) {
                    const selectedRoute = this.currentRoutes[this.selectedRouteKey];
                    const res = this.engine.incidentManager.dispatchIncidentWithDijkstra(
                        targetIncident.id,
                        null,
                        this.selectedDestHospitalId
                    );
                    if (res.success) {
                        AudioEffects.playDispatchChime();
                        this.app.showToast(`Dispatched: ${res.message}`, 'success');
                        this.app.navigate('live-map');
                    } else {
                        this.app.showToast(res.message, 'error');
                    }
                } else {
                    this.app.showToast('No active incident available for dispatch.', 'info');
                }
            });
        }
    }

    _setupEvents(container) {
        const originSelect = container.querySelector('#route-origin-select');
        const destSelect = container.querySelector('#route-dest-select');
        const trafficSlider = container.querySelector('#traffic-slider');
        const trafficLabel = container.querySelector('#traffic-multiplier-label');
        const recalcBtn = container.querySelector('#btn-recalc-pathing');
        const stepDijkstraBtn = container.querySelector('#btn-step-dijkstra');
        const resetStepBtn = container.querySelector('#btn-reset-step');
        const logBox = container.querySelector('#dijkstra-step-log');

        originSelect.addEventListener('change', () => {
            this.selectedOriginNodeId = originSelect.value;
            this._recalculateRoutes();
            this._renderRouteCards(container);
            this._drawRouteOnMap();
        });

        destSelect.addEventListener('change', () => {
            this.selectedDestHospitalId = destSelect.value;
            this._recalculateRoutes();
            this._renderRouteCards(container);
            this._drawRouteOnMap();
        });

        trafficSlider.addEventListener('input', () => {
            this.trafficMultiplier = Number(trafficSlider.value);
            trafficLabel.textContent = `${this.trafficMultiplier.toFixed(1)}x (${this.trafficMultiplier > 1.8 ? 'Heavy Delay' : (this.trafficMultiplier > 1.2 ? 'Moderate' : 'Normal')})`;
        });

        recalcBtn.addEventListener('click', () => {
            AudioEffects.playRadioClick();
            this._recalculateRoutes();
            this._renderRouteCards(container);
            this._drawRouteOnMap();
            this.app.showToast('Dijkstra paths recalculated factoring traffic.', 'info');
        });

        stepDijkstraBtn.addEventListener('click', () => {
            if (!this.stepGenerator) {
                this.stepGenerator = this.engine.graph.dijkstraStepByStep(this.selectedOriginNodeId, this.selectedDestHospitalId, 'fastest');
            }

            const step = this.stepGenerator.next();
            if (!step.done && step.value) {
                const item = step.value;
                this.stepLogHistory.unshift(`[${item.type}] ${item.message}`);
                logBox.innerHTML = this.stepLogHistory.map(l => `<div class="mb-1">${l}</div>`).join('');
                AudioEffects.playECGBeep();
            } else {
                this.stepLogHistory.unshift(`[COMPLETE] Shortest path successfully determined!`);
                logBox.innerHTML = this.stepLogHistory.map(l => `<div class="mb-1 text-status-success">${l}</div>`).join('');
                this.stepGenerator = null;
            }
        });

        resetStepBtn.addEventListener('click', () => {
            this.stepGenerator = this.engine.graph.dijkstraStepByStep(this.selectedOriginNodeId, this.selectedDestHospitalId, 'fastest');
            this.stepLogHistory = ['Reset step tracer. Ready.'];
            logBox.innerHTML = '<div class="text-text-secondary">Reset step tracer. Ready.</div>';
        });
    }

    destroy() {
        if (this.previewMap) {
            this.previewMap.remove();
            this.previewMap = null;
        }
    }
}
