import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../components/BackButton';
import {Messaging} from '../../components/CrossPlatformWrappers/FirebaseWrapper';
import OtpInput from '../../components/OtpInput';
import PopUp from '../../components/PopUp';
import CustomRBSheet from '../../components/RBSheet';
import Wrapper from '../../components/wrapper';
import {navigate, versionCode} from '../../config/constants';
import styles from '../../GlobalStyles';
import {linkTest} from '../../helper/functions';
import {navigationRef} from '../../navigation';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {
  generateOtp,
  generateOtpForget,
  login,
  register,
  setClearData,
  setLoading,
  setSubscribed,
  verifyOTP,
} from '../../store/onBoarding';
// Helper: no-op for unsupported platforms
const dummy = () => {};

let startOtpListener = dummy;
let removeListener = dummy;

// Conditionally import Android OTP functions
if (Platform.OS === 'android') {
  const RNOtpVerify = require('react-native-otp-verify');
  startOtpListener = RNOtpVerify.startOtpListener;
  removeListener = RNOtpVerify.removeListener;
}

const VerifyOTP = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const versionRBSheet = useRef();

  const fromForgetPass = route?.params?.from === 'forgot';
  const isFocus = useIsFocused();
  const {error, status} = useAppSelector(state => state.onBoarding);
  const [code, setCode] = useState('');
  const [errorotp, setErrorotp] = useState('');
  const [remaining, setRemaining] = useState(60);
  const listenerStarted = useRef(false); // track if listener already started

  useEffect(() => {
    if (Platform.OS === 'android') {
      if (!listenerStarted.current) {
        listenerStarted.current = true;

        startOtpListener(message => {
          try {
            // Extract 6-digit OTP
            const match = /(\d{6})/.exec(message);
            if (match) {
              const otp = match[1];
              setCode(otp);
            }
          } catch (e) {
            console.log('OTP parse error:', e);
          }
        });
      }
      return () => {
        removeListener(); // important to avoid stacking
        listenerStarted.current = false;
      };
    }
    return;
  }, []);

  useEffect(() => {
    const startTime = Date.now();
    const endTime = startTime + 60 * 1000;

    const interval = setInterval(() => {
      const now = Date.now();
      const left = Math.max(0, Math.floor((endTime - now) / 1000));
      setRemaining(left);

      if (left <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    isFocus && dispatch(setClearData(''));
    isFocus && dispatch(setSubscribed(false));
  }, [isFocus]);

  useEffect(() => {
    if (error) {
      setErrorotp(error);
    }

    if (code?.length < 6) {
      setErrorotp('');
    }
  }, [error, code]);

  const onSubmit = code => {
    dispatch(verifyOTP({otpCode: code})).then(res => {
      if (res?.error?.message !== 'Rejected') {
        handleSubmit();
      }
    });
  };

  const handleSubmit = async () => {
    if (route?.params?.from === 'forgot') {
      navigationRef.navigate('ResetPass');
    } else {
      dispatch(setLoading(true));
      const pass = await AsyncStorage.getItem('password');
      const referral = await AsyncStorage.getItem('referralCode');
      setCode('');
      dispatch(
        register({
          password: pass,
          invitedByCode: referral,
        }),
      ).then(res => {
        if (res?.error?.message !== 'Rejected') {
          handleLogin();
        }
      });
    }
  };

  const handleLogin = async () => {
    const userName = await AsyncStorage.getItem('userName');
    const pass = await AsyncStorage.getItem('password');

    const fcmToken = await Messaging?.messaging()?.getToken();
    let form = {
      userName: userName,
      password: pass,
      deviceToken: fcmToken,
      version: versionCode,
    };

    dispatch(login(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        dispatch(setSubscribed(false));
      }
    });
  };

  const handleSendAgain = async () => {
    Keyboard.dismiss();
    const userName = await AsyncStorage.getItem('userName');
    const referralCode = await AsyncStorage.getItem('referralCode');

    let form = {
      userName: userName,
    };

    if (fromForgetPass) {
      dispatch(generateOtpForget(form));
    } else {
      form = {
        ...form,
        invitedByCode: referralCode,
      };
      dispatch(generateOtp(form));
    }
  };

  return (
    <Wrapper>
      <BackButton
        borderHide={true}
        onPress={() => navigate({navigation, back: true})}
      />

      {/* ========  HEADER ======= */}
      <View style={styles.justifyStart}>
        <Text style={styles.heading3}>{t('VERIFICATION_CODE')}</Text>
        <Text style={[styles.text, styles.marginVS]}>
          {fromForgetPass
            ? t('SENT_VERIFICATION_CODE_RESET')
            : t('SENT_VERIFICATION_CODE')}
        </Text>
      </View>

      {/* ========  FORM ========== */}

      <OtpInput
        onCodeChanged={code => setCode(code)}
        status={status}
        otp={code}
        errorText={errorotp}
        submit={onSubmit}
      />

      {remaining ? (
        <Text
          style={[
            styles.normalSmall,
            styles.marginTS,
            {marginBottom: moderateScale(200), alignSelf: 'center'},
          ]}>
          {t('RESEND_OTP_IN')}{' '}
          <Text style={[styles.regularBold]}>{remaining}s</Text>
        </Text>
      ) : (
        <TouchableOpacity onPress={handleSendAgain}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginTS,
              {marginBottom: moderateScale(200), alignSelf: 'center'},
            ]}>
            {t('DIDNT_RECEIVE_CODE')}{' '}
            <Text style={[styles.normalSmall, styles.underlineTxt]}>
              {t('SEND_AGAIN')}
            </Text>
          </Text>
        </TouchableOpacity>
      )}

      {/* <Button
        disable={code.length !== 6 || status !== 'success'}
        title={t('SUBMIT')}
        onPress={handleSubmit}
      /> */}

      {/* ========== BOTTOM SHEETS ========= */}
      <CustomRBSheet rbsheetRef={versionRBSheet} height={moderateScale(250)}>
        <PopUp
          title={t('NEW_VERSION')}
          text={t('NEW_VERSION_TEXT')}
          btns={true}
          btnTitle1={t('CLOSE')}
          btnTitle2={t('UPDATE')}
          onBtn1Press={() => versionRBSheet.current.close()}
          onBtn2Press={() => {
            linkTest();
          }}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default VerifyOTP;

const styless = StyleSheet.create({
  borderStyleBase: {
    width: 30,
    height: 45,
  },

  borderStyleHighLighted: {
    borderColor: '#03DAC6',
  },

  underlineStyleBase: {
    width: 30,
    height: 45,
    borderWidth: 0,
    borderBottomWidth: 1,
  },

  underlineStyleHighLighted: {
    borderColor: '#03DAC6',
  },
});
