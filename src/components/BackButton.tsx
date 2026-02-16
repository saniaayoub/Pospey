import i18next from 'i18next';
import React, {useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {Filter} from '../assets/svgs';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';

type ButtonProps = {
  style?: object;
  onPress: () => void;
  type?: string;
  title?: string;
  rightBtn?: string;
  RightComp?: any;
  extraButtonStyle?: any;
  rightButtonPress?: () => void;
  borderHide?: boolean;
  languageChng?: boolean;
  extraBtn?: string;
  onPressExtra?: () => void;
  extraBtnDisable?: boolean;
  subtitle?: string;
  leftBtn?: boolean;
};

const BackButton = ({
  type,
  title,
  rightButtonPress,
  onPress,
  rightBtn,
  style,
  borderHide,
  RightComp,
  extraBtn,
  onPressExtra,
  extraBtnDisable,
  extraButtonStyle,
  subtitle,
  leftBtn = true,
}: ButtonProps) => {
  const langDir = i18next.dir();
  const [disable, setDisable] = useState(false);
  return (
    <View
      style={[
        styles.marginVM,
        styles.marginBM,
        styles.row,
        borderHide ? null : styles.paddingBS,
        borderHide ? null : styles.header,
        RightComp ? {justifyContent: 'space-between'} : null,
        style,
      ]}>
      <View style={[styles.row, styles.centerAlign]}>
        {leftBtn ? (
          <TouchableOpacity
            disabled={disable}
            onPress={() => {
              onPress();
              setDisable(true);
              setTimeout(() => {
                setDisable(false);
              }, 1000);
            }}>
            <Icon
              name={'arrow-left'}
              type={'MaterialCommunityIcons'}
              size={moderateScale(24)}
              color={theme.colors.grey2}
              style={{
                marginTop: moderateScale(5),
                marginLeft: -moderateScale(3),
              }}
            />
          </TouchableOpacity>
        ) : null}

        <View style={[styles.row, styles.centerAlign, styles.marginLS]}>
          <Text
            style={[
              langDir === 'rtl' ? styles.regularBold : styles.heading2,
              // leftBtn && styles.marginLS,
            ]}>
            {title}{' '}
          </Text>
          {subtitle ? <Text style={[styles.text]}>{subtitle}</Text> : null}
        </View>
      </View>

      <View
        style={[
          styles.row,
          extraBtn ? {width: '20%', justifyContent: 'space-between'} : null,
          extraButtonStyle,
        ]}>
        {extraBtn ? (
          <TouchableOpacity disabled={extraBtnDisable} onPress={onPressExtra}>
            <Icon
              name={extraBtn}
              size={moderateScale(24)}
              color={
                extraBtn === 'trash-can-outline' && extraBtnDisable === false
                  ? theme.colors.red
                  : extraBtnDisable === true
                  ? theme.colors.placeholder
                  : theme.colors.primary
              }
              type={'MaterialCommunityIcons'}
            />
          </TouchableOpacity>
        ) : null}
        {rightBtn ? (
          <TouchableOpacity onPress={rightButtonPress}>
            {rightBtn === 'filter' ? (
              <Filter />
            ) : (
              <Icon
                name={rightBtn}
                size={moderateScale(24)}
                color={
                  rightBtn === 'trash-can-outline'
                    ? theme.colors.red
                    : rightBtn === 'information-outline' ||
                      rightBtn === 'view-grid-outline'
                    ? theme.colors.grey2
                    : theme.colors.primary
                }
                type={
                  type
                    ? type
                    : rightBtn === 'dots-three-vertical'
                    ? 'Entypo'
                    : 'MaterialCommunityIcons'
                }
              />
            )}
          </TouchableOpacity>
        ) : null}
      </View>
      {RightComp && <RightComp />}
    </View>
  );
};

export default BackButton;
