import { Platform } from 'react-native';

let Sound;

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  Sound = require('react-native-sound');
} else {
  // Dummy fallback for Windows
  Sound = class {
    constructor() {}
    play() {}
    release() {}
  };
  Sound.setCategory = () => {};
  Sound.enableInSilenceMode = () => {};
}

export default Sound;