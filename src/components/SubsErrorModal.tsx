import React, {useEffect, useState} from 'react';
import {Image, Modal, Platform, StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import styless from '../GlobalStyles';
import {navigationRef} from '../navigation';
import Btns from './Btns';
import Icon from './Icon';
import CrossPlatformBlurView from './CrossPlatformWrappers/BlurView/CrossPlatformBlurView';
const SubsErrorModal = ({isVisible, setIsVisible, onClose}: any) => {
  const {t} = useTranslation();
  if (Platform.OS === 'windows' && isVisible) {
    <View>
      <View style={styles.overlay}>
        <CrossPlatformBlurView
          style={StyleSheet.absoluteFill}
          blurType="dark" // can be 'light', 'dark', 'extraLight', etc.
          blurAmount={2}
          reducedTransparencyFallbackColor="white"
        />
        <View style={styles.modalContainer}>
          <Icon
            name={'locked'}
            type="Fontisto"
            size={moderateScale(40)}
            color={theme.colors.primary}
          />

          {/* Description */}
          <Text style={[styless.text, styless.marginVM, styles.textt]}>
            {t('SUBS_ERROR_TEXT')}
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
              // setIsVisible(false);
              navigationRef.navigate('Subscription', {from: 'history'});
            }}
          />
        </View>
      </View>
    </View>;
  }
  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      //   onRequestClose={onPress} // Handles back button press on Android
    >
      <View style={styles.overlay}>
        <CrossPlatformBlurView
          style={StyleSheet.absoluteFill}
          blurType="dark" // can be 'light', 'dark', 'extraLight', etc.
          blurAmount={2}
          reducedTransparencyFallbackColor="white"
        />
        <View style={styles.modalContainer}>
          <Icon
            name={'locked'}
            type="Fontisto"
            size={moderateScale(40)}
            color={theme.colors.primary}
          />

          {/* Description */}
          <Text style={[styless.text, styless.marginVM, styles.textt]}>
            {t('SUBS_ERROR_TEXT')}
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
              // setIsVisible(false);
              navigationRef.navigate('Subscription', {from: 'history'});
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

export default SubsErrorModal;
