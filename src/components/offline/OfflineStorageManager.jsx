const DB_NAME = 'TimeBenderOfflineStorage';
const DB_VERSION = 1;
const STORE_NAME = 'offlinePackages';

class OfflineStorageManager {
  constructor() {
    this.db = null;
  }

  async initialize() {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
    });
  }

  async savePackage(packageId, data) {
    try {
      const db = await this.initialize();
      const packageData = {
        id: packageId,
        data: data,
        savedAt: new Date().toISOString()
      };

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(packageData);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error saving package:', error);
      throw error;
    }
  }

  async getPackage(packageId) {
    try {
      const db = await this.initialize();

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(packageId);

        request.onsuccess = () => {
          const result = request.result;
          resolve(result ? result.data : null);
        };
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error reading package:', error);
      return null;
    }
  }

  async deletePackage(packageId) {
    try {
      const db = await this.initialize();

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(packageId);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error deleting package:', error);
      throw error;
    }
  }

  async getPackageList() {
    try {
      const db = await this.initialize();

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAllKeys();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      return [];
    }
  }

  async getStorageInfo() {
    try {
      const db = await this.initialize();

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onsuccess = () => {
          const packages = request.result || [];
          let totalSize = 0;

          packages.forEach(pkg => {
            const jsonString = JSON.stringify(pkg);
            totalSize += new Blob([jsonString]).size;
          });

          resolve({
            packageCount: packages.length,
            totalSizeBytes: totalSize,
            totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2)
          });
        };
        request.onerror = () => {
          resolve({ packageCount: 0, totalSizeBytes: 0, totalSizeMB: 0 });
        };
      });
    } catch (error) {
      return { packageCount: 0, totalSizeBytes: 0, totalSizeMB: 0 };
    }
  }

  async clearAllPackages() {
    try {
      const db = await this.initialize();

      return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      console.error('Error clearing packages:', error);
      throw error;
    }
  }
}

export default new OfflineStorageManager();