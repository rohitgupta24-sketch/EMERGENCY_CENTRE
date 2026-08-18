/**
 * Data Structures & Algorithms Interactive Laboratory View
 * Demonstrates: Priority Queue, Dijkstra Graph Algorithm, Stack, Hash Table, Circular Buffer.
 */
export class DsaLabView {
    constructor(app, engine) {
        this.app = app;
        this.engine = engine;
        this.activeTab = 'pq'; // 'pq' | 'dijkstra' | 'stack' | 'hash' | 'circular'
    }

    render(container) {
        container.innerHTML = `
            <div class="w-full h-full flex flex-col p-4 md:p-6 overflow-y-auto bg-surface text-text-primary">
                <!-- Header -->
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                        <h1 class="font-headline-lg text-2xl md:text-3xl font-bold text-primary flex items-center gap-2">
                            <span class="material-symbols-outlined text-tertiary">account_tree</span>
                            DSA Engine & Architecture Visualizer
                        </h1>
                        <p class="text-xs text-text-secondary mt-1">Interactive inspection of core algorithms & data structures powering the Emergency Centre.</p>
                    </div>

                    <!-- DSA Navigation Tabs -->
                    <div class="flex gap-1.5 bg-surface-alt p-1.5 rounded-xl border border-surface-container-highest overflow-x-auto max-w-full">
                        <button class="dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all ${this.activeTab === 'pq' ? 'bg-tertiary-container text-on-tertiary-container shadow' : 'text-text-secondary hover:text-text-primary'}" data-tab="pq">
                            1. Priority Queue (Triage)
                        </button>
                        <button class="dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all ${this.activeTab === 'dijkstra' ? 'bg-tertiary-container text-on-tertiary-container shadow' : 'text-text-secondary hover:text-text-primary'}" data-tab="dijkstra">
                            2. Dijkstra Graph
                        </button>
                        <button class="dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all ${this.activeTab === 'stack' ? 'bg-tertiary-container text-on-tertiary-container shadow' : 'text-text-secondary hover:text-text-primary'}" data-tab="stack">
                            3. Stack (Undo / Audit)
                        </button>
                        <button class="dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all ${this.activeTab === 'hash' ? 'bg-tertiary-container text-on-tertiary-container shadow' : 'text-text-secondary hover:text-text-primary'}" data-tab="hash">
                            4. Hash Table (O(1) Fleet)
                        </button>
                        <button class="dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all ${this.activeTab === 'circular' ? 'bg-tertiary-container text-on-tertiary-container shadow' : 'text-text-secondary hover:text-text-primary'}" data-tab="circular">
                            5. Circular Buffer (GPS Stream)
                        </button>
                    </div>
                </div>

                <!-- Tab Content Stage -->
                <div id="dsa-stage-content" class="flex-1 pb-12">
                    <!-- Rendered dynamically below -->
                </div>
            </div>
        `;

        this._setupTabs(container);
        this._renderActiveTab(container);
    }

