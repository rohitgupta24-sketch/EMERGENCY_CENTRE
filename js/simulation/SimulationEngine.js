import { buildCityNetwork } from './CityNetwork.js';
import { AmbulanceFleet } from './AmbulanceFleet.js';
import { IncidentManager } from './IncidentManager.js';
import { Stack } from '../dsa/Stack.js';
import { AudioEffects } from './AudioEffects.js';

export class SimulationEngine {
    constructor() {
        this.graph = buildCityNetwork();
        this.fleet = new AmbulanceFleet(this.graph);
        this.actionStack = new Stack(100);
        this.incidentManager = new IncidentManager(this.graph, this.fleet, this.actionStack);

        this.isRunning = true;
        this.speedMultiplier = 1.0; // 1x, 2x, 5x, 10x
        this.listeners = new Set();
        this.lastTimestamp = performance.now();
        this.autoGenerateCallTimer = 0;

        this._startLoop();
    }

    _startLoop() {
        const loop = (currentTimestamp) => {
            const deltaTime = (currentTimestamp - this.lastTimestamp) / 1000;
            this.lastTimestamp = currentTimestamp;

            if (this.isRunning && deltaTime > 0 && deltaTime < 1.0) {
                this._tick(deltaTime);
            }

            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    _tick(deltaTime) {
        // 1. Tick Fleet interpolation
        this.fleet.tick(deltaTime, this.speedMultiplier);

        // 2. Periodic dynamic incidents generator (e.g. Every 45s simulated)
        this.autoGenerateCallTimer += deltaTime * this.speedMultiplier;
        if (this.autoGenerateCallTimer > 45) {
            this.autoGenerateCallTimer = 0;
            this._spawnRandomEmergencyCall();
        }

        // 3. Notify subscribers
        this._notifyListeners();
    }

    _spawnRandomEmergencyCall() {
        const sampleCalls = [
            { title: 'Subway Station Chest Pain', severity: 'CRITICAL', nodeId: 'INT-7', details: 'Severe angina pectoris with diaphoresis.' },
            { title: 'Highway Multi-Vehicle Congestion', severity: 'HIGH', nodeId: 'INT-11', details: 'Rear-end collision on FDR Parkway.' },
            { title: 'Elderly Syncope Episode', severity: 'MEDIUM', nodeId: 'INT-4', details: 'Sudden loss of consciousness, vital recovery.' },
            { title: 'Construction Site Laceration', severity: 'HIGH', nodeId: 'INT-14', details: 'Deep laceration to left forearm, pressure applied.' }
        ];
        const randomCall = sampleCalls[Math.floor(Math.random() * sampleCalls.length)];
        const inc = this.incidentManager.createIncident(randomCall);
        AudioEffects.playCriticalAlert();
        return inc;
    }

    triggerMassCasualtyEvent() {
        AudioEffects.playCriticalAlert();
        const mci1 = this.incidentManager.createIncident({
            title: 'MCI - Industrial Plant Explosion',
            severity: 'CRITICAL',
            nodeId: 'INT-14',
            location: 'West 23rd Industrial Zone',
            details: 'Multiple burn and blast trauma casualties. Code Black/Red triage active.'
        });
        const mci2 = this.incidentManager.createIncident({
            title: 'MCI - Smoke Inhalation & Evacuation',
            severity: 'CRITICAL',
            nodeId: 'INT-14',
            location: 'West 23rd Industrial Zone',
            details: 'Severe toxic inhalation victims requiring immediate ALS transport.'
        });
        const mci3 = this.incidentManager.createIncident({
            title: 'MCI - Structural Collapse Entrapment',
            severity: 'HIGH',
            nodeId: 'INT-6',
            location: '14th St & 8th Ave',
            details: 'Secondary collapse requiring heavy rescue and field stabilization.'
        });
        return [mci1, mci2, mci3];
    }

    setSpeed(multiplier) {
        this.speedMultiplier = Number(multiplier) || 1.0;
        this._notifyListeners();
    }

    togglePause() {
        this.isRunning = !this.isRunning;
        this._notifyListeners();
        return this.isRunning;
    }

    subscribe(callback) {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    _notifyListeners() {
        const payload = this.getSystemState();
        for (const listener of this.listeners) {
            try {
                listener(payload);
            } catch (err) {
                console.error('Error in simulation listener:', err);
            }
        }
    }

    getSystemState() {
        const units = this.fleet.getAllUnits();
        const activeUnitsCount = units.filter(u => u.status !== 'AVAILABLE' && u.status !== 'MAINTENANCE').length;
        const criticalIncidentsCount = this.incidentManager.getActiveIncidents().filter(i => i.severity === 'CRITICAL').length;
        const pendingQueue = this.incidentManager.getPendingIncidents();

        return {
            isRunning: this.isRunning,
            speedMultiplier: this.speedMultiplier,
            stats: {
                totalUnits: units.length,
                deployedUnits: activeUnitsCount,
                availableUnits: units.filter(u => u.status === 'AVAILABLE').length,
                criticalIncidents: criticalIncidentsCount,
                pendingCalls: pendingQueue.length,
                avgResponseTime: '06:12'
            },
            units,
            incidents: this.incidentManager.getActiveIncidents(),
            triageQueue: pendingQueue,
            actionStack: this.actionStack.toArray(),
            graph: this.graph
        };
    }
}

export const GlobalEngine = new SimulationEngine();
