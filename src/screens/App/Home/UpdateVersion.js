import {useTranslation} from 'react-i18next';
import {Image, Text, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Button from '../../../components/Button';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {linkTest} from '../../../helper/functions';
import {useAppDispatch} from '../../../store/hooks';
import {setShowVersion} from '../../../store/onBoarding';

const UpdateVersion = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const handlePress = async () => {
    linkTest();
    dispatch(setShowVersion(false));
  };

  return (
    <LinearGradient
      colors={[theme.colors.gradient, theme.colors.surface]}
      style={{flex: 1}}>
      <View
        style={[
          styles.fullWidthHeight,
          styles.paddingHXL2,
          {justifyContent: 'center'},
        ]}>
        <View style={[styles.imgLogo2, styles.marginVM, styles.centerAlign]}>
          <Image
            source={images?.images?.logoOnly}
            style={styles.img}
            resizeMode="contain"
          />
        </View>
        <View style={styles.justifyStart}>
          <Text style={styles.headingXL}>{t('UPDATE_TEXT')}</Text>

          <Text
            style={[
              styles.heading4,
              styles.marginVS,
              {color: theme.colors.greyText},
            ]}>
            {t('UPDATE_TEXT_2')}
          </Text>
        </View>

        <Button
          title="Update Now"
          onPress={handlePress}
          style={[styles.marginTXL, styles.updateNowBtn]}
        />
      </View>
    </LinearGradient>
  );
};

export default UpdateVersion;
