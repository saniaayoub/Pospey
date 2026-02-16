import {createStackNavigator} from '@react-navigation/stack';
import GetStarted from '../screens/Auth/GetStarted';
import PrivacyPolicy from '../screens/Auth/PrivacyPolicy';
import Resetpass from '../screens/Auth/ResetPass';
import SignIn from '../screens/Auth/SignIn';
import SignUp from '../screens/Auth/SignUp';
import TermsnConditions from '../screens/Auth/TermsnConditions';
import VerifyOTP from '../screens/Auth/VerifyOtp';
import VerifyPhone from '../screens/Auth/VerifyPhone';
import WaitList from '../screens/Auth/WaitList';
import {useAppSelector} from '../store/hooks';

export const AuthScreens = [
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
  const authScreens = [
    ...(startedAlready == true
      ? []
      : [
          {
            name: 'GetStarted',
            component: GetStarted,
            key: 'GetStarted',
          },
        ]),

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
