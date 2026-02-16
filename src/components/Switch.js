import {Platform, StyleSheet, Switch, Text, View} from 'react-native';
import React from 'react';
import theme from '../config/theme';
import {moderateScale} from 'react-native-size-matters';

const SwitchComp = ({toggleSwitch, disable, value}) => {
  return (
    <Switch
      trackColor={{
        false: disable ? theme.colors.disable : theme.colors.greylight,
        true: theme.colors.btnBack,
      }}
      thumbColor={value ? theme.colors.primary : theme.colors.surface}
      ios_backgroundColor={Platform.OS == 'ios' ? theme.colors.greylight : null}
      onValueChange={disable ? null : toggleSwitch}
      value={value}
    />
  );
};

export default SwitchComp;
