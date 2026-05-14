module.exports = {
  assets: ['./src/assets/fonts/'],
  dependencies: {
    'react-native-windows-thermal-printer': {
      platforms: {
        android: null, // 👈 disables Android linking,
        ios: null, // 👈 disables ios linking,
      },
    },
    'react-native-otp-verify': {
      platforms: {
        ios: null, // 👈 disables ios linking,
      },
    },
    'react-native-file-viewer': {
      platforms: {
        windows: null, // 👈 disables Windows linking
      },
    },
    'react-native-share': {
      platforms: {
        windows: null, // 👈 disables Windows linking
      },
    },
    'react-native-sound': {
      platforms: {
        windows: null, // 👈 disables Windows linking
      },
    },
    '@react-native-community/blur': {
      platforms: {
        windows: null, // ⬅️ disables Windows linking & resolution
      },
    },
    'react-native-bootsplash': {
      platforms: {
        windows: null, // ⬅️ disables Windows linking & resolution
      },
    },
    'react-native-biometrics': {
      platforms: {
        windows: null, // ⬅️ disables Windows linking & resolution
      },
    },
    'react-native-keychain': {
      platforms: {
        windows: null, // ⬅️ disables Windows linking & resolution
      },
    },
  },
  hermes: {
    enableHermesIntl: true,
  },
};
