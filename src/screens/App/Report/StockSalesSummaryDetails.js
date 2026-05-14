import i18next from 'i18next';
import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Modal, Platform, Text, TouchableOpacity, View} from 'react-native';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import {Filter} from '../../../assets/svgs';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import NoDataComp from '../../../components/NoDataComp';
import CustomRBSheet from '../../../components/RBSheet';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import SubsErrorModal from '../../../components/SubsErrorModal';
import List from '../../../components/list';
import theme from '../../../config/theme';
import {TransactionTypes} from '../../../helper/enums';
import {
  formatNumber,
  generatePDF,
  getDateFilterValue,
} from '../../../helper/functions';
import {
  getProductReportData,
  getStockSummaryDetail,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';

const StockSummaryDetails = ({route}) => {
  const dispatch = useAppDispatch();
  const dateFilter = route.params.dateFilter;
  console.log(dateFilter, 'dateFilter');
  const invoiceSetup = useAppSelector(state => state?.Profile.invoiceSetup);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const timezone =
    useAppSelector(state => state?.Profile?.timezone) ?? Localize.getTimeZone();
  const {t} = useTranslation();
  const [showModal, setShowModal] = useState(false);
  const {stockSummaryDetail, searchLoader} = useAppSelector(
    state => state.Customers,
  );
  const product = route?.params?.product;
  const langDir = i18next?.dir();
  const CustomDates = [
    {name: t('TODAY')},
    {name: t('LAST_15_DAYS')},
    {name: t('THIS_MONTH')},
    {name: t('ALL_TIME')},
    {name: t('CUSTOM')},
  ];
  const [activeHeading, setActiveHeading] = useState(4);
  const [selectedFilter, setSelectedFilter] = useState({});

  const listRef = useRef();
  const [transactionsIds, setTransactionIds] = useState([]);
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState({name: t('TODAY')});
  const [modalVisible, setModalVisible] = useState(false);
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();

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

  const filterRBSheet = useRef();

  const filterOptions = [
    {name: t('STOCK_IN'), id: TransactionTypes.StockIN},
    {name: t('STOCK_OUT'), id: TransactionTypes.StockOUT},
    {name: t('STOCK_SOLD'), id: TransactionTypes.OrderCREATE},
    {name: t('CANCEL_ORDER'), id: TransactionTypes.OrderCANCEL},
    {name: t('BOM_CONSUME'), id: TransactionTypes.BomConsume},
    {name: t('BOM_RETURN'), id: TransactionTypes.BomReturn},
  ];

  useEffect(() => {
    setSelectedStartDate(moment().startOf('day'));
    setSelectedEndDate(moment().endOf('day'));
  }, []);

  useEffect(() => {
    // Map dateFilter number to selectedDate
    if (dateFilter !== undefined && dateFilter !== null) {
      let dateName;
      switch (dateFilter) {
        case 1:
          dateName = t('TODAY');
          break;
        case 2:
          dateName = t('LAST_15_DAYS');
          break;
        case 3:
          dateName = t('THIS_MONTH');
          break;
        case 0:
          dateName = t('ALL_TIME');
          break;
        case 5:
          dateName = 'Custom2';
          break;
        default:
          dateName = t('TODAY');
      }
      setSelectedDate({name: dateName});
    }
  }, [dateFilter, t]);

  const handlePress = heading => {
    setActiveHeading(heading);
    setTransactionIds(heading == 4 ? [] : [heading]);
  };

  const showOptions = () => {
    filterRBSheet.current.open();
  };

  const onDateChange = (date, type) => {
    if (type === 'END_DATE') {
      setSelectedEndDate(date);
    } else {
      setSelectedStartDate(date);
      setSelectedEndDate(moment().endOf('day'));
    }
  };

  const toggleItem = (list, item) => {
    setTransactionIds([item]);
    setActiveHeading(4);
    setTimeout(() => {
      filterRBSheet.current.close();
    }, 200);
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

  const RenderItem = ({item}) => {
    let timeTitle =
      item?.transactionTypeId === TransactionTypes.StockIN
        ? t('BUY_TIME')
        : item?.transactionTypeId === TransactionTypes.OrderCREATE
        ? t('ORDER_TIME')
        : item?.transactionTypeId === TransactionTypes.StockOUT
        ? t('REMOVE_TIME')
        : item?.transactionTypeId === TransactionTypes.BomReturn
        ? t('RETURN_TIME')
        : item?.transactionTypeId === TransactionTypes.OrderCANCEL
        ? t('CANCEL_ORDER_TIME')
        : item?.transactionTypeId === TransactionTypes.BomConsume
        ? t('CONSUME_TIME')
        : t('TIME');

    // Helper to render label (with colon) and value with different colors
    const LabelValue = ({label, value, valueStyle}) => (
      <Text style={styles.normalSmall}>
        <Text style={{color: theme.colors.backdrop}}>{label}: </Text>
        <Text style={valueStyle}>{value}</Text>
      </Text>
    );

    // Helper to format orderNo as first 6 and last 3 digits
    const formatOrderNo = orderNo => {
      if (!orderNo || typeof orderNo !== 'string') return orderNo;
      if (orderNo?.length <= 9) return orderNo;
      return `${orderNo?.slice(0, 6)}-${orderNo?.slice(-3)}`;
    };

    return (
      <TouchableOpacity
        style={[styles.greyBorder, styles.paddingS, styles.marginBS]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <LabelValue
            label={timeTitle}
            value={moment(item?.transactionDateTime).format('hh:mm a')}
            valueStyle={{color: theme.colors.darkGrey}}
          />
          <View style={[styles.row, styles.centerAlign]}>
            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    item?.transactionType == 'In'
                      ? theme.colors.green
                      : theme.colors.red,
                },
              ]}>
              {item?.transactionType == 'In' ? t('IN') : t('OUT')}{' '}
            </Text>
            <Icon
              type="Ionicons"
              color={
                item?.transactionType == 'In'
                  ? theme.colors.green
                  : theme.colors.red
              }
              size={moderateScale(18)}
              name={
                item?.transactionType == 'In'
                  ? 'trending-up-sharp'
                  : 'trending-down-sharp'
              }
            />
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
            <LabelValue
              label={
                item?.transactionTypeId === TransactionTypes.StockIN
                  ? t('BUY_PRICE')
                  : item?.transactionTypeId === TransactionTypes.StockOUT
                  ? t('REASON')
                  : item?.transactionTypeId === TransactionTypes.BomConsume
                  ? t('WO_NO')
                  : t('ORDER_NO')
              }
              value={
                item?.transactionTypeId === TransactionTypes.StockOUT
                  ? item?.remarks
                  : item?.transactionTypeId === TransactionTypes.StockIN
                  ? item?.purchaseRate
                  : formatOrderNo(item?.orderNo)
              }
              valueStyle={{color: theme.colors.darkGrey}}
            />
            {item?.transactionTypeId === TransactionTypes.OrderCREATE ? (
              <LabelValue
                label={t('SELL_PRICE')}
                value={item?.retailValue}
                valueStyle={{color: theme.colors.darkGrey}}
              />
            ) : null}
            <LabelValue
              label={t('AVG_COST')}
              value={formatNumber(Math.abs(item?.averageCost))}
              valueStyle={{color: theme.colors.darkGrey}}
            />
          </View>

          <View>
            <LabelValue
              label={t('QUANTITY')}
              value={formatNumber(Math.abs(item?.stockQuantity))}
              valueStyle={{color: theme.colors.darkGrey}}
            />
            {item?.transactionTypeId === TransactionTypes.OrderCREATE ? (
              <LabelValue
                label={t('PROFIT')}
                value={formatNumber(Math.abs(item?.profitValue))}
                valueStyle={{color: theme.colors.darkGrey}}
              />
            ) : null}
            <LabelValue
              label={t('CLOSING_INVENT')}
              value={formatNumber(Math.abs(item?.closingQuantity))}
              valueStyle={{color: theme.colors.darkGrey}}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const HeaderComp1 = () => {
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
            {paddingVertical: moderateScale(3), height: 'auto', width: '49%'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,

              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TOTAL_UNITS_SOLD')}
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {formatNumber(stockSummaryDetail?.totalUnitsSold)}
          </Text>
        </View>

        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto', width: '49%'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('CURRENT_STOCK_QTY')}
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {formatNumber(stockSummaryDetail?.totalStockQuantity)}
          </Text>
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
              styles.normalSmall,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {currency} {formatNumber(stockSummaryDetail?.totalSales)}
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
            {t('AVG_COST')}
          </Text>
          <Text
            style={[
              styles.normalSmall,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {currency} {formatNumber(stockSummaryDetail?.totalAverageCost)}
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
            {t('PROFIT')}
          </Text>
          <Text
            style={[
              styles.normalSmall,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {currency} {formatNumber(stockSummaryDetail?.overallProfit)}
          </Text>
        </View>
      </View>
    );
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
        <Text style={styles.regularBold}>{t('STOCK_HISTORY')}</Text>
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

  const download = async data => {
    await generatePDF({data, t, type: 'product'});
  };

  const downloadReport = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedDate?.name),
      timeZone: timezone,
      search: '',
      pageNumber: 1,
      pageSize: 100000,
      productId: product?.productId,
      transactionTypes: transactionsIds,
    };

    console.log(form, 's');
    dispatch(getProductReportData(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let storeData = invoiceSetup?.find(
          e => e?.invoicePrintType === 'Desktop',
        );
        console.log(res, 'kk;');

        download({
          period: DisplayDate2(),
          currency:
            userData?.profileSettings?.currency?.currencyShortName?.trim(),
          reportData: res?.payload?.body,
          productName: product?.productName,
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

  return (
    <SearchableFlatlist
      transactionsIds={transactionsIds}
      title={product?.productName}
      scanHide={true}
      searchable={false}
      type={'Feather'}
      rightIcon={Platform.OS === 'windows' ? '' : 'download'}
      rightButtonPress={data => {
        downloadReport();
      }}
      newFetchedList={stockSummaryDetail?.transactions}
      loader={searchLoader}
      getAllItems={getStockSummaryDetail}
      renderItem={renderItem}
      productId={product?.productId}
      NoDataComp={() => {
        return (
          <View style={{marginTop: -moderateScale(40)}}>
            <NoDataComp text={t('NO_DATA_FOUND')} type="sales" />
          </View>
        );
      }}
      fetchListByDates={true}
      getDatesByRange={getDatesByRange}
      selectedDate={selectedDate}
      dataKey={'transactionDateTime'}>
      <HeaderComp1 />
      <HeaderComp />

      <DateSelect
        date={DisplayDate()}
        type={
          selectedDate?.name === 'Custom2' ? t('CUSTOM') : selectedDate?.name
        }
        onPress={() => listRef.current.open()}
      />

      <View
        style={[
          styles.row,
          styles.justifyEvenly,
          styles.marginBS,
          Platform.OS == 'android' && {marginTop: -moderateScale(5)},
        ]}>
        <TouchableOpacity
          onPress={() => handlePress(4)}
          style={[
            styles.borderBottomText,
            {
              borderBottomColor:
                activeHeading === 4
                  ? theme.colors.primary
                  : theme.colors.border,
              paddingBottom: moderateScale(5),
              width: '33%',
            },
            Platform.OS == 'windows' && activeHeading === 4
              ? {borderColor: theme.colors.primary}
              : null,
          ]}>
          <Text
            style={[
              styles.normalBold,
              activeHeading === 4
                ? styles.activeHeading
                : {
                    color: theme?.colors.grey2,
                    fontFamily: theme.fonts.regular,
                  },
              {textAlign: 'center'},
            ]}>
            {t('ALL')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.borderBottomText,
            {
              borderBottomColor:
                activeHeading === 1
                  ? theme.colors.primary
                  : theme.colors.border,
              paddingBottom: moderateScale(5),
              width: '33%',
            },

            Platform.OS == 'windows' && activeHeading === 1
              ? {borderColor: theme.colors.primary}
              : null,
          ]}
          onPress={() => handlePress(1)}>
          <Text
            style={[
              styles.normalBold,
              activeHeading === 1
                ? styles.activeHeading
                : {
                    color: theme?.colors.grey2,
                    fontFamily: theme.fonts.regular,
                  },
              {textAlign: 'center'},
            ]}>
            {t('PURCHASE')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.borderBottomText,
            {
              borderBottomColor:
                activeHeading === 3
                  ? theme.colors.primary
                  : theme.colors.border,
              paddingBottom: moderateScale(5),
              width: '33%',
            },

            Platform.OS == 'windows' && activeHeading === 3
              ? {borderColor: theme.colors.primary}
              : null,
          ]}
          onPress={() => handlePress(3)}>
          <Text
            style={[
              styles.normalBold,
              activeHeading === 3
                ? styles.activeHeading
                : {
                    color: theme?.colors.grey2,
                    fontFamily: theme.fonts.regular,
                  },
              {textAlign: 'center'},
            ]}>
            {t('SALES')}
          </Text>
        </TouchableOpacity>
      </View>
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />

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

      <CustomRBSheet rbsheetRef={filterRBSheet} height={500}>
        <List
          data={filterOptions}
          selected={selectedFilter}
          checkedItem={selectedFilter}
          onSelect={option => {
            setSelectedFilter(option);
            toggleItem(transactionsIds, option.id);
          }}
          checkbox={true}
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

export default StockSummaryDetails;
