import AsyncStorage from '@react-native-async-storage/async-storage';
import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {persistReducer, persistStore} from 'redux-persist';
import common from './common';
import Customers from './Customers';
import onBoarding from './onBoarding';
import Orders from './Orders';
import Products from './Products';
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
