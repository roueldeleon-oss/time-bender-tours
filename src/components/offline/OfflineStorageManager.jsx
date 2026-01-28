import { Filesystem, Directory } from '@capacitor/filesystem';

const OFFLINE_DIR = 'offline-packages';

class OfflineStorageManager {
  async initialize() {
    try {
      await Filesystem.mkdir({
        path: OFFLINE_DIR,
        directory: Directory.Data,
        recursive: true
      });
    } catch (error) {
      console.log('Directory already exists or error:', error);
    }
  }

  async savePackage(packageId, data) {
    try {
      await this.initialize();
      const jsonData = JSON.stringify(data);
      
      await Filesystem.writeFile({
        path: `${OFFLINE_DIR}/${packageId}.json`,
        data: jsonData,
        directory: Directory.Data,
        encoding: 'utf8'
      });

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
      const result = await Filesystem.readFile({
        path: `${OFFLINE_DIR}/${packageId}.json`,
        directory: Directory.Data,
        encoding: 'utf8'
      });
      return JSON.parse(result.data);
    } catch (error) {
      console.error('Error reading package:', error);
      return null;
    }
  }

  async deletePackage(packageId) {
    try {
      await Filesystem.deleteFile({
        path: `${OFFLINE_DIR}/${packageId}.json`,
        directory: Directory.Data
      });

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
      const result = await Filesystem.readFile({
        path: `${OFFLINE_DIR}/index.json`,
        directory: Directory.Data,
        encoding: 'utf8'
      });
      return JSON.parse(result.data);
    } catch (error) {
      return [];
    }
  }

  async updatePackageList(packages) {
    await Filesystem.writeFile({
      path: `${OFFLINE_DIR}/index.json`,
      data: JSON.stringify(packages),
      directory: Directory.Data,
      encoding: 'utf8'
    });
  }

  async getStorageInfo() {
    try {
      const packages = await this.getPackageList();
      let totalSize = 0;

      for (const packageId of packages) {
        try {
          const stat = await Filesystem.stat({
            path: `${OFFLINE_DIR}/${packageId}.json`,
            directory: Directory.Data
          });
          totalSize += stat.size || 0;
        } catch (error) {
          console.log('Error getting stat for package:', packageId);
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