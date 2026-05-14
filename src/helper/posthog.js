import PostHog from 'posthog-react-native';
import {PostHogProvider} from 'posthog-react-native';
import {environment} from '../config/constants';
import {EnvironmentEnum} from './enums';
import { Platform } from 'react-native';

export const PostHogProviderWrapper = ({children}) => {
  if (environment === EnvironmentEnum.Production && Platform.OS != 'windows') {
    const posthog = new PostHog(
      'phc_V2rLVRgLF7mo8eGaHij8TsK1b71ww8urYoy7zn4ogfs',
      {
        // usually 'https://us.i.posthog.com' or 'https://eu.i.posthog.com'
        host: 'https://us.i.posthog.com', // host is optional if you use https://us.i.posthog.com
        enableSessionReplay: true,
        sessionReplayConfig: {maskAllImages: false},
      },
    );

    return (
      <PostHogProvider
        client={posthog}
        autocapture={{
          captureTouches: true,
          captureLifecycleEvents: true,
          captureScreens: true,
          noCaptureProp: 'ph-no-capture',
        }}>
        {children}
      </PostHogProvider>
    );
  }

  // Return children directly if in development mode
  return children;
};
