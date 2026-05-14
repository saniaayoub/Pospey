import { Platform } from 'react-native';
// 🔹 Direct import for Crashlytics
import crashlytics from '@react-native-firebase/crashlytics';

let Firebase = {};
let Messaging = {};
let Crashlytics = {};
let Analytics = {};

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  try {
    // 🔹 App
    const { getApp } = require('@react-native-firebase/app');
    Firebase.getApp = getApp;

    // 🔹 Messaging
    const RNMessaging = require('@react-native-firebase/messaging').default;
    const {
      getMessaging,
      setBackgroundMessageHandler,
      getToken,
      requestPermission,
      AuthorizationStatus,
    } = require('@react-native-firebase/messaging');

    Messaging.messaging = RNMessaging;
    Messaging.getMessaging = getMessaging;
    Messaging.setBackgroundMessageHandler = setBackgroundMessageHandler;
    Messaging.getToken = getToken;
    Messaging.requestPermission = requestPermission;
    Messaging.AuthorizationStatus = AuthorizationStatus;

    // 🔹 Crashlytics
    const { getCrashlytics, setUserId } = require('@react-native-firebase/crashlytics');
    Crashlytics.getCrashlytics = getCrashlytics;
    Crashlytics.setUserId = setUserId;
    Crashlytics.crashlytics = crashlytics; // 🔹 Direct imported instance

    // 🔹 Analytics
    const { getAnalytics, logScreenView } = require('@react-native-firebase/analytics');
    Analytics.getAnalytics = getAnalytics;
    Analytics.logScreenView = logScreenView;

  } catch (e) {
    console.warn('Firebase modules could not be loaded:', e);

    Firebase.getApp = () => null;

    Messaging.messaging = () => null;
    Messaging.getMessaging = () => null;
    Messaging.setBackgroundMessageHandler = () => {};
    Messaging.getToken = async () => null;
    Messaging.requestPermission = async () => null;
    Messaging.AuthorizationStatus = {};

    Crashlytics.getCrashlytics = () => null;
    Crashlytics.setUserId = () => {};
    Crashlytics.crashlytics = () => null;

    Analytics.getAnalytics = () => null;
    Analytics.logScreenView = () => {};
  }
} else {
  // 🔹 Stub for Windows
  Firebase.getApp = () => {
    console.warn('Firebase is not supported on Windows');
    return null;
  };

  Messaging.messaging = () => {
    console.warn('Firebase Messaging is not supported on Windows');
    return null;
  };
  Messaging.getMessaging = () => null;
  Messaging.setBackgroundMessageHandler = () => {};
  Messaging.getToken = async () => null;
  Messaging.requestPermission = async () => null;
  Messaging.AuthorizationStatus = {};

  Crashlytics.getCrashlytics = () => null;
  Crashlytics.setUserId = () => {};
  Crashlytics.crashlytics = () => null;

  Analytics.getAnalytics = () => null;
  Analytics.logScreenView = () => {};
}

export { Firebase, Messaging, Crashlytics, Analytics };
