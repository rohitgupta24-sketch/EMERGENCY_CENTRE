import { AudioEffects } from '../simulation/AudioEffects.js';

/**
 * Live Tracking Map View Component
 * Faithful to Stitch Screen: 032f6223038a4114be2f2d136aee51b3
 */
export class LiveMapView {
    constructor(app, engine) {
        this.app = app;
        this.engine = engine;
        this.leafletMap = null;
        this.unitMarkers = new Map();
        this.incidentMarkers = new Map();
        this.hospitalMarkers = new Map();
        this.routePolylines = new Map();
        this.selectedUnit = null;
        this.unsubscribe = null;
        this.ecgAnimationId = null;
    }

    render(container) {
        container.innerHTML = `
            <div class="relative w-full h-full flex flex-col bg-surface overflow-hidden">
                <!-- Status HUD Overlay (Top Center) -->
                <div class="absolute top-4 left-1/2 transform -translate-x-1/2 z-30 flex gap-4 pointer-events-none w-auto max-w-[90vw]">
                    <div class="bg-surface-alt/90 backdrop-blur-md border border-surface-container-highest px-6 py-2.5 rounded-xl flex items-center gap-6 shadow-2xl pointer-events-auto">
                        <div class="flex flex-col items-center">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase tracking-wider">Active Calls</span>
                            <span id="map-hud-active" class="font-data-display text-xl font-bold text-status-critical leading-none mt-0.5">06</span>
                        </div>
                        <div class="w-px h-8 bg-surface-container-highest"></div>
                        <div class="flex flex-col items-center">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase tracking-wider">Pending Triage</span>
                            <span id="map-hud-pending" class="font-data-display text-xl font-bold text-status-warning leading-none mt-0.5">03</span>
                        </div>
                        <div class="w-px h-8 bg-surface-container-highest"></div>
                        <div class="flex flex-col items-center">
                            <span class="font-label-caps text-[10px] text-text-secondary uppercase tracking-wider">Units En Route</span>
                            <span id="map-hud-enroute" class="font-data-display text-xl font-bold text-map-blue leading-none mt-0.5">08</span>
                        </div>
                    </div>
                </div>

                <!-- Simulation Control Center HUD (Top Left) -->
                <div class="absolute top-4 left-4 z-30 bg-surface-alt/95 backdrop-blur-md border border-surface-container-highest p-3 rounded-xl shadow-2xl flex flex-col gap-2.5 pointer-events-auto min-w-[240px]">
                    <div class="flex items-center justify-between border-b border-surface-container-highest pb-2">
                        <span class="font-label-caps text-[11px] font-bold text-primary flex items-center gap-1.5">
                            <span class="w-2 h-2 rounded-full bg-status-success animate-ping"></span>
                            REAL-TIME SIMULATION
                        </span>
                        <button id="btn-audio-toggle" class="p-1 rounded bg-surface hover:bg-surface-bright text-text-secondary hover:text-text-primary text-xs" title="Toggle Sound FX">
                            <span class="material-symbols-outlined text-sm">volume_up</span>
                        </button>
                    </div>

                    <div class="flex items-center gap-2">
                        <button id="btn-sim-playpause" class="flex-1 py-1.5 px-3 bg-status-critical hover:bg-inverse-primary text-text-primary rounded font-label-caps text-xs font-bold flex items-center justify-center gap-1 transition-all shadow">
                            <span class="material-symbols-outlined text-base">pause</span>
                            <span id="sim-playpause-text">PAUSE</span>
                        </button>
                        <button id="btn-sim-step" class="py-1.5 px-2.5 bg-surface-bright hover:bg-surface-container-highest text-primary rounded font-label-caps text-xs flex items-center justify-center transition-all border border-surface-container-highest" title="Step Forward 1s">
                            <span class="material-symbols-outlined text-base">skip_next</span>
                        </button>
                    </div>

                    <div class="flex items-center justify-between gap-1 pt-1">
                        <span class="text-[10px] font-mono text-text-secondary">SPEED:</span>
                        <div class="flex gap-1">
                            <button class="sim-speed-btn px-2 py-0.5 rounded text-[11px] font-mono bg-tertiary-container text-on-tertiary-container font-bold" data-speed="1">1x</button>
                            <button class="sim-speed-btn px-2 py-0.5 rounded text-[11px] font-mono bg-surface hover:bg-surface-bright text-text-secondary" data-speed="2">2x</button>
                            <button class="sim-speed-btn px-2 py-0.5 rounded text-[11px] font-mono bg-surface hover:bg-surface-bright text-text-secondary" data-speed="5">5x</button>
                            <button class="sim-speed-btn px-2 py-0.5 rounded text-[11px] font-mono bg-surface hover:bg-surface-bright text-text-secondary" data-speed="10">10x</button>
                        </div>
                    </div>
                </div>

                <!-- Leaflet / Interactive Map Container -->
                <div id="live-leaflet-map" class="w-full h-full z-10 bg-[#131313]"></div>

                <!-- Unit Telemetry & Patient Vitals Inspector Popover (Bottom Left) -->
                <div id="unit-telemetry-popover" class="absolute bottom-6 left-6 z-40 w-96 bg-surface-alt/95 backdrop-blur-xl border-2 border-map-blue rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden transition-all">
                    <!-- Popover Header -->
                    <div class="p-3.5 bg-surface-container border-b border-surface-container-highest flex justify-between items-start">
                        <div>
                            <div class="flex items-center gap-2 mb-0.5">
                                <span class="w-2.5 h-2.5 rounded-full bg-map-blue animate-pulse"></span>
                                <span id="popover-unit-status" class="font-label-caps text-[10px] text-map-blue font-bold uppercase tracking-widest">EN ROUTE TO SCENE</span>
                            </div>
                            <h3 id="popover-unit-callsign" class="font-headline-md text-lg font-bold text-text-primary leading-tight">ALS-12</h3>
                            <p id="popover-unit-type" class="font-body-sm text-xs text-text-secondary">Advanced Life Support Paramedic Unit</p>
                        </div>
                        <button id="close-telemetry-btn" class="text-text-secondary hover:text-text-primary p-1 rounded-full hover:bg-surface-bright">
                            <span class="material-symbols-outlined text-sm">close</span>
                        </button>
                    </div>

                    <!-- Live Patient ECG Telemetry Canvas -->
                    <div class="px-4 py-2 bg-black/80 border-b border-surface-container-highest relative">
                        <div class="flex justify-between items-center mb-1">
                            <span class="text-[10px] font-mono text-status-success flex items-center gap-1">
                                <span class="w-1.5 h-1.5 rounded-full bg-status-success animate-ping"></span> LEAD-II ECG MONITOR
                            </span>
                            <span id="popover-heartrate" class="font-data-display text-xs text-status-success font-bold">110 BPM</span>
                        </div>
                        <canvas id="ecg-canvas" width="350" height="60" class="w-full h-14 bg-[#0a0a0a] rounded border border-surface-container-highest"></canvas>
                    </div>

                    <!-- Telemetry Data Grid -->
                    <div class="p-3.5 flex flex-col gap-2.5 text-xs">
                        <div class="flex justify-between items-center">
                            <span class="text-text-secondary">Destination</span>
                            <span id="popover-destination" class="text-text-primary font-semibold truncate ml-2">1042 Lincoln Blvd, Sector 4</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-text-secondary">Assigned Incident</span>
                            <span id="popover-incident" class="text-status-critical font-bold truncate ml-2">Cardiac Arrest (#INC-991)</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-text-secondary">Estimated Arrival</span>
                            <span id="popover-eta" class="font-data-display text-sm font-bold text-map-blue">02m : 45s</span>
                        </div>

                        <!-- Fuel & Speed Gauge -->
                        <div class="grid grid-cols-2 gap-2 mt-1 pt-2 border-t border-surface-container-highest">
                            <div class="bg-surface p-2 rounded border border-surface-container-highest">
                                <div class="flex justify-between text-[10px] text-text-secondary mb-1">
                                    <span>Fuel Level</span>
                                    <span id="popover-fuel" class="font-bold text-text-primary">85%</span>
                                </div>
                                <div class="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                                    <div id="popover-fuel-bar" class="bg-status-success h-full" style="width: 85%;"></div>
                                </div>
                            </div>
                            <div class="bg-surface p-2 rounded border border-surface-container-highest">
                                <div class="flex justify-between text-[10px] text-text-secondary mb-1">
                                    <span>GPS Speed</span>
                                    <span id="popover-speed" class="font-bold text-tertiary">48 mph</span>
                                </div>
                                <div class="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                                    <div id="popover-speed-bar" class="bg-tertiary h-full" style="width: 65%;"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Footer Action Buttons -->
                    <div class="p-3 bg-surface-container-low border-t border-surface-container-highest flex gap-2">
                        <button id="btn-reroute-unit" class="flex-1 bg-surface-bright hover:bg-surface-container-highest text-text-primary font-label-caps text-[11px] py-2 rounded transition-all border border-surface-container-highest uppercase">
                            Reroute AI
                        </button>
                        <button id="btn-recall-unit" class="flex-1 bg-status-critical/20 hover:bg-status-critical/30 text-status-critical font-label-caps text-[11px] py-2 rounded transition-all border border-status-critical/30 uppercase">
                            Recall Unit
                        </button>
                    </div>
                </div>

                <!-- Map Layers / Navigation Quick Controls (Bottom Right) -->
                <div class="absolute bottom-6 right-6 z-30 flex flex-col gap-2 pointer-events-auto">
                    <button id="btn-map-zoom-in" class="w-10 h-10 bg-surface-alt/90 backdrop-blur-md border border-surface-container-highest text-primary hover:bg-surface-bright rounded-lg flex items-center justify-center transition-colors shadow-lg">
                        <span class="material-symbols-outlined text-[20px]">add</span>
                    </button>
                    <button id="btn-map-zoom-out" class="w-10 h-10 bg-surface-alt/90 backdrop-blur-md border border-surface-container-highest text-primary hover:bg-surface-bright rounded-lg flex items-center justify-center transition-colors shadow-lg">
                        <span class="material-symbols-outlined text-[20px]">remove</span>
                    </button>
                    <button id="btn-map-recenter" class="w-10 h-10 bg-surface-alt/90 backdrop-blur-md border border-surface-container-highest text-primary hover:bg-surface-bright rounded-lg flex items-center justify-center transition-colors shadow-lg mt-1" title="Recenter Metro View">
                        <span class="material-symbols-outlined text-[20px]">my_location</span>
                    </button>
                </div>
            </div>
        `;

        this._initLeafletMap(container);
        this._setupLiveControls(container);
        this._initEcgWaveform(container);
        this._subscribeToSimulation(container);
    }

