import {Platform} from 'react-native';

let KeychainWrapper;

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  const Keychain = require('react-native-keychain');

  KeychainWrapper = {
    async getCredentials() {
      try {
        const credentials = await Keychain.getGenericPassword();
        return credentials;
      } catch {
        return null;
      }
    },

    async saveCredentials(data) {
      try {
        const value = JSON.stringify(data);
        await Keychain.setGenericPassword('user', value);
        return true; // ✅ save succeeded
      } catch {
        return false; // ❌ save failed
      }
    },

    async resetCredentials() {
      try {
        await Keychain.resetGenericPassword();
      } catch {}
    },
  };
} else {
  // Windows stub
  KeychainWrapper = {
    async getCredentials() {
      console.log('Keychain not supported on Windows');
      return null;
    },

    async saveCredentials() {
      console.log('Keychain not supported on Windows');
      return false;
    },

    async resetCredentials() {
      console.log('Keychain not supported on Windows');
    },
  };
}

export default KeychainWrapper;
