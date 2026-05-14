import axios from 'axios';
import {Alert} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import {BASE_URL} from './apiList';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {checkPathConditions} from '../helper/functions';
import {store} from '../store/store';
import {getToken} from '../store/getToken';

// create a reusable axios instance with a default baseURL
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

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

  // build url and headers for each call; baseURL is already set on instance
  let urlString = path ? path : url;
  let headers: any = {
    ...(isForm
      ? {'Content-Type': 'multipart/form-data'}
      : {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
  };
  if (token) headers['authorization'] = `Bearer ${token}`;

  const options: any = {
    method,
    url: urlString,
    headers,
    data: body,
  };

  // use the preconfigured instance instead of the default axios
  return axiosInstance(options)
    .then(res => {
      const message =
        lang === 'ur'
          ? res?.data?.headers?.message?.ur
          : res?.data?.headers?.message?.en;
      if (res?.data?.headers?.error === 404) {
        return rejectWithValue(message);
      }
      console.log(res, options, urlString, path, 'kk');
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
      const checkPath = checkPathConditions(path);
      NetInfo.fetch().then(state => {
        state.isConnected === false && Alert.alert('No Internet Connection.');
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
