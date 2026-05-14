import AsyncStorage from '@react-native-async-storage/async-storage';
import {Formik} from 'formik';
import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Platform, Text, View} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import styles from '../../GlobalStyles';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import Checkbox from '../../components/CheckBox';
import Input from '../../components/Input';
import Wrapper from '../../components/wrapper';
import {navigate} from '../../config/constants';
import {SignUpSchema} from '../../config/forms';
import {navigationRef} from '../../navigation';
import {useAppDispatch} from '../../store/hooks';
import {generateOtp} from '../../store/onBoarding';

const SignUp = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const [initialValues, setInitialValues] = useState({
    userName: '',
    password: '',
    confirmPassword: '',
    referralCode: '',
    tnC: false,
  });

  const handleGenerateOtp = async (values, resetForm) => {
    Keyboard.dismiss();

    const otpForm = {
      userName: values?.userName,
      invitedByCode: values.referralCode,
    };

    await AsyncStorage.setItem('userName', values?.userName);
    await AsyncStorage.setItem('password', values?.password);
    await AsyncStorage.setItem('referralCode', values.referralCode);

    dispatch(generateOtp(otpForm)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        resetForm();
      }
    });
  };

  return (
    <Wrapper>
      <BackButton
        borderHide={true}
        onPress={() => navigationRef.goBack()}
        style={styles.marginBXS}
      />

      {/* ========  HEADER ======= */}
      <View
        style={[
          styles.justifyStart,
          {
            marginTop:
              Platform.OS === 'ios' ? moderateScale(5) : verticalScale(-5),
          },
        ]}>
        <Text style={styles.heading3}>{t('SIGNUP')}</Text>
        <Text
          style={[
            styles.text,
            Platform.OS == 'ios' && styles.marginTXS,
            styles.marginBM,
          ]}>
          {t('UNLOCK_BUSINESS')}
        </Text>
      </View>

      {/* ========  FORM ========== */}
      <Formik
        initialValues={initialValues}
        isInitialValid={false}
        validationSchema={SignUpSchema}
        onSubmit={(values, {resetForm}) =>
          handleGenerateOtp(values, resetForm)
        }>
        {({
          handleChange,
          handleSubmit,
          values,
          errors,
          isValid,
          setFieldValue,
        }) => (
          <View>
            <Input
              label={t('EMAIL_ADDRESS')}
              required={true}
              placeholder={`${t('ENTER')} ${t('EMAIL_ADDRESS')}`}
              onChangeText={handleChange('userName')}
              labelValue={values.userName}
              error={errors.userName}
              textContentType={'username'}
              autoComplete={'username'}
              zIndex={-1}
              customStyle={{marginBottom: verticalScale(0)}}
            />

            <Input
              label={t('PASSWORD')}
              customStyle={{marginBottom: verticalScale(0)}}
              required={true}
              placeholder={t('ENTER_PASS')}
              secureTextEntry={true}
              onChangeText={handleChange('password')}
              labelValue={values.password}
              error={errors.password}
              textContentType={'password'}
              autoComplete={'password'}
            />

            <Input
              label={t('CONFIRM_PASSWORD')}
              customStyle={{marginBottom: verticalScale(0)}}
              required={true}
              placeholder={t('ENTER_CONFIRM_PASSWORD')}
              secureTextEntry={true}
              onChangeText={handleChange('confirmPassword')}
              labelValue={values.confirmPassword}
              error={errors.confirmPassword}
              textContentType={'password'}
              autoComplete={'password'}
            />

            <Input
              label={t('Referral Code')}
              placeholder={'Enter Referral Code'}
              onChangeText={handleChange('referralCode')}
              customStyle={{marginBottom: verticalScale(0)}}
              labelValue={values.referralCode}
            />

            <Checkbox
              toggleCheckBox={values?.tnC}
              setToggleCheckBox={check => {
                setFieldValue('tnC', check);
              }}
              tnC={true}
            />

            <Button
              disable={!isValid}
              title={t('SIGNUP')}
              style={styles.marginTS}
              onPress={handleSubmit}
            />
          </View>
        )}
      </Formik>

      {/* ========  FOOTER ======= */}
      {/* <OrBreak text={t('OR')} /> */}

      {/* <Button title="Continue with Google" type={'Google'} /> */}

      <Text
        onPress={() => navigate({navigation, to: 'SignIn'})}
        style={[
          styles.normalSmall,
          {alignSelf: 'center', marginBottom: moderateScale(40)},
        ]}>
        {t('ALREADY_HAVE_ACC')}{' '}
        <Text style={[styles.normalSmall, styles.underlineTxt]}>
          {t('SIGNIN')}
        </Text>
      </Text>
    </Wrapper>
  );
};

export default SignUp;
