import i18next from 'i18next';
import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import Button from '../../../components/Button';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import NoDataComp from '../../../components/NoDataComp';
import CustomRBSheet from '../../../components/RBSheet';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import SubsErrorModal from '../../../components/SubsErrorModal';
import List from '../../../components/list';
import theme from '../../../config/theme';
import {
  formatNumber,
  generatePDF,
  getDateFilterValue,
} from '../../../helper/functions';
import {
  getPaymentReportData,
  getPaySalesReport,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';
const PaymentSalesReport = ({navigation, route}) => {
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

  const heightPerOption = moderateScale(80);
  const {invoiceSetup, paymentMethods} = useAppSelector(
    state => state?.Profile,
  );
  const listRef = useRef();
  const filterRBSheet = useRef();

  const {paySalesData, searchLoader, taxSettings} = useAppSelector(
    state => state.Customers,
  );

  const {shopStartTime, shopEndTime, timezone} = useAppSelector(
    state => state.Profile,
  );

  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState({name: t('TODAY')});
  const [modalVisible, setModalVisible] = useState(false);
  const [summary, setSummary] = useState({});

  const filterOptions = [
    {name: t('ALL'), id: null},
    ...paymentMethods?.map(m => {
      return {
        name: m.paymentMethod,
        id: m.paymentMethodId,
      };
    }),
    // .filter(m => m.name !== 'FoodPanda'),
  ];
  const [selectedFilter, setSelectedFilter] = useState(filterOptions?.[0]);
  const data =
    selectedFilter?.name === t('ALL')
      ? paySalesData?.allPaymentReceipts
      : selectedFilter?.name === 'Cash'
      ? paySalesData?.cashPaymentReceipts
      : selectedFilter?.name === 'Card'
      ? paySalesData?.cardPaymentReceipts
      : selectedFilter?.name === 'FoodPanda'
      ? paySalesData?.foodPandaPaymentReceipts
      : paySalesData?.onlinePaymentReceipts;
  useEffect(() => {
    if (!route?.params?.access) {
      setShowModal(true);
    }
  }, []);

  useEffect(() => {
    downloadReport();
  }, [selectedFilter, selectedDate]);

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
      const itemDate = formatDate(item?.orderDateTime);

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
    return (
      <View style={[styles.greyBorder, styles.paddingS, styles.marginBS]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text style={[styles.regularBold]}>{item?.orderNo}</Text>
          <Text
            style={[
              styles.normalSmall,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {moment
              .utc(item?.orderDateTime)
              .tz(timezone ?? Localize.getTimeZone())
              .format('hh:mm A')}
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
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('CUSTOMER')}:{' '}
              {item?.customerName?.length > 13
                ? `${item?.customerName?.substring(0, 10)}...`
                : item?.customerName}
            </Text>
          </View>

          <View>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('AMOUNT')}: {formatNumber(item?.netAmount)}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <View>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('TABLE')}: {item?.tableName}
            </Text>
          </View>

          <View>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('PAY_MODE')}: {item?.paymentMethod}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const HeaderComp = () => {
    return (
      <View style={[{height: 'auto'}, styles.fullWidth]}>
        <ScrollView
          contentContainerStyle={[styles.paddingRS]}
          horizontal
          showsHorizontalScrollIndicator={true}>
          <View style={[styles.row, styles.justifyBetween, styles.marginB]}>
            {filterOptions?.map((option, index) => {
              if (!option?.id || !option?.name) return null;

              const matchedEntry = Object.entries(summary || {}).find(([key]) =>
                key.toLowerCase().includes(option.name.toLowerCase()),
              );

              if (!matchedEntry) return null;

              const [, value] = matchedEntry;

              return (
                <View
                  style={[
                    styles.borderContainer4,
                    styles.paddingLS,
                    styles.marginRL,
                    styles.paddingRL,

                    langDir === 'rtl' && styles?.paddingRS,
                    {
                      paddingVertical: moderateScale(3),
                      flex: 1,
                      height: 'auto',
                    },
                  ]}>
                  <Text
                    style={[
                      styles.normalSmall,
                      styles.marginBS,

                      {
                        color: theme.colors.darkGrey,
                      },
                    ]}>
                    {option?.name} {t('SALES')}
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
                    {formatNumber(value?.totalNetAmount)}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };
  const downloadReport = type => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);

    let form = {
      search: '',
      pageNumber: 1,
      pageSize: 100000,
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedDate?.name),
      paymentMethodId: type === 'download' ? null : selectedFilter?.id,
      timezone: timezone ?? Localize.getTimeZone(),
    };

    dispatch(getPaymentReportData(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        if (type === 'download') {
          let storeData = invoiceSetup?.find(
            e => e?.invoicePrintType === 'Desktop',
          );
          download({
            period: DisplayDate2(),
            currency:
              userData?.profileSettings?.currency?.currencySymbol?.trim(),
            reportData: res?.payload?.body,
            paymentMethods: filterOptions,
            shopTimings: {shopEndTime, shopStartTime, timezone},
            taxEnabled: taxSettings?.taxEnabled,
            printDate: moment().format('ddd, DD-MMM-YYYY  hh:mma'),
            storeAddress: storeData?.address,
            storeContact: storeData?.contactNumber,
            storeLogo: storeData?.invoiceLogo,
            storeName:
              storeData?.bussinessName ?? userData?.profileSettings?.shopName,
          });
        } else {
          setSummary(res?.payload?.body);
        }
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
        </View>
      </View>
    );
  };
  const PaymentFilter = ({text, type, onPress}) => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {marginVertical: 0, marginTop: -moderateScale(20)},
        ]}>
        <Text style={styles.regularBold}>
          {text} {t('PAYMENTS')}
        </Text>
        <View style={[styles.row, styles.centerAlign]}>
          <Button
            title={type}
            onPress={showOptions}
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
        </View>
      </View>
    );
  };

  const showOptions = () => {
    filterRBSheet.current.open();
  };

  const download = async data => {
    await generatePDF({data, t, type: 'paymentSales'});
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
      title={t('PAY_SALES_REPORT')}
      scanHide={true}
      searchable={false}
      newFetchedList={data?.customerSales}
      loader={searchLoader}
      getAllItems={getPaySalesReport}
      renderItem={renderItem}
      paymentStatusFilter={selectedFilter?.id}
      NoDataComp={() => {
        return <NoDataComp type="sales" text={t('NO_RECORD_FOUND')} />;
      }}
      rightButtonPress={data => {
        downloadReport('download');
      }}
      type={'Feather'}
      paymentSales={true}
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
      <PaymentFilter
        text={selectedFilter?.name || t('FILTER_BY_PAYMENT_STATUS')}
        type={selectedFilter?.name}
        onPress={() => listRef.current.open()}
      />
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
      <CustomRBSheet
        rbsheetRef={filterRBSheet}
        height={Math.min(
          filterOptions.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          data={filterOptions}
          title={t('PAYMENT_METHOD')}
          selected={selectedFilter}
          onSelect={option => {
            setSelectedFilter(option);
            filterRBSheet.current.close();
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

export default PaymentSalesReport;
