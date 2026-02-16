import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import apiCall from '../api/apiCall';
import API from '../api/apiList';
import {getToken} from './getToken';
import {createAsyncCases} from '../api/builderCasePr';

export const getPaymentMethods = createAsyncThunk(
  'profile/getPaymentMethods',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_PAYMENT_METHOD,
      token: token,
      method: 'post',
      rejectWithValue: rejectWithValue,
    });
  },
);
// Master Password

export const verifyMasterPassword = createAsyncThunk(
  'profile/verify-master-password',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.VERIFY_MASTER_PASSWORD,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const updateMasterPassword = createAsyncThunk(
  'profile/set-master-password',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.SET_MASTER_PASSWORD,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// shop time

export const getShopTime = createAsyncThunk(
  'profile/getShopTime',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_SHOP_TIME,
      token: token,
      method: 'post',
      rejectWithValue: rejectWithValue,
    });
  },
);

export const changeShopTime = createAsyncThunk(
  'profile/changeShopTime',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.CHANGE_SHOP_TIME,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const deleteShopTime = createAsyncThunk(
  'profile/deleteShopTime',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.RESET_SHOP_TIME,
      token: token,
      method: 'post',
      rejectWithValue: rejectWithValue,
    });
  },
);

// Currencies

export const allCurrencies = createAsyncThunk(
  'profile/get-all-currencies',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_ALL_CURRENCIES,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// Language

export const allLanguage = createAsyncThunk(
  'profile/get-all-language',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_ALL_LANGUAGE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// Profile

export const updateLanguage = createAsyncThunk(
  'profile/update-language',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_LANGUAGE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const updateProfile = createAsyncThunk(
  'profile/update-profile',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_PROFILE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getShopType = createAsyncThunk(
  'profile/get-all-shop-type',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_SHOP_TYPE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// STAFF

export const getUserRoles = createAsyncThunk(
  'staff/get-user-roles',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_USER_ROLES,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getAllStaff = createAsyncThunk(
  'staff/get-all-staffs',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_ALL_STAFF,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const addStaff = createAsyncThunk(
  'staff/add-staff',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_STAFF,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const updateStaff = createAsyncThunk(
  'staff/update-staff',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_STAFF,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const deleteStaff = createAsyncThunk(
  'staff/delete-staff',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DELETE_STAFF,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const setInvoiceSetup = createAsyncThunk(
  'InvoiceSetup/set-invoice-setup',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.INVOICE_SETUP,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getinvoiceSetup = createAsyncThunk(
  'InvoiceSetup/get-invoice-setup',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_INVOICE_SETUP,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// Printer

export const addPrinter = createAsyncThunk(
  'profile/addPrinter',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_PRINTER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const editPrinter = createAsyncThunk(
  'profile/editPrinter',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.EDIT_PRINTER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const deletePrinter = createAsyncThunk(
  'profile/deletePrinter',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DELETE_PRINTER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getPrinter = createAsyncThunk(
  'profile/getPrinter',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_PRINTER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
interface ProfileState {
  shopType: object;
  userRoles: object;
  getStaff: object;
  hasMore: boolean;
  currencies: object;
  languages: object;
  searchLoader: boolean;
  prstatus: string;
  prsuccess: string;
  prloading: boolean;
  prerror: string;
  invoiceSetup: object;
  printers: Array<object>;
  shopStartTime: string;
  shopEndTime: string;
  timezone: string;
  paymentMethods: object;
}

const initialState: ProfileState = {
  currencies: [],
  userRoles: [],
  languages: [],
  getStaff: [],
  shopType: [],
  hasMore: true,
  searchLoader: false,
  prstatus: 'idle',
  prloading: false,
  prerror: '',
  prsuccess: '',
  invoiceSetup: [],
  printers: [],
  shopEndTime: '',
  shopStartTime: '',
  timezone: '',
  paymentMethods: [],
};

export const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setClearData4: (state, action) => {
      state.prerror = '';
      state.prsuccess = '';
      state.prloading = false;
      state.prstatus = 'idle';
    },

    setError1: (state, action) => {
      state.prerror = action.payload;
    },

    setSuccess1: (state, action) => {
      state.prsuccess = action.payload;
    },

    setLanguages: (state, action) => {
      state.languages = action.payload;
    },

    setPrinters: (state, action) => {
      state.printers = action.payload;
    },

    setShopType: (state, action) => {
      state.shopType = action.payload;
    },

    setUserRoles: (state, action) => {
      state.userRoles = action.payload;
    },

    getStaff: (state, action) => {
      state.getStaff = action.payload;
    },
  },
  extraReducers: builder => {
    createAsyncCases(builder, allCurrencies, {
      fulfilled: (state, action) => {
        state.currencies = action.payload.body;
      },
    });

    createAsyncCases(builder, allLanguage, {
      fulfilled: (state, action) => {
        state.languages = action.payload.body;
      },
    });

    createAsyncCases(builder, updateLanguage, {});
    createAsyncCases(builder, updateProfile, {});
    createAsyncCases(builder, getShopTime, {
      fulfilled: (state, action) => {
        state.shopStartTime = action.payload?.body?.timeFrom;
        state.shopEndTime = action.payload?.body?.timeTo;
        state.timezone = action.payload?.body?.timezone;
      },
    });
    createAsyncCases(builder, changeShopTime, {});
    createAsyncCases(builder, deleteShopTime, {});

    createAsyncCases(builder, getShopType, {
      fulfilled: (state, action) => {
        state.shopType = action.payload.body;
      },
    });

    createAsyncCases(builder, getUserRoles, {
      fulfilled: (state, action) => {
        state.userRoles = action.payload.body;
      },
    });

    createAsyncCases(builder, addStaff, {});

    createAsyncCases(builder, deleteStaff, {});

    createAsyncCases(builder, updateStaff, {});

    createAsyncCases(builder, setInvoiceSetup, {});

    createAsyncCases(builder, getinvoiceSetup, {
      fulfilled: (state, action) => {
        state.invoiceSetup = action.payload.body;
      },
    });

    createAsyncCases(builder, getPrinter, {
      fulfilled: (state, action) => {
        state.printers = action.payload?.body?.printerSettings;
      },
    });

    createAsyncCases(builder, addPrinter, {});
    createAsyncCases(builder, editPrinter, {});
    createAsyncCases(builder, deletePrinter, {});

    createAsyncCases(builder, verifyMasterPassword, {});
    createAsyncCases(builder, updateMasterPassword, {});
    createAsyncCases(builder, getPaymentMethods, {
      fulfilled: (state, action) => {
        state.paymentMethods = action.payload.body;
      },
    });
  },
});

export const {setClearData4, setPrinters, setError1, setSuccess1} =
  profileSlice.actions;

export default profileSlice.reducer;
