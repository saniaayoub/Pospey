import {
  persistStore,
  persistReducer,
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import {
  configureStore,
  applyMiddleware,
  combineReducers,
} from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import common from './common';
import {thunk} from 'redux-thunk';
import onBoarding from './onBoarding';
import Products from './Products';
import Customers from './Customers';
import Orders from './Orders';
import Profile from './Profile';

const allReducer = combineReducers({
  common,
  onBoarding,
  Products,
  Customers,
  Orders,
  Profile,
});

const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
};

const persistedReducers = persistReducer(persistConfig, allReducer);

export const store = configureStore({
  reducer: persistedReducers,
  // middleware: getDefaultMiddleware => getDefaultMiddleware().concat(thunk),
});

export const persister = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
