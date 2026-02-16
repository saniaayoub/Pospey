import moment from 'moment-timezone';
import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Icon from '../../../components/Icon';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {PaymentMethodEnum} from '../../../helper/enums';

const PendingSubs = ({navigation, route}) => {
  const {t} = useTranslation();

  const pkg = route?.params?.pkg;
  const isCard = pkg?.paymentModeId === PaymentMethodEnum?.Card;
  const [timeLeft, setTimeLeft] = useState(null);
  const [isExpired, setIsExpired] = useState(false);
  useEffect(() => {
    if (!pkg?.subscriptionCreatedDate) return;

    const createdTime = moment.utc(pkg.subscriptionCreatedDate); // force UTC
    const expiryTime = createdTime.clone().add(24, 'hours'); // 24-hour expiry

    const updateTimer = () => {
      const now = moment.utc(); // always compare in UTC
      const diff = expiryTime.diff(now);

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft('00:00:00');
      } else {
        const duration = moment.duration(diff);
        const hours = String(Math.floor(duration.asHours())).padStart(2, '0');
        const minutes = String(duration.minutes()).padStart(2, '0');
        const seconds = String(duration.seconds()).padStart(2, '0');
        setTimeLeft(`${hours}:${minutes}:${seconds}`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [pkg?.subscriptionCreatedDate]);

  return (
    <LinearGradient
      colors={[theme.colors.gradient, theme.colors.surface]}
      style={{flex: 1}}>
      <BackButton
        onPress={() => {
          navigation.goBack();
        }}
        style={[styles.paddingHL, {borderBottomWidth: 0}]}
      />
      <View style={[styles.fullWidthHeight, styles.paddingHXL2]}>
        <View
          style={[
            styles.imgLogo2,
            styles.marginVM,
            styles.marginTXL,
            styles.centerAlign,
          ]}>
          <Image
            source={images?.images?.timer2}
            style={styles.img}
            resizeMode="contain"
          />
        </View>
        <View style={styles.justifyStart}>
          <Text style={styles.headingXXL}>{t('SUBS_ACT_PEND')}</Text>

          <Text
            style={[
              styles.heading4,
              styles.marginTS,
              {color: theme.colors.greyText},
            ]}>
            {isCard ? t('ONLINE_PAYMENT') : t('SUBS_ACT_PEND_DESC')}
          </Text>
          <Text
            style={[
              styles.heading4,
              styles.marginVS,
              {color: theme.colors.greyText},
            ]}>
            {isCard ? t('PLZ_WAIT_TEXT_2') : t('PLZ_WAIT_TEXT')}
          </Text>
        </View>
        {timeLeft === '00:00:00' ? null : (
          <Text
            style={[styles.selfAlign, styles.marginTXL, styles.digitalCount]}>
            {timeLeft}
          </Text>
        )}
      </View>
      {isExpired ? (
        <TouchableOpacity
          onPress={() => {
            navigation?.navigate('Help');
          }}
          style={[
            styles.row,
            styles.centerAlign,
            styles.paddingHXL2,
            styles.absBtn2,
          ]}>
          <Text style={[styles.normalSmall]}>{t('CONTACT_SUPPORT')}</Text>

          <View style={[styles.roundBtn3, styles.centerAlign, styles.marginLS]}>
            <Icon
              name={'headset'}
              type="Lucide"
              color={theme.colors.surface}
              size={moderateScale(24)}
            />
          </View>
        </TouchableOpacity>
      ) : null}
    </LinearGradient>
  );
};

export default PendingSubs;
