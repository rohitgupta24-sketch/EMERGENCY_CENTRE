import { HashTable } from '../dsa/HashTable.js';
import { CircularBuffer } from '../dsa/CircularBuffer.js';

export class AmbulanceFleet {
    constructor(cityGraph) {
        this.graph = cityGraph;
        this.unitsMap = new HashTable(32); // O(1) Unit lookup
        this.unitsList = []; // Array for grid iterations
        this._initFleet();
    }

    _initFleet() {
        const rawUnits = [
            {
                callSign: 'MED-104',
                type: 'ALS',
                status: 'EN_ROUTE_INCIDENT',
                crewLead: 'P. Carter (Lead)',
                crewLeadCert: 'ALS',
                crewSecond: 'J. Smith',
                crewSecondCert: 'EMT',
                fuel: 75,
                stationId: 'STATION-2',
                currentLocation: { lat: 40.7300, lng: -73.9980 },
                speedMph: 42,
                assignedIncidentId: 'INC-991',
                destinationName: '1042 Lincoln Blvd, Sector 4',
                targetHospitalId: 'HOSP-MERCY',
                vitals: { hr: 142, bp: '150/95', spo2: 91, condition: 'Tachycardia / Trauma' }
            },
            {
                callSign: 'ALS-12',
                type: 'ALS',
                status: 'EN_ROUTE_HOSPITAL',
                crewLead: 'M. Vance (Lead)',
                crewLeadCert: 'ALS',
                crewSecond: 'T. Brady',
                crewSecondCert: 'EMT',
                fuel: 85,
                stationId: 'STATION-1',
                currentLocation: { lat: 40.7340, lng: -73.9890 },
                speedMph: 48,
                assignedIncidentId: 'INC-992',
                destinationName: 'Mercy General Hospital',
                targetHospitalId: 'HOSP-MERCY',
                vitals: { hr: 110, bp: '135/85', spo2: 95, condition: 'Cardiac Stent Transfer' }
            },
            {
                callSign: 'AMB-22',
                type: 'BLS',
                status: 'AVAILABLE',
                crewLead: 'S. Williams (Lead)',
                crewLeadCert: 'BLS',
                crewSecond: 'A. Chen',
                crewSecondCert: 'EMT',
                fuel: 98,
                stationId: 'STATION-4',
                currentLocation: { lat: 40.7240, lng: -74.0150 },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: 'Station 4 Standby',
                targetHospitalId: null,
                vitals: null
            },
            {
                callSign: 'R-19',
                type: 'ALS',
                status: 'ON_SCENE',
                crewLead: 'D. Martinez (Lead)',
                crewLeadCert: 'ALS',
                crewSecond: 'K. Johnson',
                crewSecondCert: 'PARA',
                fuel: 52,
                stationId: 'STATION-3',
                currentLocation: { lat: 40.7280, lng: -73.9830 },
                speedMph: 0,
                assignedIncidentId: 'INC-993',
                destinationName: '442 E 9th St Sector',
                targetHospitalId: 'HOSP-EAST',
                vitals: { hr: 78, bp: '120/80', spo2: 99, condition: 'Patient Stabilized' }
            },
            {
                callSign: 'MED-88',
                type: 'ALS',
                status: 'AVAILABLE',
                crewLead: 'M. Lee (Lead)',
                crewLeadCert: 'ALS',
                crewSecond: 'R. Davis',
                crewSecondCert: 'EMT',
                fuel: 90,
                stationId: 'STATION-3',
                currentLocation: { lat: 40.7310, lng: -73.9760 },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: 'Station 3 Standby',
                targetHospitalId: null,
                vitals: null
            },
            {
                callSign: 'ALS-07',
                type: 'ALS',
                status: 'AVAILABLE',
                crewLead: 'H. Gomez (Lead)',
                crewLeadCert: 'ALS',
                crewSecond: 'E. White',
                crewSecondCert: 'EMT',
                fuel: 88,
                stationId: 'STATION-1',
                currentLocation: { lat: 40.7180, lng: -74.0010 },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: 'Station 1 Standby',
                targetHospitalId: null,
                vitals: null
            },
            {
                callSign: 'AMB-12',
                type: 'BLS',
                status: 'MAINTENANCE',
                crewLead: 'Unassigned',
                crewLeadCert: '--',
                crewSecond: 'Unassigned',
                crewSecondCert: '--',
                fuel: 30,
                stationId: 'STATION-1',
                currentLocation: { lat: 40.7180, lng: -74.0010 },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: 'Fleet Garage - Engine Diag',
                targetHospitalId: null,
                vitals: null
            },
            {
                callSign: 'MED-04',
                type: 'ALS',
                status: 'AVAILABLE',
                crewLead: 'J. Reynolds (Lead)',
                crewLeadCert: 'ALS',
                crewSecond: 'F. Miller',
                crewSecondCert: 'EMT',
                fuel: 94,
                stationId: 'STATION-2',
                currentLocation: { lat: 40.7460, lng: -73.9870 },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: 'Station 2 Standby',
                targetHospitalId: null,
                vitals: null
            },
            {
                callSign: 'RESCUE-01',
                type: 'HEAVY_RESCUE',
                status: 'AVAILABLE',
                crewLead: 'Capt. C. Walker',
                crewLeadCert: 'PARAMEDIC_SPECIALIST',
                crewSecond: 'Lt. B. Hayes',
                crewSecondCert: 'PARAMEDIC',
                fuel: 86,
                stationId: 'STATION-2',
                currentLocation: { lat: 40.7460, lng: -73.9870 },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: 'Special Ops Standby',
                targetHospitalId: null,
                vitals: null
            }
        ];

        // Fill out 21 more background fleet units to achieve realistic full 30 unit fleet
        for (let i = 10; i <= 30; i++) {
            const isMaintenance = i % 7 === 0;
            const stationNum = (i % 4) + 1;
            const stationId = `STATION-${stationNum}`;
            const stationNode = this.graph.nodes.get(stationId);

            rawUnits.push({
                callSign: `AMB-${i < 10 ? '0' + i : i}`,
                type: i % 3 === 0 ? 'ALS' : 'BLS',
                status: isMaintenance ? 'MAINTENANCE' : 'AVAILABLE',
                crewLead: isMaintenance ? 'Unassigned' : `Medic-${i}`,
                crewLeadCert: isMaintenance ? '--' : (i % 3 === 0 ? 'ALS' : 'BLS'),
                crewSecond: isMaintenance ? 'Unassigned' : `Tech-${i}`,
                crewSecondCert: isMaintenance ? '--' : 'EMT',
                fuel: Math.floor(65 + Math.random() * 34),
                stationId,
                currentLocation: { lat: stationNode.lat, lng: stationNode.lng },
                speedMph: 0,
                assignedIncidentId: null,
                destinationName: isMaintenance ? 'Fleet Depot Service' : `Station ${stationNum} Standby`,
                targetHospitalId: null,
                vitals: null
            });
        }

        for (const raw of rawUnits) {
            const unit = {
                ...raw,
                heading: Math.floor(Math.random() * 360),
                waypoints: [],
                waypointIndex: 0,
                progressOnSegment: 0,
                etaSeconds: 0,
                telemetryBuffer: new CircularBuffer(30)
            };
            this.unitsMap.set(unit.callSign, unit);
            this.unitsList.push(unit);
        }
    }

