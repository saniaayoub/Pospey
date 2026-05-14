import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, Platform} from 'react-native';
import Toast from 'react-native-toast-message';
import BarcodeScanner from '../components/BarcodeScan';
import BillBarcodeScanner from '../components/BillScanner';
import {
  Analytics,
  Firebase,
  Messaging,
} from '../components/CrossPlatformWrappers/FirebaseWrapper';
import Loader from '../components/Loader';
import {PostHogProviderWrapper} from '../helper/posthog';
import ParentNoti from '../NotificationService';
import UpdateVersion from '../screens/App/Home/UpdateVersion';
import InviteLink from '../screens/App/InviteLink';
import QuickBill from '../screens/App/QuickBill';
import Animation from '../screens/Auth/LottieSplash';
import {setClearData3} from '../store/Customers';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {
  setAccessToken,
  setClearData,
  setNotificationData,
  setNotificationDot,
  setStartedAlready,
  setUserData,
  updateLogin,
} from '../store/onBoarding';
import {setClearData2} from '../store/Orders';
import {setClearData1} from '../store/Products';
import AuthStack from './AuthStack';
import HomeTabs from './BottomTabs';
import {setClearData4} from '../store/Profile';
import {UserRoles} from '../helper/enums';
import Subscription from '../screens/App/Subscription';
import {authenticateWithBiometrics} from '../helper/functions';
import KeychainWrapper from '../components/CrossPlatformWrappers/KeychainWrapper';
let RNBootSplash;
if (Platform.OS === 'android' || Platform.OS === 'ios') {
  RNBootSplash = require('react-native-bootsplash').default;
}

const MainStack = createStackNavigator();

const analytics = Analytics.getAnalytics(Firebase.getApp());
export const navigationRef = createNavigationContainerRef();

