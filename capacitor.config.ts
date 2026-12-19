import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.qvex.messenger',
  appName: 'QVEX Messenger',
  webDir: 'dist',
  backgroundColor: '#0c0d10',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0c0d10',
    allowMixedContent: true,
    captureInput: true,
  },
};

export default config;
