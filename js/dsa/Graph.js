import { PriorityQueue } from './PriorityQueue.js';

/**
 * Weighted Road Network Graph with Dijkstra's Algorithm
 * Supports:
 * - Dynamic edge weights (Distance * Traffic Congestion Multiplier)
 * - Step-by-step Dijkstra generator for visualization
 * - Multi-criteria pathfinding (Fastest, Shortest, Highway-preferred)
 */
export class Graph {
    constructor() {
        this.nodes = new Map(); // nodeKey -> { id, label, x, y, lat, lng, type, details }
        this.adjacencyList = new Map(); // nodeKey -> [ { target, distance, trafficMultiplier, roadName, roadType } ]
        this.stepLogs = [];
    }

    addNode(id, data = {}) {
        if (!this.nodes.has(id)) {
            this.nodes.set(id, {
                id,
                label: data.label || id,
                lat: data.lat || 40.7128,
                lng: data.lng || -74.0060,
                x: data.x || 0,
                y: data.y || 0,
                type: data.type || 'intersection', // 'hospital', 'station', 'intersection', 'hazard'
                ...data
            });
            this.adjacencyList.set(id, []);
        }
        return this.nodes.get(id);
    }

    addEdge(source, target, distance, roadName = 'Main St', roadType = 'arterial', bidirectional = true) {
        if (!this.nodes.has(source) || !this.nodes.has(target)) {
            throw new Error(`Nodes ${source} or ${target} do not exist in graph.`);
        }

        const edge1 = {
            target,
            distance, // in miles or km
            trafficMultiplier: 1.0, // 1.0 = clear, 1.5 = moderate, 2.5 = heavy, 999 = closed
            speedLimit: roadType === 'highway' ? 65 : (roadType === 'arterial' ? 40 : 25), // mph
            roadName,
            roadType
        };
        this.adjacencyList.get(source).push(edge1);

        if (bidirectional) {
            const edge2 = {
                target: source,
                distance,
                trafficMultiplier: 1.0,
                speedLimit: roadType === 'highway' ? 65 : (roadType === 'arterial' ? 40 : 25),
                roadName,
                roadType
            };
            this.adjacencyList.get(target).push(edge2);
        }
    }

    setTrafficMultiplier(source, target, multiplier) {
        const edges = this.adjacencyList.get(source) || [];
        for (const edge of edges) {
            if (edge.target === target) {
                edge.trafficMultiplier = multiplier;
            }
        }
        // Bidirectional update
        const reverseEdges = this.adjacencyList.get(target) || [];
        for (const edge of reverseEdges) {
            if (edge.target === source) {
                edge.trafficMultiplier = multiplier;
            }
        }
    }

    getEdgeWeight(edge, optimizationMode = 'fastest') {
        const baseTimeMinutes = (edge.distance / edge.speedLimit) * 60;
        if (optimizationMode === 'distance') {
            return edge.distance;
        } else if (optimizationMode === 'highway') {
            const highwayDiscount = edge.roadType === 'highway' ? 0.75 : 1.0;
            return baseTimeMinutes * edge.trafficMultiplier * highwayDiscount;
        }
        // Default: fastest (Time = Base Time * Traffic Multiplier)
        return baseTimeMinutes * edge.trafficMultiplier;
    }

    /**
     * Dijkstra's Algorithm
     * @param {string} startNodeId 
     * @param {string} endNodeId 
     * @param {string} optimizationMode ('fastest' | 'distance' | 'highway')
     * @returns {Object} { path, totalDistance, totalTimeMinutes, visitedCount, pathCoordinates }
     */
    dijkstra(startNodeId, endNodeId, optimizationMode = 'fastest') {
        if (!this.nodes.has(startNodeId) || !this.nodes.has(endNodeId)) {
            return null;
        }

        const distances = new Map();
        const previous = new Map();
        const visited = new Set();
        const pq = new PriorityQueue((a, b) => a.cost - b.cost);

        // Initialize distances
        for (const [nodeId] of this.nodes) {
            distances.set(nodeId, Infinity);
        }
        distances.set(startNodeId, 0);

        pq.enqueue({ id: startNodeId, cost: 0 });

        while (!pq.isEmpty()) {
            const current = pq.dequeue();
            const u = current.id;

            if (visited.has(u)) continue;
            visited.add(u);

            if (u === endNodeId) {
                break; // Target reached
            }

            const neighbors = this.adjacencyList.get(u) || [];
            for (const edge of neighbors) {
                const v = edge.target;
                if (visited.has(v)) continue;

                const weight = this.getEdgeWeight(edge, optimizationMode);
                const alt = distances.get(u) + weight;

                if (alt < distances.get(v)) {
                    distances.set(v, alt);
                    previous.set(v, {
                        prevNode: u,
                        edge: edge,
                        cost: alt
                    });
                    pq.enqueue({ id: v, cost: alt });
                }
            }
        }

        // Reconstruct path
        const path = [];
        let curr = endNodeId;
        let totalDistance = 0;
        let totalTimeMinutes = distances.get(endNodeId);

        if (distances.get(endNodeId) === Infinity) {
            return null; // Unreachable
        }

        while (curr) {
            path.unshift(curr);
            const prevEntry = previous.get(curr);
            if (prevEntry) {
                totalDistance += prevEntry.edge.distance;
                curr = prevEntry.prevNode;
            } else {
                break;
            }
        }

        // Generate coordinate waypoints for Leaflet / Map rendering
        const coordinates = path.map(nodeId => {
            const node = this.nodes.get(nodeId);
            return [node.lat, node.lng];
        });

        return {
            path,
            totalDistance: Math.round(totalDistance * 10) / 10,
            totalTimeMinutes: Math.round(totalTimeMinutes * 10) / 10,
            visitedCount: visited.size,
            coordinates
        };
    }