    getUnit(callSign) {
        return this.unitsMap.get(callSign);
    }

    getAllUnits() {
        return this.unitsList;
    }

    getUnitsByStatus(status) {
        if (status === 'ALL') return this.unitsList;
        return this.unitsList.filter(u => u.status === status);
    }

    findNearestAvailableUnit(targetLat, targetLng, requiredType = null) {
        let nearestUnit = null;
        let minDistance = Infinity;

        for (const unit of this.unitsList) {
            if (unit.status !== 'AVAILABLE') continue;
            if (requiredType && unit.type !== requiredType && unit.type !== 'ALS') continue;

            const dist = Math.hypot(
                unit.currentLocation.lat - targetLat,
                unit.currentLocation.lng - targetLng
            );

            if (dist < minDistance) {
                minDistance = dist;
                nearestUnit = unit;
            }
        }

        return nearestUnit;
    }

    dispatchUnitToRoute(callSign, incident, routeCoordinates, targetHospitalId = 'HOSP-MERCY') {
        const unit = this.getUnit(callSign);
        if (!unit) return false;

        unit.status = 'EN_ROUTE_INCIDENT';
        unit.assignedIncidentId = incident.id;
        unit.destinationName = incident.location;
        unit.targetHospitalId = targetHospitalId;
        unit.waypoints = routeCoordinates && routeCoordinates.length > 0 ? routeCoordinates : [
            [unit.currentLocation.lat, unit.currentLocation.lng],
            [incident.lat, incident.lng]
        ];
        unit.waypointIndex = 0;
        unit.progressOnSegment = 0;
        unit.speedMph = 45;
        unit.etaSeconds = Math.max(90, Math.floor((incident.etaMinutes || 4) * 60));

        unit.vitals = incident.severity === 'CRITICAL' ? {
            hr: Math.floor(130 + Math.random() * 30),
            bp: '165/105',
            spo2: 89,
            condition: incident.title
        } : {
            hr: Math.floor(80 + Math.random() * 20),
            bp: '125/82',
            spo2: 98,
            condition: incident.title
        };

        return true;
    }

