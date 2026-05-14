import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEffect, useState} from 'react';
import {PermissionsAndroid, Platform} from 'react-native';
import {
  PERMISSIONS,
  RESULTS,
  check,
  request,
  requestNotifications,
} from 'react-native-permissions';
import { Messaging, Firebase } from '../components/CrossPlatformWrappers/FirebaseWrapper';

const ParentNoti = () => {
  const [access, setAccess] = useState();

  const checkNotPer = async () => {
    const checkPermission = access;
    // const checkPermission = await AsyncStorage.getItem('permission');
    askForPermission(checkPermission);
  };

  const askForPermission = checkPermission => {
    if (checkPermission == 'granted') {
    } else {
      const checkAndRequestNotificationPermission = async () => {
        try {
          let isAndroid13OrHigher;
          let status;
          if (Platform.OS === 'android') {
            isAndroid13OrHigher = Number(Platform.Version) >= 33; // API level 33 - Android 13+
            if (isAndroid13OrHigher) {
              status = await check(
                PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
              );
            }
          } else {
            status = await check(PERMISSIONS.IOS.NOTIFICATIONS);
          }

          if (status === RESULTS.GRANTED) {
            setAccess('granted');
          } else {
            await requestNotificationPermission();
          }
        } catch (error) {
          console.log('Error checking notification permission: ', error);
        }
      };
      checkAndRequestNotificationPermission();
    }
  };

  async function requestUserPermission() {
    const messaging = Messaging.getMessaging(Firebase.getApp());
    const authStatus = await Messaging.requestPermission(messaging);

    const enabled =
      authStatus === Messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === Messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Authorization status:', authStatus);
    }
  }
  const registerDeviceForRemoteMessages = async () => {
    try {
      await Messaging.messaging().registerDeviceForRemoteMessages();
      console.log('Device registered for remote messages!');
    } catch (error) {
      console.error('Device registration failed:', error);
    }
  };

  const requestNotificationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const isAndroid13OrHigher = Platform.Version >= 33;
        if (isAndroid13OrHigher) {
          const permission = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
          if (permission) {
            try {
              const granted = await PermissionsAndroid.request(permission);
              if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                console.log('Notification permission granted');
              }
            } catch (error) {
              console.warn('Permission request failed', error);
            }
          }
        }
      } else {
        await requestNotifications(['alert', 'badge', 'sound'])
          .then(async ({status, settings}) => {
            if (status === RESULTS.GRANTED) {
            }
          })
          .catch(err => {
            console.log(err);
          });
      }
    } catch (error) {
      console.log('Error requesting notification permission: ', error);
    }
  };
  return {
    requestNotificationPermission,
    checkNotPer,
    requestUserPermission,
    askForPermission,
    registerDeviceForRemoteMessages,
  };
};

export default ParentNoti;
