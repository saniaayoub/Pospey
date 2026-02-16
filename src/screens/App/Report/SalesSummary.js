import i18next from 'i18next';
import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Modal, Platform, Text, TouchableOpacity, View} from 'react-native';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import Button from '../../../components/Button';
import NoDataComp from '../../../components/NoDataComp';
import CustomRBSheet from '../../../components/RBSheet';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import List from '../../../components/list';
import theme from '../../../config/theme';
import {PaymentStatusEnum, PaymentTypeEnum} from '../../../helper/enums';
import {
  formatNumber,
  generatePDF,
  getDateFilterValue,
  getUserLocale,
} from '../../../helper/functions';
import {
  getSalesReportData,
  getSalesSummary,
  setTotalCustomers,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import SubsErrorModal from '../../../components/SubsErrorModal';
import {Filter} from '../../../assets/svgs';

const SalesSummary = ({navigation, route}) => {
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {t} = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const dispatch = useAppDispatch();

  const langDir = i18next?.dir();
  const CustomDates = [
    {name: t('TODAY')},
    {name: t('LAST_15_DAYS')},
    {name: t('THIS_MONTH')},
    {name: t('ALL_TIME')},
    {name: t('CUSTOM')},
  ];

  const filterOptions = [
    {name: t('ALL')},
    {name: t('PAID')},
    {name: t('PARTIAL')},
    {name: t('CANCELLED')},
  ];

  const heightPerOption = moderateScale(80);
  const {invoiceSetup} = useAppSelector(state => state?.Profile);
  const listRef = useRef();
  const filterRBSheet = useRef();
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState({});
  const [paymentStatusFilter, setPaymentStatusFilter] = useState(0);

  const {salesSummary, searchLoader} = useAppSelector(state => state.Customers);
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState({name: t('TODAY')});
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (!route?.params?.access) {
      setShowModal(true);
    }
  }, []);

  useEffect(() => {
    setSelectedStartDate(moment().startOf('day'));
    setSelectedEndDate(moment().endOf('day'));
  }, []);

  const onDateChange = (date, type) => {
    if (type === 'END_DATE') {
      setSelectedEndDate(date);
    } else {
      setSelectedStartDate(date);
      setSelectedEndDate(moment().endOf('day'));
    }
  };

  const handleRBSheetClose = () => {
    setSelectedOption(null);
  };

  const getDatesByRange = range => {
    let startDate, endDate;

    switch (range) {
      case t('TODAY'):
        startDate = moment().startOf('day');
        endDate = moment().endOf('day');

        break;
      case t('LAST_15_DAYS'):
        startDate = moment().subtract(15, 'days').startOf('day');
        endDate = moment().endOf('day');
        break;

      case t('THIS_MONTH'):
        startDate = moment().startOf('month');
        endDate = moment().endOf('month');
        break;

      case t('ALL_TIME'):
        startDate = moment('2000-01-01').startOf('day'); // Arbitrary old date
        endDate = moment().endOf('day'); // today
        break;

      case 'Custom2':
        startDate = moment(selectedStartDate).startOf('day');
        if (!selectedEndDate) {
          endDate = moment(selectedStartDate).endOf('day');
        } else {
          endDate = moment(selectedEndDate).endOf('day');
        }
        break;

      default:
        startDate = moment().startOf('day');
        endDate = moment().endOf('day');
    }

    return {
      startDateTime: startDate?.toISOString(),
      endDateTime: endDate?.toISOString(),
    };
  };

  useEffect(() => {
    if (selectedFilter?.name == t('ALL')) {
      filterRBSheet.current.close();
      setPaymentStatusFilter(0);
    } else if (selectedFilter?.name == t('PAID')) {
      filterRBSheet.current.close();
      setPaymentStatusFilter(1);
    } else if (selectedFilter?.name == t('PARTIAL')) {
      filterRBSheet.current.close();
      setPaymentStatusFilter(2);
    } else if (selectedFilter?.name == t('CANCELLED')) {
      filterRBSheet.current.close();
      setPaymentStatusFilter(4);
    }
  }, [selectedFilter]);

  const formatDate = date => {
    const d = moment.tz(date, 'UTC').local();
    return d.format('LL');
  };

  const processData = data => {
    if (!data || data.length === 0) return [];

    const transformedData = [];
    let lastDate = null;

    let today = formatDate(new Date());
    data?.forEach((item, index) => {
      const itemDate = formatDate(item?.payDate);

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

  const renderItem = ({item}) => {
    if (item.type === 'item') {
      return <RenderItem item={item.item} />;
    } else if (item.type === 'date') {
      return <DateBreaker date={item.date} />;
    }
    return null;
  };

  const DateBreaker = ({date}) => {
    return (
      <Text
        style={[
          styles.normalSmall,
          styles.marginBS,
          {color: theme.colors.darkGrey},
        ]}>
        {date}
      </Text>
    );
  };

  const RenderItem = ({item}) => {
    if (item.paymentTypeId === PaymentTypeEnum.Refund) {
      item = {
        ...item,
        orderMaster: null,
      };
    }

    const cancelled = item?.paymentStatusId !== PaymentStatusEnum.Created;

    return (
      <View
        style={[
          styles.greyBorder,
          styles.paddingS,
          styles.marginBS,
          cancelled ? {backgroundColor: theme.colors.inputBack} : null,
        ]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text
            style={[
              styles.regularBold,
              {
                color: cancelled
                  ? theme.colors.lightTextClr
                  : theme.colors.darkText,
              },
            ]}>
            {item?.orderMaster?.orderNo ??
              (item.paymentTypeId === PaymentTypeEnum.Refund
                ? t('PAYMENT_REFUND')
                : t('BALANCE_PAID'))}
          </Text>
        </View>

        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <View>
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.justifyBetween,
                styles.fullWidth,
                // langDir === 'rtl' && {
                //   justifyContent: 'flex-end',
                // },
              ]}>
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color: cancelled
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                  },
                ]}>
                {t('TIME')}:{' '}
                {moment(
                  item?.orderMaster
                    ? item?.orderMaster?.orderDateTime
                    : item?.payDate,
                )
                  .add(5, 'hours')
                  .format('hh:mm A')}
              </Text>
            </View>
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.justifyBetween,
                styles.fullWidth,
                // langDir === 'rtl' && {
                //   justifyContent: 'flex-end',
                // },
              ]}>
              {item?.orderMaster === null ? null : (
                <Text
                  style={[
                    styles.normalSmall,

                    {
                      color: cancelled
                        ? theme.colors.lightTextClr
                        : theme.colors.darkGrey,
                    },
                  ]}>
                  {t('TOTAL_ITEMS')}: {item?.orderMaster?.totalItems}
                </Text>
              )}
            </View>
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.justifyBetween,
                styles.fullWidth,
                // langDir === 'rtl' && {
                //   justifyContent: 'flex-end',
                // },
              ]}>
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color: cancelled
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                  },
                ]}>
                {t('ORDER_COST')}: {formatNumber(item?.orderMaster?.orderCost)}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: cancelled
                    ? theme.colors.lightTextClr
                    : theme.colors.darkGrey,
                },
              ]}>
              {t('PAYMENT_MODE')}:{' '}
              {item?.orderMaster
                ? item?.orderMaster?.paymentMethod
                : item?.paymentMethod}
            </Text>
            {item?.orderMaster === null ? (
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color: cancelled
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                  },
                ]}>
                {t('SELL_TOTAL')}: {formatNumber(item?.amount)}
              </Text>
            ) : (
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color: cancelled
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                  },
                ]}>
                {t('SELL_TOTAL')}:{' '}
                {formatNumber(item?.orderMaster?.grossAmount)}
              </Text>
            )}
            {item?.orderMaster ? (
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color: cancelled
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                  },
                ]}>
                {t('ORDER_PROFIT')}:{' '}
                {formatNumber(item?.orderMaster?.orderProfit)}
              </Text>
            ) : null}
          </View>
        </View>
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
          styles.marginB,
        ]}>
        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,

              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TOTAL_SALES')}
          </Text>
          <Text
            style={[
              styles.normalBold,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {formatNumber(salesSummary?.totalSales)}
          </Text>
        </View>

        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TO_COLLECT')}
          </Text>
          <Text
            style={[
              styles.normalBold,

              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {formatNumber(salesSummary?.toCollect)}
          </Text>
        </View>

        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TODAY_SALE')}
          </Text>
          <Text
            style={[
              styles.normalBold,

              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {formatNumber(salesSummary?.todaySale)}
          </Text>
        </View>
      </View>
    );
  };

  const downloadReport = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      search: '',
      pageNumber: 1,
      pageSize: salesSummary?.totalPaymentReceipts,
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedDate?.name),
    };

    dispatch(getSalesReportData(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let storeData = invoiceSetup?.find(
          e => e?.invoicePrintType === 'Desktop',
        );
        download({
          period: DisplayDate2(),
          currency:
            userData?.profileSettings?.currency?.currencyShortName?.trim(),
          reportData: res?.payload?.body?.paymentReceipts,
          printDate: moment().format('ddd, DD-MMM-YYYY  hh:mma'),
          storeAddress: storeData?.address,
          storeContact: storeData?.contactNumber,
          storeLogo: storeData?.invoiceLogo,
          storeName:
            storeData?.bussinessName ?? userData?.profileSettings?.shopName,
        });
      }
    });
  };

  const trim = type => {
    if (type === t('LAST_15_DAYS')) {
      return t('15_DAYS');
    } else if (type === t('THIS_MONTH')) {
      return t('MONTH');
    } else {
      return type;
    }
  };

  const DateSelect = ({date, type, onPress}) => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {marginVertical: 0, marginTop: -moderateScale(20)},
        ]}>
        <Text style={styles.regularBold}>{date}</Text>
        <View style={[styles.row, styles.centerAlign]}>
          <Button
            title={trim(type)}
            onPress={onPress}
            rightIcon="caretdown"
            style={[
              styles.dropdown,
              styles.justifyBetween,
              styles.paddingHM,
              styles.paddingVXS,
              {
                borderRadius: moderateScale(20),
                width: 'auto',
              },
            ]}
            textStyle={[
              styles.normalBold,
              styles.marginRM,
              {
                fontFamily: theme.fonts.semiBold,
                lineHeight: moderateScale(20),
              },
            ]}
          />
          <Button
            onPress={showOptions}
            style={[
              styles.roundBtn,
              styles.marginLS,
              {
                borderWidth: 1,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
            IconComp={() => {
              return <Filter />;
            }}
          />
        </View>
      </View>
    );
  };

  const showOptions = () => {
    filterRBSheet.current.open();
  };

  const download = async data => {
    await generatePDF({data, t, type: 'sales'});
  };

  const DisplayDate2 = () => {
    return selectedDate.name === t('TODAY')
      ? `${moment().format('DD-MMM-YY')}`
      : selectedDate.name === t('LAST_15_DAYS')
      ? ` ${moment()
          .subtract(15, 'days')
          .format('DD-MMM-YY')} to ${moment().format('DD-MMM-YY')}`
      : selectedDate.name === t('THIS_MONTH')
      ? ` ${moment().startOf('month').format('DD-MMM-YY')} to ${moment()
          .endOf('month')
          .format('DD-MMM-YY')}`
      : selectedDate.name === t('ALL_TIME')
      ? t('ALL_TIME')
      : selectedStartDate && selectedEndDate
      ? `${moment(selectedStartDate).format('DD-MMM-YY')} to ${moment(
          selectedEndDate,
        ).format('DD-MMM-YY')}`
      : selectedStartDate
      ? `${moment(selectedStartDate).format('DD-MMM-YY')}`
      : `${moment().format('DD-MMM-YY')}`;
  };

  const DisplayDate = () => {
    return selectedDate.name === t('TODAY')
      ? `${t('TODAY')} (${moment().format('DD-MMM-YY')})`
      : selectedDate.name === t('LAST_15_DAYS')
      ? ` (${moment()
          .subtract(15, 'days')
          .format('DD-MMM-YY')} - ${moment().format('DD-MMM-YY')})`
      : selectedDate.name === t('THIS_MONTH')
      ? ` (${moment().startOf('month').format('DD-MMM-YY')} - ${moment()
          .endOf('month')
          .format('DD-MMM-YY')})`
      : selectedDate.name === t('ALL_TIME')
      ? t('ALL_TIME')
      : selectedStartDate && selectedEndDate
      ? `${moment(selectedStartDate).format('DD-MMM-YY')} - ${moment(
          selectedEndDate,
        ).format('DD-MMM-YY')}`
      : selectedStartDate
      ? `${moment(selectedStartDate).format('DD-MMM-YY')}`
      : `${t('TODAY')} (${moment().format('DD-MMM-YY')})`;
  };
  return (
    <SearchableFlatlist
      title={t('SALES_SUMMARY')}
      scanHide={true}
      searchable={false}
      newFetchedList={salesSummary?.paymentReceipts}
      setTotal={setTotalCustomers}
      loader={searchLoader}
      getAllItems={getSalesSummary}
      renderItem={renderItem}
      paymentStatusFilter={paymentStatusFilter}
      NoDataComp={() => {
        return <NoDataComp type="sales" text={t('NO_SALES_FOUND')} />;
      }}
      rightButtonPress={data => {
        downloadReport();
      }}
      type={'Feather'}
      rightIcon={Platform.OS === 'windows' ? '' : 'download'}
      fetchListByDates={true}
      getDatesByRange={getDatesByRange}
      selectedDate={selectedDate}
      processData={processData}>
      <DateSelect
        date={DisplayDate()}
        type={
          selectedDate?.name === 'Custom2' ? t('CUSTOM') : selectedDate?.name
        }
        onPress={() => listRef.current.open()}
      />

      <HeaderComp />

      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
      <CustomRBSheet
        rbsheetRef={filterRBSheet}
        onClose={handleRBSheetClose}
        height={Math.min(
          filterOptions.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          data={filterOptions}
          selected={selectedFilter}
          onSelect={option => {
            setSelectedFilter(option);
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={listRef} height={moderateScale(380)}>
        <List
          data={CustomDates}
          selected={selectedDate}
          onSelect={day => {
            listRef.current.close();
            if (day?.name == t('CUSTOM')) {
              setTimeout(() => {
                setModalVisible(!modalVisible);
              }, 500);
            } else {
              setSelectedDate(day);
            }
          }}
        />
      </CustomRBSheet>
      {Platform.OS == 'windows' && modalVisible ? (
        <View style={styles.overlay}>
          <View style={styles.calendarView}>
            <View style={styles.calendar}>
              <CalendarPicker
                startFromMonday={true}
                allowRangeSelection={true}
                todayBackgroundColor="#f2e6ff"
                selectedDayColor="#7300e6"
                selectedDayTextColor="#FFFFFF"
                onDateChange={onDateChange}
                selectedStartDate={selectedStartDate}
                selectedEndDate={selectedEndDate}
              />

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={{
                    borderRadius: moderateScale(10),
                    padding: moderateScale(10),
                    alignItems: 'center',
                    backgroundColor: theme.colors.surface,
                    width: '45%',
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                  }}>
                  <Text style={{color: theme.colors.primary}}>
                    {t('CLOSE')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    setSelectedDate({name: 'Custom2'});
                  }}
                  style={{
                    padding: moderateScale(10),
                    borderRadius: moderateScale(10),
                    backgroundColor: theme.colors.primary,
                    width: '45%',
                    alignItems: 'center',
                  }}>
                  <Text style={[{color: theme.colors.surface}]}>
                    {t('SET_RANGE')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(!modalVisible);
          }}>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
            }}>
            <View
              style={[
                {
                  borderColor: theme.colors.primary,
                  padding: moderateScale(10),
                  borderWidth: 1,
                  borderRadius: moderateScale(10),
                  backgroundColor: theme.colors.surface,
                  marginHorizontal: moderateScale(10),
                },
              ]}>
              <CalendarPicker
                startFromMonday={true}
                allowRangeSelection={true}
                todayBackgroundColor="#f2e6ff"
                selectedDayColor="#7300e6"
                selectedDayTextColor="#FFFFFF"
                onDateChange={onDateChange}
                selectedStartDate={selectedStartDate}
                selectedEndDate={selectedEndDate}
              />

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={{
                    borderRadius: moderateScale(10),
                    padding: moderateScale(10),
                    alignItems: 'center',
                    backgroundColor: theme.colors.surface,
                    width: '45%',
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                  }}>
                  <Text style={{color: theme.colors.primary}}>
                    {t('CLOSE')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    setSelectedDate({name: 'Custom2'});
                  }}
                  style={{
                    padding: moderateScale(10),
                    borderRadius: moderateScale(10),
                    backgroundColor: theme.colors.primary,
                    width: '45%',
                    alignItems: 'center',
                  }}>
                  <Text style={[{color: theme.colors.surface}]}>
                    {t('SET_RANGE')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SearchableFlatlist>
  );
};

export default SalesSummary;
