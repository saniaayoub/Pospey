import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Alert} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';
import Toast from 'react-native-toast-message';
import Button from './Button';
import {useTranslation} from 'react-i18next';

const CalculatorScreen = ({onEnter, onBackPress}: any) => {
  const [displayText, setDisplayText] = useState('');
  const {t} = useTranslation();
  const handleButtonPress = (value: any) => {
    if (value === 'AC') {
      setDisplayText('');
    } else if (value === 'x') {
      setDisplayText(prevText => prevText.slice(0, -1));
    } else if (value === 'Enter') {
      const regex = /[a-zA-Z]/; // Regular expression to check if at least one alphabet is present
      if (!regex.test(displayText)) {
        Toast.show({
          type: 'error',
          text1: 'Input must contain at least one alphabet',
          // text2: 'This is some something 👋',
        });
      } else {
        onEnter(displayText);
      }
    } else {
      if (displayText?.length !== 4) {
        setDisplayText(displayText + value);
      }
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
          {
            alignSelf: 'flex-start',
            width: '100%',
          },
        ]}>
        <Text style={styles.regularBold}>Quick Code</Text>
        <Text style={[styles.smallTabText, {paddingBottom: 0}]}>
          {displayText?.length}/4
        </Text>
      </View>
      <View style={[styless.displayContainer, {minHeight: moderateScale(60)}]}>
        <Text style={styles.text}>{displayText}</Text>
      </View>

      {/* First row: A, B, C, D, X */}
      <View style={styless.row}>
        {['A', 'B', 'C', 'D', 'x'].map(char => (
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
      {['789', '456', '123'].map((row, index) => (
        <View key={index} style={styless.row}>
          {row.split('').map(num => (
            <TouchableOpacity
              key={num}
              style={[
                styless.button,
                {backgroundColor: theme.colors.greylight},
              ]}
              onPress={() => handleButtonPress(num)}>
              <Text style={styless.buttonText}>{num}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      {/* Last row: AC, 0, Enter */}
      <View style={styless.row}>
        <TouchableOpacity
          style={[styless.button, {backgroundColor: theme.colors.primary}]}
          onPress={() => handleButtonPress('AC')}>
          <Text style={styless.buttonText}>AC</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styless.button, {backgroundColor: theme.colors.greylight}]}
          onPress={() => handleButtonPress('0')}>
          <Text style={styless.buttonText}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styless.button, {backgroundColor: theme.colors.primary}]}
          onPress={() => handleButtonPress('Enter')}>
          <Text style={styless.buttonText}>Enter</Text>
        </TouchableOpacity>
      </View>

      <Button
        title={t('BACK')}
        onPress={onBackPress}
        style={[
          styles.whiteBtn,
          {borderColor: theme.colors.border},
          {width: '100%'},
        ]}
        textStyle={[styles.regularBold, styles.purpleBold]}
      />
    </View>
  );
};

const styless = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  displayContainer: {
    width: '100%',
    padding: moderateScale(12),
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
    marginHorizontal: moderateScale(5),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.backdrop,
    paddingVertical: moderateScale(7),
    borderRadius: moderateScale(8),
  },
  buttonText: {
    fontSize: 20,
    color: '#fff',
  },
});

export default CalculatorScreen;
