import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from '../components/Icon';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import HomeStack, {SettingsStack} from './HomeStack';
import Notifications from '../screens/App/Notification';
import Settings from '../screens/App/Settings';
import {moderateScale} from 'react-native-size-matters';
import BillGeneration from '../screens/App/BillGeneration';
import QuickBill from '../screens/App/QuickBill';
import QuickBillNavigator from '../screens/App/QuickBill/QuickBillNavigator';
import {useTranslation} from 'react-i18next';
import {useAppSelector} from '../store/hooks';
import {height, width} from '../config/constants';
import {View} from 'react-native';
import {CommonActions, useIsFocused} from '@react-navigation/native';
import {useEffect} from 'react';
import {navigationRef} from '.';

const Tab = createBottomTabNavigator();

const HomeTabs = () => {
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
          <Icon name="home" size={size} color={color} type={'Foundation'} />
        ) : (
          <Icon
            name="home-outline"
            size={size}
            color={color}
            type={'MaterialCommunityIcons'}
          />
        ),
    },
    {
      name: t('QUICK_BILL'),
      component: QuickBillNavigator,
      key: 'Quick Bill',
      Icon: ({color, size}) =>
        color === theme.colors.primary ? (
          <Icon name="receipt" size={size} color={color} type={'Ionicons'} />
        ) : (
          <Icon
            name="receipt-outline"
            size={size}
            color={color}
            type={'Ionicons'}
          />
        ),
    },
    {
      name: t('NOTIFICATION'),
      component: Notifications,
      key: 'Notification',
      Icon: ({color, size}) =>
        color === theme.colors.primary ? (
          <View style={styles.row}>
            <Icon
              name="bell"
              size={size}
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
              size={size}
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
          <Icon name="settings" size={size} color={color} type={'Ionicons'} />
        ) : (
          <Icon
            name="settings-outline"
            size={size}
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
        tabBarLabelStyle: [
          styles.smallTabText,
          {
            fontWeight: 'bold',
            minWidth: width * 0.22,
          },
        ],
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.text,
      }}>
      {Tabs?.map(tab => {
        return (
          <Tab.Screen
            key={tab?.key}
            name={tab?.name}
            component={tab?.component}
            options={{
              tabBarIcon: ({color, size}) => tab?.Icon({color, size}),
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
