import { PriorityQueue } from '../dsa/PriorityQueue.js';

export class IncidentManager {
    constructor(cityGraph, fleet, actionStack) {
        this.graph = cityGraph;
        this.fleet = fleet;
        this.actionStack = actionStack;
        
        // Priority Queue (Lowest priority score integer = Highest urgency)
        this.triageQueue = new PriorityQueue((a, b) => {
            if (a.priorityScore !== b.priorityScore) {
                return a.priorityScore - b.priorityScore;
            }
            return a.reportedTimestamp - b.reportedTimestamp; // FIFO tie-breaker
        });

        this.allIncidents = new Map();
        this._initSampleIncidents();
    }

    _initSampleIncidents() {
        const samples = [
            {
                id: 'INC-991',
                title: 'Cardiac Arrest',
                severity: 'CRITICAL',
                priorityScore: 1,
                location: '1042 Lincoln Blvd, Sector 4',
                nodeId: 'INT-2',
                lat: 40.7230,
                lng: -73.9980,
                assignedUnit: 'MED-104',
                etaMinutes: 2.8,
                status: 'DISPATCHED',
                details: '58 y/o male unconscious, bystander CPR initiated. ALS unit required immediately.'
            },
            {
                id: 'INC-992',
                title: 'MVA - Multiple Vehicles with Extrication',
                severity: 'HIGH',
                priorityScore: 2,
                location: 'I-95 Northbound, Exit 12',
                nodeId: 'INT-12',
                lat: 40.7620,
                lng: -73.9680,
                assignedUnit: 'ALS-12',
                etaMinutes: 5.2,
                status: 'DISPATCHED',
                details: 'Two passenger sedans collided at highway off-ramp. Airbags deployed, 2 walking wounded, 1 trapped.'
            },
            {
                id: 'INC-993',
                title: 'Trauma & Fall Injury',
                severity: 'HIGH',
                priorityScore: 2,
                location: '442 E 9th St Sector',
                nodeId: 'INT-13',
                lat: 40.7280,
                lng: -73.9830,
                assignedUnit: 'R-19',
                etaMinutes: 0.0,
                status: 'ON_SCENE',
                details: 'Elderly patient fall from stairs, suspected hip fracture, conscious and alert.'
            },
            {
                id: 'INC-994',
                title: 'Non-Emergency Hospital Transfer',
                severity: 'STABLE',
                priorityScore: 4,
                location: 'Mercy General to County East',
                nodeId: 'HOSP-MERCY',
                lat: 40.7360,
                lng: -73.9910,
                assignedUnit: null,
                etaMinutes: 14.5,
                status: 'PENDING',
                details: 'Scheduled inter-facility patient transport for scheduled dialysis therapy.'
            },
            {
                id: 'INC-995',
                title: 'Severe Respiratory Distress',
                severity: 'CRITICAL',
                priorityScore: 1,
                location: '742 Evergreen Terrace, Sector 4G',
                nodeId: 'INT-5',
                lat: 40.7290,
                lng: -74.0040,
                assignedUnit: null,
                etaMinutes: 4.2,
                status: 'PENDING',
                details: 'Acute anaphylaxis following bee sting, patient struggling to breathe, epipen administered.'
            },
            {
                id: 'INC-996',
                title: 'Pedestrian Hit by Scooter',
                severity: 'HIGH',
                priorityScore: 2,
                location: 'Broadway & Canal St',
                nodeId: 'INT-1',
                lat: 40.7185,
                lng: -74.0025,
                assignedUnit: null,
                etaMinutes: 3.5,
                status: 'PENDING',
                details: '24 y/o female struck by delivery scooter. Superficial head laceration, responsive.'
            }
        ];

        for (const inc of samples) {
            const fullIncident = {
                ...inc,
                reportedTimestamp: Date.now() - Math.floor(Math.random() * 600000),
                reportedTimeString: new Date(Date.now() - Math.floor(Math.random() * 600000)).toLocaleTimeString()
            };
            this.allIncidents.set(fullIncident.id, fullIncident);
            if (fullIncident.status === 'PENDING') {
                this.triageQueue.enqueue(fullIncident);
            }
        }
    }