    /**
     * Step-by-Step Dijkstra Generator for Interactive DSA Visualizer
     */
    *dijkstraStepByStep(startNodeId, endNodeId, optimizationMode = 'fastest') {
        const distances = new Map();
        const previous = new Map();
        const visited = new Set();
        const pq = new PriorityQueue((a, b) => a.cost - b.cost);

        for (const [nodeId] of this.nodes) {
            distances.set(nodeId, Infinity);
        }
        distances.set(startNodeId, 0);

        pq.enqueue({ id: startNodeId, cost: 0 });

        yield {
            type: 'INIT',
            message: `Initialized Dijkstra from starting node: ${this.nodes.get(startNodeId)?.label || startNodeId}`,
            currentNode: startNodeId,
            distances: new Map(distances),
            visited: new Set(visited),
            pqHeap: pq.getHeapArray(),
            relaxedEdge: null
        };

        while (!pq.isEmpty()) {
            const current = pq.dequeue();
            const u = current.id;

            if (visited.has(u)) continue;
            visited.add(u);

            yield {
                type: 'VISIT_NODE',
                message: `Visiting node: ${this.nodes.get(u)?.label || u} with current minimum cost: ${distances.get(u).toFixed(1)} mins`,
                currentNode: u,
                distances: new Map(distances),
                visited: new Set(visited),
                pqHeap: pq.getHeapArray(),
                relaxedEdge: null
            };

            if (u === endNodeId) {
                yield {
                    type: 'TARGET_FOUND',
                    message: `Target destination ${this.nodes.get(endNodeId)?.label || endNodeId} reached!`,
                    currentNode: u,
                    distances: new Map(distances),
                    visited: new Set(visited),
                    pqHeap: pq.getHeapArray(),
                    relaxedEdge: null
                };
                break;
            }

            const neighbors = this.adjacencyList.get(u) || [];
            for (const edge of neighbors) {
                const v = edge.target;
                if (visited.has(v)) continue;

                const weight = this.getEdgeWeight(edge, optimizationMode);
                const currentDistV = distances.get(v);
                const newDist = distances.get(u) + weight;

                const willRelax = newDist < currentDistV;

                yield {
                    type: 'CHECK_EDGE',
                    message: `Checking edge (${u} -> ${v}, dist: ${edge.distance}mi, traffic: ${edge.trafficMultiplier}x). Cost: ${newDist.toFixed(1)} vs current: ${currentDistV === Infinity ? '∞' : currentDistV.toFixed(1)}`,
                    currentNode: u,
                    targetNode: v,
                    distances: new Map(distances),
                    visited: new Set(visited),
                    pqHeap: pq.getHeapArray(),
                    relaxedEdge: { from: u, to: v, weight, willRelax }
                };

                if (willRelax) {
                    distances.set(v, newDist);
                    previous.set(v, { prevNode: u, edge });
                    pq.enqueue({ id: v, cost: newDist });

                    yield {
                        type: 'RELAX_EDGE',
                        message: `Relaxed distance to node ${this.nodes.get(v)?.label || v}: new minimum is ${newDist.toFixed(1)} mins!`,
                        currentNode: u,
                        targetNode: v,
                        distances: new Map(distances),
                        visited: new Set(visited),
                        pqHeap: pq.getHeapArray(),
                        relaxedEdge: { from: u, to: v, weight, willRelax: true }
                    };
                }
            }
        }
    }

    /**
     * Compute 3 Pathing Variants: Alpha (Dijkstra Optimal), Beta (Scenic / Bypass), Gamma (Highway)
     */
    computeRouteOptions(startNodeId, endNodeId) {
        const alpha = this.dijkstra(startNodeId, endNodeId, 'fastest');
        const beta = this.dijkstra(startNodeId, endNodeId, 'distance');
        const gamma = this.dijkstra(startNodeId, endNodeId, 'highway');

        return {
            alpha: {
                name: "Alpha: AI Optimal Response",
                tag: "OPTIMAL",
                timeMinutes: alpha ? alpha.totalTimeMinutes : 0,
                distanceMiles: alpha ? alpha.totalDistance : 0,
                trafficDelay: "+45s",
                path: alpha ? alpha.path : [],
                coordinates: alpha ? alpha.coordinates : []
            },
            beta: {
                name: "Beta: River Rd / Arterial Bypass",
                tag: "BYPASS",
                timeMinutes: beta ? (beta.totalTimeMinutes * 1.25).toFixed(1) : 0,
                distanceMiles: beta ? beta.totalDistance : 0,
                trafficDelay: "+1m 20s",
                path: beta ? beta.path : [],
                coordinates: beta ? beta.coordinates : []
            },
            gamma: {
                name: "Gamma: I-95 Highway Corridor",
                tag: "HIGHWAY",
                timeMinutes: gamma ? (gamma.totalTimeMinutes * 1.45).toFixed(1) : 0,
                distanceMiles: gamma ? (gamma.totalDistance * 1.35).toFixed(1) : 0,
                trafficDelay: "+2m 40s",
                path: gamma ? gamma.path : [],
                coordinates: gamma ? gamma.coordinates : []
            }
        };
    }
}
