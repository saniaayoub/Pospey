import {
  Firebase,
  Crashlytics,
} from '../components/CrossPlatformWrappers/FirebaseWrapper';
import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {setUser} from '@sentry/react-native';
import apiCall from '../api/apiCall';
import API from '../api/apiList';
import {createAsyncCases} from '../api/builderCase';
import {navigationRef} from '../navigation';
import {getToken, getToken1} from './getToken';

const crashlytics = Crashlytics.getCrashlytics(Firebase.getApp());

export const generateOtp = createAsyncThunk(
  'auth/generateOtp',
  async (data: object, {rejectWithValue}: any) => {
    return await apiCall({
      path: API.GENERATE_OTP_SIGNUP,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async (data: object, {rejectWithValue}: any) => {
    return await apiCall({
      path: API.LOGIN,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async (data: object, {rejectWithValue, getState}: any) => {
    const token = getToken1();
    return await apiCall({
      path: API.OTP_VERIFY,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const verifyWaitList = createAsyncThunk(
  'auth/verify-waitlist-code',
  async (data: object, {rejectWithValue, getState}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.VERIFY_WAITLIST,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
export const getProfile = createAsyncThunk(
  'profile/get-profile',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_PROFILE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken1();
    return await apiCall({
      path: API.SIGNUP,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const updateLogin = createAsyncThunk(
  'auth/updateLogin',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.UPDATE_LOGIN,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const generateOtpForget = createAsyncThunk(
  'auth/generateOtpForget',
  async (data: object, {rejectWithValue}: any) => {
    return await apiCall({
      path: API.GENERATE_OTP_FORGET,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const resetPass = createAsyncThunk(
  'auth/resetPass',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken1();
    return await apiCall({
      path: API.FORGOT_PASSWORD,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const changePass = createAsyncThunk(
  'auth/resetPass',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.CHANGE_PASSWORD,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getPackages = createAsyncThunk(
  'auth/getPackages',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.GET_PACKAGES,
      token: token,
      method: 'post',
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getSubscriptions = createAsyncThunk(
  'auth/getSubscriptions',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.GET_SUBSCRIPTIONS,
      token: token,
      method: 'post',
      rejectWithValue: rejectWithValue,
    });
  },
);

export const addSubscriptions = createAsyncThunk(
  'auth/addSubscriptions',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.ADD_SUBSCRIPTION,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getSubscriptionByID = createAsyncThunk(
  'auth/getSubscriptionByID',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.GET_SUBS_BY_ID,
      token: token,
      method: 'post',
      body: null,
      rejectWithValue: rejectWithValue,
    });
  },
);
export const getSubscriptionByName = createAsyncThunk(
  'auth/getSubscriptionByName',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.GET_SUBS_BY_NAME,
      token: token,
      method: 'post',
      body: null,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const logOut = createAsyncThunk(
  'auth/logOut',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.LOGOUT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

interface AuthState {
  accessToken: string;
  userData: null;
  notificationDot: boolean;
  isWaitListVerified: boolean;
  initialCountry: string;
  initialCountryCode: string;
  startedAlready: any;
  logout?: any;
  accessToken1: string;
  otp: string;
  status: string;
  success: string;
  loading: boolean;
  error: string;
  profileSettings: object;
  subscribed: boolean;
  showVersion: boolean;
  notificationData: any;
  restrictedFeatures: Array<string>;
  subscriptions: Array<object>;
  fcmToken: string;
}

const initialState: AuthState = {
  accessToken: '',
  accessToken1: '',
  fcmToken: '',
  userData: null,
  initialCountry: 'pk',
  initialCountryCode: '+92',
  startedAlready: null,
  logout: false,
  isWaitListVerified: false,
  notificationDot: false,
  status: 'idle',
  otp: '',
  loading: false,
  error: '',
  success: '',
  profileSettings: {},
  subscribed: false,
  showVersion: false,
  notificationData: null,
  restrictedFeatures: [],
  subscriptions: [],
};

export const authSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    setClearData: (state, action) => {
      state.error = '';
      state.success = '';
      state.loading = false;
      state.status = 'idle';
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
    },
    setRestrictedFeat: (state, action) => {
      state.restrictedFeatures = action.payload;
    },
    setSubscribed: (state, action) => {
      state.subscribed = action.payload;
    },
    setLogout: (state, action) => {
      state.logout = action.payload;
    },
    setShowVersion: (state, action) => {
      state.showVersion = action.payload;
    },
    setAccessToken1: (state, action) => {
      state.accessToken1 = action.payload;
    },
    setFcmToken: (state, action) => {
      state.fcmToken = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setSuccess: (state, action) => {
      state.success = action.payload;
    },
    setNotificationDot: (state, action) => {
      state.notificationDot = action.payload;
    },

    setNotificationData: (state, action) => {
      state.notificationData = action.payload;
    },
    setUserData: (state, action) => {
      state.userData = action.payload;
    },

    setStartedAlready: (state, action) => {
      state.startedAlready = action.payload;
    },
    setInitialCountryCode: (state, action) => {
      state.initialCountryCode = action.payload;
    },
    setInitialCountry: (state, action) => {
      state.initialCountry = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: builder => {
    createAsyncCases(builder, login, {
      fulfilled: (state, action) => {
        state.accessToken = action.payload.body.accessToken;
        state.userData = action.payload.body;
        state.isWaitListVerified = action.payload.body.isWaitListVerified;
        Crashlytics.setUserId(
          crashlytics,
          action.payload.body?.userDetailId?.toString(),
        );
        if (!__DEV__) {
          setUser({id: action.payload.body?.userDetailId?.toString()});
        }
      },
    });

    createAsyncCases(builder, register, {
      fulfilled: async (state, action) => {
        state.status = true;
        state.loading = true;
        state.success = 'Account Registered Successfully';
      },
    });
    createAsyncCases(builder, generateOtp, {
      fulfilled: (state, action) => {
        state.accessToken1 = action.payload.body.accessToken;

        setTimeout(() => {
          navigationRef.navigate('VerifyOTP');
        }, 1);
      },
    });
    createAsyncCases(builder, verifyOTP, {
      fulfilled: (state, action) => {
        state.accessToken1 = action.payload.body.accessToken;
      },
    });

    createAsyncCases(builder, verifyWaitList, {
      fulfilled: (state, action) => {
        state.accessToken1 = action.payload.body.accessToken;
      },

      rejected: (state, action) => {},
    });
    createAsyncCases(builder, getProfile, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
        state.getStaff = [];
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
        state.profileSettings = action.payload.body;
      },
    });

    createAsyncCases(builder, generateOtpForget, {
      fulfilled: (state, action) => {
        state.accessToken1 = action.payload.body.accessToken;
      },
    });
    createAsyncCases(builder, logOut, {
      fulfilled: (state, action) => {
        state.accessToken = '';
        state.userData = {};
      },
    });
    createAsyncCases(builder, resetPass, {});
    createAsyncCases(builder, getPackages, {});
    createAsyncCases(builder, getSubscriptions, {
      fulfilled: (state, action) => {
        state.subscriptions = action.payload?.body?.row;
      },
    });
    createAsyncCases(builder, getSubscriptionByID, {});
    createAsyncCases(builder, getSubscriptionByName, {});
    createAsyncCases(builder, addSubscriptions, {});
  },
});

export const {
  setAccessToken,
  setAccessToken1,
  setClearData,
  setError,
  setSuccess,
  setStartedAlready,
  setFcmToken,
  setUserData,
  setNotificationDot,
  setLogout,
  setInitialCountryCode,
  setInitialCountry,
  setSubscribed,
  setShowVersion,
  setNotificationData,
  setRestrictedFeat,
  setLoading,
} = authSlice.actions;

export default authSlice.reducer;
