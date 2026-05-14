import {ScrollView, View} from 'react-native';
import React from 'react';
import styles from '../GlobalStyles';

type ContainerProps = {
  children: React.ReactNode;
  style: object;
  scroll: boolean;
};

const Wrapper = ({children, style, scroll = true}: ContainerProps) => {
  return (
    <View style={[styles.main, style]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[{flexGrow: 1}]}
          keyboardShouldPersistTaps={'handled'}
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[style]}>{children}</View>
      )}
    </View>
  );
};

export default Wrapper;
