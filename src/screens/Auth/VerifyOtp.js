import React, {useEffect, useRef, useState} from 'react';
import {Keyboard, StyleSheet, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import Wrapper from '../../components/wrapper';
import {navigate, versionCode} from '../../config/constants';
import styles from '../../GlobalStyles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OtpInput from '../../components/OtpInput';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {
  generateOtp,
  generateOtpForget,
  login,
  register,
  setClearData,
  setUserCredentials,
  verifyOTP,
} from '../../store/onBoarding';
import theme from '../../config/theme';
import {navigationRef} from '../../navigation';
import {useIsFocused} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import i18n from '../../config/i18n';
import messaging from '@react-native-firebase/messaging';
import CustomRBSheet from '../../components/RBSheet';
import {linkTest} from '../../helper/functions';
import PopUp from '../../components/PopUp';

const VerifyOTP = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const versionRBSheet = useRef();

  const fromForgetPass = route?.params?.from === 'forgot';
  const otpForm = route?.params?.otpForm;
  const isFocus = useIsFocused();
  const {error, status} = useAppSelector(state => state.onBoarding);

  const [code, setCode] = useState('');
  const [errorotp, setErrorotp] = useState('');

  useEffect(() => {
    isFocus && dispatch(setClearData(''));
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
    dispatch(verifyOTP({otpCode: code}));
  };

  const handleSubmit = async () => {
    if (route?.params?.from === 'forgot') {
      navigationRef.navigate('ResetPass');
    } else {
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
    const cellNumber = await AsyncStorage.getItem('cellNumber');
    const countryCode = await AsyncStorage.getItem('countryCode');
    const pass = await AsyncStorage.getItem('password');
    await AsyncStorage.setItem('countryCodeNew', countryCode);

    const fcmToken = await messaging().getToken();
    let form = {
      countryCode: countryCode,
      cellNumber: cellNumber,
      password: pass,
      deviceToken: fcmToken,
      version: versionCode,
    };

    dispatch(login(form));
  };

  const handleSendAgain = async () => {
    Keyboard.dismiss();
    const cellNumber = await AsyncStorage.getItem('cellNumber');
    const countryCode = await AsyncStorage.getItem('countryCode');

    let form = {
      countryCode: countryCode,
      cellNumber: cellNumber,
    };

    if (fromForgetPass) {
      dispatch(generateOtpForget(form));
    } else {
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
          {t('SENT_VERIFICATION_CODE')}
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

      <Text
        onPress={handleSendAgain}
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

      <Button
        disable={code.length !== 6 || status !== 'success'}
        title={t('SUBMIT')}
        onPress={handleSubmit}
      />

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
