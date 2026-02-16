import { Platform } from 'react-native';

let Share;

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  Share = require('react-native-share').default;
} else {
  // Stub for Windows (no-op implementation)
  Share = {
    open: async () => {
      console.warn('Share.open is not supported on Windows');
      return null;
    },
    shareSingle: async () => {
      console.warn('Share.shareSingle is not supported on Windows');
      return null;
    },
  };
}

export default Share;
