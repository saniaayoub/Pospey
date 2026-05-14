import {Platform, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import CheckBox from '@react-native-community/checkbox';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import {width} from '../config/constants';
import {navigationRef} from '../navigation';
import {useTranslation} from 'react-i18next';
import i18next from 'i18next';

type CustomProps = {
  setToggleCheckBox: (arg: boolean) => void;
  toggleCheckBox: any;
  text?: string;
  navigation?: any;
  tnC?: boolean;
  tax?: boolean;
  mv?: any;
  style?: any;
};

const Checkbox = ({
  setToggleCheckBox,
  toggleCheckBox,
  navigation,
  text,
  tnC,
  tax,
  mv,
  style,
}: CustomProps) => {
  const {t} = useTranslation();
  const landDir = i18next.dir();
  return (
    <View
      style={[
        styles.row,
        mv ? {marginVertical: mv} : styles.marginVS,
        tnC && Platform.OS !== 'windows'
          ? styles.justifyStart
          : styles.centerAlign,
        style,
      ]}>
      <CheckBox
        style={[
          styles.checkBox,
          Platform.OS == 'windows' && {
            marginLeft: moderateScale(30),
            marginRight: -moderateScale(20),
          },
        ]}
        tintColor={
          Platform.OS === 'ios' ? theme.colors.primary : theme.colors.surface
        }
        tintColors={{
          true: theme.colors.primary,
          false:
            Platform.OS === 'windows'
              ? theme.colors.surface
              : theme.colors.text,
        }}
        onFillColor={theme.colors.primary}
        onCheckColor={theme.colors.surface}
        boxType="square"
        disabled={false}
        shouldRasterizeIOS
        value={toggleCheckBox}
        onValueChange={newValue => {
          if (toggleCheckBox) {
            setToggleCheckBox(false);
          } else {
            setToggleCheckBox(true);
          }
        }}
      />
      {tnC ? (
        <View style={{width: '90%'}}>
          <Text
            style={[
              styles.normalSmall,
              landDir === 'rtl' && {textAlign: 'right'},
            ]}>
            {t('AGREE_TERMS_START')}{' '}
            <Text
              onPress={() => {
                navigationRef.navigate('TermsnConditions');
              }}
              style={styles.underlineTxt}>
              {t('TERMSNCONDION')}
            </Text>{' '}
            {t('AND')}{' '}
            <Text
              onPress={() => {
                navigationRef.navigate('PrivacyPolicy');
              }}
              style={styles.underlineTxt}>
              {t('PRIVACY_POLICY')}
            </Text>{' '}
            {t('AGREE_TERMS_END')}
          </Text>
        </View>
      ) : tax ? (
        <View style={{width: '90%'}}>
          <Text
            style={[
              styles.normalSmall,
              {color: theme.colors.text},
              landDir === 'rtl' && {textAlign: 'right'},
            ]}>
            {t('AGREE_TAX')}{' '}
            <Text
              onPress={() => {
                navigationRef.navigate('TermsnConditions');
              }}
              style={styles.underlineTxt}>
              {t('TERMSNCONDION')}
            </Text>{' '}
          </Text>
        </View>
      ) : Platform.OS === 'windows' ? (
        <View style={{width: '90%'}}>
          <Text style={styles.normalSmall}>{text}</Text>
        </View>
      ) : (
        <Text style={styles.normalSmall}>{text}</Text>
      )}
    </View>
  );
};

export default Checkbox;
