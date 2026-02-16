import React, {useEffect, useState} from 'react';
import {Keyboard, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {navigate} from '../../config/constants';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import PhoneNumInput from '../../components/PhoneInput';
import Wrapper from '../../components/wrapper';
import styles from '../../GlobalStyles';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {navigationRef} from '../../navigation';
import {generateOtpForget, setAccessToken1} from '../../store/onBoarding';
import {useIsFocused} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Input from '../../components/Input';

const VerifyPhone = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const accessToken1 = useAppSelector(state => state.onBoarding.accessToken1);
  const {initialCountryCode} = useAppSelector(state => state.onBoarding);
  const [countryCode, setCountryCode] = useState(initialCountryCode);
  const [cellNumber, setCellNumber] = useState('');

  const [phError, setPhError] = useState('');
  const isFocus = useIsFocused();

  useEffect(() => {
    isFocus && dispatch(setAccessToken1(''));
    isFocus && setCellNumber('');
  }, [isFocus]);

  useEffect(() => {
    if (accessToken1) {
      navigationRef.navigate('VerifyOTP', {from: 'forgot'});
    }
  }, [accessToken1]); // Navigate only when tokenUpdated changes to true

  const handleGenerateOtp = async () => {
    Keyboard.dismiss();
    let num = cellNumber.replace(countryCode, '');
    num = num.replace(/\D+/g, '');

    const otpForm = {
      // email: '',
      countryCode: countryCode,
      cellNumber: num,
    };

    await AsyncStorage.setItem('countryCode', countryCode);
    await AsyncStorage.setItem('cellNumber', num);

    dispatch(generateOtpForget(otpForm));
  };

  return (
    <Wrapper>
      <BackButton
        borderHide={true}
        onPress={() => navigate({navigation, back: true})}
      />
      <View style={[styles.justifyStart, styles.marginBM]}>
        <Text style={styles.heading3}>{t('RESET_PASSWORD')}</Text>
      </View>

      {/* <Input
        label={t('EMAIL')}
        required={true}
        placeholder={t('ENTER_EMAIL')}
        // onChangeText={handleChange('email')}
        // labelValue={values.email}
        // error={errors.email}
        // setFieldValue={setFieldValue}
        textContentType={'emailAddress'}
        autoComplete={'email'}
        zIndex={-1}
      /> */}

      <PhoneNumInput
        label={t('PH_NUM')}
        required={true}
        onChangeText={setCellNumber}
        onChangeCode={code => {
          setCountryCode(code);
        }}
        labelValue={cellNumber}
        error={phError}
        setError={setPhError}
      />
      <View style={{marginVertical: moderateScale(100)}}></View>
      <Button
        disable={phError !== '' || cellNumber === ''}
        title={t('CONFIRM')}
        onPress={handleGenerateOtp}
        style={{zIndex: -1}}
      />
    </Wrapper>
  );
};

export default VerifyPhone;
