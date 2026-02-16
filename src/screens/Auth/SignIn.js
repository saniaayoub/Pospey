import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import {Formik} from 'formik';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {BackHandler, Keyboard, Platform, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../GlobalStyles';
import {Logo} from '../../assets/svgs';
import Button from '../../components/Button';
import Input from '../../components/Input';
import PhoneNumInput from '../../components/PhoneInput';
import PopUp from '../../components/PopUp';
import CustomRBSheet from '../../components/RBSheet';
import Wrapper from '../../components/wrapper';
import {navigate, versionCode, width} from '../../config/constants';
import {LoginSchema} from '../../config/forms';
import i18n from '../../config/i18n';
import theme from '../../config/theme';
import {linkTest} from '../../helper/functions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {
  login,
  setAccessToken1,
  setFcmToken,
  setInitialCountryCode,
  setShowVersion,
  setSubscribed,
} from '../../store/onBoarding';

import {
  Firebase,
  Messaging,
} from '../../components/CrossPlatformWrappers/FirebaseWrapper';
import OrBreak from '../../components/OrBreak';
const messaging = Messaging.getMessaging(Firebase.getApp());

const SignIn = ({navigation}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const isFocus = useIsFocused();
  const versionRBSheet = useRef();
  const [phError, setPhError] = useState('');
  const {initialCountryCode} = useAppSelector(state => state.onBoarding);

  const [initialValues, setInitialValues] = useState({
    email: '',
    // countryCode: initialCountryCode,
    // cellNumber: null,
    password: '',
    deviceToken: '',
    version: versionCode,
  });

  useEffect(() => {
    const backAction = () => {
      // BackHandler.exitApp();
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    isFocus && dispatch(setAccessToken1(''));

    getFCMToken();
  }, []);

  const [deviceToken, setDeviceToken] = useState('');

  const getFCMToken = async () => {
    const fcmToken = await Messaging.getToken(messaging);
    if (fcmToken) {
      setDeviceToken(fcmToken);
      dispatch(setFcmToken(fcmToken));
    }
  };

  const handleLogin = async (values, restForm) => {
    Keyboard.dismiss();
    // let num = values?.cellNumber.replace(values?.countryCode, '');
    // num = num.replace(/\D+/g, '');

    dispatch(login({...values, deviceToken})).then(async res => {
      if (res?.error?.message !== 'Rejected') {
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
              {/* <PhoneNumInput
                label={t('PH_NUM')}
                required={true}
                onChangeText={handleChange('cellNumber')}
                labelValue={values.cellNumber}
                onChangeCode={code => {
                  setFieldValue('countryCode', code);
                  dispatch(setInitialCountryCode(code));
                }}
                error={phError}
                setError={setPhError}
                setFieldValue={setFieldValue}
                setFieldTouched={setFieldTouched}
                validateForm={validateForm}
              /> */}

              <Input
                label={t('EMAIL/PHONE')}
                required={true}
                placeholder={`${t('ENTER_EMAIL/PHONE')}`}
                onChangeText={handleChange('email')}
                labelValue={values.email}
                error={errors.email}
                textContentType={'emailAddress'}
                autoComplete={'email'}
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
                // onPress={() => {
                //   console.log(errors, 'kk');
                // }}
                title={t('SIGNIN')}
                style={{zIndex: -1}}
              />
            </View>
          );
        }}
      </Formik>
      {Platform.OS != 'ios' ? (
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

export default SignIn;
