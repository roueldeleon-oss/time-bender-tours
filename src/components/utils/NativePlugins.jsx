// Native plugin wrappers with web fallbacks

// Camera Plugin
export const Camera = {
  async takePicture(options = {}) {
    if (window.Capacitor?.Plugins?.Camera) {
      try {
        const photo = await window.Capacitor.Plugins.Camera.getPhoto({
          quality: options.quality || 90,
          allowEditing: options.allowEditing || false,
          resultType: 'Uri',
          source: 'Camera'
        });
        return { success: true, uri: photo.webPath || photo.path };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
    
    // Web fallback
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          const uri = URL.createObjectURL(file);
          resolve({ success: true, uri, file });
        } else {
          resolve({ success: false, error: 'No photo selected' });
        }
      };
      input.click();
    });
  },

  async pickFromGallery(options = {}) {
    if (window.Capacitor?.Plugins?.Camera) {
      try {
        const photo = await window.Capacitor.Plugins.Camera.getPhoto({
          quality: options.quality || 90,
          allowEditing: options.allowEditing || false,
          resultType: 'Uri',
          source: 'Photos'
        });
        return { success: true, uri: photo.webPath || photo.path };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
    
    // Web fallback
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          const uri = URL.createObjectURL(file);
          resolve({ success: true, uri, file });
        } else {
          resolve({ success: false, error: 'No photo selected' });
        }
      };
      input.click();
    });
  }
};

// Geolocation Plugin
export const Geolocation = {
  async getCurrentPosition(options = {}) {
    if (window.Capacitor?.Plugins?.Geolocation) {
      try {
        const position = await window.Capacitor.Plugins.Geolocation.getCurrentPosition({
          enableHighAccuracy: options.enableHighAccuracy !== false,
          timeout: options.timeout || 10000,
          maximumAge: options.maximumAge || 0
        });
        return {
          success: true,
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            heading: position.coords.heading,
            speed: position.coords.speed
          },
          timestamp: position.timestamp
        };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }

    // Web fallback
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ success: false, error: 'Geolocation not supported' });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            success: true,
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            },
            timestamp: position.timestamp
          });
        },
        (error) => {
          resolve({ success: false, error: error.message });
        },
        options
      );
    });
  },

  async watchPosition(callback, options = {}) {
    if (window.Capacitor?.Plugins?.Geolocation) {
      const watchId = await window.Capacitor.Plugins.Geolocation.watchPosition(
        options,
        (position) => callback({ success: true, coords: position.coords })
      );
      return watchId;
    }

    // Web fallback
    return navigator.geolocation.watchPosition(
      (position) => callback({ success: true, coords: position.coords }),
      (error) => callback({ success: false, error: error.message }),
      options
    );
  },

  clearWatch(watchId) {
    if (window.Capacitor?.Plugins?.Geolocation) {
      window.Capacitor.Plugins.Geolocation.clearWatch({ id: watchId });
    } else {
      navigator.geolocation.clearWatch(watchId);
    }
  }
};

// Push Notifications Plugin
export const PushNotifications = {
  async requestPermission() {
    if (window.Capacitor?.Plugins?.PushNotifications) {
      try {
        const result = await window.Capacitor.Plugins.PushNotifications.requestPermissions();
        return { success: true, granted: result.receive === 'granted' };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
    
    // Web fallback
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        return { success: true, granted: permission === 'granted' };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
    
    return { success: false, error: 'Notifications not supported' };
  },

  async register() {
    if (window.Capacitor?.Plugins?.PushNotifications) {
      try {
        await window.Capacitor.Plugins.PushNotifications.register();
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }
    return { success: false, error: 'Native push not available' };
  },

  addListener(eventName, callback) {
    if (window.Capacitor?.Plugins?.PushNotifications) {
      return window.Capacitor.Plugins.PushNotifications.addListener(eventName, callback);
    }
    return { remove: () => {} };
  }
};

// App Plugin (state, version, etc)
export const App = {
  async getInfo() {
    if (window.Capacitor?.Plugins?.App) {
      return await window.Capacitor.Plugins.App.getInfo();
    }
    return {
      name: 'Time Bender Tours',
      version: '1.0.0',
      build: '1'
    };
  },

  async exitApp() {
    if (window.Capacitor?.Plugins?.App) {
      await window.Capacitor.Plugins.App.exitApp();
    }
  },

  addListener(eventName, callback) {
    if (window.Capacitor?.Plugins?.App) {
      return window.Capacitor.Plugins.App.addListener(eventName, callback);
    }
    return { remove: () => {} };
  }
};

// Share Plugin
export const Share = {
  async share(options) {
    if (window.Capacitor?.Plugins?.Share) {
      try {
        await window.Capacitor.Plugins.Share.share({
          title: options.title,
          text: options.text,
          url: options.url,
          dialogTitle: options.dialogTitle || 'Share'
        });
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }

    // Web fallback
    if (navigator.share) {
      try {
        await navigator.share(options);
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    }

    return { success: false, error: 'Share not supported' };
  }
};

// Haptics Plugin
export const Haptics = {
  async impact(style = 'medium') {
    if (window.Capacitor?.Plugins?.Haptics) {
      try {
        await window.Capacitor.Plugins.Haptics.impact({ style });
      } catch (error) {
        console.warn('Haptics not available:', error);
      }
    }
  },

  async notification(type = 'success') {
    if (window.Capacitor?.Plugins?.Haptics) {
      try {
        await window.Capacitor.Plugins.Haptics.notification({ type });
      } catch (error) {
        console.warn('Haptics not available:', error);
      }
    }
  }
};

// Platform Detection
export const Platform = {
  isNative: () => window.Capacitor?.isNativePlatform() || false,
  isIOS: () => window.Capacitor?.getPlatform() === 'ios',
  isAndroid: () => window.Capacitor?.getPlatform() === 'android',
  isWeb: () => window.Capacitor?.getPlatform() === 'web' || !window.Capacitor,
  getPlatform: () => window.Capacitor?.getPlatform() || 'web'
};