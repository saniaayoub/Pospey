import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import {useIsFocused} from '@react-navigation/native';
import {Formik} from 'formik';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {BackHandler, Keyboard, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../GlobalStyles';
import Logo from '../../assets/images/logo.svg';
import Button from '../../components/Button';
import Input from '../../components/Input';
import OrBreak from '../../components/OrBreak';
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
  setInitialCountryCode,
  setUserCredentials,
} from '../../store/onBoarding';

const SignIn = ({navigation}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const isFocus = useIsFocused();
  const versionRBSheet = useRef();
  const [phError, setPhError] = useState('');
  const {initialCountryCode} = useAppSelector(state => state.onBoarding);
  const [toggleCheckBox, setToggleCheckBox] = useState(false);

  const [initialValues, setInitialValues] = useState({
    countryCode: initialCountryCode,
    cellNumber: null,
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
    console.log('first');
    getFCMToken();
    console.log('test');
  }, []);

  const getFCMToken = async () => {
    const fcmToken = await messaging().getToken();

    if (fcmToken) {
      setInitialValues({...initialValues, deviceToken: fcmToken});
    }
  };

  const handleLogin = async (values, restForm) => {
    Keyboard.dismiss();
    let num = values?.cellNumber.replace(values?.countryCode, '');

    num = num.replace(/\s+/g, '');

    dispatch(login({...values, cellNumber: num})).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        await AsyncStorage.setItem('countryCodeNew', values?.countryCode);
        await AsyncStorage.setItem('countryCode', values?.countryCode);
        await AsyncStorage.setItem('password', values?.password);
        await AsyncStorage.setItem('cellNumber', num);

        let ver = await AsyncStorage.getItem('versionMatch');
        if (
          (ver === null && !res?.payload?.body?.versionMatch) ||
          (ver !== null &&
            ver !== res?.payload?.body?.versionMatch.toString() &&
            !res?.payload?.body?.versionMatch)
        ) {
          versionRBSheet?.current?.open();
        }
        await AsyncStorage.setItem(
          'versionMatch',
          res?.payload?.body?.versionMatch.toString(),
        );
        changeLanguage(
          res?.payload?.body?.profileSettings?.userDetail?.language,
        );
        dispatch(
          setUserCredentials({
            countryCode: values?.countryCode,
            cellNumber: num,
          }),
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
          values,
          errors,
          isValid,
        }) => (
          <View>
            <PhoneNumInput
              label={t('PH_NUM')}
              required={true}
              onChangeText={handleChange('cellNumber')}
              labelValue={values.cellNumber}
              onChangeCode={code => {
                setFieldValue('countryCode', code);
                setInitialCountryCode(code);
              }}
              error={phError}
              setError={setPhError}
            />

            <Input
              label={t('PASSWORD')}
              required={true}
              placeholder={t('ENTER_PASS')}
              secureTextEntry={true}
              onChangeText={handleChange('password')}
              labelValue={values.password}
              error={errors.password}
            />

            <View
              style={[styles.row, styles.centerAlign, {alignSelf: 'flex-end'}]}>
              <Text
                onPress={() => navigate({navigation, to: 'VerifyPhone'})}
                style={[styles.normalSmall, styles.underlineTxt]}>
                {t('FORGOT_PASS')}
              </Text>
            </View>

            <Button
              disable={!isValid || phError !== ''}
              onPress={handleSubmit}
              title={t('SIGNIN')}
            />
          </View>
        )}
      </Formik>

      <OrBreak text={t('OR')} />

      <Text
        onPress={() => navigate({navigation, to: 'SignUp'})}
        style={[
          styles.normalSmall,
          styles.underlineTxt,
          styles.marginVS,
          {alignSelf: 'center'},
        ]}>
        {t('CREATE_ACC')}
      </Text>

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
