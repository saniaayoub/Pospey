import {createStackNavigator} from '@react-navigation/stack';
import AddProduct from '../screens/App/AddProduct';
import UploadImage from '../screens/App/AddProduct/UploadImage';
import BillGeneration from '../screens/App/BillGeneration';
import OrderComplete from '../screens/App/BillGeneration/OrderComplete';
import SearchProduct from '../screens/App/BillGeneration/searchProduct';
import Customers from '../screens/App/Customers';
import AddCustomers from '../screens/App/Customers/AddCustomers';
import CustomerDetails from '../screens/App/Customers/CustomerDetails';
import Home from '../screens/App/Home';
import Notifications from '../screens/App/Notification';
import Orders from '../screens/App/Orders';
import Report from '../screens/App/Report';
import SalesSummary from '../screens/App/Report/SalesSummary';
import StockSalesSummary from '../screens/App/Report/StockSalesSummary';
import Settings from '../screens/App/Settings';
import FAQS from '../screens/App/Settings/Faqs';
import Help from '../screens/App/Settings/Help';
import Profile from '../screens/App/Settings/Profile';
import Staff from '../screens/App/Settings/Staff';
import Printer from '../screens/App/Printer';
import WinPrinter from '../screens/App/Printer/winPrinter';

import PrinterDetails from '../screens/App/Shop/PrinterDetails';
import Stocks from '../screens/App/Stocks';
import Product from '../screens/App/Stocks/Product';
import {useAppSelector} from '../store/hooks';
import InvoiceSetup from '../screens/App/Settings/InvoiceSetup';
import Shop from '../screens/App/Shop';
import TaxSettings from '../screens/App/Settings/TaxSettings';
import ResTables from '../screens/App/ResTables';
import TermsnConditions from '../screens/Auth/TermsnConditions';
import PrivacyPolicy from '../screens/Auth/PrivacyPolicy';
import Subscription from '../screens/App/Subscription';
import SubsHistory from '../screens/App/Subscription/SubsHistory';
import ProfitLossReport from '../screens/App/Report/ProfitLossReport';
import StockSalesSummaryDetails from '../screens/App/Report/StockSalesSummaryDetails';
import InventoryFlow from '../screens/App/Report/InventoryFlow';
import PendingSubs from '../screens/App/Subscription/PendingSubs';
import Statistics from '../screens/App/Statistics';
import PendingPayments from '../screens/App/Report/PendingPayments';
import BillBarcodeScanner from '../components/BillScanner';
import QuickMenu from '../screens/App/QuickMenu';
import {Platform} from 'react-native';
import InviteLink from '../screens/App/InviteLink';
import PaymentSalesReport from '../screens/App/Report/PaymentSalesReport';

export const HomeScreens = [
  {
    name: 'HomeScreen',
    component: Home,
    key: 'HomeScreen',
  },

  {
    name: 'AddProduct',
    component: AddProduct,
    key: 'AddProduct',
  },
  {
    name: 'UploadImage',
    component: UploadImage,
    key: 'UploadImage',
  },
  {
    name: 'Stocks',
    component: Stocks,
    key: 'Stocks',
  },
  {
    name: 'Product',
    component: Product,
    key: 'Product',
  },

  {
    name: 'BillGeneration',
    component: BillGeneration,
    key: 'BillGeneration',
  },
  ...(Platform.OS === 'windows'
    ? [
        {
          name: 'BillScanScreen',
          component: BillBarcodeScanner,
          key: 'BillScanScreen',
        },
      ]
    : []),
  {
    name: 'SearchProduct',
    component: SearchProduct,
    key: 'SearchProduct',
  },
  {
    name: 'OrderComplete',
    component: OrderComplete,
    key: 'OrderComplete',
  },
  {
    name: 'Customers',
    component: Customers,
    key: 'Customers',
  },
  {
    name: 'AddCustomers',
    component: AddCustomers,
    key: 'AddCustomers',
  },
  {
    name: 'CustomerDetails',
    component: CustomerDetails,
    key: 'CustomerDetails',
  },

  {
    name: 'Report',
    component: Report,
    key: 'Report',
  },

  {
    name: 'SalesSummary',
    component: SalesSummary,
    key: 'SalesSummary',
  },
  {
    name: 'StockSalesSummary',
    component: StockSalesSummary,
    key: 'StockSalesSummary',
  },
  {
    name: 'StockSalesSummaryDetails',
    component: StockSalesSummaryDetails,
    key: 'StockSalesSummaryDetails',
  },

  {
    name: 'ProfitLossReport',
    component: ProfitLossReport,
    key: 'ProfitLossReport',
  },
  {
    name: 'PendingPayments',
    component: PendingPayments,
    key: 'PendingPayments',
  },
  {
    name: 'InventoryFlow',
    component: InventoryFlow,
    key: 'InventoryFlow',
  },
  {
    name: 'PaymentSalesReport',
    component: PaymentSalesReport,
    key: 'PaymentSalesReport',
  },
  {
    name: 'Orders',
    component: Orders,
    key: 'Orders',
  },

  {
    name: 'Notifications',
    component: Notifications,
    key: 'Notifications',
  },

  {
    name: 'Shop',
    component: Shop,
    key: 'Shop',
  },
  {
    name: 'Subscription',
    component: Subscription,
    key: 'Subscription',
  },
  {
    name: 'SubsHistory',
    component: SubsHistory,
    key: 'SubsHistory',
  },
  {
    name: 'Statistics',
    component: Statistics,
    key: 'Statistics',
  },
];

