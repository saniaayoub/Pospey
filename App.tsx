import {
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import {Provider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import {KeyboardAvoidingView} from 'react-native';
import {Colors} from 'react-native/Libraries/NewAppScreen';
import theme from './src/config/theme';
import MainNavigation from './src/navigation';
import {persister, store} from './src/store/store';
import {useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import ParentNoti from './src/NotificationService';
import i18n from './src/config/i18n';

const App = (): JSX.Element => {
  useEffect(() => {
    const setupLanguage = async () => {
      const language = await AsyncStorage.getItem('language');
      i18n.changeLanguage(language);
    };

    setupLanguage();
  }, []);

  useEffect(() => {
    messaging().setBackgroundMessageHandler(async remoteMsg => {
      console.log(remoteMsg, 'remote msg');
    });
    const unsubscribe = messaging().onMessage(async remoteMsg =>
      console.log(remoteMsg),
    );
    return unsubscribe;
  }, []);

  return (
    <Provider store={store}>
      <PersistGate persistor={persister} loading={null}>
        <SafeAreaView style={{flex: 1, backgroundColor: theme.colors.surface}}>
          <StatusBar
            backgroundColor={theme.colors.surface}
            barStyle="dark-content"
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}>
            <MainNavigation />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </PersistGate>
    </Provider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
