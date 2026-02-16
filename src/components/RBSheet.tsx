import {Children, default as React} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import styles from '../GlobalStyles';
import Wrapper from './wrapper';
import {moderateScale} from 'react-native-size-matters';

type CustomProps = {
  rbsheetRef: any;
  children: React.ReactNode;
  onClose?: () => void;
  height?: number;
  closeOnDrag?: boolean;
  scroll?: boolean;
  closeOnPressBack?: boolean;
  closeOnPressMask?: boolean;
};

const CustomRBSheet = ({
  rbsheetRef,
  onClose,
  height,
  children,
  closeOnDrag = true,
  scroll = true,
  closeOnPressBack = true,
  closeOnPressMask = true,
}: CustomProps) => {
  return (
    <RBSheet
      ref={rbsheetRef}
      closeOnPressBack={closeOnPressBack}
      closeOnPressMask={closeOnPressMask}
      draggable={closeOnDrag}
      onClose={onClose}
      customStyles={{
        wrapper: {
          backgroundColor: 'rgba(0,0,0,0.5)',
        },
        container: [style.container, {height: height}],
      }}>
      {scroll ? (
        <Wrapper>{children}</Wrapper>
      ) : (
        <View style={{paddingHorizontal: moderateScale(20)}}>{children}</View>
      )}
    </RBSheet>
  );
};

export default CustomRBSheet;

const style = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '50%',
  },
});
