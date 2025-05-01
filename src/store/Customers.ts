import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import apiCall from '../api/apiCall';
import API from '../api/apiList';
import {createAsyncCases} from '../api/builderCaseC';
import {getToken} from './getToken';

export const addCustomer = createAsyncThunk(
  'customer/add-customer',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_CUSTOMER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const addPartialPayment = createAsyncThunk(
  'customer/add-payment',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_PARTIAL_PAYMENT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getAllCustomers = createAsyncThunk(
  'customer/getAllCustomers',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_CUSTOMERS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const updateCustomer = createAsyncThunk(
  'customer/update-customer',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_CUSTOMER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// Report

export const getStockSummary = createAsyncThunk(
  'customer/get-stock-sales-summary',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_STOCK_SUMMARY,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getHomeSummary = createAsyncThunk(
  'customer/getHomeSummary',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_HOME_SUMMARY,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const helpEmail = createAsyncThunk(
  'customer/help-send-email',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.HELP_SEND_EMAIL,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getSalesSummary = createAsyncThunk(
  'customer/get-sales-summary',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_SALES_SUMMARY,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getPDFLink = createAsyncThunk(
  'customer/getPDFLink',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_PDF_LINK,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// Currencies

export const allCurrencies = createAsyncThunk(
  'customer/get-all-currencies',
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
  'customer/get-all-language',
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

export const updateLanguage = createAsyncThunk(
  'customer/update-language',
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

export const updateCurrency = createAsyncThunk(
  'customer/update-currency',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_CURRENCY,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// Profile

export const updateProfile = createAsyncThunk(
  'customer/update-profile',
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
  'customer/get-all-shop-type',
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
  'customer/get-user-roles',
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
  'customer/get-all-staffs',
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

export const getNotifications = createAsyncThunk(
  'customer/getNotifications',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_NOTIFICATIONS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const checkAccess = createAsyncThunk(
  'customer/checkAccess',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_NOTIFICATIONS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const addStaff = createAsyncThunk(
  'customer/add-staff',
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
  'customer/update-staff',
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
  'customer/delete-staff',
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

export const deleteUserAccount = createAsyncThunk(
  'customer/deleteUserAccount',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DELETE_ACCOUNT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getTaxSettings = createAsyncThunk(
  'customer/getTaxSettings',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_TAX_SETTINGS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const setTaxSettings = createAsyncThunk(
  'customer/setTaxSettings',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.SET_TAX_SETTINGS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
interface CustomerState {
  customers: Array<object>;
  stockSummary: object;
  salesSummary: object;
  stockHomeSummary: object;
  notifications: Array<object>;
  shopType: object;
  userRoles: object;
  getStaff: object;
  hasMore: boolean;
  totalCustomers: any;
  currencies: object;
  languages: object;
  searchLoader: boolean;
  cstatus: string;
  csuccess: string;
  cloading: boolean;
  cerror: string;
  taxSettings: any;
}

const initialState: CustomerState = {
  customers: [],
  stockSummary: {},
  salesSummary: {},
  stockHomeSummary: {},
  notifications: [],
  currencies: [],
  userRoles: [],
  languages: [],
  getStaff: [],
  shopType: [],
  hasMore: true,
  searchLoader: false,
  totalCustomers: null,
  cstatus: 'idle',
  cloading: false,
  cerror: '',
  csuccess: '',
  taxSettings: null,
};

export const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    setClearData3: (state, action) => {
      state.cerror = '';
      state.csuccess = '';
      state.cloading = false;
      state.cstatus = 'idle';
    },

    setError3: (state, action) => {
      state.cerror = action.payload;
    },
    setSuccess3: (state, action) => {
      state.csuccess = action.payload;
    },
    setCustomers: (state, action) => {
      state.customers = action.payload;
    },
    setNotifications: (state, action) => {
      state.notifications = action.payload;
    },
    setSaleSummary: (state, action) => {
      state.salesSummary = action.payload;
    },
    setStockSummary: (state, action) => {
      state.stockSummary = action.payload;
    },
    saveTaxSettings: (state, action) => {
      state.taxSettings = action.payload;
    },
    setStockHomeSummary: (state, action) => {
      state.stockHomeSummary = action.payload;
    },

    setTotalCustomers: (state, action) => {
      state.totalCustomers = action.payload;
    },

    setLanguages: (state, action) => {
      state.languages = action.payload;
    },

    setShopType: (state, action) => {
      state.shopType = action.payload;
    },

    setUserRoles: (state, action) => {
      state.userRoles = action.payload;
    },
    setSearchLoader: (state, action) => {
      state.searchLoader = action.payload;
    },

    getStaff: (state, action) => {
      state.getStaff = action.payload;
    },
  },
  extraReducers: builder => {
    createAsyncCases(builder, getStockSummary, {
      pending: (state, action) => {
        state.cloading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.stockSummary = action.payload.body;
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, getHomeSummary, {
      pending: (state, action) => {
        state.cloading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.stockHomeSummary = action.payload.body;
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, getSalesSummary, {
      pending: (state, action) => {
        state.cloading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.salesSummary = action.payload.body;
        state.searchLoader = false;
      },
      rejected: (state, action) => {
        state.salesSummary = {};
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, getAllCustomers, {
      pending: (state, action) => {
        state.cloading = false;
        state.searchLoader = true;
        state.customers = [];
      },
      fulfilled: (state, action) => {
        state.customers = action.payload.body.customers;
        state.totalCustomers = action.payload.body.totalCustomers;
        state.searchLoader = false;
      },
    });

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
    createAsyncCases(builder, addCustomer, {});
    createAsyncCases(builder, checkAccess, {});
    createAsyncCases(builder, updateCustomer, {});
    createAsyncCases(builder, addPartialPayment, {});
    createAsyncCases(builder, helpEmail, {});
    createAsyncCases(builder, updateLanguage, {});
    createAsyncCases(builder, updateCurrency, {});
    createAsyncCases(builder, updateProfile, {});
    createAsyncCases(builder, getPDFLink, {});
    createAsyncCases(builder, deleteUserAccount, {});
    createAsyncCases(builder, addStaff, {});
    createAsyncCases(builder, deleteStaff, {});
    createAsyncCases(builder, updateStaff, {});
    createAsyncCases(builder, getTaxSettings, {
      fulfilled: (state, action) => {
        state.taxSettings = action.payload.body;
      },
    });
    createAsyncCases(builder, setTaxSettings, {});

    createAsyncCases(builder, getShopType, {
      pending: (state, action) => {
        state.shopType = [];
      },
      fulfilled: (state, action) => {
        state.shopType = action.payload.body;
      },
    });

    createAsyncCases(builder, getUserRoles, {
      pending: (state, action) => {
        state.userRoles = [];
      },
      fulfilled: (state, action) => {
        state.userRoles = action.payload.body;
      },
    });

    createAsyncCases(builder, getAllStaff, {
      pending: (state, action) => {
        state.getStaff = [];
      },
      fulfilled: (state, action) => {
        state.getStaff = action.payload.body;
      },
    });

    createAsyncCases(builder, getNotifications, {
      pending: (state, action) => {
        state.cloading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.notifications = action.payload.body?.notifications;
        state.searchLoader = false;
      },
      rejected: (state, action) => {
        state.notifications = [];
        state.searchLoader = false;
      },
    });
  },
});

export const {
  setClearData3,
  setTotalCustomers,
  setCustomers,
  setError3,
  setSuccess3,
  setNotifications,
  setSaleSummary,
  setStockSummary,
  setSearchLoader,
  setStockHomeSummary,
  saveTaxSettings,
} = customerSlice.actions;

export default customerSlice.reducer;
