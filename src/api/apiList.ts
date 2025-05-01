// export const BASE_URL = 'http://23.227.206.234:5017/api/';
// export const BASE_URL = 'https://pos.qplnk.com/api/';
import {environment} from '../config/constants';
import {EnvironmentEnum} from '../helper/enums';

export const BASE_URL =
  environment === EnvironmentEnum.Staging
    ? 'https://pos-staging.qplnk.com/api/'
    : 'https://pos.qplnk.com/api/';

export const API = {
  LOGIN: `auth/login`,
  SIGNUP: `auth/signup-user`,
  OTP_VERIFY: `auth/verify-otp`,
  VERIFY_WAITLIST: `auth/verify-waitlist-code`,
  FORGOT_PASSWORD: `auth/forgot-password`,
  GENERATE_OTP_FORGET: `auth/generate-otp-forgot`,
  GENERATE_OTP_SIGNUP: `auth/generate-otp-signup`,
  LOGOUT: `auth/logout`,
  ADD_PRODUCT: `product/add-product`,
  UPDATE_PRODUCT: `product/update-product`,
  DELETE_PRODUCT: `product/delete-product`,
  ADD_STOCK: `product/add-stock`,
  REMOVE_STOCK: `product/remove-stock`,
  GET_PRODUCTS: `product/get-products`,
  GET_PRODUCTS_BY_CODE: `product/get-products-by-code`,
  GET_BASIC_QTY_TYPES: `product/get-basic-quantity-types`,
  GET_ALL_QTY_TYPES: `product/get-basic-quantity-types`,
  GET_CUSTOMERS: `customer/get-customers`,
  ADD_CUSTOMER: `customer/add-customer`,
  GET_ORDERS: `order/get-orders`,
  ADD_ORDER: `order/add-order`,
  UPDATE_ORDER: `order/edit-order`,
  DELETE_PAYMENT: `payment/delete-payment`,
  UPDATE_CUSTOMER: `customer/update-customer`,
  GET_STOCK_SUMMARY: `report/get-stock-sales-summary`,
  GET_SALES_SUMMARY: `report/get-sales-summary`,
  ADD_PARTIAL_PAYMENT: `payment/add-payment`,
  GET_ALL_CURRENCIES: `profile/get-all-currencies`,
  GET_ALL_LANGUAGE: `profile/get-all-language`,
  UPDATE_LANGUAGE: `profile/update-language`,
  UPDATE_CURRENCY: `profile/update-currency`,
  GET_PROFILE: `profile/get-profile`,
  UPDATE_PROFILE: `profile/update-profile`,
  GET_SHOP_TYPE: `profile/get-all-shop-type`,
  DELETE_ACCOUNT: `profile/delete-account`,
  GET_USER_ROLES: `staff/get-user-roles`,
  GET_ALL_STAFF: `staff/get-all-staffs`,
  DELETE_STAFF: `staff/delete-staff`,
  ADD_STAFF: `staff/add-staff`,
  UPDATE_STAFF: `staff/update-staff`,
  HELP_SEND_EMAIL: `profile/help-send-email`,
  GET_NOTIFICATIONS: `notification/get-notifications`,
  GET_HOME_SUMMARY: `report/get-home-summary`,
  GET_PDF_LINK: `report/get-report-link`,
  INVOICE_SETUP: `InvoiceSetup/set-invoice-setup`,
  GET_INVOICE_SETUP: `InvoiceSetup/get-invoice-setup`,
  ADD_PRINTER: `PrinterSetting/add-printer-setting`,
  EDIT_PRINTER: `PrinterSetting/update-printer-setting`,
  DELETE_PRINTER: `PrinterSetting/delete-printer-setting`,
  GET_PRINTER: `PrinterSetting/get-printer-settings`,
  DOWNLOAD_LINK: `product/download-product-template`,
  UPLOAD_FILE: `product/upload-product`,
  GET_TAX_SETTINGS: `TaxSetting/get-tax-setting`,
  SET_TAX_SETTINGS: `TaxSetting/set-tax-setting`,
};
export default API;
