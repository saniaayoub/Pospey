import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import apiCall from '../api/apiCall';
import API from '../api/apiList';
import {getToken} from './getToken';
import {createAsyncCases} from '../api/builderCaseP';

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
  pstatus: string;
  psuccess: string;
  ploading: boolean;
  perror: string;
  invoiceSetup: object;
  printers: Array<object>;
}

const initialState: ProfileState = {
  currencies: [],
  userRoles: [],
  languages: [],
  getStaff: [],
  shopType: [],
  hasMore: true,
  searchLoader: false,
  pstatus: 'idle',
  ploading: false,
  perror: '',
  psuccess: '',
  invoiceSetup: [],
  printers: [],
};

export const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setClearData1: (state, action) => {
      state.perror = '';
      state.psuccess = '';
      state.ploading = false;
      state.pstatus = 'idle';
    },

    setError1: (state, action) => {
      state.perror = action.payload;
    },

    setSuccess1: (state, action) => {
      state.psuccess = action.payload;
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
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
        state.currencies = [];
      },
      fulfilled: (state, action) => {
        state.currencies = action.payload.body;
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, allLanguage, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
        state.languages = [];
      },
      fulfilled: (state, action) => {
        state.languages = action.payload.body;
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, updateLanguage, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, updateProfile, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, getShopType, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
        // state.languages = [];
        state.shopType = [];
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
        state.shopType = action.payload.body;
      },
    });

    createAsyncCases(builder, getUserRoles, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
        state.userRoles = [];
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
        state.userRoles = action.payload.body;
      },
    });

    createAsyncCases(builder, addStaff, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },

      fulfilled: (state, action) => {
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, deleteStaff, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, updateStaff, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = false;
      },
      fulfilled: (state, action) => {
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, setInvoiceSetup, {});

    createAsyncCases(builder, getinvoiceSetup, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },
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
  },
});

export const {setClearData1, setPrinters, setError1, setSuccess1} =
  profileSlice.actions;

export default profileSlice.reducer;
