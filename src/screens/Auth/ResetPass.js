import {Formik} from 'formik';
import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../components/BackButton';
import Button from '../../components/Button';
import Input from '../../components/Input';
import PopUp from '../../components/PopUp';
import CustomRBSheet from '../../components/RBSheet';
import Wrapper from '../../components/wrapper';
import {ResetPassSchema} from '../../config/forms';
import styles from '../../GlobalStyles';
import {navigationRef} from '../../navigation';
import {useAppDispatch} from '../../store/hooks';
import {resetPass} from '../../store/onBoarding';

const Resetpass = ({navigation}) => {
  const {t} = useTranslation();
  const popUpRef = useRef();
  const dispatch = useAppDispatch();

  const [initialValues, setInitialValues] = useState({
    password: '',
    confirmPassword: '',
  });

  const handleResetPass = async (values, resetForm) => {
    Keyboard.dismiss();
    dispatch(resetPass(values)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        resetForm();
        popUpRef.current.open();
      }
    });
  };

  const onClose = () => {
    popUpRef.current.close();
    // navigationRef.navigate('SignIn');

    navigationRef.reset({
      index: 0,
      routes: [{name: 'SignIn'}],
    });
  };

  return (
    <Wrapper>
      <BackButton borderHide={true} onPress={() => navigation.pop(2)} />
      <View style={[styles.justifyStart, styles.marginBM]}>
        <Text style={styles.heading3}>{t('RESET_PASSWORD')}</Text>
      </View>
      <Formik
        initialValues={initialValues}
        isInitialValid={false}
        validationSchema={ResetPassSchema}
        onSubmit={(values, {resetForm}) => handleResetPass(values, resetForm)}>
        {({handleChange, handleSubmit, values, errors, isValid}) => (
          <View>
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
            />

            <Input
              label={t('CONFIRM_PASSWORD')}
              required={true}
              placeholder={t('ENTER_CONFIRM_PASSWORD')}
              secureTextEntry={true}
              onChangeText={handleChange('confirmPassword')}
              labelValue={values.confirmPassword}
              error={errors.confirmPassword}
              textContentType={'password'}
              autoComplete={'password'}
            />

            <Button
              disable={!isValid}
              title={t('CONFIRM')}
              style={styles.marginVXL}
              onPress={handleSubmit}
            />
          </View>
        )}
      </Formik>
      <CustomRBSheet
        onClose={() => {
          navigationRef.reset({
            index: 0,
            routes: [{name: 'SignIn'}],
          });
        }}
        rbsheetRef={popUpRef}
        height={moderateScale(230)}>
        <PopUp
          onPress={onClose}
          title={t('RESET_PASSWORD')}
          text={t('PASSWORD_RESET_SUCCESS')}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default Resetpass;
