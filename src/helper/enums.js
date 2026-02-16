import {Platform} from 'react-native';
import {check} from 'react-native-permissions';

// Only import the package if it's not iOS
let ThermalPrinter;

ThermalPrinter = require('react-native-thermal-receipt-printer-image-qr');

let WinThermalPrinter = {WinPrinter: null};

if (Platform.OS === 'windows') {
  WinThermalPrinter = require('react-native-windows-thermal-printer');
}

const {BLEPrinter, NetPrinter, USBPrinter} = ThermalPrinter;
const {WinPrinter} = WinThermalPrinter;

const PaymentMethodEnum = {
  Cash: 1,
  Card: 2,
};

const OrderStatusEnum = {
  Created: 1,
  Cancelled: 2,
};

const PaymentTypeEnum = {
  Refund: 1,
  OrderPayment: 2,
  BalancePayment: 3,
};

const PaymentStatusEnum = {
  Created: 1,
  Cancelled: 2,
};

const UserRoles = {
  SuperUser: 'SuperUser',
  Manager: 'Manager',
  Staff: 'Staff',
  Cashier: 'Cashier',
  StockManager: 'Stock Manager',
  Waiter: 'Waiter',
};

const EnvironmentEnum = {
  Staging: 'staging',
  Production: 'production',
};

const DevicesEnum = {
  usb: 'usb',
  net: 'net',
  ble: 'ble',
  win: 'win',
  dsk: 'dsk',
};

const PrinterList = {
  ble: BLEPrinter,
  usb: USBPrinter,
  net: NetPrinter,
  win: WinPrinter,
};

const NotiIconTypes = {
  Staff: 'Staff',
  Alert: 'Alert',
  BuyPrice: 'Buy Price',
  SellPrice: 'Sell Price',
  Woocommerce: 'WooCommerce',
  RemoveStock: 'Stock Remove',
  Announcement: 'Announcement',
};

const TransactionTypes = {
  StockIN: 1, // IN
  StockOUT: 2, // OUT
  OrderCREATE: 3, // OUT
  OrderCANCEL: 4, // IN
  BomConsume: 5, // OUT
  BomReturn: 6, // IN
};

export {
  OrderStatusEnum,
  PaymentTypeEnum,
  PaymentStatusEnum,
  UserRoles,
  EnvironmentEnum,
  DevicesEnum,
  PrinterList,
  PaymentMethodEnum,
  NotiIconTypes,
  TransactionTypes,
};
