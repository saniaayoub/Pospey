import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Firebase,
  Messaging,
} from './src/components/CrossPlatformWrappers/FirebaseWrapper';
import * as Sentry from '@sentry/react-native';
import {useEffect} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  View,
  // SafeAreaView
} from 'react-native';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import {dev, environment} from './src/config/constants';
import i18n from './src/config/i18n';
import theme from './src/config/theme';
import {EnvironmentEnum} from './src/helper/enums';
import MainNavigation from './src/navigation';
import {persister, store} from './src/store/store';
import {SafeAreaView} from 'react-native-safe-area-context';

const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

// if (!__DEV__) {
Sentry.init({
  dsn:
    dev === EnvironmentEnum.Staging
      ? undefined
      : 'https://f7179035a91eddb0ef23695e21d29aad@o4505262753775616.ingest.us.sentry.io/4509428855341056',
  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Configure Session Replay
  replaysSessionSampleRate: environment === EnvironmentEnum.Staging ? 0 : 0.1,
  replaysOnErrorSampleRate: environment === EnvironmentEnum.Staging ? 0 : 1,
  integrations: [
    Sentry.mobileReplayIntegration({
      maskAllImages: false,
      maskAllVectors: false,
    }),
    navigationIntegration,
    Sentry.reactNativeTracingIntegration(),
  ],
  tracesSampleRate: environment === EnvironmentEnum.Staging ? 0 : 0.5,
  profilesSampleRate: environment === EnvironmentEnum.Staging ? 0 : 0.5,
  environment: environment,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});
// }

const app = Firebase.getApp();
const messaging = Messaging.getMessaging(app);

// Register the background handler
Messaging.setBackgroundMessageHandler(messaging, async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage);

  if (remoteMessage?.notification) {
  } else {
    let data = JSON.parse(remoteMessage?.data?.data);
    await AsyncStorage.setItem('staff_update', JSON.stringify(data));
  }
});

const App = (): JSX.Element => {
  useEffect(() => {
    const setupLanguage = async () => {
      const language = await AsyncStorage.getItem('language');
      if (language) {
        i18n.changeLanguage(language);
      }
    };

    setupLanguage();
  }, []);

  return (
    <Sentry.TouchEventBoundary>
      <Provider store={store}>
        <PersistGate persistor={persister} loading={null}>
          <SafeAreaView
            style={{flex: 1, backgroundColor: theme.colors.surface}}
            edges={['top', 'bottom']}>
            <StatusBar
              backgroundColor={theme.colors.surface}
              barStyle="dark-content"
              translucent={false}
            />
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.container}
              // keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0} // adjust offset for header/tabbar
            >
              <MainNavigation navigationIntegration={navigationIntegration} />
            </KeyboardAvoidingView>
          </SafeAreaView>
        </PersistGate>
      </Provider>
    </Sentry.TouchEventBoundary>
  );
};

export default Sentry.wrap(App);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
