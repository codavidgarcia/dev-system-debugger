/**
 * Client-side Application Configuration
 * Uses Vite environment variables (import.meta.env)
 */

export const config = {
    // API Configuration
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001',

    // Application Info
    appName: import.meta.env.VITE_APP_NAME || 'DevContext Pro',
    version: import.meta.env.VITE_APP_VERSION || '2.0.0',

    // Environment
    isDev: import.meta.env.DEV,
    isProd: import.meta.env.PROD,

    // Features
    telemetryEnabled: import.meta.env.VITE_TELEMETRY_ENABLED === 'true',
};
