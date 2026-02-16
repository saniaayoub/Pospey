// This file exists only to satisfy TypeScript.
// Metro will replace it at runtime with the platform-specific version.

import { Platform } from 'react-native';

let CrossPlatformBlurView: any;

if (Platform.OS === 'android') {
  CrossPlatformBlurView = require('./CrossPlatformBlurView.android').default;
} else if (Platform.OS === 'ios') {
  CrossPlatformBlurView = require('./CrossPlatformBlurView.ios').default;
} else {
  CrossPlatformBlurView = require('./CrossPlatformBlurView.windows').default;
}

export default CrossPlatformBlurView;
