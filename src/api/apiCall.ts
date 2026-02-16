import axios from 'axios';
import {Alert} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {BASE_URL} from './apiList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import {checkPathConditions} from '../helper/functions';

interface props {
  path?: string;
  isForm?: boolean;
  method?: string;
  url?: string;
  body?: object;
  token?: string;
  rejectWithValue?: any;
  dispatch?: any;
}

const apiCall = async ({
  path,
  method,
  isForm,
  url = '',
  body = {},
  token = '',
  rejectWithValue,
}: props) => {
  let lang = await AsyncStorage.getItem('language');

  let urlString = BASE_URL + path;
  let headers: any = {
    ...(isForm
      ? {'Content-Type': 'multipart/form-data'}
      : {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
  };
  let options: any = {
    method,
  };

  if (token) headers['authorization'] = `Bearer ${token}`;
  options.headers = headers;
  if (body) options.data = body;
  if (url) urlString = url;
  options.url = urlString;
  return axios(options)
    .then(res => {
      const message =
        lang === 'ur'
          ? res?.data?.headers?.message?.ur
          : res?.data?.headers?.message?.en;
      console.log(res, options, path, 'j');
      if (res?.data?.headers?.error === 404) {
        return rejectWithValue(message);
      }
      if (res?.data?.headers?.error === 200) {
        return res?.data;
      } else if (res?.data?.headers?.error === 401) {
        return rejectWithValue(message);
      } else {
        if (message) {
          return rejectWithValue(message);
        } else if (res?.data) {
          return res?.data;
        }
      }
    })
    .catch(e => {
      console.log(e?.response, options, path, 'j');
      const checkPath = checkPathConditions(path);
      NetInfo.fetch().then(state => {
        state.isConnected === false &&
          // Toast.show({type: 'error', text1: 'No Internet Connection.'});
          Alert.alert('No Internet Connection.');
      });

      // if (e?.response?.status === 401) {
      //   // Toast.show({type: 'error', text1: 'User is not authenticated.'});
      //   if (checkPath) {
      //     Alert.alert('User is not authenticated.');
      //   }
      // }

      // console.log(checkPath, path);
      if (checkPath) {
        return rejectWithValue(e?.message);
      } else {
        return 'Rejected';
      }
    });
};

export default apiCall;
