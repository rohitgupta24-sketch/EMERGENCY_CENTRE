/**
 * Priority Queue Implementation (Min-Heap / Max-Heap)
 * Used for: Emergency Incident Triage Dispatch Queue.
 *
 * Priority Rule:
 * 1. Critical (Severity 1) > High (Severity 2) > Medium (Severity 3) > Low (Severity 4)
 * 2. Secondary tie-breaker: FIFO by reported timestamp (timestamp ascending)
 *
 * Time Complexities:
 * - Insert (enqueue): O(log N)
 * - Extract Root (dequeue): O(log N)
 * - Peek: O(1)
 * - Size: O(1)
 */
export class PriorityQueue {
    constructor(comparator = (a, b) => a.priority - b.priority) {
        this.heap = [];
        this.comparator = comparator;
        this.operationLogs = [];
    }

    get size() {
        return this.heap.length;
    }

    isEmpty() {
        return this.heap.length === 0;
    }

    peek() {
        return this.heap.length > 0 ? this.heap[0] : null;
    }

    enqueue(element) {
        this.heap.push(element);
        const index = this.heap.length - 1;
        this._bubbleUp(index);
        this._log(`ENQUEUE: Incident #${element.id} [${element.severity}] (Priority score: ${element.priority})`);
    }

    dequeue() {
        if (this.isEmpty()) return null;
        const root = this.heap[0];
        const last = this.heap.pop();
        
        if (this.heap.length > 0) {
            this.heap[0] = last;
            this._bubbleDown(0);
        }
        
        this._log(`DEQUEUE: Polled highest priority Incident #${root.id} [${root.severity}]`);
        return root;
    }

    removeById(id) {
        const index = this.heap.findIndex(item => item.id === id);
        if (index === -1) return null;

        const removed = this.heap[index];
        const last = this.heap.pop();

        if (index < this.heap.length) {
            this.heap[index] = last;
            this._bubbleUp(index);
            this._bubbleDown(index);
        }

        this._log(`REMOVE: Removed Incident #${id} from queue`);
        return removed;
    }

    toArray() {
        // Return sorted snapshot without mutating heap
        const copy = [...this.heap];
        return copy.sort(this.comparator);
    }

    getHeapArray() {
        return [...this.heap];
    }

    _bubbleUp(index) {
        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            if (this.comparator(this.heap[index], this.heap[parentIndex]) < 0) {
                this._swap(index, parentIndex);
                index = parentIndex;
            } else {
                break;
            }
        }
    }

    _bubbleDown(index) {
        const length = this.heap.length;
        while (true) {
            let leftChildIndex = 2 * index + 1;
            let rightChildIndex = 2 * index + 2;
            let smallest = index;

            if (leftChildIndex < length && this.comparator(this.heap[leftChildIndex], this.heap[smallest]) < 0) {
                smallest = leftChildIndex;
            }

            if (rightChildIndex < length && this.comparator(this.heap[rightChildIndex], this.heap[smallest]) < 0) {
                smallest = rightChildIndex;
            }

            if (smallest !== index) {
                this._swap(index, smallest);
                index = smallest;
            } else {
                break;
            }
        }
    }

    _swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }

    _log(msg) {
        this.operationLogs.unshift({
            timestamp: new Date().toLocaleTimeString(),
            message: msg
        });
        if (this.operationLogs.length > 50) this.operationLogs.pop();
    }
}
