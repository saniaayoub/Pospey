import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {
  CommonActions,
  getFocusedRouteNameFromRoute,
} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {View} from 'react-native';
import {isTablet} from 'react-native-device-info';
import {moderateScale} from 'react-native-size-matters';
import {navigationRef} from '.';
import Icon from '../components/Icon';
import {width} from '../config/constants';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import {UserRoles} from '../helper/enums';
import Notifications from '../screens/App/Notification';
import QuickBill from '../screens/App/QuickBill';
import {useAppSelector} from '../store/hooks';
import HomeStack, {QuickMenuStack, SettingsStack} from './HomeStack';

const Tab = createBottomTabNavigator();

const HomeTabs = () => {
  const {userData} = useAppSelector(state => state.onBoarding);

  const notificationDot = useAppSelector(
    state => state.onBoarding.notificationDot,
  );
  const {t} = useTranslation();
  const Tabs = [
    {
      name: t('HOME'),
      component: HomeStack,
      key: 'Home',
      Icon: ({color, size}) =>
        color === theme.colors.primary ? (
          <Icon
            name="home"
            size={isTablet() ? moderateScale(18) : size}
            color={color}
            type={'Foundation'}
          />
        ) : (
          <Icon
            name="home-outline"
            size={isTablet() ? moderateScale(18) : size}
            color={color}
            type={'MaterialCommunityIcons'}
          />
        ),
    },
    ...(userData?.profileSettings?.shopType !== 'Restaurant' &&
    userData?.role !== UserRoles.Waiter &&
    userData?.role !== UserRoles.StockManager
      ? [
          {
            name: t('QUICK_BILL'),
            component: QuickBill,
            key: 'Quick Bill',
            Icon: ({color, size}) =>
              color === theme.colors.primary ? (
                <Icon
                  name="receipt"
                  size={isTablet() ? moderateScale(18) : size}
                  color={color}
                  type={'Ionicons'}
                />
              ) : (
                <Icon
                  name="receipt-outline"
                  size={isTablet() ? moderateScale(18) : size}
                  color={color}
                  type={'Ionicons'}
                />
              ),
          },
        ]
      : userData?.profileSettings?.shopType === 'Restaurant' &&
        userData?.role !== UserRoles.Waiter &&
        userData?.role !== UserRoles.StockManager
      ? [
          {
            name: t('QUICK_MENU'),
            component: QuickMenuStack,
            key: 'Quick Menu',

            Icon: ({color, size}) =>
              color === theme.colors.primary ? (
                <Icon
                  name="restaurant-menu"
                  size={isTablet() ? moderateScale(18) : size}
                  color={color}
                  type={'MaterialIcons'}
                />
              ) : (
                <Icon
                  name="restaurant-menu"
                  size={isTablet() ? moderateScale(18) : size}
                  color={color}
                  type={'MaterialIcons'}
                />
              ),
          },
        ]
      : []),

    {
      name: t('NOTIFICATION'),
      component: Notifications,
      key: 'Notification',
      Icon: ({color, size}) =>
        color === theme.colors.primary ? (
          <View style={[styles.row]}>
            <Icon
              name="bell"
              size={isTablet() ? moderateScale(18) : size}
              color={color}
              type={'MaterialCommunityIcons'}
            />
            {notificationDot && (
              <View
                style={{
                  backgroundColor: theme.colors.red,
                  width: moderateScale(8),
                  height: moderateScale(8),
                  borderRadius: moderateScale(8 / 2),
                }}
              />
            )}
          </View>
        ) : (
          <View style={styles.row}>
            <Icon
              name="bell-outline"
              size={isTablet() ? moderateScale(18) : size}
              color={color}
              type={'MaterialCommunityIcons'}
            />
            {notificationDot && (
              <View
                style={{
                  backgroundColor: 'red',
                  width: moderateScale(8),
                  height: moderateScale(8),
                  borderRadius: moderateScale(8 / 2),
                }}
              />
            )}
          </View>
        ),
    },
    {
      name: t('SETTINGS'),
      component: SettingsStack,
      key: 'Settings',
      Icon: ({color, size}) =>
        color === theme.colors.primary ? (
          <Icon
            name="settings"
            size={isTablet() ? moderateScale(18) : size}
            color={color}
            type={'Ionicons'}
          />
        ) : (
          <Icon
            name="settings-outline"
            size={isTablet() ? moderateScale(18) : size}
            color={color}
            type={'Ionicons'}
          />
        ),
    },
  ];

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: [styles.bottomTabStyle, null],
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: [
          styles.smallTabText,
          {
            fontWeight: 'bold',
            minWidth: width * 0.22,
          },
        ],

        tabBarItemStyle: styles.centerAlign,
        tabBarLabelPosition: 'below-icon', // crucial for alignment
        tabBarLabelStyle: styles.smallTabText,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.text,
      }}>
      {Tabs?.map(tab => {
        return (
          <Tab.Screen
            key={tab?.key}
            name={tab?.name}
            component={tab?.component}
            options={({route}) => {
              const routeName = getFocusedRouteNameFromRoute(route) ?? 'Home';

              if (
                routeName === 'BillGeneration' ||
                routeName === 'SearchProduct' ||
                routeName === 'QuickMenu' ||
                tab.name === t('QUICK_BILL') ||
                tab.name === t('QUICK_MENU') ||
                routeName === 'invitelink'
              ) {
                // hide tab bar
                return {
                  tabBarStyle: {display: 'none'},
                  tabBarIcon: ({color, size}) => tab?.Icon({color, size}),
                };
              }

              return {
                tabBarIcon: ({color, size}) => tab?.Icon({color, size}),
              }; // show normally
            }}
            listeners={{
              tabPress: e => {
                if (tab?.name === t('HOME')) {
                  e.preventDefault(); // Prevent default behavior
                  navigationRef.dispatch(
                    CommonActions.reset({
                      index: 0,
                      routes: [{name: tab?.name}],
                    }),
                  );
                }
              },
            }}
          />
        );
      })}
    </Tab.Navigator>
  );
};

export default HomeTabs;