const MainNavigation = ({navigationIntegration}) => {
  const dispatch = useAppDispatch();

  const {
    startedAlready,
    loading,
    success,
    accessToken,
    error,
    userData,
    isWaitListVerified,
    subscribed,
    showVersion,
    fcmToken,
  } = useAppSelector(state => state.onBoarding);
  const noti = ParentNoti();
  const {ploading, psuccess, perror} = useAppSelector(state => state.Products);
  const {prloading, prsuccess, prerror} = useAppSelector(
    state => state.Profile,
  );

  const {oloading, osuccess, oerror} = useAppSelector(state => state.Orders);
  const {cloading, csuccess, cerror} = useAppSelector(state => state.Customers);

  const routeNameRef = useRef();
  const [isSplashVisible, setSplashVisible] = useState(true);
  const [reRender, setRerender] = useState(true);
  const [message, setMessage] = useState(null);
  const [lang, setLang] = useState(
    userData?.profileSettings?.userDetail?.language?.languageSymbol?.trim(),
  );
  const appState = useRef(AppState.currentState);

  // useEffect(() => {
  //   if (!accessToken) {
  //     // KeychainWrapper.resetCredentials();
  //     checkCredentialsExist();
  //   }
  // }, []);

  const restoreSession = async session => {
    const success = await authenticateWithBiometrics();
    if (success) {
      dispatch(setAccessToken(session.accessToken));
      dispatch(setUserData(session));
    }
  };

  const checkCredentialsExist = async () => {
    const credentials = await KeychainWrapper.getCredentials();

    if (credentials?.password) {
      try {
        const session = JSON.parse(credentials.password);
        if (session?.accessToken) {
          restoreSession(session);
        }
      } catch {
        console.log('Invalid keychain data');
      }
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async nextAppState => {
        // Detect when app goes to background or comes back
        if (
          appState.current.match(/active/) &&
          nextAppState.match(/background|inactive/)
        ) {
          await AsyncStorage.removeItem('staff_update');
        }

        if (
          appState.current.match(/background|inactive/) &&
          nextAppState === 'active'
        ) {
          if (userData) {
            try {
              const stored = await AsyncStorage.getItem('staff_update');

              if (stored) {
                const parsed = JSON.parse(stored);
                if (
                  parsed?.Staff &&
                  parsed?.Staff?.UserDetailId === userData?.userDetailId
                ) {
                  dispatch(updateLogin({newDeviceToken: fcmToken})).then(
                    res => {
                      if (res?.error?.message !== 'Rejected') {
                        dispatch(setUserData(res?.payload?.body));
                        dispatch(
                          setAccessToken(res?.payload?.body?.accessToken),
                        );
                      }
                    },
                  );
                }
              }
            } catch (e) {
              console.log('Error loading staff update:', e);
            }
          }
        }

        appState.current = nextAppState;
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const checkStarted = async () => {
    const t = await AsyncStorage.getItem('opened');
    dispatch(setStartedAlready(t == 'true' ? true : false));
  };

  useEffect(() => {
    if (userData) {
      setLang(
        userData?.profileSettings?.userDetail?.language?.languageSymbol?.trim(),
      );
    }
  }, [userData]);

  useEffect(() => {
    setRerender(false);
    setTimeout(() => {
      setRerender(true);
    }, 100);
  }, [lang]);

  useEffect(() => {
    // if (accessToken) {
    //   setTimeout(() => {
    noti.requestUserPermission();
    noti.checkNotPer();
    if (userData) {
      notificationService();
    }
    //   }, 1000);
    // }
  }, [
    // accessToken,
    userData?.userDetailId,
  ]);

  const showNotification = msg => {
    try {
      let title = msg?.NotificationTitle ?? msg?.Title;
      let message = msg?.ToastMessage ?? msg?.Notification;

      let text1 = lang === 'ur' ? title?.ur : title?.en;
      let text2 = lang === 'ur' ? message?.ur : message?.en;
      if (msg?.IsSuccess) {
        Toast.show({
          type: 'success',
          text1: text1,
          text2: text2,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: text1,
          text2: text2,
        });
      }
    } catch (error) {
      console.log(error, 'er');
    }
  };

  useEffect(() => {
    if (message) {
      showNotification(message);
      setMessage(null);
    }
  }, [message]);

  function getCurrentRouteName() {
    if (navigationRef.isReady()) {
      return navigationRef.getCurrentRoute()?.name;
    }
    return null;
  }

  const notificationService = () => {
    const unsubscribeOnNotificationOpened =
      Messaging.messaging()?.onNotificationOpenedApp(remoteMessage => {
        console.log(
          'Notification caused app to open from background state:',
          remoteMessage.notification,
        );
      });

    const unsubscribeOnMessage = Messaging.messaging()?.onMessage(
      async remoteMessage => {
        try {
          if (remoteMessage?.notification) {
            let msg = JSON.parse(remoteMessage?.data?.msg);
            setMessage(msg);

            let screenName = getCurrentRouteName();

            if (screenName === 'Notification') {
              const convertedData1 = {
                notificationId: 0, // or any generated ID
                shopId: null,
                userId: null,
                role: 'SuperUser',
                message: remoteMessage?.data?.msg,
                active: true,
                createdBy: 'system', // or any default
                createdDate: Date.now(), // converts millis to ISO string
              };

              dispatch(setNotificationData(convertedData1));
            }
            dispatch(setNotificationDot(true));
          } else {
            let data = JSON.parse(remoteMessage?.data?.data);
            if (
              data?.Staff &&
              data?.Staff?.UserDetailId === userData?.userDetailId
            ) {
              dispatch(updateLogin({newDeviceToken: fcmToken})).then(res => {
                if (res?.error?.message !== 'Rejected') {
                  dispatch(setUserData(res?.payload?.body));
                  dispatch(setAccessToken(res?.payload?.body?.accessToken));
                }
              });
            }
          }
        } catch (e) {
          console.error('Error parsing message:', e);
        }
      },
    );

    Messaging.messaging()
      ?.getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage.notification,
          );
        }
      });

    // optional: return unsubscribe functions if needed
    return () => {
      unsubscribeOnNotificationOpened();
      unsubscribeOnMessage();
    };
  };

  useEffect(() => {
    const init = async () => {
      checkStarted();
    };

    init().finally(async () => {
      if (startedAlready !== null)
        if (Platform.OS !== 'windows') {
          {
            RNBootSplash.hide({fade: true});
          }
          setSplashVisible(true); // Mark that the splash screen has been shown
          setTimeout(() => {
            setSplashVisible(false); // Hide the custom splash screen after a timeout

            if (!accessToken) {
              // KeychainWrapper.resetCredentials();
              setTimeout(() => {
                checkCredentialsExist();
              }, 1000);
            }
          }, 2000);
        }
    });
  }, [startedAlready]);

  useEffect(() => {
    //on Boarding
    error && showErrorToast(error);
    success && showSuccessToast(success);
    setTimeout(() => {
      dispatch(setClearData(''));
    }, 1000);

    //Profile
    prerror && showErrorToast(prerror);
    prsuccess && showSuccessToast(prsuccess);
    dispatch(setClearData4(''));

    //Products
    perror && showErrorToast(perror);
    psuccess && showSuccessToast(psuccess);
    dispatch(setClearData1(''));

    //Orders
    osuccess && showSuccessToast(osuccess);
    oerror && showErrorToast(oerror);
    dispatch(setClearData2(''));

    //Customers
    csuccess && showSuccessToast(csuccess);
    cerror && showErrorToast(cerror);
    dispatch(setClearData3(''));
  }, [
    error,
    success,
    perror,
    psuccess,
    osuccess,
    oerror,
    cerror,
    csuccess,
    prerror,
    prsuccess,
  ]);

  const showErrorToast = msg => {
    if (!msg) return;

    const [text1, text2] = msg?.split('\n');

    Toast.show({
      type: 'error',
      text1: text1 || 'Error',
      text2: text2 || undefined,
    });
  };

  const showSuccessToast = msg => {
    if (!msg) return;

    const [text1, text2] = msg?.split('\n');

    Toast.show({
      type: 'success',
      text1: text1 || 'Success',
      text2: text2 || undefined,
    });
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        // if (!__DEV__) {
        navigationIntegration.registerNavigationContainer(navigationRef);
        // }
      }}
      onStateChange={async () => {
        const previousRouteName = routeNameRef.current;
        const currentRouteName = navigationRef.current.getCurrentRoute().name;

        if (previousRouteName !== currentRouteName) {
          await Analytics.logScreenView(analytics, {
            screen_name: currentRouteName,
            screen_class: currentRouteName,
          });
        }
        routeNameRef.current = currentRouteName;
      }}>
      <PostHogProviderWrapper>
        {<Loader isLoading={loading} />}
        {<Loader isLoading={ploading} />}
        {<Loader isLoading={oloading} />}
        {<Loader isLoading={cloading} />}
        {<Loader isLoading={prloading} />}
        <MainStack.Navigator
          screenOptions={{headerShown: false, gestureEnabled: false}}>
          {Platform.OS != 'windows' && isSplashVisible ? (
            <MainStack.Screen name={'LottieSplash'} component={Animation} />
          ) : null}

          {!accessToken ? (
            <MainStack.Screen name={'AuthStack'} component={AuthStack} />
          ) : (
            <>
              {/* {!isWaitListVerified && userData.role === UserRoles.SuperUser && (
                <MainStack.Screen name={'waitlist'} component={WaitList} />
              )} */}
              {/* {!subscribed && userData.role === UserRoles.SuperUser ? (
                <MainStack.Screen
                  name={'Subscription'}
                  component={Subscription}
                />
              ) : null} */}
              {showVersion ? (
                <MainStack.Screen
                  name={'UpdateVersion'}
                  component={UpdateVersion}
                />
              ) : (
                <>
                  <MainStack.Screen name={'HomeTabs'} component={HomeTabs} />
                  {Platform.OS === 'windows' ? null : (
                    <MainStack.Screen
                      name={'QuickBill'}
                      component={QuickBill}
                      options={{headerShown: false, gestureEnabled: false}}
                    />
                  )}

                  {Platform.OS === 'windows' ? null : (
                    <MainStack.Screen
                      name={'invitelink'}
                      component={InviteLink}
                    />
                  )}

                  <MainStack.Screen
                    name={'ScanScreen'}
                    component={BarcodeScanner}
                  />

                  {Platform.OS === 'windows' ? null : (
                    <MainStack.Screen
                      name={'BillScanScreen'}
                      component={BillBarcodeScanner}
                    />
                  )}
                </>
              )}
            </>
          )}
        </MainStack.Navigator>
        {reRender ? <Toast /> : null}
      </PostHogProviderWrapper>
    </NavigationContainer>
  );
};

export default MainNavigation;