    _setupTabs(container) {
        const tabBtns = container.querySelectorAll('.dsa-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.activeTab = btn.dataset.tab;
                tabBtns.forEach(b => {
                    b.className = 'dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all text-text-secondary hover:text-text-primary';
                });
                btn.className = 'dsa-tab-btn px-3 py-1.5 rounded-lg text-xs font-label-caps font-bold transition-all bg-tertiary-container text-on-tertiary-container shadow';
                this._renderActiveTab(container);
            });
        });
    }

    _renderActiveTab(container) {
        const stage = container.querySelector('#dsa-stage-content');
        if (!stage) return;

        if (this.activeTab === 'pq') {
            this._renderPqTab(stage);
        } else if (this.activeTab === 'dijkstra') {
            this._renderDijkstraTab(stage);
        } else if (this.activeTab === 'stack') {
            this._renderStackTab(stage);
        } else if (this.activeTab === 'hash') {
            this._renderHashTab(stage);
        } else if (this.activeTab === 'circular') {
            this._renderCircularTab(stage);
        }
    }

    // 1. Priority Queue Visualizer
    _renderPqTab(stage) {
        const pq = this.engine.incidentManager.triageQueue;
        const heap = pq.getHeapArray();
        const sorted = pq.toArray();

        stage.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Left: Concepts & Controls -->
                <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest flex flex-col gap-4 shadow-xl">
                    <div class="border-b border-surface-container-highest pb-3">
                        <span class="text-[10px] font-mono text-tertiary uppercase">Data Structure: Binary Min-Heap</span>
                        <h2 class="font-headline-md text-lg font-bold text-text-primary">Emergency Triage Queue</h2>
                        <p class="text-xs text-text-secondary mt-1">Orders incidents by triage priority (Critical [1] > High [2] > Medium [3] > Stable [4]).</p>
                    </div>

                    <div class="space-y-2 text-xs">
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Enqueue Complexity:</span>
                            <span class="text-status-success font-bold">O(log N)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Extract Root (Dequeue):</span>
                            <span class="text-status-success font-bold">O(log N)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Peek (Highest Urgency):</span>
                            <span class="text-status-success font-bold">O(1)</span>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2 pt-2 border-t border-surface-container-highest">
                        <button id="btn-pq-dequeue" class="w-full bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 shadow">
                            <span class="material-symbols-outlined text-sm">eject</span>
                            DEQUEUE TOP PRIORITY ROOT (O(log N))
                        </button>
                        <button id="btn-pq-enqueue" class="w-full bg-surface-bright hover:bg-surface-container-highest text-primary font-label-caps text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 border border-surface-container-highest">
                            <span class="material-symbols-outlined text-sm">add_circle</span>
                            ENQUEUE RANDOM CALL
                        </button>
                    </div>

                    <!-- Heap Operation Audit Logs -->
                    <div class="mt-2">
                        <span class="text-[10px] font-mono text-text-secondary block mb-1">HEAP OPERATION AUDIT LOG:</span>
                        <div class="bg-black/70 p-2.5 rounded-lg border border-surface-container-highest font-mono text-[11px] text-text-secondary max-h-40 overflow-y-auto space-y-1">
                            ${pq.operationLogs.map(log => `<div><span class="text-tertiary">[${log.timestamp}]</span> ${log.message}</div>`).join('') || '<div>Queue initialized.</div>'}
                        </div>
                    </div>
                </div>

                <!-- Right: Tree & Array Visualizer -->
                <div class="lg:col-span-2 flex flex-col gap-6">
                    <!-- Array representation -->
                    <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl">
                        <h3 class="font-label-caps text-xs font-bold text-text-primary mb-2 flex items-center gap-2">
                            <span class="material-symbols-outlined text-sm text-tertiary">data_array</span>
                            Underlying Heap Array Memory Snapshot:
                        </h3>
                        <div class="flex gap-2 overflow-x-auto p-2 bg-surface rounded-lg border border-surface-container-highest">
                            ${heap.map((item, idx) => `
                                <div class="flex flex-col items-center bg-surface-container border ${idx === 0 ? 'border-status-critical shadow-[0_0_10px_rgba(211,47,47,0.5)]' : 'border-surface-variant'} p-2 rounded min-w-[70px] text-center">
                                    <span class="text-[10px] font-mono text-text-secondary">[${idx}]</span>
                                    <span class="font-data-display text-xs font-bold ${idx === 0 ? 'text-status-critical' : 'text-primary'}">${item.severity}</span>
                                    <span class="text-[9px] font-mono text-tertiary">#${item.id}</span>
                                </div>
                            `).join('') || '<span class="text-xs text-text-secondary p-2">Heap is currently empty.</span>'}
                        </div>
                    </div>

                    <!-- Sorted Triage List -->
                    <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl">
                        <h3 class="font-label-caps text-xs font-bold text-text-primary mb-3 flex items-center gap-2">
                            <span class="material-symbols-outlined text-sm text-status-warning">format_list_numbered</span>
                            Priority-Sorted Dispatch Order (Triage Heap Extraction View):
                        </h3>
                        <div class="space-y-2">
                            ${sorted.map((item, rank) => `
                                <div class="flex items-center justify-between bg-surface-container p-3 rounded-lg border border-surface-container-highest">
                                    <div class="flex items-center gap-3">
                                        <span class="font-mono text-xs font-bold w-6 h-6 rounded-full bg-surface-bright flex items-center justify-center text-primary">#${rank + 1}</span>
                                        <div>
                                            <div class="text-xs font-bold text-text-primary">${item.title}</div>
                                            <div class="text-[11px] text-text-secondary">${item.location}</div>
                                        </div>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <span class="font-mono text-[10px] px-2 py-0.5 rounded ${item.severity === 'CRITICAL' ? 'bg-status-critical text-white' : 'bg-status-warning text-black'} font-bold">${item.severity}</span>
                                        <span class="font-data-display text-xs text-text-secondary">Priority Score: ${item.priorityScore}</span>
                                    </div>
                                </div>
                            `).join('') || '<div class="text-xs text-text-secondary">No incidents in triage queue.</div>'}
                        </div>
                    </div>
                </div>
            </div>
        `;

        stage.querySelector('#btn-pq-dequeue')?.addEventListener('click', () => {
            const popped = pq.dequeue();
            if (popped) {
                this.app.showToast(`Dequeued Root: Incident #${popped.id} (${popped.title})`, 'info');
                this._renderActiveTab(stage.parentElement);
            }
        });

        stage.querySelector('#btn-pq-enqueue')?.addEventListener('click', () => {
            this.engine._spawnRandomEmergencyCall();
            this.app.showToast('Enqueued new random emergency call.', 'success');
            this._renderActiveTab(stage.parentElement);
        });
    }

    // 2. Dijkstra Graph Visualizer
    _renderDijkstraTab(stage) {
        const graph = this.engine.graph;
        const nodesList = Array.from(graph.nodes.values());

        stage.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Theory & Algorithm Info -->
                <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest flex flex-col gap-4 shadow-xl">
                    <div class="border-b border-surface-container-highest pb-3">
                        <span class="text-[10px] font-mono text-tertiary uppercase">Graph Algorithm: Dijkstra's SSSP</span>
                        <h2 class="font-headline-md text-lg font-bold text-text-primary">Shortest Path Engine</h2>
                        <p class="text-xs text-text-secondary mt-1">Calculates optimal transit route across weighted street graph with live traffic edge penalties.</p>
                    </div>

                    <div class="bg-black/60 p-3 rounded-lg border border-surface-container-highest text-xs font-mono text-text-secondary space-y-1.5">
                        <div class="text-tertiary font-bold">EDGE RELAXATION FORMULA:</div>
                        <div class="text-text-primary font-bold">if dist[u] + weight(u, v) &lt; dist[v]:</div>
                        <div class="pl-4">dist[v] = dist[u] + weight(u, v)</div>
                        <div class="pl-4">prev[v] = u</div>
                        <div class="pl-4">priorityQueue.insert((v, dist[v]))</div>
                    </div>

                    <div class="space-y-2 text-xs">
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Total Graph Vertices (V):</span>
                            <span class="text-primary font-bold font-mono">${nodesList.length} Nodes</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Time Complexity:</span>
                            <span class="text-status-success font-bold">O((V + E) log V)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Space Complexity:</span>
                            <span class="text-status-success font-bold">O(V + E)</span>
                        </div>
                    </div>

                    <button id="btn-goto-route-opt" class="w-full bg-status-critical hover:bg-inverse-primary text-text-primary font-label-caps text-xs font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow">
                        <span class="material-symbols-outlined text-[16px]">route</span>
                        OPEN INTERACTIVE ROUTE OPTIMIZER
                    </button>
                </div>

                <!-- Adjacency List & Network Topology -->
                <div class="lg:col-span-2 bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl flex flex-col gap-4">
                    <h3 class="font-label-caps text-xs font-bold text-text-primary flex items-center gap-2">
                        <span class="material-symbols-outlined text-sm text-tertiary">hub</span>
                        Graph Adjacency List & Edge Weights Table:
                    </h3>

                    <div class="flex-1 max-h-96 overflow-y-auto space-y-2">
                        ${nodesList.map(node => {
                            const edges = graph.adjacencyList.get(node.id) || [];
                            return `
                                <div class="bg-surface-container p-3 rounded-lg border border-surface-container-highest">
                                    <div class="flex items-center justify-between mb-1.5">
                                        <span class="font-mono text-xs font-bold text-tertiary">${node.id} (${node.label})</span>
                                        <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-surface text-text-secondary">${edges.length} outgoing edges</span>
                                    </div>
                                    <div class="flex flex-wrap gap-1.5">
                                        ${edges.map(e => `
                                            <span class="text-[11px] font-mono bg-surface px-2 py-1 rounded border border-surface-variant flex items-center gap-1">
                                                <span>→ ${e.target}</span>
                                                <span class="text-status-warning font-bold">(${e.distance}mi / ${e.speedLimit}mph)</span>
                                            </span>
                                        `).join('')}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        stage.querySelector('#btn-goto-route-opt')?.addEventListener('click', () => {
            this.app.navigate('routes');
        });
    }

    // 3. Stack Visualizer
    _renderStackTab(stage) {
        const stackItems = this.engine.actionStack.toArray();

        stage.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Theory & Operations -->
                <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest flex flex-col gap-4 shadow-xl">
                    <div class="border-b border-surface-container-highest pb-3">
                        <span class="text-[10px] font-mono text-tertiary uppercase">Data Structure: LIFO Stack</span>
                        <h2 class="font-headline-md text-lg font-bold text-text-primary">Dispatch Audit & Rollback</h2>
                        <p class="text-xs text-text-secondary mt-1">Maintains reversible emergency operations for instant rollback and compliance auditing.</p>
                    </div>

                    <div class="space-y-2 text-xs">
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Push Action:</span>
                            <span class="text-status-success font-bold">O(1)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Pop (Undo):</span>
                            <span class="text-status-success font-bold">O(1)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Stack Capacity:</span>
                            <span class="font-mono text-primary">100 Entries</span>
                        </div>
                    </div>

                    <button id="btn-stack-pop" class="w-full bg-status-warning hover:bg-status-warning/80 text-black font-label-caps text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5 shadow">
                        <span class="material-symbols-outlined text-sm">undo</span>
                        POP TOP OF STACK (UNDO LAST ACTION)
                    </button>
                </div>

                <!-- Visual Stack Frames -->
                <div class="lg:col-span-2 bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl flex flex-col gap-4">
                    <div class="flex justify-between items-center">
                        <h3 class="font-label-caps text-xs font-bold text-text-primary flex items-center gap-2">
                            <span class="material-symbols-outlined text-sm text-tertiary">layers</span>
                            LIFO Stack Frames (Top = Most Recent Action):
                        </h3>
                        <span class="font-mono text-xs text-text-secondary">Current Depth: ${stackItems.length}</span>
                    </div>

                    <div class="space-y-2 max-h-96 overflow-y-auto">
                        ${stackItems.map((action, idx) => `
                            <div class="bg-surface-container p-3 rounded-lg border ${idx === 0 ? 'border-status-warning shadow-[0_0_12px_rgba(245,124,0,0.3)]' : 'border-surface-container-highest'} flex items-center justify-between">
                                <div class="flex items-center gap-3">
                                    <span class="font-mono text-xs font-bold ${idx === 0 ? 'text-status-warning' : 'text-text-secondary'}">
                                        ${idx === 0 ? '▶ TOP' : `[${idx}]`}
                                    </span>
                                    <div>
                                        <div class="text-xs font-bold text-text-primary">${action.description}</div>
                                        <span class="text-[10px] font-mono text-text-secondary">Action ID: ${action.id} • ${action.timestamp}</span>
                                    </div>
                                </div>
                                <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-surface text-tertiary font-bold">${action.type}</span>
                            </div>
                        `).join('') || '<div class="text-xs text-text-secondary">Stack is currently empty.</div>'}
                    </div>
                </div>
            </div>
        `;

        stage.querySelector('#btn-stack-pop')?.addEventListener('click', () => {
            const res = this.engine.incidentManager.undoLastDispatch();
            this.app.showToast(res.message, res.success ? 'info' : 'warning');
            this._renderActiveTab(stage.parentElement);
        });
    }

    // 4. Hash Table Visualizer
    _renderHashTab(stage) {
        const ht = this.engine.fleet.unitsMap;
        const stats = ht.getStats();
        const buckets = ht.getBucketInspection();

        stage.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Theory & Stats -->
                <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest flex flex-col gap-4 shadow-xl">
                    <div class="border-b border-surface-container-highest pb-3">
                        <span class="text-[10px] font-mono text-tertiary uppercase">Data Structure: Hash Table</span>
                        <h2 class="font-headline-md text-lg font-bold text-text-primary">O(1) Unit Telemetry Lookup</h2>
                        <p class="text-xs text-text-secondary mt-1">Separate chaining hash table mapping vehicle call signs to live telemetry records.</p>
                    </div>

                    <div class="bg-black/60 p-3 rounded-lg border border-surface-container-highest text-xs font-mono text-text-secondary space-y-1">
                        <div class="text-tertiary font-bold">HASH FUNCTION:</div>
                        <div>hash(k) = (djb2(k)) % capacity</div>
                    </div>

                    <div class="space-y-2 text-xs">
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Key Lookup Time:</span>
                            <span class="text-status-success font-bold">O(1) Amortized</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Bucket Capacity:</span>
                            <span class="font-mono text-primary font-bold">${stats.capacity}</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Stored Elements:</span>
                            <span class="font-mono text-primary font-bold">${stats.totalItems}</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Current Load Factor:</span>
                            <span class="font-mono ${stats.loadFactor > 0.7 ? 'text-status-warning' : 'text-status-success'} font-bold">${stats.loadFactor} (Threshold: 0.75)</span>
                        </div>
                    </div>
                </div>

                <!-- Bucket Distribution Stage -->
                <div class="lg:col-span-2 bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl flex flex-col gap-4">
                    <h3 class="font-label-caps text-xs font-bold text-text-primary flex items-center gap-2">
                        <span class="material-symbols-outlined text-sm text-tertiary">view_column</span>
                        Separate Chaining Bucket Array:
                    </h3>

                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-96 overflow-y-auto">
                        ${buckets.map(b => `
                            <div class="bg-surface-container p-2.5 rounded-lg border ${b.itemCount > 0 ? 'border-tertiary/40' : 'border-surface-container-highest opacity-50'} text-xs">
                                <div class="flex justify-between text-[10px] font-mono text-text-secondary border-b border-surface-variant pb-1 mb-1">
                                    <span>Bucket [${b.bucketIndex}]</span>
                                    <span class="${b.itemCount > 0 ? 'text-status-success font-bold' : ''}">${b.itemCount} items</span>
                                </div>
                                <div class="space-y-1 font-mono text-[11px]">
                                    ${b.items.map(it => `
                                        <div class="bg-surface px-1.5 py-0.5 rounded text-primary truncate" title="${it.key}">
                                            ${it.key}
                                        </div>
                                    `).join('') || '<span class="text-text-secondary text-[10px]">null</span>'}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    // 5. Circular Buffer Visualizer
    _renderCircularTab(stage) {
        const sampleUnit = this.engine.fleet.getUnit('MED-104') || this.engine.fleet.getAllUnits()[0];
        const buffer = sampleUnit.telemetryBuffer;
        const telemetryArr = buffer.toArray();

        stage.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Theory & Stats -->
                <div class="bg-surface-alt p-5 rounded-xl border border-surface-container-highest flex flex-col gap-4 shadow-xl">
                    <div class="border-b border-surface-container-highest pb-3">
                        <span class="text-[10px] font-mono text-tertiary uppercase">Data Structure: Circular Buffer</span>
                        <h2 class="font-headline-md text-lg font-bold text-text-primary">Real-Time GPS Telemetry Stream</h2>
                        <p class="text-xs text-text-secondary mt-1">Fixed-size ring buffer for streaming vehicle coordinates with zero heap reallocation.</p>
                    </div>

                    <div class="space-y-2 text-xs">
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Push Coordinate:</span>
                            <span class="text-status-success font-bold">O(1)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Sliding Window Average:</span>
                            <span class="text-status-success font-bold">O(K)</span>
                        </div>
                        <div class="flex justify-between font-mono bg-surface p-2 rounded border border-surface-container-highest">
                            <span>Inspected Unit:</span>
                            <span class="font-mono text-tertiary font-bold">${sampleUnit.callSign}</span>
                        </div>
                    </div>
                </div>

                <!-- Buffer Stream Inspector -->
                <div class="lg:col-span-2 bg-surface-alt p-5 rounded-xl border border-surface-container-highest shadow-xl flex flex-col gap-4">
                    <div class="flex justify-between items-center">
                        <h3 class="font-label-caps text-xs font-bold text-text-primary flex items-center gap-2">
                            <span class="material-symbols-outlined text-sm text-tertiary">stream</span>
                            Live Ring Stream (Latest 30 GPS Telemetry Frames):
                        </h3>
                        <span class="font-mono text-xs text-status-success">Rolling Avg Speed: ${buffer.getMovingAverage('speed')} mph</span>
                    </div>

                    <div class="space-y-1.5 max-h-96 overflow-y-auto font-mono text-[11px]">
                        ${telemetryArr.map((point, idx) => `
                            <div class="bg-surface-container p-2 rounded border border-surface-container-highest flex justify-between items-center">
                                <span class="text-tertiary">[Frame #${idx + 1}]</span>
                                <span class="text-text-primary">Lat: ${point.lat ? point.lat.toFixed(5) : '--'}, Lng: ${point.lng ? point.lng.toFixed(5) : '--'}</span>
                                <span class="text-status-warning font-bold">${point.speed || 0} MPH</span>
                                <span class="text-text-secondary text-[10px]">${new Date(point.bufferedAt).toLocaleTimeString()}</span>
                            </div>
                        `).join('') || '<div class="text-xs text-text-secondary">Collecting GPS telemetry frames...</div>'}
                    </div>
                </div>
            </div>
        `;
    }

    destroy() {}
}
