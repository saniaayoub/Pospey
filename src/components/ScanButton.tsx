import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import ImgBack from '../assets/images/ImgBack.svg';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';
import { useTranslation } from 'react-i18next';

type Props = {
  onPress?: () => void;
};

const ScanButton = ({onPress}: Props) => {
  const {t} = useTranslation();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.row,
        styles.marginHS,
        styles.centerAlign,
        styles.paddingLM,
        styles.scanButton,
        styles.justifyBetween,
      ]}>
      <Text style={styles.normalSmall}>{t('SCAN')}</Text>
      <Icon
        name={'qr-code-scanner'}
        size={moderateScale(18)}
        color={theme.colors.text}
        type={'MaterialIcons'}
      />
    </TouchableOpacity>
  );
};

export default ScanButton;
