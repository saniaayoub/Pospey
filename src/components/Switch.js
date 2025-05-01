import {StyleSheet, Switch, Text, View} from 'react-native';
import React from 'react';
import theme from '../config/theme';
import {moderateScale} from 'react-native-size-matters';

const SwitchComp = ({toggleSwitch, value}) => {
  return (
    <Switch
      trackColor={{
        false: theme.colors.greylight,
        true: theme.colors.btnBack,
      }}
      thumbColor={value ? theme.colors.primary : theme.colors.surface}
      ios_backgroundColor={theme.colors.greylight}
      onValueChange={toggleSwitch}
      value={value}
    />
  );
};

export default SwitchComp;
