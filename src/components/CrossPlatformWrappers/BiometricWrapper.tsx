import {Platform} from 'react-native';

let Biometrics;

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  const {
    default: ReactNativeBiometrics,
    BiometryTypes,
  } = require('react-native-biometrics');

  const rnBiometrics = new ReactNativeBiometrics();

  Biometrics = {
    async isAvailable() {
      try {
        const {available, biometryType} =
          await rnBiometrics.isSensorAvailable();

        return {
          available,
          type: biometryType,
          BiometryTypes, // expose types
        };
      } catch (e) {
        return {available: false, type: null};
      }
    },

    async authenticate() {
      try {
        const result = await rnBiometrics.simplePrompt({
          promptMessage: 'Authenticate',
          cancelButtonText: 'Cancel',
        });

        return result.success;
      } catch {
        return false;
      }
    },
  };
} else {
  // Windows stub
  Biometrics = {
    async isAvailable() {
      console.log('Biometrics not supported on Windows');
      return {available: false, type: null};
    },

    async authenticate() {
      console.log('Biometric authentication not supported on Windows');
      return false;
    },
  };
}

export default Biometrics;
