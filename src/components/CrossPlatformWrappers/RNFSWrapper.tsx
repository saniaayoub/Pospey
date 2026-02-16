import { Platform } from 'react-native';

let RNFS = null;
if (Platform.OS === 'android' || Platform.OS === 'ios') {
  RNFS = require('react-native-fs');
} else {
  RNFS = {
    readFile: async () => {
      console.warn('RNFS.readFile is not supported on Windows');
      return '';
    },
    writeFile: async () => {
      console.warn('RNFS.writeFile is not supported on Windows');
    },
    exists: async () => false,
  };
}

export default RNFS;
