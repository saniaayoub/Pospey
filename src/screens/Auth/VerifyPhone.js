import React, {useEffect, useState} from 'react';
import {Keyboard, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {navigate} from '../../config/constants';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import Wrapper from '../../components/wrapper';
import styles from '../../GlobalStyles';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {navigationRef} from '../../navigation';
import {generateOtpForget, setAccessToken1} from '../../store/onBoarding';
import {useIsFocused} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Input from '../../components/Input';
import {emailRegex} from '../../config/forms';

const VerifyPhone = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const accessToken1 = useAppSelector(state => state.onBoarding.accessToken1);

  const [input, setInput] = useState('');
  const [inError, setInError] = useState('');

  const isFocus = useIsFocused();

  useEffect(() => {
    isFocus && dispatch(setAccessToken1(''));
    isFocus && setInput('');
  }, [isFocus]);

  useEffect(() => {
    if (accessToken1) {
      navigationRef.navigate('VerifyOTP', {from: 'forgot'});
    }
  }, [accessToken1]); // Navigate only when tokenUpdated changes to true

  const handleGenerateOtp = async () => {
    Keyboard.dismiss();
    let username = input?.replace(/^0/, '+92');
    const otpForm = {
      userName: username,
    };

    await AsyncStorage.setItem('userName', username);

    dispatch(generateOtpForget(otpForm));
  };

  const validateInput = value => {
    const phoneRegex = /^\+?[0-9]{7,15}$/; // simple international phone validation

    if (emailRegex.test(value)) {
      return {type: 'email', isValid: true};
    }

    if (phoneRegex.test(value)) {
      return {type: 'phone', isValid: true};
    }

    return {type: null, isValid: false};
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

      <Input
        label={t('EMAIL/PHONE')}
        required={true}
        placeholder={`${t('ENTER_EMAIL/PHONE')}`}
        onChangeText={text => {
          setInput(text);
          if (validateInput(text).isValid) {
            setInError('');
          } else {
            setInError('Enter a valid email or phone number');
          }
        }}
        labelValue={input}
        error={inError}
        textContentType={'username'}
        autoComplete={'username'}
        zIndex={-1}
      />

      <View style={{marginVertical: moderateScale(100)}}></View>
      <Button
        disable={inError !== '' || input === ''}
        title={t('CONFIRM')}
        onPress={handleGenerateOtp}
        style={{zIndex: -1}}
      />
    </Wrapper>
  );
};

export default VerifyPhone;
