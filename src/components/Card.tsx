import {Image, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import styles from '../GlobalStyles';
import {TouchableOpacity} from 'react-native-gesture-handler';
import Icon from './Icon';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import {navigate, width} from '../config/constants';
type Props = {
  style: object;
  onPressIcon?: any;
  rightIconTouch?: any;
  title: string;
  leftIcon: string;
  leftImage: any;
  rightIcon: string;
  rightText: string;
  rightImage: any;
  iconType: string;
  iconSize: number;
  iconColor: string;
  options: boolean;
  onPress: () => void;
  navigation: any;
  onPressRightIcon: () => void;
  show: boolean;
  centerAlign?: boolean;
};

const Card = ({
  style,
  title,
  rightIconTouch,
  leftIcon,
  leftImage,
  rightIcon,
  rightText,
  rightImage,
  iconSize,
  iconType,
  iconColor,
  onPressRightIcon,
  options,
  navigation,
  onPress,
  onPressIcon,
  show,
  centerAlign,
}: Props) => {
  const Options = ({title, onPress}: any) => {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.row,
          styles.marginVXS,
          styles.centerAlign,
          styles.justifyBetween,
        ]}>
        <Text
          style={[
            styles.normalSmall,
            {marginLeft: moderateScale(35), color: theme.colors.greyText},
          ]}>
          {title}
        </Text>

        <Icon
          name={'arrow-right'}
          type={'MaterialCommunityIcons'}
          size={moderateScale(18)}
          color={theme.colors.primary}
        />
      </TouchableOpacity>
    );
  };
  return (
    <View
      style={[
        styles.greyBorder,
        styles.paddingVM,
        styles.marginBM,
        style,
        centerAlign ? {alignItems: 'center'} : null,
      ]}>
      {onPress ? (
        <TouchableOpacity
          onPress={onPress}
          style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          <View style={[styles.row, styles.centerAlign]}>
            {leftImage ? (
              <Image
                source={leftImage}
                style={{width: moderateScale(27), height: moderateScale(36)}}
              />
            ) : (
              <Icon
                name={leftIcon}
                type={iconType}
                size={moderateScale(22)}
                color={
                  leftIcon === 'trash-can-outline'
                    ? theme.colors.danger
                    : theme.colors.primary
                }
              />
            )}
            <Text
              style={[styles.regularBold, styles.marginLM, {width: 'auto'}]}>
              {title}
            </Text>
          </View>
          {rightIcon ? (
            rightIconTouch ? (
              <TouchableOpacity onPress={onPressRightIcon}>
                <Icon
                  name={rightIcon}
                  type={
                    iconType === 'MaterialIcons'
                      ? 'MaterialCommunityIcons'
                      : iconType
                      ? iconType
                      : 'FontAwesome6'
                  }
                  size={iconSize ? iconSize : moderateScale(24)}
                  color={iconColor ? iconColor : theme.colors.primary}
                />
              </TouchableOpacity>
            ) : (
              <Icon
                name={rightIcon}
                type={
                  iconType === 'MaterialIcons'
                    ? 'MaterialCommunityIcons'
                    : iconType
                    ? iconType
                    : 'FontAwesome6'
                }
                size={iconSize ? iconSize : moderateScale(24)}
                color={iconColor ? iconColor : theme.colors.primary}
              />
            )
          ) : (
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.justifyBetween,
                rightImage && {width: '25%'},
              ]}>
              <Text
                style={[styles.regularBold, {color: theme.colors.greyText}]}>
                {rightText}
              </Text>
              {rightImage ? (
                <Image
                  source={rightImage}
                  style={{width: moderateScale(36), height: moderateScale(24)}}
                />
              ) : null}
            </View>
          )}
        </TouchableOpacity>
      ) : (
        <View
          // onPress={onPress}
          style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          <View style={[styles.row, styles.centerAlign]}>
            {leftImage ? (
              <Image
                source={leftImage}
                style={{width: moderateScale(27), height: moderateScale(36)}}
              />
            ) : (
              <Icon
                name={leftIcon}
                type={iconType}
                size={moderateScale(22)}
                color={theme.colors.primary}
              />
            )}
            <Text style={[styles.regularBold, styles.marginLM]}>{title}</Text>
          </View>
          {rightIcon ? (
            <Icon
              name={rightIcon}
              type={
                iconType === 'MaterialIcons'
                  ? 'MaterialCommunityIcons'
                  : iconType
                  ? iconType
                  : 'FontAwesome6'
              }
              size={iconSize ? iconSize : moderateScale(24)}
              color={iconColor ? iconColor : theme.colors.primary}
            />
          ) : (
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.justifyBetween,
                rightImage && {width: '25%'},
              ]}>
              <Text
                style={[styles.regularBold, {color: theme.colors.greyText}]}>
                {rightText}
              </Text>
              {rightImage ? (
                <Image
                  source={rightImage}
                  style={{width: moderateScale(36), height: moderateScale(24)}}
                />
              ) : null}
            </View>
          )}
        </View>
      )}

      {options && show ? (
        <View style={styles.marginTS}>
          <Options
            title={'Sales Summary'}
            onPress={() => navigate({navigation, to: 'Summary'})}
          />
          <Options
            title={'Stock Sales Summary'}
            onPress={() => {
              navigate({navigation, to: 'Summary', data: {type: 'stocks'}});
            }}
          />
        </View>
      ) : null}
    </View>
  );
};

export default Card;
