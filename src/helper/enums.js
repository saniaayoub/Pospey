import {Platform} from 'react-native';

// Only import the package if it's not iOS
let ThermalPrinter;

ThermalPrinter = require('react-native-thermal-receipt-printer-image-qr');

const {BLEPrinter, NetPrinter, USBPrinter} = ThermalPrinter;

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
};

const EnvironmentEnum = {
  Staging: 'staging',
  Production: 'production',
};

const DevicesEnum = {
  usb: 'usb',
  net: 'net',
  ble: 'ble',
  dsk: 'dsk',
};

const PrinterList = {
  ble: BLEPrinter,
  usb: USBPrinter,
  net: NetPrinter,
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
};