    createIncident({ title, severity, location, nodeId, details }) {
        const severityMap = {
            'CRITICAL': 1,
            'HIGH': 2,
            'MEDIUM': 3,
            'STABLE': 4
        };
        const priorityScore = severityMap[severity] || 3;
        const targetNode = this.graph.nodes.get(nodeId) || this.graph.nodes.get('INT-1');

        const newId = 'INC-' + Math.floor(1000 + Math.random() * 9000);
        const incident = {
            id: newId,
            title: title || 'Reported Emergency Incident',
            severity: severity || 'HIGH',
            priorityScore,
            location: location || targetNode.label,
            nodeId: targetNode.id,
            lat: targetNode.lat + (Math.random() - 0.5) * 0.002,
            lng: targetNode.lng + (Math.random() - 0.5) * 0.002,
            assignedUnit: null,
            etaMinutes: 4.0,
            status: 'PENDING',
            details: details || 'Field dispatch reported emergency.',
            reportedTimestamp: Date.now(),
            reportedTimeString: new Date().toLocaleTimeString()
        };

        this.allIncidents.set(incident.id, incident);
        this.triageQueue.enqueue(incident);

        this.actionStack.push({
            type: 'INCIDENT_CREATED',
            description: `Reported New ${incident.severity} Incident #${incident.id}: ${incident.title}`,
            incidentId: incident.id
        });

        return incident;
    }

    dispatchIncidentWithDijkstra(incidentId, specifiedUnitCallSign = null, hospitalId = 'HOSP-MERCY') {
        const incident = this.allIncidents.get(incidentId);
        if (!incident) return { success: false, message: 'Incident not found.' };

        let unit;
        if (specifiedUnitCallSign) {
            unit = this.fleet.getUnit(specifiedUnitCallSign);
        } else {
            // Find nearest available unit using Euclidean / GPS search
            const requiredType = incident.severity === 'CRITICAL' ? 'ALS' : null;
            unit = this.fleet.findNearestAvailableUnit(incident.lat, incident.lng, requiredType);
        }

        if (!unit) {
            return {
                success: false,
                message: 'No available ambulance units found! All units currently deployed or undergoing maintenance.'
            };
        }

        // Find nearest graph node to unit and compute shortest path using Dijkstra
        const unitStationNode = this.graph.nodes.get(unit.stationId) || this.graph.nodes.get('STATION-1');
        const startNodeId = unitStationNode.id;
        const targetNodeId = incident.nodeId || 'INT-1';

        // Run Dijkstra's Algorithm
        const dijkstraResult = this.graph.dijkstra(startNodeId, targetNodeId, 'fastest');

        const routeCoords = dijkstraResult && dijkstraResult.coordinates.length > 0 
            ? dijkstraResult.coordinates 
            : [[unit.currentLocation.lat, unit.currentLocation.lng], [incident.lat, incident.lng]];

        const timeMin = dijkstraResult ? dijkstraResult.totalTimeMinutes : 3.5;
        incident.assignedUnit = unit.callSign;
        incident.status = 'DISPATCHED';
        incident.etaMinutes = timeMin;

        // Remove from Triage Queue since it's now dispatched
        this.triageQueue.removeById(incident.id);

        // Commit dispatch to fleet unit
        this.fleet.dispatchUnitToRoute(unit.callSign, incident, routeCoords, hospitalId);

        // Push to Undo Action Stack (LIFO)
        this.actionStack.push({
            type: 'UNIT_DISPATCHED',
            description: `Dispatched ${unit.callSign} to Incident #${incident.id} (${incident.title})`,
            incidentId: incident.id,
            unitCallSign: unit.callSign,
            previousStatus: 'AVAILABLE'
        });

        return {
            success: true,
            unit,
            incident,
            dijkstraResult,
            message: `Unit ${unit.callSign} dispatched to ${incident.title}. ETA: ${timeMin.toFixed(1)} mins (Calculated via Dijkstra).`
        };
    }

    undoLastDispatch() {
        const lastAction = this.actionStack.peek();
        if (!lastAction) return { success: false, message: 'No actions to undo.' };

        if (lastAction.type === 'UNIT_DISPATCHED') {
            this.actionStack.pop();
            const unit = this.fleet.getUnit(lastAction.unitCallSign);
            const incident = this.allIncidents.get(lastAction.incidentId);

            if (unit) this.fleet.recallUnit(unit.callSign);
            if (incident) {
                incident.status = 'PENDING';
                incident.assignedUnit = null;
                this.triageQueue.enqueue(incident);
            }

            return {
                success: true,
                message: `Undid dispatch: Recalled ${lastAction.unitCallSign} and restored Incident #${lastAction.incidentId} to Priority Queue.`
            };
        } else if (lastAction.type === 'INCIDENT_CREATED') {
            this.actionStack.pop();
            this.triageQueue.removeById(lastAction.incidentId);
            this.allIncidents.delete(lastAction.incidentId);
            return {
                success: true,
                message: `Undid incident creation: Removed Incident #${lastAction.incidentId}.`
            };
        }

        return { success: false, message: 'Top stack action is not reversible.' };
    }

    getAllIncidents() {
        return Array.from(this.allIncidents.values());
    }

    getActiveIncidents() {
        return Array.from(this.allIncidents.values()).filter(inc => inc.status !== 'RESOLVED');
    }

    getPendingIncidents() {
        return this.triageQueue.toArray();
    }
}
