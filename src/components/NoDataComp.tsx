import React from 'react';
import {Platform, Text, View} from 'react-native';
import {Empty, Bell, Tables, Person, Sales} from '../assets/svgs/index';
import {moderateScale} from 'react-native-size-matters';
import styles from '../GlobalStyles';
import {useTranslation} from 'react-i18next';
import Icon from './Icon';
import theme from '../config/theme';

type Props = {
  type?: string;
  text?: string;
  style?: object;
};

const NoDataComp = ({type, style, text}: Props) => {
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.selfAlign,
        styles.centerAlign,
        styles.flexColumn,
        styles.justifyBetween,
      ]}>
      {type === 'subscription' && Platform.OS !== 'windows' ? (
        <Icon
          name={'file-circle-exclamation'}
          size={moderateScale(50)}
          type="FontAwesome6"
          color={theme.colors.lightTextClr}
        />
      ) : type === 'user' ? (
        <Person width={moderateScale(50)} height={moderateScale(50)} />
      ) : type === 'sales' ? (
        <Sales />
      ) : type === 'tables' ? (
        <Tables />
      ) : type === 'notification' ? (
        <Bell />
      ) : (
        <Empty />
      )}

      <Text style={[styles.normalBold, styles.marginTL, style]}>
        {text ? text : t('NO_PRODUCT_FOUND')}
      </Text>
    </View>
  );
};

export default NoDataComp;
