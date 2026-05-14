import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import {Formik} from 'formik';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Platform, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../GlobalStyles';
import {Logo} from '../../assets/svgs';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Wrapper from '../../components/wrapper';
import {navigate, versionCode, width} from '../../config/constants';
import {LoginSchema} from '../../config/forms';
import i18n from '../../config/i18n';
import theme from '../../config/theme';
import {
  authenticateWithBiometrics,
  checkBiometricAvailability,
} from '../../helper/functions';
import {useAppDispatch} from '../../store/hooks';
import {
  login,
  setAccessToken,
  setAccessToken1,
  setFcmToken,
  setShowVersion,
  setSubscribed,
  setUserData,
} from '../../store/onBoarding';
import {
  Firebase,
  Messaging,
} from '../../components/CrossPlatformWrappers/FirebaseWrapper';
import OrBreak from '../../components/OrBreak';
import KeychainWrapper from '../../components/CrossPlatformWrappers/KeychainWrapper';

const messaging = Messaging.getMessaging(Firebase.getApp());

const SignIn = ({navigation}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const isFocus = useIsFocused();
  const [deviceToken, setDeviceToken] = useState('');
  const [initialValues, setInitialValues] = useState({
    userName: '',
    password: '',
    deviceToken: '',
    version: versionCode,
  });

  const enableBiometricLogin = async loginData => {
    const result = await checkBiometricAvailability();

    if (result.isAvailable) {
      const success = await authenticateWithBiometrics();

      if (!success) return;
      await KeychainWrapper.saveCredentials(loginData);
    }
  };

  useEffect(() => {
    isFocus && dispatch(setAccessToken1(''));
    getFCMToken();
  }, []);

  const getFCMToken = async () => {
    const fcmToken = await Messaging.getToken(messaging);
    if (fcmToken) {
      setDeviceToken(fcmToken);
      dispatch(setFcmToken(fcmToken));
    }
  };

  const frecou = arr => {
    const coufre = arr.reduce((acc, a) => {
      //{'a':2,'b':1}['a','a','b','c']

      return (acc[a] = acc[a] ? acc[a] + 1 : 1);
    }, {});
    return coufre;
  };
  const handleLogin = async (values, restForm) => {
    Keyboard.dismiss();
    let username = values?.userName?.replace(/^0/, '+92');
    dispatch(
      login({...values, userName: username, deviceToken: deviceToken}),
    ).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        await enableBiometricLogin(res?.payload?.body);
        dispatch(setSubscribed(true));
        await AsyncStorage.setItem('password', values?.password);

        let ver = await AsyncStorage.getItem('versionMatch');
        if (
          (ver === null && !res?.payload?.body?.versionMatch) ||
          (ver !== null &&
            ver !== res?.payload?.body?.versionMatch.toString() &&
            !res?.payload?.body?.versionMatch)
        ) {
          dispatch(setShowVersion(true));
        }
        await AsyncStorage.setItem(
          'versionMatch',
          res?.payload?.body?.versionMatch.toString(),
        );
        changeLanguage(
          res?.payload?.body?.profileSettings?.userDetail?.language,
        );

        await AsyncStorage.setItem(
          'language',
          res?.payload?.body?.profileSettings?.userDetail?.language?.languageSymbol?.trim(),
        );

        restForm();
      }
    });
  };

  const changeLanguage = item => {
    i18n.changeLanguage(item?.languageSymbol?.trim());
  };

  return (
    <Wrapper>
      <View style={[styles.marginTXL, styles.marginBM, styles.centerAlign]}>
        <Logo width={moderateScale(width * 0.53)} height={moderateScale(40)} />
      </View>
      <View style={styles.justifyStart}>
        <Text style={styles.heading3}>{t('SIGNIN')}</Text>

        <Text
          style={[
            styles.text,
            styles.marginTS,
            styles.marginBL,
            {fontFamily: theme.fonts.regular},
          ]}>
          {t('WELCOME')}
        </Text>
      </View>

      <Formik
        initialValues={initialValues}
        isInitialValid={false}
        enableReinitialize={true}
        validationSchema={LoginSchema}
        onSubmit={(values, {resetForm}) => handleLogin(values, resetForm)}>
        {({
          handleChange,
          handleSubmit,
          setFieldValue,
          setFieldTouched,
          validateForm,
          values,
          errors,
          isValid,
        }) => {
          return (
            <View style={{zIndex: -1}}>
              <Input
                label={t('EMAIL/PHONE')}
                required={true}
                placeholder={`${t('ENTER_EMAIL/PHONE')}`}
                onChangeText={handleChange('userName')}
                labelValue={values.userName}
                error={errors.userName}
                textContentType={'username'}
                autoComplete={'username'}
                zIndex={-1}
                style={{marginTop: moderateScale(-5)}}
              />

              <Input
                label={t('PASSWORD')}
                required={true}
                placeholder={t('ENTER_PASS')}
                secureTextEntry={true}
                onChangeText={handleChange('password')}
                labelValue={values.password}
                error={errors.password}
                textContentType={'password'}
                autoComplete={'password'}
                setFieldValue={setFieldValue}
                zIndex={-1}
              />

              <View
                style={[
                  styles.row,
                  styles.centerAlign,
                  {alignSelf: 'flex-end', zIndex: -1},
                ]}>
                <Text
                  onPress={() => navigate({navigation, to: 'VerifyPhone'})}
                  style={[styles.normalSmall, styles.underlineTxt]}>
                  {t('FORGOT_PASS')}
                </Text>
              </View>

              <Button
                disable={!isValid}
                onPress={handleSubmit}
                title={t('SIGNIN')}
                style={{zIndex: -1}}
              />
            </View>
          );
        }}
      </Formik>

      {Platform.OS === 'android' ? (
        <>
          <OrBreak text={t('OR')} zIndex={-10} />

          <Text
            onPress={() => navigate({navigation, to: 'SignUp'})}
            style={[
              styles.normalSmall,
              styles.underlineTxt,
              styles.marginVS,
              {alignSelf: 'center', zIndex: -10},
            ]}>
            {t('CREATE_ACC')}
          </Text>
        </>
      ) : null}
    </Wrapper>
  );
};

export default SignIn;
