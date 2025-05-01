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
import PrinterDetails from '../screens/App/Shop/PrinterDetails';
import Stocks from '../screens/App/Stocks';
import Product from '../screens/App/Stocks/Product';
import {useAppSelector} from '../store/hooks';
import InvoiceSetup from '../screens/App/Settings/InvoiceSetup';
import Shop from '../screens/App/Shop';
import TaxSettings from '../screens/App/Settings/TaxSettings';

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
];

const HomeNav = createStackNavigator();

const HomeStack = () => {
  const {userData} = useAppSelector(state => state.onBoarding);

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

export default HomeStack;
