import React from 'react';
import {useTranslation} from 'react-i18next';
import {StyleSheet, Text, View} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import theme from '../config/theme';

const DropDownSimple = ({
  dataDropdown,
  valueDropdown,
  onChange,
  marginTopText,
  required,
  disableDropDown,
  label,
}) => {
  const {t} = useTranslation();

  return (
    <View>
      <Text
        style={{
          fontSize: theme.fontSizes.medium,
          color: theme.colors.darkText,
          fontFamily: theme.fonts.semiBold,
          marginTop: marginTopText,
        }}>
        {label ? label : t('SELECT_ROLE')}
        {required ? (
          <Text
            style={{
              color: theme.colors.danger,
            }}>
            {' '}
            *
          </Text>
        ) : null}
      </Text>
      <Dropdown
        style={styles.dropdown}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        inputSearchStyle={styles.inputSearchStyle}
        iconStyle={styles.iconStyle}
        data={dataDropdown}
        itemTextStyle={styles.placeholderStyle}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder={t('SELECT')}
        value={valueDropdown}
        onChange={onChange}
        disable={disableDropDown}
      />
    </View>
  );
};

export default DropDownSimple;

const styles = StyleSheet.create({
  dropdown: {
    // margin: 16,
    // borderWidth:1,
    backgroundColor: '#F6F7F9',
    paddingVertical: verticalScale(15),
    marginVertical: verticalScale(10),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(10),

    fontFamily: theme.fonts.medium,
    color: theme.colors.text,
    fontSize: theme.fontSizes.medium,
    lineHeight: theme.fontSizes.xlarge,
  },

  placeholderStyle: {
    fontSize: moderateScale(16),
    color: theme.colors.inputText,
  },
  selectedTextStyle: {
    fontSize: 16,
    fontFamily: theme.fonts.medium,
    color: theme.colors.text,
    fontSize: theme.fontSizes.medium,
    lineHeight: theme.fontSizes.xlarge,
  },
  iconStyle: {
    width: 25,
    height: 25,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: moderateScale(16),
  },
});