    recallUnit(callSign) {
        const unit = this.getUnit(callSign);
        if (!unit) return false;

        const stationNode = this.graph.nodes.get(unit.stationId) || this.graph.nodes.get('STATION-1');
        unit.status = 'AVAILABLE';
        unit.assignedIncidentId = null;
        unit.destinationName = `Station Base Standby`;
        unit.waypoints = [];
        unit.waypointIndex = 0;
        unit.speedMph = 0;
        unit.etaSeconds = 0;
        unit.vitals = null;
        return true;
    }

    /**
     * Interpolate and update vehicle positions during simulation ticks
     */
    tick(deltaTimeSeconds, speedMultiplier = 1.0) {
        for (const unit of this.unitsList) {
            if (unit.status === 'AVAILABLE' || unit.status === 'MAINTENANCE') {
                continue;
            }

            if (unit.waypoints.length >= 2 && unit.waypointIndex < unit.waypoints.length - 1) {
                const p1 = unit.waypoints[unit.waypointIndex];
                const p2 = unit.waypoints[unit.waypointIndex + 1];

                const legDistanceKm = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 111; // ~111km per lat degree
                const currentSpeedKmh = (unit.speedMph || 45) * 1.609 * speedMultiplier;
                const distanceStepKm = (currentSpeedKmh / 3600) * deltaTimeSeconds;

                const stepFraction = legDistanceKm > 0 ? (distanceStepKm / legDistanceKm) : 1;
                unit.progressOnSegment += stepFraction;

                if (unit.progressOnSegment >= 1.0) {
                    unit.progressOnSegment = 0;
                    unit.waypointIndex++;
                    if (unit.waypointIndex >= unit.waypoints.length - 1) {
                        this._onUnitReachedWaypointTarget(unit);
                    }
                }

                // Interpolate Coordinates
                const currentP1 = unit.waypoints[unit.waypointIndex] || p1;
                const currentP2 = unit.waypoints[unit.waypointIndex + 1] || currentP1;
                const lat = currentP1[0] + (currentP2[0] - currentP1[0]) * unit.progressOnSegment;
                const lng = currentP1[1] + (currentP2[1] - currentP1[1]) * unit.progressOnSegment;

                // Calculate Heading angle
                const dLat = currentP2[0] - currentP1[0];
                const dLng = currentP2[1] - currentP1[1];
                if (Math.abs(dLat) > 0.00001 || Math.abs(dLng) > 0.00001) {
                    unit.heading = (Math.atan2(dLng, dLat) * 180 / Math.PI + 360) % 360;
                }

                unit.currentLocation = { lat, lng };

                // Decrease ETA
                if (unit.etaSeconds > 0) {
                    unit.etaSeconds = Math.max(0, unit.etaSeconds - (deltaTimeSeconds * speedMultiplier));
                }

                // Push telemetry to circular buffer
                unit.telemetryBuffer.push({
                    lat,
                    lng,
                    speed: unit.speedMph,
                    fuel: unit.fuel,
                    status: unit.status,
                    timestamp: Date.now()
                });
            }

            // Simulate minor vital fluctuations if active patient
            if (unit.vitals) {
                const deltaHr = Math.floor((Math.random() - 0.5) * 3);
                unit.vitals.hr = Math.max(50, Math.min(180, unit.vitals.hr + deltaHr));
            }
        }
    }

    _onUnitReachedWaypointTarget(unit) {
        if (unit.status === 'EN_ROUTE_INCIDENT') {
            unit.status = 'ON_SCENE';
            unit.speedMph = 0;
            unit.etaSeconds = 0;
        } else if (unit.status === 'EN_ROUTE_HOSPITAL') {
            unit.status = 'HOSPITAL_TRANSFER';
            unit.speedMph = 0;
            unit.etaSeconds = 0;
        }
    }
}