    _initLeafletMap(container) {
        const mapContainer = container.querySelector('#live-leaflet-map');
        if (!mapContainer || typeof L === 'undefined') return;

        // Metro center coordinates (New York / Manhattan Downtown Grid)
        this.leafletMap = L.map(mapContainer, {
            center: [40.7320, -73.9900],
            zoom: 13,
            zoomControl: false,
            attributionControl: false
        });

        // Dark Matter tiles for ultra-sleek command center look
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19,
            subdomains: 'abcd'
        }).addTo(this.leafletMap);

        // Render Static Hospital Nodes
        const graph = this.engine.graph;
        for (const [nodeId, node] of graph.nodes) {
            if (node.type === 'hospital') {
                const hospitalIcon = L.divIcon({
                    className: 'custom-hospital-icon',
                    html: `
                        <div class="bg-[#1E1E1E] border-2 border-status-success text-status-success rounded-lg p-1.5 flex flex-col items-center shadow-[0_0_15px_rgba(46,125,50,0.5)] cursor-pointer hover:scale-110 transition-transform">
                            <span class="material-symbols-outlined text-[18px]">local_hospital</span>
                            <span class="text-[9px] font-bold font-mono text-white mt-0.5 truncate max-w-[80px]">${node.label.split(' ')[0]}</span>
                        </div>
                    `,
                    iconSize: [80, 45],
                    iconAnchor: [40, 22]
                });
                const marker = L.marker([node.lat, node.lng], { icon: hospitalIcon }).addTo(this.leafletMap);
                marker.bindPopup(`<b>${node.label}</b><br>Available Beds: ${node.bedsAvailable || 12}<br>Capacity: ${node.capacity || '75%'}`);
                this.hospitalMarkers.set(nodeId, marker);
            }
        }
    }

    _setupLiveControls(container) {
        const playPauseBtn = container.querySelector('#btn-sim-playpause');
        const playPauseText = container.querySelector('#sim-playpause-text');
        const stepBtn = container.querySelector('#btn-sim-step');
        const speedBtns = container.querySelectorAll('.sim-speed-btn');
        const audioBtn = container.querySelector('#btn-audio-toggle');
        const closeTelemetryBtn = container.querySelector('#close-telemetry-btn');
        const popover = container.querySelector('#unit-telemetry-popover');
        const zoomIn = container.querySelector('#btn-map-zoom-in');
        const zoomOut = container.querySelector('#btn-map-zoom-out');
        const recenter = container.querySelector('#btn-map-recenter');
        const rerouteBtn = container.querySelector('#btn-reroute-unit');
        const recallBtn = container.querySelector('#btn-recall-unit');

        playPauseBtn.addEventListener('click', () => {
            const isRunning = this.engine.togglePause();
            playPauseText.textContent = isRunning ? 'PAUSE' : 'RESUME';
            playPauseBtn.querySelector('.material-symbols-outlined').textContent = isRunning ? 'pause' : 'play_arrow';
            playPauseBtn.className = isRunning
                ? 'flex-1 py-1.5 px-3 bg-status-critical hover:bg-inverse-primary text-text-primary rounded font-label-caps text-xs font-bold flex items-center justify-center gap-1 transition-all shadow'
                : 'flex-1 py-1.5 px-3 bg-status-success hover:bg-status-success/80 text-text-primary rounded font-label-caps text-xs font-bold flex items-center justify-center gap-1 transition-all shadow';
        });

        stepBtn.addEventListener('click', () => {
            this.engine.fleet.tick(1.0, 1.0);
            this.engine._notifyListeners();
        });

        speedBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const speed = Number(btn.dataset.speed);
                this.engine.setSpeed(speed);
                speedBtns.forEach(b => {
                    b.className = 'sim-speed-btn px-2 py-0.5 rounded text-[11px] font-mono bg-surface hover:bg-surface-bright text-text-secondary';
                });
                btn.className = 'sim-speed-btn px-2 py-0.5 rounded text-[11px] font-mono bg-tertiary-container text-on-tertiary-container font-bold';
            });
        });

        audioBtn.addEventListener('click', () => {
            const enabled = AudioEffects.toggleSound();
            audioBtn.querySelector('.material-symbols-outlined').textContent = enabled ? 'volume_up' : 'volume_off';
            this.app.showToast(`Sound FX ${enabled ? 'Enabled' : 'Muted'}`, 'info');
        });

        closeTelemetryBtn.addEventListener('click', () => {
            popover.classList.add('hidden');
        });

        zoomIn.addEventListener('click', () => this.leafletMap?.zoomIn());
        zoomOut.addEventListener('click', () => this.leafletMap?.zoomOut());
        recenter.addEventListener('click', () => this.leafletMap?.setView([40.7320, -73.9900], 13));

        rerouteBtn.addEventListener('click', () => {
            if (this.selectedUnit) {
                this.app.navigate('routes');
            }
        });

        recallBtn.addEventListener('click', () => {
            if (this.selectedUnit) {
                this.engine.fleet.recallUnit(this.selectedUnit.callSign);
                AudioEffects.playRadioClick();
                this.app.showToast(`Unit ${this.selectedUnit.callSign} recalled back to base station.`, 'info');
                popover.classList.add('hidden');
            }
        });

        // Set default selected unit for initial display
        this.selectedUnit = this.engine.fleet.getUnit('MED-104') || this.engine.fleet.getAllUnits()[0];
        this._updateTelemetryPopover(container, this.selectedUnit);
    }

    _initEcgWaveform(container) {
        const canvas = container.querySelector('#ecg-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let offset = 0;
        const drawEcg = () => {
            const width = canvas.width;
            const height = canvas.height;
            ctx.fillStyle = '#0a0a0a';
            ctx.fillRect(0, 0, width, height);

            // Draw ECG grid lines
            ctx.strokeStyle = '#1a2a1a';
            ctx.lineWidth = 1;
            for (let x = 0; x < width; x += 15) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
                ctx.stroke();
            }
            for (let y = 0; y < height; y += 15) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }

            // Draw Green ECG Trace
            ctx.strokeStyle = '#2E7D32';
            ctx.lineWidth = 2;
            ctx.beginPath();

            const midY = height / 2;
            for (let x = 0; x < width; x++) {
                const sampleIndex = (x + offset) % 120;
                let yVal = midY;

                if (sampleIndex > 20 && sampleIndex < 25) {
                    yVal = midY - 6; // P wave
                } else if (sampleIndex >= 38 && sampleIndex < 42) {
                    yVal = midY + 8; // Q dip
                } else if (sampleIndex >= 42 && sampleIndex < 48) {
                    yVal = midY - 24; // R peak
                } else if (sampleIndex >= 48 && sampleIndex < 52) {
                    yVal = midY + 12; // S dip
                } else if (sampleIndex >= 65 && sampleIndex < 78) {
                    yVal = midY - 8; // T wave
                }

                if (x === 0) {
                    ctx.moveTo(x, yVal);
                } else {
                    ctx.lineTo(x, yVal);
                }
            }
            ctx.stroke();

            offset = (offset + 1.5) % 120;
            this.ecgAnimationId = requestAnimationFrame(drawEcg);
        };

        drawEcg();
    }

    _subscribeToSimulation(container) {
        const updateUI = (state) => {
            if (!this.leafletMap) return;

            const hudActive = container.querySelector('#map-hud-active');
            const hudPending = container.querySelector('#map-hud-pending');
            const hudEnroute = container.querySelector('#map-hud-enroute');

            if (hudActive) hudActive.textContent = state.stats.criticalIncidents.toString().padStart(2, '0');
            if (hudPending) hudPending.textContent = state.stats.pendingCalls.toString().padStart(2, '0');
            if (hudEnroute) hudEnroute.textContent = state.stats.deployedUnits.toString().padStart(2, '0');

            // 1. Update Unit Markers
            for (const unit of state.units) {
                if (unit.status === 'MAINTENANCE') continue;

                let marker = this.unitMarkers.get(unit.callSign);
                const isEnRoute = unit.status === 'EN_ROUTE_INCIDENT' || unit.status === 'EN_ROUTE_HOSPITAL';
                const statusColor = isEnRoute ? '#157EF8' : (unit.status === 'ON_SCENE' ? '#D32F2F' : '#2E7D32');

                const iconHtml = `
                    <div class="flex flex-col items-center cursor-pointer group hover:scale-125 transition-transform" style="transform: rotate(${unit.heading || 0}deg);">
                        <div class="p-1.5 rounded-full border-2 border-surface shadow-[0_0_12px_${statusColor}] flex items-center justify-center" style="background-color: ${statusColor}; color: #ffffff;">
                            <span class="material-symbols-outlined text-[16px]">ambulance</span>
                        </div>
                    </div>
                    <div class="bg-surface-alt/90 border border-surface-container-highest text-[9px] font-bold font-mono px-1 rounded mt-0.5 text-center whitespace-nowrap shadow" style="color: ${statusColor};">
                        ${unit.callSign}
                    </div>
                `;

                const customIcon = L.divIcon({
                    className: 'custom-unit-icon',
                    html: iconHtml,
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                });

                if (!marker) {
                    marker = L.marker([unit.currentLocation.lat, unit.currentLocation.lng], { icon: customIcon }).addTo(this.leafletMap);
                    marker.on('click', () => {
                        this.selectedUnit = unit;
                        this._updateTelemetryPopover(container, unit);
                        container.querySelector('#unit-telemetry-popover').classList.remove('hidden');
                    });
                    this.unitMarkers.set(unit.callSign, marker);
                } else {
                    marker.setLatLng([unit.currentLocation.lat, unit.currentLocation.lng]);
                    marker.setIcon(customIcon);
                }

                // Render Route Polyline for en-route unit
                if (unit.waypoints && unit.waypoints.length >= 2 && isEnRoute) {
                    let polyline = this.routePolylines.get(unit.callSign);
                    if (!polyline) {
                        polyline = L.polyline(unit.waypoints, {
                            color: '#157EF8',
                            weight: 4,
                            dashArray: '8, 6',
                            opacity: 0.8
                        }).addTo(this.leafletMap);
                        this.routePolylines.set(unit.callSign, polyline);
                    } else {
                        polyline.setLatLngs(unit.waypoints);
                    }
                } else {
                    const polyline = this.routePolylines.get(unit.callSign);
                    if (polyline) {
                        this.leafletMap.removeLayer(polyline);
                        this.routePolylines.delete(unit.callSign);
                    }
                }
            }

            // 2. Update Incident Markers
            for (const inc of state.incidents) {
                let marker = this.incidentMarkers.get(inc.id);
                const isCritical = inc.severity === 'CRITICAL';
                const incIcon = L.divIcon({
                    className: 'custom-inc-icon',
                    html: `
                        <div class="flex flex-col items-center cursor-pointer group">
                            <div class="relative flex items-center justify-center">
                                ${isCritical ? `<div class="absolute w-8 h-8 bg-status-critical/40 rounded-full animate-ping"></div>` : ''}
                                <div class="${isCritical ? 'bg-status-critical' : 'bg-status-warning'} text-white p-2 rounded-full border-2 border-surface shadow-2xl relative z-10">
                                    <span class="material-symbols-outlined text-[16px]">${isCritical ? 'warning' : 'report'}</span>
                                </div>
                            </div>
                            <div class="bg-surface-alt border ${isCritical ? 'border-status-critical text-status-critical' : 'border-status-warning text-status-warning'} font-mono text-[9px] font-bold px-1.5 py-0.5 rounded mt-1 shadow whitespace-nowrap">
                                ${inc.title.substring(0, 16)}..
                            </div>
                        </div>
                    `,
                    iconSize: [50, 50],
                    iconAnchor: [25, 25]
                });

                if (!marker) {
                    marker = L.marker([inc.lat, inc.lng], { icon: incIcon }).addTo(this.leafletMap);
                    marker.bindPopup(`<b>${inc.title}</b> [${inc.severity}]<br>${inc.location}<br>Assigned: ${inc.assignedUnit || 'None'}`);
                    this.incidentMarkers.set(inc.id, marker);
                } else {
                    marker.setLatLng([inc.lat, inc.lng]);
                    marker.setIcon(incIcon);
                }
            }

            // If selected unit is active, refresh telemetry values
            if (this.selectedUnit) {
                const refreshed = this.engine.fleet.getUnit(this.selectedUnit.callSign);
                if (refreshed) {
                    this._updateTelemetryPopover(container, refreshed);
                }
            }
        };

        this.unsubscribe = this.engine.subscribe(updateUI);
        updateUI(this.engine.getSystemState());
    }

    _updateTelemetryPopover(container, unit) {
        if (!unit) return;
        const popover = container.querySelector('#unit-telemetry-popover');
        if (!popover) return;

        container.querySelector('#popover-unit-callsign').textContent = unit.callSign;
        container.querySelector('#popover-unit-type').textContent = `${unit.type === 'ALS' ? 'Advanced Life Support' : 'Basic Life Support'} • Crew: ${unit.crewLead}`;
        container.querySelector('#popover-unit-status').textContent = unit.status.replace(/_/g, ' ');
        container.querySelector('#popover-destination').textContent = unit.destinationName || 'Station Standby';
        container.querySelector('#popover-incident').textContent = unit.assignedIncidentId ? `Active Call #${unit.assignedIncidentId}` : 'None (Available)';
        
        const etaMins = Math.floor((unit.etaSeconds || 0) / 60);
        const etaSecs = Math.floor((unit.etaSeconds || 0) % 60);
        container.querySelector('#popover-eta').textContent = unit.etaSeconds > 0 
            ? `${etaMins.toString().padStart(2, '0')}m : ${etaSecs.toString().padStart(2, '0')}s` 
            : (unit.status === 'ON_SCENE' ? 'ON SCENE' : '00m : 00s');

        container.querySelector('#popover-fuel').textContent = `${unit.fuel}%`;
        container.querySelector('#popover-fuel-bar').style.width = `${unit.fuel}%`;
        container.querySelector('#popover-speed').textContent = `${unit.speedMph || 0} mph`;
        container.querySelector('#popover-speed-bar').style.width = `${Math.min(100, (unit.speedMph / 70) * 100)}%`;

        if (unit.vitals) {
            container.querySelector('#popover-heartrate').textContent = `${unit.vitals.hr} BPM`;
        } else {
            container.querySelector('#popover-heartrate').textContent = 'STANDBY';
        }
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
        if (this.ecgAnimationId) {
            cancelAnimationFrame(this.ecgAnimationId);
            this.ecgAnimationId = null;
        }
        if (this.leafletMap) {
            this.leafletMap.remove();
            this.leafletMap = null;
        }
    }
}
