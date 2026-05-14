import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';
import {height} from '../config/constants';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {isTablet} from 'react-native-device-info';

const QuickBillCalc = ({onEnter}: any) => {
  const [displayText, setDisplayText] = useState('');
  const {t} = useTranslation();
  const handleButtonPress = (value: any) => {
    if (value === 'AC') {
      setDisplayText('');
    } else if (value === 'd') {
      setDisplayText(prevText => prevText.slice(0, -1));
    } else if (value === 'Enter') {
      if (displayText.length > 0) {
        const text = displayText.split('x');

        const item = text[0];
        const quantity = text.length > 1 ? text[1] : '1';

        const regex = /[a-zA-Z]/; // Regular expression to check if at least one alphabet is present
        if (regex.test(quantity)) {
          Toast.show({
            type: 'error',
            text1: t('QTY_ERROR'),
            // text2: 'This is some something 👋',
          });
        } else {
          onEnter({item, quantity: Number(quantity)});
          setDisplayText('');
        }
      }
    } else {
      setDisplayText(displayText + value);
    }
  };

  return (
    <View style={styless.container}>
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.marginBXS,
          styles.justifyBetween,
          {alignSelf: 'flex-start', width: '100%'},
          isTablet() ? {paddingTop: moderateScale(20)} : null,
        ]}>
        <Text style={styles.regularBold}>
          {t('ITEM')}/{t('PRICE')}
        </Text>
        {/* <Text style={[styles.smallTabText, {paddingBottom: 0}]}>
          {displayText?.length}/4
        </Text> */}
      </View>
      <View
        style={[
          styless.displayContainer,
          {minHeight: isTablet() ? moderateScale(40) : moderateScale(50)},
        ]}>
        <Text style={[styles.text]}>{displayText}</Text>
      </View>

      {/* First row: A, B, C, D, X */}
      <View style={styless.row}>
        {['A', 'B', 'C', 'D'].map(char => (
          <TouchableOpacity
            key={char}
            style={[
              styless.button,
              {
                backgroundColor:
                  char === 'x' ? theme.colors.primary : theme.colors.backdrop,
              },
            ]}
            onPress={() => {
              handleButtonPress(char);
            }}>
            {char === 'x' ? (
              <Icon
                name={'delete'}
                size={moderateScale(24)}
                color={theme?.colors?.surface}
                type="Feather"
              />
            ) : (
              <Text style={styless.buttonText}>{char}</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Number rows */}
      {['789x', '456d', '123c'].map((row, index) => (
        <View key={index} style={styless.row}>
          {row.split('').map(num => (
            <TouchableOpacity
              key={num}
              style={[
                styless.button,
                {
                  backgroundColor:
                    num === 'c' || num === 'd' || num === 'x'
                      ? theme.colors.primary
                      : theme.colors.greylight,
                },
              ]}
              onPress={() => handleButtonPress(num === 'c' ? 'AC' : num)}>
              {num === 'd' ? (
                <Icon
                  name={'delete'}
                  size={moderateScale(24)}
                  color={theme?.colors?.surface}
                  type="Feather"
                />
              ) : (
                <Text style={styless.buttonText}>
                  {num === 'c' ? 'AC' : num}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* Last row: AC, 0, Enter */}
      <View style={styless.row}>
        <TouchableOpacity
          style={[styless.button, {backgroundColor: theme.colors.greylight}]}
          onPress={() => handleButtonPress('.')}>
          <Text style={styless.buttonText}>.</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styless.button, {backgroundColor: theme.colors.greylight}]}
          onPress={() => handleButtonPress('0')}>
          <Text style={styless.buttonText}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styless.button,
            {backgroundColor: theme.colors.primary, minWidth: '25%'},
          ]}
          onPress={() => handleButtonPress('Enter')}>
          <Text style={styless.buttonText}>Enter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styless = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    maxHeight: Platform.OS == 'windows' ? null : height * 0.4,
    paddingBottom: Platform.OS === 'ios' ? 0 : moderateScale(10),
  },
  displayContainer: {
    width: '97%',
    paddingHorizontal: moderateScale(15),
    // paddingBottom: moderateScale(15),
    // padding: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: theme.colors.primary, // Border color on press
    backgroundColor: theme.colors.secondary, // Background color on press
    marginBottom: moderateScale(10),
    borderRadius: moderateScale(4),
  },
  displayText: {
    fontSize: theme.fontSizes.large,
    color: theme.colors.darkText,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(7),
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: isTablet() ? moderateScale(30) : moderateScale(35),
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(5),
    backgroundColor: theme.colors.backdrop,
  },
  buttonText: {
    fontSize: moderateScale(16),
    color: '#fff',
  },
});

export default QuickBillCalc;
