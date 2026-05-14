import {useIsFocused} from '@react-navigation/native';
import i18next from 'i18next';
import moment from 'moment-timezone';
import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Platform, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Button from '../../../components/Button';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import SubsErrorModal from '../../../components/SubsErrorModal';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {
  formatNumber,
  generatePDF,
  sendReminder,
} from '../../../helper/functions';
import {getAllCustomers, getPendingPayments} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';

const PendingPayments = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);

  const {searchLoader} = useAppSelector(state => state.Customers);

  const langDir = i18next?.dir();
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  let shopName = userData?.profileSettings?.shopName;
  const {invoiceSetup} = useAppSelector(state => state?.Profile);
  const {customers} = useAppSelector(state => state.Customers);
  const [balance, setBalance] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [allCustomers, setAllCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const isFocus = useIsFocused();

  useEffect(() => {
    if (isFocus) {
      if (route?.params?.access) {
        fetchList();
      } else {
        setShowModal(true);
      }
    }
  }, [isFocus]);

  const fetchList = async () => {
    let form;

    form = {
      search: '',
      pageNumber: 1,
      pageSize: 1000,
    };

    dispatch(getPendingPayments(form)).then(res => {
      if (res?.errors?.message !== 'Rejected') {
        let pendingPayments = res?.payload?.body?.customers?.filter(
          elem => elem?.balance > 0,
        );

        let totalBal = pendingPayments?.reduce((total, amt) => {
          return total + (Number(amt?.balance) || 0);
        }, 0);

        setAllCustomers(pendingPayments);
        setBalance(totalBal);
        setTotalCustomers(pendingPayments?.length);
      }
    });
  };

  const renderItem = ({item}) => {
    let name =
      item?.balance > 0 && item?.name?.length > 13
        ? `${item?.name?.substring(0, 13)}...`
        : item?.name;
    return (
      <View style={[styles.greyBorder, styles.paddingS, styles.marginBS]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
            {name}
          </Text>
          {Platform.OS !== 'windows' ? (
            <Button
              title={t('REMINDER')}
              leftIcon="bell-outline"
              iconSize={moderateScale(14)}
              iconColor={theme.colors.primary}
              onPress={() => {
                let msg = `Dear ${
                  item?.name
                }, your balance of ${currency} ${formatNumber(
                  Math.abs(item?.balance),
                )} is pending${
                  shopName ? ` at ${shopName}` : ''
                }. Kindly clear it at your earliest convenience.`;

                sendReminder(msg, item?.mobileNo);
              }}
              style={[
                styles.whiteBtn,
                styles.paddingVXS,
                styles.smallHeightBtn,
                styles.reminder,
              ]}
              textStyle={[styles.smallText, {color: theme.colors.primary}]}
            />
          ) : null}
        </View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}></View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text
            style={[
              styles.normalSmall,
              {marginBottom: -moderateScale(5), color: theme.colors.darkGrey},
            ]}>
            {t('PHONE_NUMBER')}: {item?.mobileNo}
          </Text>
        </View>

        <Text
          style={[
            styles.normalSmall,
            styles.marginTXS,
            {color: theme.colors.darkGrey},
          ]}>
          {t('BALANCE_TITLE')}: {formatNumber(item?.balance)}
        </Text>
      </View>
    );
  };

  const HeaderComp = () => {
    return (
      <View
        style={[
          styles.row,
          styles.fullWidth,
          styles.justifyBetween,
          styles.marginBM,
        ]}>
        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto', width: '48%'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TOTAL_CUSTOMER')}
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {formatNumber(totalCustomers)}
          </Text>
        </View>

        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            // styles.justifyBetween,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto', width: '48%'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TOTAL_BALANCE')}
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {formatNumber(balance)}
          </Text>
        </View>
      </View>
    );
  };
  const download = data => {
    generatePDF({data, t, type: 'pending'});
  };

  const downloadReport = () => {
    let storeData = invoiceSetup?.find(e => e?.invoicePrintType === 'Desktop');

    download({
      currency: userData?.profileSettings?.currency?.currencyShortName?.trim(),
      reportData: allCustomers,
      printDate: moment().format('ddd, DD-MMM-YYYY  hh:mma'),
      storeAddress: storeData?.address,
      storeContact: storeData?.contactNumber,
      storeLogo: storeData?.invoiceLogo,
      storeName:
        storeData?.bussinessName ?? userData?.profileSettings?.shopName,
    });
  };

  return (
    <SearchableFlatlist
      title={t('PEND_PAYMENTS')}
      newFetchedList={customers}
      filterData={true}
      loader={searchLoader}
      scanHide={true}
      selectedDate={true}
      getAllItems={getAllCustomers}
      renderItem={renderItem}
      rightIcon={Platform.OS === 'windows' ? '' : 'download'}
      rightButtonPress={downloadReport}
      type="Feather"
      NoDataComp={() => {
        return <NoDataComp text={t('NO_DATA_FOUND')} />;
      }}>
      <HeaderComp />
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
    </SearchableFlatlist>
  );
};

export default PendingPayments;
