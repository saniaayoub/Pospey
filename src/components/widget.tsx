import {Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import styles from '../GlobalStyles';
import Icon from './Icon';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import theme from '../config/theme';

type Props = {
  width: number;
  text: string;
  icon: string;
  font: number;
  type: string;
  onPress?: () => void;
  style?: object;
};
const Widget = ({
  width,
  type,
  icon,
  font,
  text,
  style,
  Svg,
  onPress,
}: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.greyBorder,
        styles.marginBS,
        styles.centerAlign,
        {height: moderateScale(60), paddingHorizontal: 0},
        style,
        // width>? {width: 20%,} : null,
      ]}>
      {Svg ? (
        <Svg />
      ) : (
        <Icon
          name={icon}
          size={
            icon === 'person-outline' ? moderateScale(28) : moderateScale(24)
          }
          color={theme.colors.text}
          type={type}
          style={{
            marginBottom:
              icon === 'person-outline' && Platform.OS !== 'windows'
                ? -moderateScale(3)
                : moderateScale(0),
          }}
        />
      )}

      <Text
        style={[
          styles.smallTabText,
          {fontSize: font ? font : theme.fontSizes.regular, paddingBottom: 0},
        ]}>
        {text}
      </Text>
    </TouchableOpacity>
  );
};

export default Widget;