const HomeNav = createStackNavigator();

const HomeStack = () => {
  return (
    <HomeNav.Navigator screenOptions={{headerShown: false}}>
      {HomeScreens?.map(e => {
        return (
          <HomeNav.Screen
            key={e?.key}
            name={e?.name}
            component={e?.component}
          />
        );
      })}
    </HomeNav.Navigator>
  );
};

export const SettingScreens = [
  {
    name: 'SettingsScreen',
    component: Settings,
    key: 'SettingsScreen',
  },
  {
    name: 'Printer',
    component: Printer,
    key: 'Printer',
  },

  {
    name: 'PrinterDetails',
    component: PrinterDetails,
    key: 'PrinterDetails',
  },

  {
    name: 'InvoiceSetup',
    component: InvoiceSetup,
    key: 'InvoiceSetup',
  },

  {
    name: 'Staff',
    component: Staff,
    key: 'Staff',
  },
  {
    name: 'Help',
    component: Help,
    key: 'Help',
  },
  {
    name: 'FAQs',
    component: FAQS,
    key: 'FAQs',
  },
  {
    name: 'Profile',
    component: Profile,
    key: 'Profile',
  },
  {
    name: 'TaxSettings',
    component: TaxSettings,
    key: 'TaxSettings',
  },
  {
    name: 'TermsnConditions',
    component: TermsnConditions,
    key: 'TermsnConditions',
  },
  {
    name: 'invitelink',
    component: InviteLink,
    key: 'invitelink',
  },
  {
    name: 'PrivacyPolicy',
    component: PrivacyPolicy,
    key: 'PrivacyPolicy',
  },
  {
    name: 'Subscription',
    component: Subscription,
    key: 'Subscription',
  },
  {
    name: 'SubsHistory',
    component: SubsHistory,
    key: 'SubsHistory',
  },

  // {
  //   name: 'PendingSubscription',
  //   component: PendingSubs,
  //   key: 'PendingSubscription',
  // },
];

const SettingNav = createStackNavigator();

export const SettingsStack = () => {
  return (
    <SettingNav.Navigator screenOptions={{headerShown: false}}>
      {SettingScreens?.map(e => {
        return (
          <SettingNav.Screen
            key={e?.key}
            name={e?.name}
            component={e?.component}
          />
        );
      })}
    </SettingNav.Navigator>
  );
};

export const QuickMenuScreens = [
  {
    name: 'QuickMenu',
    component: QuickMenu,
    key: 'QuickMenu',
  },
  {
    name: 'ResTables',
    component: ResTables,
    key: 'ResTables',
  },
  {
    name: 'OrderComplete',
    component: OrderComplete,
    key: 'OrderComplete',
  },
  {
    name: 'Customers',
    component: Customers,
    key: 'Customers',
  },
  {
    name: 'AddCustomers',
    component: AddCustomers,
    key: 'AddCustomers',
  },
];

const QuickMenuNav = createStackNavigator();

export const QuickMenuStack = () => {
  return (
    <QuickMenuNav.Navigator screenOptions={{headerShown: false}}>
      {QuickMenuScreens?.map(e => {
        return (
          <QuickMenuNav.Screen
            key={e?.key}
            name={e?.name}
            component={e?.component}
          />
        );
      })}
    </QuickMenuNav.Navigator>
  );
};

export default HomeStack;
