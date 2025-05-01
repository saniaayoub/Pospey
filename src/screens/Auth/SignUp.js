import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import {Formik} from 'formik';
import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Text, View} from 'react-native';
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

  const isFocus = useIsFocused();
  const accessToken1 = useAppSelector(state => state.onBoarding.accessToken1);
  const {initialCountryCode, status} = useAppSelector(
    state => state.onBoarding,
  );

  const langListRef = useRef();

  const [language, setLanguage] = useState(languages[0]);

  const [phError, setPhError] = useState('');
  const [initialValues, setInitialValues] = useState({
    countryCode: initialCountryCode,
    cellNumber: '',
    password: '',
    confirmPassword: '',
    referralCode: '',
    tnC: false,
  });

  const handleGenerateOtp = async (values, resetForm) => {
    Keyboard.dismiss();

    let num = values?.cellNumber.replace(values?.countryCode, '');
    num = num.replace(/\s+/g, '');

    const otpForm = {
      countryCode: values?.countryCode,
      cellNumber: num,
      invitedByCode: values.referralCode,
    };

    await AsyncStorage.setItem('password', values?.password);
    await AsyncStorage.setItem('countryCode', values?.countryCode);
    await AsyncStorage.setItem('cellNumber', num);

    await AsyncStorage.setItem('referralCode', values.referralCode);

    dispatch(generateOtp(otpForm)).then(e => {
      resetForm();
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
      />

      {/* ========  HEADER ======= */}
      <View style={[styles.justifyStart, {marginTop: verticalScale(-5)}]}>
        <Text style={styles.heading3}>{t('SIGNUP')}</Text>
        <Text style={[styles.text, styles.marginTS, styles.marginBL]}>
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
            <PhoneNumInput
              label={t('PH_NUM')}
              required={true}
              onChangeText={handleChange('cellNumber')}
              onChangeCode={code => {
                setFieldValue('countryCode', code);
              }}
              labelValue={values.cellNumber}
              error={phError}
              setError={setPhError}
            />

            <Input
              label={t('PASSWORD')}
              customStyle={{marginBottom: verticalScale(5)}}
              required={true}
              placeholder={t('ENTER_PASS')}
              secureTextEntry={true}
              onChangeText={handleChange('password')}
              labelValue={values.password}
              error={errors.password}
            />

            <Input
              label={t('CONFIRM_PASSWORD')}
              customStyle={{marginBottom: verticalScale(5)}}
              required={true}
              placeholder={t('ENTER_CONFIRM_PASSWORD')}
              secureTextEntry={true}
              onChangeText={handleChange('confirmPassword')}
              labelValue={values.confirmPassword}
              error={errors.confirmPassword}
            />

            <Input
              label={t('Referral Code')}
              placeholder={'Enter Referral Code'}
              // secureTextEntry={true}
              onChangeText={handleChange('referralCode')}
              customStyle={{marginBottom: verticalScale(5)}}
              labelValue={values.referralCode}
              // error={errors.confirmPassword}
            />

            <Checkbox
              toggleCheckBox={values?.tnC}
              setToggleCheckBox={check => {
                setFieldValue('tnC', check);
              }}
              tnC={true}
            />

            {/* <TouchableOpacity onPress={() =>   navigationRef.navigate('waitlist')}
        >
          <Text style={[styles.regularBold, styles.marginVXS]}>TESTINGGGG</Text>
        </TouchableOpacity>
 */}

            <Button
              disable={!isValid || phError !== ''}
              title={t('SIGNUP')}
              style={styles.marginTL}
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
          styles.marginVS,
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
