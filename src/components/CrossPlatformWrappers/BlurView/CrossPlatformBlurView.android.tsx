// CrossPlatformBlurView.ios.tsx OR .android.tsx
import React from 'react';
import { BlurView } from '@react-native-community/blur';

const CrossPlatformBlurView = (props: any) => {
  return <BlurView {...props}>{props.children}</BlurView>;
};

export default CrossPlatformBlurView;
