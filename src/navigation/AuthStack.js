import {createStackNavigator} from '@react-navigation/stack';
import {useEffect, useState} from 'react';
import GetStarted from '../screens/Auth/GetStarted';
import SignIn from '../screens/Auth/SignIn';
import SignUp from '../screens/Auth/SignUp';
import Resetpass from '../screens/Auth/ResetPass';
import VerifyPhone from '../screens/Auth/VerifyPhone';
import VerifyOTP from '../screens/Auth/VerifyOtp';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {setStartedAlready} from '../store/onBoarding';
import Splash from '../screens/Auth/Splash';
import LottieSplash from '../screens/Auth/LottieSplash';
import TermsnConditions from '../screens/Auth/TermsnConditions';
import PrivacyPolicy from '../screens/Auth/PrivacyPolicy';
import WaitList from '../screens/Auth/WaitList';

export const AuthScreens = [
  // {
  //   name: 'Splash',
  //   component: Splash,
  //   key: 'Splash',
  // },
  // {
  //   name: 'Splash',
  //   component: LottieSplash,
  //   key: 'Splash',
  // },
  {
    name: 'GetStarted',
    component: GetStarted,
    key: 'GetStarted',
  },
  {
    name: 'SignIn',
    component: SignIn,
    key: 'SignIn',
  },
  {
    name: 'SignUp',
    component: SignUp,
    key: 'SignUp',
  },
  {
    name: 'ResetPass',
    component: Resetpass,
    key: 'ResetPass',
  },
  {
    name: 'VerifyPhone',
    component: VerifyPhone,
    key: 'VerifyPhone',
  },
  {
    name: 'VerifyOTP',
    component: VerifyOTP,
    key: 'VerifyOTP',
  },
  {
    name: 'TermsnConditions',
    component: TermsnConditions,
    key: 'TermsnConditions',
  },
  {
    name: 'PrivacyPolicy',
    component: PrivacyPolicy,
    key: 'PrivacyPolicy',
  },
  {
    name: 'waitlist',
    component: WaitList,
    key: 'waitlist',
  },
];

const Auth = createStackNavigator();

const AuthStack = () => {
  const startedAlready = useAppSelector(
    state => state.onBoarding.startedAlready,
  );
  const [authScreens, setAuthScreens] = useState([...AuthScreens]);

  useEffect(() => {
    if (startedAlready == true) {
      const temp = authScreens?.filter(e => e?.name !== 'GetStarted');
      setAuthScreens(temp);
    }
  }, [startedAlready]);

  return (
    <Auth.Navigator screenOptions={{headerShown: false}}>
      {authScreens?.map(e => {
        return (
          <Auth.Screen key={e?.key} name={e?.name} component={e?.component} />
        );
      })}
    </Auth.Navigator>
  );
};

export default AuthStack;
