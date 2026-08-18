import { Graph } from '../dsa/Graph.js';

/**
 * Metropolitan Road Network & Facility Infrastructure
 */
export function buildCityNetwork() {
    const graph = new Graph();

    // 1. Major Hospitals
    graph.addNode('HOSP-MERCY', {
        label: 'Mercy General Hospital (Level 1 Trauma)',
        type: 'hospital',
        lat: 40.7360,
        lng: -73.9910,
        specialty: 'Trauma & Cardiac',
        capacity: '88%',
        bedsAvailable: 14,
        color: '#2E7D32'
    });

    graph.addNode('HOSP-CITY', {
        label: 'City Central Hospital (Burn Unit)',
        type: 'hospital',
        lat: 40.7550,
        lng: -73.9780,
        specialty: 'Burn & Severe Trauma',
        capacity: '72%',
        bedsAvailable: 26,
        color: '#2E7D32'
    });

    graph.addNode('HOSP-STJUDE', {
        label: 'St. Jude Pediatric Hospital',
        type: 'hospital',
        lat: 40.7100,
        lng: -74.0080,
        specialty: 'Pediatric Specialty & ICU',
        capacity: '60%',
        bedsAvailable: 19,
        color: '#2E7D32'
    });

    graph.addNode('HOSP-EAST', {
        label: 'County East Medical Center',
        type: 'hospital',
        lat: 40.7420,
        lng: -73.9650,
        specialty: 'General Emergency & Stroke Center',
        capacity: '82%',
        bedsAvailable: 11,
        color: '#2E7D32'
    });

    // 2. EMS Dispatch Stations
    graph.addNode('STATION-1', {
        label: 'Station 1 - Central Headquarters',
        type: 'station',
        lat: 40.7180,
        lng: -74.0010,
        assignedUnits: 8,
        color: '#157EF8'
    });

    graph.addNode('STATION-2', {
        label: 'Station 2 - Midtown Dispatch Post',
        type: 'station',
        lat: 40.7460,
        lng: -73.9870,
        assignedUnits: 6,
        color: '#157EF8'
    });

    graph.addNode('STATION-3', {
        label: 'Station 3 - Eastside Emergency Depot',
        type: 'station',
        lat: 40.7310,
        lng: -73.9760,
        assignedUnits: 5,
        color: '#157EF8'
    });

    graph.addNode('STATION-4', {
        label: 'Station 4 - West Harbor Post',
        type: 'station',
        lat: 40.7240,
        lng: -74.0150,
        assignedUnits: 5,
        color: '#157EF8'
    });

    // 3. Key Intersections & Sector Waypoints
    const intersections = [
        { id: 'INT-1', label: 'Broadway & Canal St', lat: 40.7185, lng: -74.0025, type: 'intersection' },
        { id: 'INT-2', label: '1042 Lincoln Blvd, Sector 4', lat: 40.7230, lng: -73.9980, type: 'intersection' },
        { id: 'INT-3', label: 'Houston St & 2nd Ave', lat: 40.7245, lng: -73.9880, type: 'intersection' },
        { id: 'INT-4', label: 'Union Square Crossing', lat: 40.7355, lng: -73.9905, type: 'intersection' },
        { id: 'INT-5', label: '742 Evergreen Terrace, Sector 4G', lat: 40.7290, lng: -74.0040, type: 'intersection' },
        { id: 'INT-6', label: '14th St & 8th Ave', lat: 40.7400, lng: -74.0020, type: 'intersection' },
        { id: 'INT-7', label: 'Herald Square Junction', lat: 40.7490, lng: -73.9880, type: 'intersection' },
        { id: 'INT-8', label: 'Grand Central Corridor', lat: 40.7525, lng: -73.9770, type: 'intersection' },
        { id: 'INT-9', label: 'Times Square Nexus', lat: 40.7580, lng: -73.9855, type: 'intersection' },
        { id: 'INT-10', label: 'Columbus Circle West', lat: 40.7680, lng: -73.9820, type: 'intersection' },
        { id: 'INT-11', label: 'FDR Drive / East River Parkway', lat: 40.7260, lng: -73.9710, type: 'intersection' },
        { id: 'INT-12', label: 'I-95 Northbound, Exit 12', lat: 40.7620, lng: -73.9680, type: 'intersection' },
        { id: 'INT-13', label: '442 E 9th St Sector', lat: 40.7280, lng: -73.9830, type: 'intersection' },
        { id: 'INT-14', label: 'West Side Highway & 23rd St', lat: 40.7485, lng: -74.0075, type: 'intersection' },
        { id: 'INT-15', label: 'Financial District Plaza', lat: 40.7075, lng: -74.0110, type: 'intersection' },
        { id: 'INT-16', label: 'Battery Park Tunnel Gate', lat: 40.7030, lng: -74.0150, type: 'intersection' },
        { id: 'INT-17', label: 'Williamsburg Approach', lat: 40.7160, lng: -73.9790, type: 'intersection' },
        { id: 'INT-18', label: 'Queens Midtown Corridor', lat: 40.7460, lng: -73.9710, type: 'intersection' }
    ];

    for (const inter of intersections) {
        graph.addNode(inter.id, inter);
    }

    // 4. Edges (Road Network Connectivity)
    // Downtown / South Sector
    graph.addEdge('HOSP-STJUDE', 'INT-15', 0.6, 'Broadway South', 'arterial');
    graph.addEdge('INT-15', 'INT-16', 0.5, 'Battery Place', 'local');
    graph.addEdge('INT-15', 'STATION-1', 0.8, 'Broadway', 'arterial');
    graph.addEdge('STATION-1', 'INT-1', 0.3, 'Chambers St', 'arterial');
    graph.addEdge('INT-1', 'INT-17', 1.2, 'Canal St', 'arterial');
    graph.addEdge('INT-1', 'STATION-4', 0.9, 'Canal West', 'arterial');
    graph.addEdge('STATION-4', 'INT-5', 0.7, 'Hudson St', 'local');

    // Central Sector
    graph.addEdge('INT-1', 'INT-2', 0.6, 'Lincoln Blvd', 'arterial');
    graph.addEdge('INT-2', 'INT-5', 0.5, 'Spring St', 'local');
    graph.addEdge('INT-2', 'INT-3', 0.8, 'Houston St', 'arterial');
    graph.addEdge('INT-17', 'INT-3', 0.9, 'Delancey St', 'arterial');
    graph.addEdge('INT-3', 'INT-11', 0.8, 'Avenue D', 'arterial');
    graph.addEdge('INT-3', 'INT-13', 0.4, 'East 9th St', 'local');
    graph.addEdge('INT-13', 'STATION-3', 0.5, 'Avenue C', 'local');
    graph.addEdge('STATION-3', 'INT-11', 0.4, 'East River Dr', 'highway');

    // Midtown & Hospital Grid
    graph.addEdge('INT-2', 'INT-4', 0.9, 'Broadway Central', 'arterial');
    graph.addEdge('INT-5', 'INT-6', 1.1, '8th Ave South', 'arterial');
    graph.addEdge('INT-4', 'HOSP-MERCY', 0.2, 'Park Ave South', 'arterial');
    graph.addEdge('INT-4', 'INT-6', 0.8, '14th St Crosstown', 'arterial');
    graph.addEdge('INT-6', 'INT-14', 0.7, 'West 23rd St', 'arterial');
    graph.addEdge('HOSP-MERCY', 'STATION-2', 0.8, 'Madison Ave', 'arterial');
    graph.addEdge('STATION-2', 'INT-7', 0.3, '34th St Herald', 'arterial');
    graph.addEdge('INT-14', 'INT-7', 1.0, '7th Ave North', 'arterial');

    // Uptown / Highway Corridors
    graph.addEdge('STATION-2', 'INT-18', 0.9, '34th St East', 'arterial');
    graph.addEdge('INT-18', 'HOSP-EAST', 0.5, '1st Ave Express', 'arterial');
    graph.addEdge('INT-11', 'INT-18', 1.4, 'FDR Highway', 'highway');
    graph.addEdge('INT-7', 'INT-8', 0.6, '42nd St Crosstown', 'arterial');
    graph.addEdge('INT-7', 'INT-9', 0.7, 'Broadway Midtown', 'arterial');
    graph.addEdge('INT-8', 'HOSP-CITY', 0.3, 'Lexington Ave', 'arterial');
    graph.addEdge('INT-18', 'INT-12', 1.2, 'FDR North Express', 'highway');
    graph.addEdge('HOSP-CITY', 'INT-12', 0.6, '1st Ave North', 'arterial');
    graph.addEdge('INT-9', 'INT-10', 0.8, 'Broadway North', 'arterial');
    graph.addEdge('INT-12', 'INT-10', 1.1, 'Central Park South', 'arterial');
    graph.addEdge('INT-14', 'INT-9', 1.2, '10th Ave Bypass', 'arterial');

    return graph;
}
