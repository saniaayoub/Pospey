import React from 'react';
import {useTranslation} from 'react-i18next';
import {Image, StyleSheet, Text, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Wrapper from '../../../components/wrapper';
import images from '../../../config/images';
import theme from '../../../config/theme';
import {navigationRef} from '../../../navigation';
import styles from '../../../GlobalStyles';

const Shop = ({navigation, route}) => {
  const {t} = useTranslation();

  return (
    <Wrapper style={{justifyContent: 'space-between', flex: 1}}>
      <BackButton title={t('SHOP')} onPress={() => navigationRef.goBack()} />
      <View
        style={[{flex: 1, marginTop: moderateScale(-30)}, styles.centerAlign]}>
        <View style={styles.centerAlign}>
          <Image
            source={images.images.rocket}
            style={{
              width: moderateScale(150),
              height: moderateScale(150),
            }}
          />
        </View>
        <Text style={styles.heading3}>{t('COMING_SOON')}..</Text>
        <Text style={styles.text}>{t('ALL_GOOD_THINGS')}</Text>
      </View>
    </Wrapper>
  );
};

export default Shop;
