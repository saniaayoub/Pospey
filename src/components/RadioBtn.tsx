import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import styless from '../GlobalStyles';
import { moderateScale } from 'react-native-size-matters';
import theme from '../config/theme';

const RadioButton = ({ options, selected, onSelect }: any) => {
  return (
    <View>
      {options.map((option: any) => (
        <TouchableOpacity
          key={option.value}
          style={styles.radioContainer}
          onPress={() => onSelect()}>
          <View
            style={[styles.radioCircle, selected && styles.selectedCircle]}
          />
          <Text style={[styless.normalSmall, { marginBottom: moderateScale(3) }]}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const RadioButtonComp = ({
  label,
  value,
  setSelectedValue,
  selectedValue,
  style,
}: any) => {
  const options = [{ label: label, value: value }];

  return (
    <View
      style={[
        styless.row,
        styless.centerAlign,
        styless.marginVS,
        { justifyContent: 'flex-start', },
        style,
      ]}>
      <RadioButton
        options={options}
        selected={selectedValue}
        onSelect={() => setSelectedValue(!selectedValue)}
      />
    </View>
  );
};
export default RadioButtonComp;

const styles = StyleSheet.create({
  radioContainer: {
    flexDirection: 'row',
    // justifyContent: 'center',
    // alignItems: 'center',
  },
  radioCircle: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    borderWidth: 2,
    borderColor: theme.colors.greylight,
    marginRight: moderateScale(10),

  },
  selectedCircle: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.primary,
    borderWidth: 5,
  },
});
