import { useTranslation } from 'react-i18next';
import { Image, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { moderateScale } from 'react-native-size-matters';
import Button from '../../../components/Button';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import { linkTest } from '../../../helper/functions';
import { useAppDispatch } from '../../../store/hooks';
import {
  setShowVersion
} from '../../../store/onBoarding';

const UpdateVersion = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const handlePress = async () => {
    linkTest();
    dispatch(setShowVersion(false));
  };

  return (
    <LinearGradient
      colors={[theme.colors.gradient, theme.colors.surface]}
      //   locations={[]}
      style={{
        flex: 1,
      }}>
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
              {color: theme.colors.greyText},
              styles.marginVS,
            ]}>
            {t('UPDATE_TEXT_2')}
          </Text>
        </View>

        <Button
          title="Update Now"
          onPress={handlePress}
          style={[
            styles.marginTXL,
            {
              paddingVertical: moderateScale(10),
              width: '90%',
              alignSelf: 'center',
            },
          ]}
        />
      </View>
    </LinearGradient>
  );
};

export default UpdateVersion;
