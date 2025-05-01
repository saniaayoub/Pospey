import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import {useEffect, useState} from 'react';
import {PermissionsAndroid, Platform} from 'react-native';
import {
  PERMISSIONS,
  RESULTS,
  check,
  request,
  requestNotifications,
} from 'react-native-permissions';

const ParentNoti = () => {
  const [access, setAccess] = useState();

  const checkNotPer = async () => {
    const checkPermission = access;
    // const checkPermission = await AsyncStorage.getItem('permission');
    askForPermission(checkPermission);
  };

  // useEffect(() => {
  //   // checkNotPer();
  //   console.log(access, 'Checkkkkkk');
  // }, [access]);

  const askForPermission = checkPermission => {
    if (checkPermission == 'granted') {
    } else {
      const checkAndRequestNotificationPermission = async () => {
        try {
          const status = await check(
            Platform.OS === 'android'
              ? PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
              : PERMISSIONS.IOS.NOTIFICATIONS,
          );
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
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    if (enabled) {
      console.log('Authorization status:', authStatus);
    }
  }

  const registerDeviceForRemoteMessages = async () => {
    try {
      await messaging().registerDeviceForRemoteMessages();
      console.log('Device registered for remote messages!');
    } catch (error) {
      console.error('Device registration failed:', error);
    }
  };

  const requestNotificationPermission = async () => {
    try {
      if (Platform.OS === 'android' || Platform.OS === 'ios') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission granted');
          // setAccess('granted');
          // messaging().registerDeviceForRemoteMessages();
          // await AsyncStorage.setItem('permission', 'granted');
        } else {
          // setAccess('denied');
          // console.log('Notification permission denied');
          // await AsyncStorage.setItem('permission', 'denied');
        }
      } else {
        // const status =await requ)
        await requestNotifications(['alert', 'badge', 'sound'])
          .then(async ({status, settings}) => {
            console.log(status, settings, 'Seeee');
            if (status === RESULTS.GRANTED) {
              // await AsyncStorage.setItem('permission', 'granted');
              // setAccess('granted');
              // messaging().registerDeviceForRemoteMessages();
              // console.log('Notification permission granted');
            } else {
              // setAccess('denied');
              // await AsyncStorage.setItem('permission', 'denied');
              // console.log('Notification permission denied');
            }
          })
          .catch(err => {
            console.log(err);
          });
        // const status = await request(PERMISSIONS.IOS.NOTIFICATIONS);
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
