import {StyleSheet, TouchableOpacity, Text, View, Platform} from 'react-native';
import React, {useCallback, useRef, useState} from 'react';
import theme from '../config/theme';
import styles from '../GlobalStyles';
// import Google from '../assets/images/Google.svg';
import Icon from './Icon';
import {moderateScale} from 'react-native-size-matters';
import i18next from 'i18next';
import {TableSvg, TakeoutDiningSvg} from '../assets/svgs';

type ButtonProps = {
  title?: string;
  style?: object;
  onPress: () => void | Promise<void>; // allow async
  type?: string;
  disable?: boolean;
  textStyle?: object;
  leftIcon?: string;
  rightIcon?: string;
  iconColor?: string;
  iconSize?: number;
  IconComp?: any;
  debounceDelay?: number; // ignore taps within this window (ms). default 600
  lockWhileExecuting?: boolean; // block re-taps while onPress is running (async). default true
};

const Button = ({
  title,
  type,
  disable,
  onPress,
  style,
  textStyle,
  leftIcon,
  rightIcon,
  iconColor,
  iconSize,
  IconComp,
  debounceDelay = 600,
  lockWhileExecuting = true,
}: ButtonProps) => {
  const langDir = i18next.dir();
  const typeCheck = type === 'Google';

  // time-based debounce (leading-only)
  const lastPressRef = useRef<number>(0);

  // optional lock while the handler is executing (for async handlers)
  const [locked, setLocked] = useState(false);

  const handlePress = useCallback(async () => {
    if (disable) return;

    const now = Date.now();

    if (now - lastPressRef.current < debounceDelay) {
      return; // within debounce window -> ignore
    }
    lastPressRef.current = now;

    if (lockWhileExecuting) {
      if (locked) return; // already running
      setLocked(true);
    }

    try {
      const maybePromise = onPress?.();
      if (
        maybePromise &&
        typeof (maybePromise as Promise<void>).then === 'function'
      ) {
        await (maybePromise as Promise<void>);
      }
    } finally {
      if (lockWhileExecuting) setLocked(false);
    }
  }, [disable, debounceDelay, lockWhileExecuting, locked, onPress]);

  return (
    <TouchableOpacity
      disabled={disable || (lockWhileExecuting && locked)}
      onPress={handlePress}
      style={[
        styles.row,
        styles.primaryBtn,
        styles.centerAlign,
        typeCheck ? styles.googleBtn : null,
        disable ? { backgroundColor: theme.colors.disable } : null,
        Platform.OS === 'ios' && { minHeight: moderateScale(35) },
        (leftIcon === 'table' || leftIcon === 'takeoutdining') && { paddingVertical: moderateScale(13) },
        style,
      ]}>
      {/* {typeCheck && <Google />} */}
      {leftIcon === 'table' ? (
        <TableSvg />
      ) : leftIcon === 'takeoutdining' ? (
        <TakeoutDiningSvg />
      ) : leftIcon ? (
        <Icon
          name={leftIcon}
          size={iconSize ? iconSize : moderateScale(18)}
          type={
            leftIcon === 'user-plus'
              ? 'Feather'
              : leftIcon === 'wallet-outline' ||
                leftIcon === 'trash-can-outline' ||
                leftIcon === 'printer-outline' ||
                leftIcon === 'image-plus' ||
                leftIcon === 'whatsapp' ||
                leftIcon === 'clipboard-text-outline' ||
                leftIcon === 'bell-outline'
              ? 'MaterialCommunityIcons'
              : leftIcon === 'receipt-outline'
              ? 'Ionicons'
              : 'MaterialIcons'
          }
          color={iconColor}
          style={title && {marginRight: moderateScale(5)}}
        />
      ) : null}
      {IconComp && <IconComp />}
      {title ? (
        <Text
          style={[
            styles.text,
            styles.btntxt,
            typeCheck ? styles.paddingHM : null,
            typeCheck ? styles.normalSmall : null,
            disable ? {color: theme.colors.greylight} : null,
            textStyle ? textStyle : null,
            Platform.OS === 'ios' && langDir === 'rtl' ? {lineHeight: 0} : null,
            Platform.OS === 'android' ? {marginBottom: moderateScale(3)} : null,
          ]}>
          {title}
        </Text>
      ) : null}
      {rightIcon && (
        <Icon
          name={rightIcon}
          size={moderateScale(12)}
          type={'AntDesign'}
          color={theme.colors.darkGrey}
        />
      )}
    </TouchableOpacity>
  );
};

export default Button;
