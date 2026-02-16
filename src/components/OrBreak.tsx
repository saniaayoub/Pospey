import {Alert, Platform, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import styles from '../GlobalStyles';
import theme from '../config/theme';
import {moderateScale} from 'react-native-size-matters';
import {isTablet} from 'react-native-device-info';

const OrBreak = ({text, zIndex}: any) => {
  return (
    <View
      style={[
        styles.row,
        styles.centerAlign,
        text && Platform.OS !== 'windows' ? styles.justifyBetween : null,
        isTablet() && {justifyContent: 'center'},
        zIndex && {zIndex: zIndex},
      ]}>
      {text ? (
        <>
          <View style={styles.line} />
          <Text
            style={[
              styles.normalSmall,
              styles.marginHM,
              {color: theme?.colors.greylight},
            ]}>
            {text}
          </Text>
          <View style={styles.line} />
        </>
      ) : (
        <View
          style={[
            styles.line,
            {width: '80%', alignSelf: 'center', marginTop: moderateScale(14)},
          ]}
        />
      )}
    </View>
  );
};

export default OrBreak;
