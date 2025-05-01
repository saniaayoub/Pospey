import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import React, {useEffect, useRef, useState} from 'react';
import RNBootSplash from 'react-native-bootsplash';
import Toast from 'react-native-toast-message';
import BarcodeScanner from '../components/BarcodeScan';
import BillBarcodeScanner from '../components/BillScanner';
import Loader from '../components/Loader';
import QuickBill from '../screens/App/QuickBill';
import {setClearData3} from '../store/Customers';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {setClearData2} from '../store/Orders';
import {setClearData1} from '../store/Products';
import AuthStack from './AuthStack';
import HomeTabs from './BottomTabs';
import {
  setClearData,
  setNotificationDot,
  setStartedAlready,
} from '../store/onBoarding';
import Animation from '../screens/Auth/LottieSplash';
import analytics from '@react-native-firebase/analytics';
import {PostHogProviderWrapper} from '../helper/posthog';
import ParentNoti from '../NotificationService';
import WaitList from '../screens/Auth/WaitList';
import InviteLink from '../screens/App/InviteLink';
import QuickMenu from '../screens/App/QuickMenu/QuickMenu';
import {UserRoles} from '../helper/enums';

const MainStack = createStackNavigator();

export const navigationRef = createNavigationContainerRef();

const MainNavigation = () => {
  const dispatch = useAppDispatch();
  // console.log('userData =>', userData);
  const {
    startedAlready,
    loading,
    success,
    accessToken,
    error,
    userData,
    isWaitListVerified,
  } = useAppSelector(state => state.onBoarding);
  const noti = ParentNoti();
  const {ploading, psuccess, perror} = useAppSelector(state => state.Products);
  const {oloading, osuccess, oerror} = useAppSelector(state => state.Orders);
  const {cloading, csuccess, cerror} = useAppSelector(state => state.Customers);
  const profileLoading = useAppSelector(state => state.Profile.ploading);
  const routeNameRef = useRef();
  const [isSplashVisible, setSplashVisible] = useState(true);
  const [reRender, setRerender] = useState(true);
  const [message, setMessage] = useState(null);
  const [lang, setLang] = useState(
    userData?.profileSettings?.userDetail?.language?.languageSymbol?.trim(),
  );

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
    if (message) {
      showNotification(message);
      setMessage(null);
    }
  }, [message]);

  useEffect(() => {
    setRerender(false);
    setTimeout(() => {
      setRerender(true);
    }, 100);
  }, [lang]);

  useEffect(() => {
    if (accessToken) {
      setTimeout(() => {
        noti.requestUserPermission();
        noti.checkNotPer();
        notificationService();
      }, 1000);
    }
  }, [
    accessToken,
    userData?.profileSettings?.userDetail?.language?.languageSymbol,
  ]);

  const notificationService = () => {
    // Assume a message-notification contains a "type" property in the data payload of the screen to open
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log(
        'Notification caused app to open from background state:',
        remoteMessage.notification,
      );
    });

    // foreGround
    messaging().onMessage(async remoteMessage => {
      let msg = JSON.parse(remoteMessage?.data?.msg);
      setMessage(msg);
      dispatch(setNotificationDot(true));
    });

    // Check whether an initial notification is available
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage.notification,
          );
        }
      });
  };

  useEffect(() => {
    const init = async () => {
      checkStarted();
    };

    init().finally(async () => {
      if (startedAlready !== null) {
        RNBootSplash.hide({fade: true});
        setSplashVisible(true); // Mark that the splash screen has been shown
        setTimeout(() => {
          setSplashVisible(false); // Hide the custom splash screen after a timeout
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
  }, [error, success, perror, psuccess, osuccess, oerror, cerror, csuccess]);

  const showErrorToast = msg => {
    console.log(msg, 'error checkkk');
    Toast.show({
      type: 'error',
      text1: msg,
      // text2: 'This is some something 👋',
    });
  };

  const showSuccessToast = msg => {
    Toast.show({
      type: 'success',
      text1: msg,
      // text2: 'This is some something 👋',
    });
  };

  const showNotification = msg => {
    let lng = lang;
    msg = lng === 'ur' ? msg?.ur : msg?.en;
    msg = msg.split('\n');

    Toast.show({
      type: 'success',
      text1: msg[0],
      text2: msg[1],
      // text2: 'This is some something 👋',
    });
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      onStateChange={async () => {
        const previousRouteName = routeNameRef.current;
        const currentRouteName = navigationRef.current.getCurrentRoute().name;

        if (previousRouteName !== currentRouteName) {
          await analytics().logScreenView({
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
        {<Loader isLoading={profileLoading} />}

        <MainStack.Navigator screenOptions={{headerShown: false}}>
          <>
            {isSplashVisible ? (
              <MainStack.Screen name={'LottieSplash'} component={Animation} />
            ) : null}

            {!accessToken ? (
              <>
                <MainStack.Screen name={'AuthStack'} component={AuthStack} />
              </>
            ) : (
              <>
                {
                  !isWaitListVerified &&
                    userData.role === UserRoles.SuperUser && (
                      <MainStack.Screen
                        name={'waitlist'}
                        component={WaitList}
                      />
                    )
                  // <MainStack.Screen name={'AuthStack'} component={AuthStack} />
                }

                <MainStack.Screen name={'HomeTabs'} component={HomeTabs} />
                <MainStack.Screen name={'QuickBill'} component={QuickBill} />
                <MainStack.Screen name={'invitelink'} component={InviteLink} />
                <MainStack.Screen name={'QuickMenu'} component={QuickMenu} />
                <MainStack.Screen
                  name={'ScanScreen'}
                  component={BarcodeScanner}
                />
                <MainStack.Screen
                  name={'BillScanScreen'}
                  component={BillBarcodeScanner}
                />
              </>
            )}
          </>
        </MainStack.Navigator>

        {reRender ? <Toast /> : null}
      </PostHogProviderWrapper>
    </NavigationContainer>
  );
};

export default MainNavigation;
