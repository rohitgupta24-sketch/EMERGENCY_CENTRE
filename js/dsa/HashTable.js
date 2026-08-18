/**
 * Hash Table with Separate Chaining Collision Resolution
 * Used for:
 * - O(1) Ambulance Fleet lookup by Unit CallSign (e.g. "MED-104", "ALS-12")
 * - Fast spatial indexing & incident retrieval
 * - Demonstrating hashing algorithm (djb2 hash variant), bucket distribution, and load factor
 */
export class HashTable {
    constructor(initialCapacity = 16) {
        this.capacity = initialCapacity;
        this.buckets = new Array(this.capacity).fill(null).map(() => []);
        this.count = 0;
        this.loadFactorThreshold = 0.75;
    }

    _hash(key) {
        let hash = 5381;
        const str = String(key);
        for (let i = 0; i < str.length; i++) {
            hash = (hash * 33) ^ str.charCodeAt(i);
        }
        return Math.abs(hash) % this.capacity;
    }

    set(key, value) {
        const index = this._hash(key);
        const bucket = this.buckets[index];

        for (let i = 0; i < bucket.length; i++) {
            if (bucket[i].key === key) {
                bucket[i].value = value;
                return;
            }
        }

        bucket.push({ key, value });
        this.count++;

        if (this.count / this.capacity > this.loadFactorThreshold) {
            this._resize(this.capacity * 2);
        }
    }

    get(key) {
        const index = this._hash(key);
        const bucket = this.buckets[index];
        for (let i = 0; i < bucket.length; i++) {
            if (bucket[i].key === key) {
                return bucket[i].value;
            }
        }
        return undefined;
    }

    has(key) {
        return this.get(key) !== undefined;
    }

    delete(key) {
        const index = this._hash(key);
        const bucket = this.buckets[index];
        for (let i = 0; i < bucket.length; i++) {
            if (bucket[i].key === key) {
                const removed = bucket.splice(i, 1)[0];
                this.count--;
                return removed.value;
            }
        }
        return undefined;
    }

    keys() {
        const keysArr = [];
        for (const bucket of this.buckets) {
            for (const item of bucket) {
                keysArr.push(item.key);
            }
        }
        return keysArr;
    }

    values() {
        const valuesArr = [];
        for (const bucket of this.buckets) {
            for (const item of bucket) {
                valuesArr.push(item.value);
            }
        }
        return valuesArr;
    }

    entries() {
        const entriesArr = [];
        for (const bucket of this.buckets) {
            for (const item of bucket) {
                entriesArr.push([item.key, item.value]);
            }
        }
        return entriesArr;
    }

    getBucketInspection() {
        return this.buckets.map((bucket, index) => ({
            bucketIndex: index,
            itemCount: bucket.length,
            items: bucket.map(item => ({ key: item.key, summary: item.value?.callSign || item.key }))
        }));
    }

    getStats() {
        return {
            totalItems: this.count,
            capacity: this.capacity,
            loadFactor: (this.count / this.capacity).toFixed(2),
            nonEmptyBuckets: this.buckets.filter(b => b.length > 0).length
        };
    }

    _resize(newCapacity) {
        const oldBuckets = this.buckets;
        this.capacity = newCapacity;
        this.buckets = new Array(this.capacity).fill(null).map(() => []);
        this.count = 0;

        for (const bucket of oldBuckets) {
            for (const { key, value } of bucket) {
                this.set(key, value);
            }
        }
    }
}
