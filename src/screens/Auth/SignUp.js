import AsyncStorage from '@react-native-async-storage/async-storage';
import {Formik} from 'formik';
import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Platform, Text, View} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import styles from '../../GlobalStyles';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import Checkbox from '../../components/CheckBox';
import Input from '../../components/Input';
import PhoneNumInput from '../../components/PhoneInput';
import CustomRBSheet from '../../components/RBSheet';
import DropDown from '../../components/dropdown';
import List from '../../components/list';
import Wrapper from '../../components/wrapper';
import {navigate} from '../../config/constants';
import {SignUpSchema} from '../../config/forms';
import images from '../../config/images';
import {navigationRef} from '../../navigation';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {generateOtp} from '../../store/onBoarding';

const languages = [
  {languageName: 'English', image: images.images.usflag},
  {languageName: 'اردو', image: images.images.pakflag},
  // {name: 'हिन्दी', image: images.images.indflag},
];

const SignUp = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const {status} = useAppSelector(state => state.onBoarding);

  const langListRef = useRef();

  const [language, setLanguage] = useState(languages[0]);

  const [phError, setPhError] = useState('');
  const [initialValues, setInitialValues] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    referralCode: '',
    tnC: false,
  });

  const handleGenerateOtp = async (values, resetForm) => {
    Keyboard.dismiss();

    let num = values?.cellNumber.replace(values?.countryCode, '');
    num = num.replace(/\D+/g, '');

    const otpForm = {
      email: values?.email,
      invitedByCode: values.referralCode,
    };

    await AsyncStorage.setItem('email', values?.email);
    await AsyncStorage.setItem('password', values?.password);
    await AsyncStorage.setItem('referralCode', values.referralCode);

    dispatch(generateOtp(otpForm)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        resetForm();
      }
    });
  };

  const changeLanguage = item => {
    setLanguage(item);
    const form = {
      languageId: item?.languageId,
    };
    // dispatch(updateLanguage(form));
    langListRef.current.close();
  };

  const LanguageDropdown = () => {
    return (
      <DropDown
        imageLeft={language?.image}
        value={language?.languageName}
        customStyle={{width: '40%'}}
        rightIcon={true}
        border={true}
        onSelect={() => langListRef.current.open()}
      />
    );
  };

  return (
    <Wrapper>
      <BackButton
        borderHide={true}
        onPress={() => navigationRef.goBack()}
        // RightComp={LanguageDropdown}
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
          handleBlur,
          handleSubmit,
          values,
          errors,
          isValid,
          setFieldValue,
        }) => (
          <View>
            {/* <PhoneNumInput
              label={t('PH_NUM')}
              required={true}
              onChangeText={handleChange('cellNumber')}
              onChangeCode={code => {
                setFieldValue('countryCode', code);
              }}
              labelValue={values.cellNumber}
              error={phError}
              setError={setPhError}
            /> */}

            <Input
              label={t('EMAIL_ADDRESS')}
              required={true}
              placeholder={`${t('ENTER')} ${t('EMAIL_ADDRESS')}`}
              onChangeText={handleChange('email')}
              labelValue={values.email}
              error={errors.email}
              textContentType={'emailAddress'}
              autoComplete={'email'}
              setFieldValue={setFieldValue}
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
              disable={!isValid || phError !== ''}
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
      <CustomRBSheet rbsheetRef={langListRef} height={moderateScale(200)}>
        <List
          data={languages}
          selected={language}
          onSelect={lang => changeLanguage(lang)}
          // search={true}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default SignUp;
