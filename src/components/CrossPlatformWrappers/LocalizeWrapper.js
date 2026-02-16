import {Platform} from 'react-native';

let Localize = {};

if (Platform.OS === 'android' || Platform.OS === 'ios') {
  try {
    const RNLocalize = require('react-native-localize');

    Localize.getCountry = () => RNLocalize.getCountry?.() ?? null;
    Localize.getLocales = () =>
      RNLocalize.getLocales?.() ?? [
        {languageTag: 'en-US', countryCode: 'US', isRTL: false},
      ];
    Localize.getTimeZone = () => RNLocalize.getTimeZone?.() ?? 'Asia/Karachi';
  } catch (e) {
    console.warn('react-native-localize could not be loaded:', e);

    Localize.getCountry = () => null;
    Localize.getLocales = () => [
      {languageTag: 'en-US', countryCode: 'US', isRTL: false},
    ];
    Localize.getTimeZone = () => 'Asia/Karachi';
  }
} else {
  // 🔹 Stub for Windows and unsupported platforms
  Localize.getCountry = () => {
    console.warn('react-native-localize is not supported on this platform');
    return null;
  };

  Localize.getLocales = () => {
    console.warn('react-native-localize is not supported on this platform');
    return [{languageTag: 'en-US', countryCode: 'US', isRTL: false}];
  };

  Localize.getTimeZone = () => {
    console.warn('react-native-localize is not supported on this platform');
    return 'Asia/Karachi';
  };
}

export {Localize};
