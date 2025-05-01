import React from 'react';
import {Text, View} from 'react-native';
import Empty from '../assets/images/Empty.svg';
import Person from '../assets/images/person.svg';
import Sales from '../assets/images/sales.svg';
import Bell from '../assets/images/Bell.svg';

import styles from '../GlobalStyles';
import {useTranslation} from 'react-i18next';

type Props = {
  type?: string;
  text?: string;
};

const NoDataComp = ({type, text}: Props) => {
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.selfAlign,
        styles.centerAlign,
        styles.flexColumn,
        styles.justifyBetween,
      ]}>
      {type === 'user' ? <Person /> : type === 'sales' ? <Sales /> : type==='notification'?  <Bell /> :<Empty />}

      <Text style={[styles.normalBold, styles.marginTL]}>
        {text ? text : t('NO_PRODUCT_FOUND')}
      </Text>
    </View>
  );
};

export default NoDataComp;
