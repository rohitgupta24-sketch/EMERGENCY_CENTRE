/**
 * LIFO Stack for Dispatch Action History & Undo Rollback System
 * Used for:
 * - Tracking every dispatch, reroute, and unit recall
 * - Instant Undo/Rollback of mistaken emergency dispatches
 * - Audit logging with O(1) Push and Pop operations
 */
export class Stack {
    constructor(maxCapacity = 100) {
        this.items = [];
        this.maxCapacity = maxCapacity;
    }

    push(action) {
        if (this.items.length >= this.maxCapacity) {
            this.items.shift(); // Evict oldest
        }
        const entry = {
            id: 'ACT-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random()*100),
            timestamp: new Date().toLocaleTimeString(),
            isoTime: new Date().toISOString(),
            ...action
        };
        this.items.push(entry);
        return entry;
    }

    pop() {
        if (this.isEmpty()) return null;
        return this.items.pop();
    }

    peek() {
        if (this.isEmpty()) return null;
        return this.items[this.items.length - 1];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    get size() {
        return this.items.length;
    }

    clear() {
        this.items = [];
    }

    toArray() {
        // Return latest first (top of stack)
        return [...this.items].reverse();
    }
}
