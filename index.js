/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

import './src/config/i18n';
import {Crashlytics} from './src/components/CrossPlatformWrappers/FirebaseWrapper';
import {Buffer} from 'buffer';

if (typeof global.Buffer === 'undefined') {
  global.Buffer = Buffer;
}
// Set up global error handler for JavaScript errors
const defaultHandler = ErrorUtils.getGlobalHandler();

ErrorUtils.setGlobalHandler((error, isFatal) => {
  // Log the error to Crashlytics
  Crashlytics?.crashlytics()?.recordError(error);

  // Optionally log if it's a fatal error or not
  Crashlytics?.crashlytics()?.log(
    isFatal ? 'Fatal JS error' : 'Non‑fatal JS error',
  );

  // Call the default handler to ensure the app continues to work
  defaultHandler(error, isFatal);
});

globalThis.addEventListener?.('unhandledrejection', event => {
  const error =
    event.reason instanceof Error
      ? event.reason
      : new Error(JSON.stringify(event.reason));

  Crashlytics?.crashlytics()?.recordError(error);
  Crashlytics?.crashlytics()?.log('Unhandled Promise Rejection');
});

// Check if app was launched in the background and conditionally render null if so
function HeadlessCheck({isHeadless}) {
  if (isHeadless) {
    // App has been launched in the background by iOS, ignore
    return null;
  }

  // // Render the app component on foreground launch
  return <App />;
}
AppRegistry.registerComponent(appName, () => HeadlessCheck);
