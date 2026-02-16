import React from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import { ActivityIndicator } from 'react-native';
import theme from '../config/theme';

const Loader = ({ isLoading }: any) => {
  if (isLoading) {
    return (
      <View
        style={[
          styles.container,

        ]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  } else return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'absolute',
    zIndex: 999,
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
export default Loader;
