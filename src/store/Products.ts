import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import apiCall from '../api/apiCall';
import API from '../api/apiList';
import {createAsyncCases} from '../api/builderCaseP';
import {getToken} from './getToken';
import { Platform } from 'react-native';

export const addProduct = createAsyncThunk(
  'products/addProduct',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_PRODUCT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPDATE_PRODUCT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DELETE_PRODUCT,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const addStock = createAsyncThunk(
  'products/addStock',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.ADD_STOCK,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const downloadLink = createAsyncThunk(
  'products/downloadLink',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.DOWNLOAD_LINK,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const uploadFileApi = createAsyncThunk(
  'products/uploadFile',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.UPLOAD_FILE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const removeStock = createAsyncThunk(
  'products/removeStock',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.REMOVE_STOCK,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getAllProducts = createAsyncThunk(
  'products/getAllProducts',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_PRODUCTS,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getAllCategories = createAsyncThunk(
  'products/getAllCategories',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_ALL_CATEGORIES,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getAllProductsByCode = createAsyncThunk(
  'products/getAllProductsByCode',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_PRODUCTS_BY_CODE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getAllQtyTypes = createAsyncThunk(
  'products/getAllQtyTypes',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_ALL_QTY_TYPES,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);

export const getBasicQtyTypes = createAsyncThunk(
  'products/getBasicQtyTypes',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();

    return await apiCall({
      path: API.GET_BASIC_QTY_TYPES,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
export const deleteTable = createAsyncThunk(
  'table/deleteTable',
  async (data: object, {rejectWithValue}: any) => {
    const token = getToken();
    return await apiCall({
      path: API.DELETE_TABLE,
      token: token,
      method: 'post',
      body: data,
      rejectWithValue: rejectWithValue,
    });
  },
);
interface ProductState {
  products: Array<any>;
  hasMore: boolean;
  totalProducts: any;
  searchLoader: boolean;
  qtyTypes: object;
  camPermission: any;
  pstatus: string;
  psuccess: string;
  ploading: boolean;
  perror: string;
  isEditing: boolean;
  editedValues: any;
  size: number;
  leftSidebarVisible: boolean;
  categories?: Array<any>;
}

const initialState: ProductState = {
  products: [],
  isEditing: false,
  editedValues: {},
  hasMore: true,
  searchLoader: false,
  totalProducts: null,
  qtyTypes: [],
  camPermission: 'denied',
  pstatus: 'idle',
  ploading: false,
  perror: '',
  psuccess: '',
  size:Platform.OS==='windows'? 5 : 3,
  leftSidebarVisible: false,
  categories: [],
};

export const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setClearData1: (state, action) => {
      state.perror = '';
      state.psuccess = '';
      state.ploading = false;
      state.pstatus = 'idle';
    },
    setSearchLoader: (state, action) => {
      state.searchLoader = action.payload;
    },
    setLoading1: (state, action) => {
      state.ploading = action.payload;
    },
    setIsEditing: (state, action) => {
      state.isEditing = action.payload;
    },
    setEditedValues: (state, action) => {
      state.editedValues = action.payload;
    },
    setError1: (state, action) => {
      state.perror = action.payload;
    },
    setProducts: (state, action) => {
      state.products = action.payload;
    },
    setTotalProducts: (state, action) => {
      state.totalProducts = action.payload;
    },
    setSuccess1: (state, action) => {
      state.psuccess = action.payload;
    },
    setCamPermission: (state, action) => {
      state.camPermission = action.payload;
    },
    setSize: (state, action) => {
      state.size = action.payload;
    },

    setLeftSidebarVisible: (state, action) => {
      state.leftSidebarVisible = action.payload;
    },

    setCategories: (state, action) => {
      state.categories = action.payload;
    },
  },
  extraReducers: builder => {
    createAsyncCases(builder, addStock, {});
    createAsyncCases(builder, removeStock, {});

    createAsyncCases(builder, addProduct, {});
    createAsyncCases(builder, updateProduct, {});
    createAsyncCases(builder, deleteProduct, {});
    createAsyncCases(builder, deleteTable, {});

    createAsyncCases(builder, uploadFileApi, {});
    createAsyncCases(builder, downloadLink, {});

    createAsyncCases(builder, getAllProducts, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.products = action.payload.body.products;
        state.totalProducts = action.payload.body.totalProducts;
        state.searchLoader = false;
      },
      rejected: (state, action) => {
        state.products = [];
        state.totalProducts = 0;
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, getAllCategories, {
      fulfilled: (state, action) => {
        state.categories = action.payload.body.categories;
      },
    });

    createAsyncCases(builder, getAllProductsByCode, {
      pending: (state, action) => {
        state.ploading = false;
        state.searchLoader = true;
      },
      fulfilled: (state, action) => {
        state.products = action.payload.body.products;
        state.totalProducts = action.payload.body.totalProducts;
        state.searchLoader = false;
      },
      rejected: (state, action) => {
        state.products = [];
        state.totalProducts = 0;
        state.searchLoader = false;
      },
    });

    createAsyncCases(builder, getBasicQtyTypes, {
      fulfilled: (state, action) => {
        state.qtyTypes = action.payload.body;
      },
    });
  },
});

export const {
  setClearData1,
  setCamPermission,
  setProducts,
  setError1,
  setSuccess1,
  setTotalProducts,
  setSearchLoader,
  setIsEditing,
  setEditedValues,
  setLoading1,
  setSize,
  setLeftSidebarVisible,
  setCategories,
} = productSlice.actions;

export default productSlice.reducer;
