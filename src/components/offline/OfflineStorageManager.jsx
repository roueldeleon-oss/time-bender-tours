const STORAGE_KEY_PREFIX = 'offline_package_';
const INDEX_KEY = 'offline_packages_index';

class OfflineStorageManager {
  constructor() {
    this.isCapacitorAvailable = false;
    this.checkCapacitor();
  }

  async checkCapacitor() {
    try {
      // Check if Capacitor is available
      if (window.Capacitor) {
        const { Filesystem } = await import('@capacitor/filesystem');
        this.Filesystem = Filesystem;
        this.isCapacitorAvailable = true;
      }
    } catch (error) {
      this.isCapacitorAvailable = false;
    }
  }

  async savePackage(packageId, data) {
    try {
      const jsonData = JSON.stringify(data);
      
      if (this.isCapacitorAvailable && this.Filesystem) {
        // Use Capacitor Filesystem for mobile
        await this.Filesystem.writeFile({
          path: `${packageId}.json`,
          data: jsonData,
          directory: 'DATA',
          encoding: 'utf8'
        });
      } else {
        // Use localStorage for web
        localStorage.setItem(STORAGE_KEY_PREFIX + packageId, jsonData);
      }

      // Update package index
      const packages = await this.getPackageList();
      if (!packages.includes(packageId)) {
        packages.push(packageId);
        await this.updatePackageList(packages);
      }

      return true;
    } catch (error) {
      console.error('Error saving package:', error);
      throw error;
    }
  }

  async getPackage(packageId) {
    try {
      if (this.isCapacitorAvailable && this.Filesystem) {
        const result = await this.Filesystem.readFile({
          path: `${packageId}.json`,
          directory: 'DATA',
          encoding: 'utf8'
        });
        return JSON.parse(result.data);
      } else {
        const data = localStorage.getItem(STORAGE_KEY_PREFIX + packageId);
        return data ? JSON.parse(data) : null;
      }
    } catch (error) {
      console.error('Error reading package:', error);
      return null;
    }
  }

  async deletePackage(packageId) {
    try {
      if (this.isCapacitorAvailable && this.Filesystem) {
        await this.Filesystem.deleteFile({
          path: `${packageId}.json`,
          directory: 'DATA'
        });
      } else {
        localStorage.removeItem(STORAGE_KEY_PREFIX + packageId);
      }

      // Update package index
      const packages = await this.getPackageList();
      const updatedPackages = packages.filter(id => id !== packageId);
      await this.updatePackageList(updatedPackages);

      return true;
    } catch (error) {
      console.error('Error deleting package:', error);
      throw error;
    }
  }

  async getPackageList() {
    try {
      if (this.isCapacitorAvailable && this.Filesystem) {
        const result = await this.Filesystem.readFile({
          path: 'index.json',
          directory: 'DATA',
          encoding: 'utf8'
        });
        return JSON.parse(result.data);
      } else {
        const data = localStorage.getItem(INDEX_KEY);
        return data ? JSON.parse(data) : [];
      }
    } catch (error) {
      return [];
    }
  }

  async updatePackageList(packages) {
    if (this.isCapacitorAvailable && this.Filesystem) {
      await this.Filesystem.writeFile({
        path: 'index.json',
        data: JSON.stringify(packages),
        directory: 'DATA',
        encoding: 'utf8'
      });
    } else {
      localStorage.setItem(INDEX_KEY, JSON.stringify(packages));
    }
  }

  async getStorageInfo() {
    try {
      const packages = await this.getPackageList();
      let totalSize = 0;

      for (const packageId of packages) {
        try {
          if (this.isCapacitorAvailable && this.Filesystem) {
            const stat = await this.Filesystem.stat({
              path: `${packageId}.json`,
              directory: 'DATA'
            });
            totalSize += stat.size || 0;
          } else {
            const data = localStorage.getItem(STORAGE_KEY_PREFIX + packageId);
            totalSize += data ? data.length : 0;
          }
        } catch (error) {
          console.log('Error getting size for package:', packageId);
        }
      }

      return {
        packageCount: packages.length,
        totalSizeBytes: totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2)
      };
    } catch (error) {
      return { packageCount: 0, totalSizeBytes: 0, totalSizeMB: 0 };
    }
  }

  async clearAllPackages() {
    const packages = await this.getPackageList();
    for (const packageId of packages) {
      await this.deletePackage(packageId);
    }
  }
}

export default new OfflineStorageManager();