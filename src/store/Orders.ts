import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import apiCall from '../api/apiCall';
import API from '../api/apiList';
import {createAsyncCases} from '../api/builderCaseO';
import {getToken} from './getToken';

export const addOrder = createAsyncThunk(
  'orders/addOrder',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_ORDER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
export const saveOrder = createAsyncThunk(
  'orders/saveOrder',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.SAVE_ORDER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const discardBillQM = createAsyncThunk(
  'orders/discardBillQM',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DISCARD_BILL,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getTableOrder = createAsyncThunk(
  'orders/getTableOrder',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_TABLE_ORDER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getInvoiceTest = createAsyncThunk(
  'orders/getInvoiceTest',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_INVOICE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const addOrderQuickMenu = createAsyncThunk(
  'orders/addOrderQuickMenu',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_ORDER_QM,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
export const updateOrder = createAsyncThunk(
  'orders/updateOrder',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_ORDER,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const deleteOrder = createAsyncThunk(
  'orders/deleteOrder',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DELETE_PAYMENT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

// export const updateProduct = createAsyncThunk(
//   'products/updateProduct',
//   async (data: object, {rejectWithValue}: any) => {
//     const token = getToken();

//     return await apiCall({
//       path: API.UPDATE_PRODUCT,
//       token: token,
//       method: 'post',
//       body: data,
//       rejectWithValue: rejectWithValue,
//     });
//   },
// );

export const getAllOrders = createAsyncThunk(
  'orders/getAllOrders',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_ORDERS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

interface OrderState {
  orders: Array<object>;
  selectedBill: object;
  tempBill: object;
  billStore: Array<object>;
  customerBills: Array<object>;
  hasMore: boolean;
  totalOrders: any;
  searchLoader: boolean;
  ostatus: string;
  osuccess: string;
  oloading: boolean;
  oerror: string;
  printerType: string;
}

const initialState: OrderState = {
  orders: [],
  billStore: [],
  customerBills: [],
  tempBill: {},
  selectedBill: {},
  printerType: 'desktop',
  hasMore: true,
  searchLoader: false,
  totalOrders: null,
  ostatus: 'idle',
  oloading: false,
  oerror: '',
  osuccess: '',
};

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setClearData2: (state, action) => {
      state.oerror = '';
      state.osuccess = '';
      state.oloading = false;
      state.ostatus = 'idle';
    },

    setError2: (state, action) => {
      state.oerror = action.payload;
    },
    setPrinterType: (state, action) => {
      state.printerType = action.payload;
    },
    clearPrinterType: state => {
      state.printerType = '';
    },
    setTempBill: (state, action) => {
      state.tempBill = action.payload;
    },
    setBillStore: (state, action) => {
      state.billStore = action.payload;
    },
    setCustomerBill: (state, action) => {
      state.customerBills = action.payload;
    },
    setSearchLoader: (state, action) => {
      state.searchLoader = action.payload;
    },

    setSelectedBill: (state, action) => {
      state.selectedBill = action.payload;
    },
    setOrders: (state, action) => {
      state.orders = action.payload;
    },
    setSuccess2: (state, action) => {
      state.osuccess = action.payload;
    },
  },
  extraReducers: builder => {
    createAsyncCases(builder, updateOrder, {});
    createAsyncCases(builder, deleteOrder, {});
    createAsyncCases(builder, addOrder, {});
    createAsyncCases(builder, discardBillQM, {});
    createAsyncCases(builder, saveOrder, {});
    createAsyncCases(builder, addOrderQuickMenu, {});
    createAsyncCases(builder, getTableOrder, {});
    createAsyncCases(builder, getInvoiceTest, {});

    createAsyncCases(builder, getAllOrders, {
      pending: (state, action) => {
        state.oloading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.orders = action.payload?.body?.orders;
        state.totalOrders = action.payload?.body?.totalOrders;
        state.searchLoader = false;
      },
      rejected: (state, action) => {
        state.orders = [];
        state.searchLoader = false;
      },
    });
  },
});

export const {
  setClearData2,
  setOrders,
  setSelectedBill,
  setBillStore,
  setCustomerBill,
  setError2,
  setSuccess2,
  setTempBill,
  setPrinterType,
  clearPrinterType,
} = orderSlice.actions;

export default orderSlice.reducer;
