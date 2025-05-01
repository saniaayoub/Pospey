import {StyleSheet, Text, View} from 'react-native';
import React, {useEffect} from 'react';
import {navigationRef} from '../../../navigation';
import {useIsFocused} from '@react-navigation/native';

const QuickBillNavigator = ({navigation, route}) => {
  const isFocus = useIsFocused();

  useEffect(() => {
    if (isFocus && route?.params?.from === 'QuickBill') {
      console.log(route?.params, 'checkhhhh');

      navigationRef.navigate('HomeScreen');

      navigation.setParams({from: null});
    } else {
      isFocus && navigationRef.navigate('QuickBill');
    }
  }, [isFocus]);

  return <View>{/* <Text>QuickBillNavigator</Text> */}</View>;
};

export default QuickBillNavigator;

const styles = StyleSheet.create({});
