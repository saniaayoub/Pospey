import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Text, View} from 'react-native';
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

const Notifications = ({navigation}) => {
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {notifications, searchLoader} = useAppSelector(
    state => state.Customers,
  );
  const dispatch = useAppDispatch();
  const isFocus = useIsFocused();
  const langDir = i18next.dir();

  useEffect(() => {
    isFocus && dispatch(setNotificationDot(false));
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
    let msg = JSON.parse(item?.message);
    let lng =
      userData?.profileSettings?.userDetail?.language?.languageSymbol?.trim();

    msg = lng === 'ur' ? msg?.ur : msg?.en;
    msg = msg.split('\n').join(' ');
    return (
      <View
        style={[
          styles.row,
          styles.paddingVS,
          styles.borderBottom,
          {alignItems: 'center'},
        ]}>
        {/* <View style={[styles.notifyBorderView, styles.marginRM]}></View> */}

        <Text
          style={[
            styles.smallTabText,
            {
              color: theme.colors.grey2,
              paddingBottom: 0,
              // backgroundColor: 'red',
              // width: '85%',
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
    );
  };

  return (
    <SearchableFlatlist
      title={t('NOTIFICATION')}
      searchable={false}
      headerStyle={{marginBottom: -20}}
      newFetchedList={notifications}
      loader={searchLoader}
      getAllItems={getNotifications}
      renderItem={renderItem}
      processData={processData}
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
