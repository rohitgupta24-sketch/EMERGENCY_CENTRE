/**
 * Circular Ring Buffer (Array-backed Fixed-Capacity FIFO)
 * Used for:
 * - Real-time vehicle GPS telemetry streaming
 * - High-speed sliding-window analytics (Rolling Average Response Times, Speed telemetries)
 * - Zero-allocation bounded memory buffer
 */
export class CircularBuffer {
    constructor(capacity = 50) {
        this.capacity = capacity;
        this.buffer = new Array(capacity);
        this.head = 0; // write pointer
        this.tail = 0; // read pointer
        this.count = 0;
    }

    push(item) {
        this.buffer[this.head] = {
            ...item,
            bufferedAt: Date.now()
        };
        this.head = (this.head + 1) % this.capacity;

        if (this.count < this.capacity) {
            this.count++;
        } else {
            this.tail = (this.tail + 1) % this.capacity; // Overwrite oldest
        }
    }

    toArray() {
        const result = [];
        let idx = this.tail;
        for (let i = 0; i < this.count; i++) {
            result.push(this.buffer[idx]);
            idx = (idx + 1) % this.capacity;
        }
        return result;
    }

    getLatest(k = 10) {
        const all = this.toArray();
        return all.slice(-k).reverse();
    }

    getMovingAverage(property) {
        if (this.count === 0) return 0;
        const all = this.toArray();
        const sum = all.reduce((acc, curr) => acc + (Number(curr[property]) || 0), 0);
        return (sum / this.count).toFixed(1);
    }

    get size() {
        return this.count;
    }

    clear() {
        this.buffer = new Array(this.capacity);
        this.head = 0;
        this.tail = 0;
        this.count = 0;
    }
}
