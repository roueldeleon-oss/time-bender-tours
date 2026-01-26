// Environment-based configuration

const configs = {
  development: {
    apiBaseUrl: 'http://localhost:3000',
    enableAnalytics: false,
    enableCrashReporting: false,
    enableDebugLogs: true
  },
  staging: {
    apiBaseUrl: 'https://staging-api.timebendertours.com',
    enableAnalytics: true,
    enableCrashReporting: true,
    enableDebugLogs: true
  },
  production: {
    apiBaseUrl: 'https://api.timebendertours.com',
    enableAnalytics: true,
    enableCrashReporting: true,
    enableDebugLogs: false
  }
};

// Detect environment
function getEnvironment() {
  // Check for explicit env variable
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_ENV) {
    return import.meta.env.VITE_APP_ENV;
  }
  
  // Detect from hostname
  const hostname = window.location.hostname;
  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    return 'development';
  }
  if (hostname.includes('staging')) {
    return 'staging';
  }
  return 'production';
}

const environment = getEnvironment();
const config = configs[environment];

export const AppConfig = {
  environment,
  ...config,
  
  // App metadata
  appName: 'Time Bender Tours',
  appVersion: '1.0.0',
  
  // API configuration
  apiTimeout: 30000,
  apiRetries: 3,
  
  // Feature flags
  features: {
    offlineMode: true,
    voiceInput: true,
    aiAssistant: true,
    socialSharing: true,
    pushNotifications: true
  },
  
  // Get full API URL
  getApiUrl: (endpoint) => {
    return `${config.apiBaseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  },
  
  // Log helper (only in dev/staging)
  log: (...args) => {
    if (config.enableDebugLogs) {
      console.log('[App]', ...args);
    }
  },
  
  // Error helper
  logError: (...args) => {
    console.error('[App Error]', ...args);
    
    // Send to crash reporting if enabled
    if (config.enableCrashReporting && window.Sentry) {
      window.Sentry.captureException(args[0]);
    }
  }
};

export default AppConfig;