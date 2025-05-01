import React from 'react';
import {ScrollView, View} from 'react-native';
import styles from '../GlobalStyles';

type ContainerProps = {
  children: React.ReactNode;
  style: object;
};

const Wrapper = ({children, style}: ContainerProps) => {
  return (
    <View style={[styles.main, style]}>
      <ScrollView
        contentContainerStyle={style}
        keyboardShouldPersistTaps={'handled'}
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
};

export default Wrapper;
