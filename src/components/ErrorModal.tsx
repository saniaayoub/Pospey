import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import Check from '../assets/images/check.svg';
import Lock from '../assets/images/lock.svg';

import styless from '../GlobalStyles';
import Button from './Button';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import {useTranslation} from 'react-i18next';
import Btns from './Btns';
import {navigationRef} from '../navigation';

const ErrorModal = ({isVisible, setIsVisible, onClose}: any) => {
  const {t} = useTranslation();
  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      //   onRequestClose={onPress} // Handles back button press on Android
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Lock />

          {/* Description */}
          <Text style={[styless.text, styless.marginVM, styles.textt]}>
            You Haven't Subscribed to This Feature. Get instant access by
            subscribing today!
          </Text>

          {/* Share Button */}
          <Btns
            btnStyle1={[styless.marginVS, styless.paddingVXS]}
            btnStyle={[styless.marginVS, styless.paddingVXS]}
            btnText2={t('PURCHASE_SUBS')}
            btnText1={t('CLOSE')}
            onBtn1Press={
              onClose
                ? onClose
                : () => {
                    setIsVisible(false);
                    navigationRef.goBack();
                  }
            }
            onBtn2Press={() => {
              navigationRef.navigate('Subscription');
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
    justifyContent: 'center',
    alignItems: 'center',
  },
  textt: {
    fontSize: 16,
    fontWeight: '400',
    textAlign: 'center',
    width: '100%',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: moderateScale(20),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    width: '90%',
    elevation: 5, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: moderateScale(4),
  },
});

export default ErrorModal;
