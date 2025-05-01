import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import Wrapper from '../../../components/wrapper';
import {navigate} from '../../../config/constants';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';

const PrinterDetails = ({navigation}) => {
  const popUpRbRef = useRef();
  const {t} = useTranslation();

  const [description, setDescription] = useState([
    'Windows, Android, IOS operating system supported',
    '1D, 2D barcode (QR code) and image printing supported',
    'Can change the printer name, password, transmission speed online',
    '200mAh 18650 battery pack',
    'Support USB port charging',
    'Higher print speed 70 mm / sec',
    '50km life span of the thermal printer head',
    'Multiple languages supported',
    'ESC / POS compatible command set',
  ]);

  const Description = () => {
    return (
      <View>
        <View style={[styles.row, styles.justifyBetween]}>
          <View style={styles.printerImg}>
            <Image
              source={images.images.printer6}
              resizeMode="contain"
              style={styles.fullWidthHeight}
            />
          </View>
          <View
            style={[styles.flexColumn, styles.justifyBetween, {width: '48%'}]}>
            <Text style={styles.heading2}>
              Axon Portable Mini Bluetooth Thermal Printer
            </Text>
            <Text style={styles.heading2}>Rs. 3,300</Text>
          </View>
        </View>
        <View style={[styles.flexColumn, styles.marginBL]}>
          <Text style={[styles.heading4, styles.marginVM]}>Description:</Text>
          {description?.map((e, i) => {
            return (
              <View key={i} style={[styles.row, styles.justifyStart]}>
                <Text
                  style={[
                    styles.normalSmall,
                    {fontFamily: theme.fonts.regular},
                  ]}>
                  {' '}
                  <Icon
                    name={'square'}
                    color={theme.colors.darkText}
                    type="Ionicons"
                    size={moderateScale(4)}
                  />
                  {'  '}
                  {e}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };
  return (
    <Wrapper>
      <BackButton
        title={t('Product')}
        onPress={() => navigate({navigation, back: true})}
      />

      {/*======== Product Details======== */}

      <Description />
      <Button title="Request" onPress={() => popUpRbRef.current.open()} />

      <CustomRBSheet rbsheetRef={popUpRbRef} height={moderateScale(230)}>
        <PopUp
          onPress={() => popUpRbRef.current.close()}
          title={t('REQUEST_GENERATED')}
          text={t('ORDER_APPROVAL')}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default PrinterDetails;
