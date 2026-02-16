import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Text, View} from 'react-native';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import {height} from '../../../config/constants';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {getNotifications} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {useIsFocused} from '@react-navigation/native';
import {moderateScale} from 'react-native-size-matters';
import moment from 'moment-timezone';
import i18next from 'i18next';
import {setNotificationDot} from '../../../store/onBoarding';
import {NotiIconTypes} from '../../../helper/enums';
import images from '../../../config/images';
import Icon from '../../../components/Icon';

const Notifications = ({navigation}) => {
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);

  const [rerender, setRerender] = useState(false);
  const {notifications, searchLoader} = useAppSelector(
    state => state.Customers,
  );

  const Icons = [
    {
      type: NotiIconTypes.Alert,
      image: 'bell',
    },
    {
      type: NotiIconTypes.Staff,
      image: images.images.staff,
    },
    {
      type: NotiIconTypes.BuyPrice,
      image: images.images.buysell,
    },
    {
      type: NotiIconTypes.SellPrice,
      image: images.images.buysell,
    },
    {
      type: NotiIconTypes.Woocommerce,
      image: images.images.woocommerce,
    },
    {
      type: NotiIconTypes.RemoveStock,
      image: images.images.removestock,
    },
    {
      type: NotiIconTypes.Announcement,
      image: images.images.announce,
    },
  ];

  const dispatch = useAppDispatch();
  const isFocus = useIsFocused();
  const langDir = i18next.dir();

  useEffect(() => {
    if (isFocus) {
      dispatch(setNotificationDot(false));
      setRerender(false);
      setTimeout(() => {
        setRerender(true);
      }, 100);
    }
  }, [isFocus]);

  const formatDate = date => {
    const d = moment.tz(date, 'UTC').local();
    return d.format('LL');
  };

  const processData = (data, pg) => {
    if (!data || data.length === 0) return [];

    const transformedData = [];
    let lastDate = null;
    let today = formatDate(new Date());

    data?.forEach((item, index) => {
      const itemDate = formatDate(item?.createdDate);

      if (itemDate !== lastDate) {
        transformedData.push({
          type: 'date',
          date: itemDate == today ? t('TODAY') : itemDate,
        });
        lastDate = itemDate;
      }

      transformedData.push({type: 'item', item});
    });

    return transformedData;
  };

  const renderItem = ({item, index}) => {
    if (item.type === 'item') {
      return <RenderItem item={item?.item} />;
    } else if (item.type === 'date') {
      return <DateBreaker date={item?.date} index={index} />;
    }
    return null;
  };

  const DateBreaker = ({date, index}) => {
    return (
      <Text
        style={[
          styles.regularBold,
          index == 0 ? null : styles.marginTM,
          {color: theme.colors.primary},
        ]}>
        {date}
      </Text>
    );
  };

  const RenderItem = ({item, index}) => {
    const rawMessage = item?.message;
    const lang =
      userData?.profileSettings?.userDetail?.language?.languageSymbol?.trim();

    const parsed = JSON.parse(rawMessage);

    let title = '';
    let msg = '';

    if (parsed?.ur || parsed?.en) {
      msg = lang === 'ur' ? parsed?.ur : parsed?.en;
    } else {
      let message = parsed?.Message;
      let tempTitle = parsed?.Title;

      msg = lang === 'ur' ? message?.ur : message?.en;
      title = lang === 'ur' ? tempTitle?.ur : tempTitle?.en;
    }

    // Replace line breaks with space and ensure it's a string
    msg = (msg || '')?.split('\n')?.join(' ');
    const selectedIcon =
      Icons.find(icon => icon.type === parsed?.Icon) || Icons[0];

    return (
      <View
        style={[
          styles.row,
          styles.paddingVS,
          styles.borderBottom,
          {alignItems: 'center', width: '100%'},
        ]}>
        {parsed?.Icon ? (
          <View
            style={[
              styles.notifyBorderView,
              styles.centerAlign,
              styles.marginRM,
              styles.marginTXS,
              {width: '13%'},
            ]}>
            {selectedIcon?.image === 'bell' ? (
              <Icon
                name={'bell-alert-outline'}
                size={moderateScale(22)}
                color={theme.colors.primary}
              />
            ) : (
              <Image
                source={selectedIcon?.image}
                style={{width: moderateScale(24), height: moderateScale(24)}}
              />
            )}
          </View>
        ) : null}

        <View
          style={{
            width: parsed?.Icon ? '87%' : '100%',
          }}>
          {title ? (
            <Text
              style={[
                styles.heading4,
                {
                  fontSize: theme.fontSizes.medium,
                },
                langDir === 'rtl' && {
                  textAlign: 'right',
                  paddingRight: moderateScale(3),
                  width: '100%',
                },
              ]}>
              {title}
            </Text>
          ) : null}

          <Text
            style={[
              styles.normalSmall,
              {
                color: theme.colors.grey2,
                paddingBottom: 0,
                // width: '80%',
              },
              langDir === 'rtl' && {
                textAlign: 'right',
                paddingRight: moderateScale(3),
                width: '100%',
              },
            ]}>
            {msg}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SearchableFlatlist
      title={t('NOTIFICATION')}
      searchable={false}
      headerStyle={{marginBottom: -moderateScale(20)}}
      newFetchedList={notifications}
      loader={searchLoader}
      getAllItems={getNotifications}
      renderItem={renderItem}
      processData={processData}
      rerender={rerender}
      NoDataComp={() => {
        return (
          <View style={[styles.centerAlign, {height: height / 3}]}>
            <NoDataComp type="notification" text={t('NO_NOTIFICATION_FOUND')} />
          </View>
        );
      }}
    />
  );
};

export default Notifications;
