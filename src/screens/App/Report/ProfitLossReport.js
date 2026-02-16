import moment from 'moment';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';
import Input from '../../../components/Input';
import List from '../../../components/list';
import CustomRBSheet from '../../../components/RBSheet';
import SubsErrorModal from '../../../components/SubsErrorModal';
import Wrapper from '../../../components/wrapper';
import {convertToNumberForm, onChangeNumber} from '../../../config/constants';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {formatNumber, generatePDF} from '../../../helper/functions';
import {getPNLReport, getSalesTransactions} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setLoading1} from '../../../store/Products';
import {getDateFilterValue} from '../../../helper/functions';

const ProfitLossReport = ({navigation, route}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const listRef = useRef();
  const downldOptnsrbsheet = useRef();
  const [selectedOption, setSelectedOption] = useState(null);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const PNLReportSummary = useAppSelector(
    state => state.Customers.getPNLReportSummary,
  );
  const {invoiceSetup, paymentMethods, timezone} = useAppSelector(
    state => state?.Profile,
  );

  const filterOptions = paymentMethods?.map(m => {
    return {
      name: m.paymentMethod,
      id: m.paymentMethodId,
    };
  });

  const [showModal, setShowModal] = useState(false);
  const [salesTransactions, setSalesTransactions] = useState(null);
  const [selectedStartDate, setSelectedStartDate] = useState(
    moment().startOf('day'),
  );

  const [error, setError] = useState('');
  const [selectedEndDate, setSelectedEndDate] = useState(moment().endOf('day'));
  const [selectedDate, setSelectedDate] = useState({name: t('THIS_MONTH')});
  const [modalVisible, setModalVisible] = useState(false);
  const [operatingExpense, setOperatingExpense] = useState(0);

  const options = [
    {
      name: t('PROFIT_LOSS_REPORT'),
      optionType: 'profitLoss',
    },
    {
      name: t('SALES_TRANSACTIONS_REPORT'),
      optionType: 'salestransaction',
    },
  ];

  const CustomDates = [
    {name: t('TODAY')},
    {name: t('LAST_15_DAYS')},
    {name: t('THIS_MONTH')},
    {name: t('ALL_TIME')},
    {name: t('CUSTOM')},
  ];

  const fetchPNLReportSummary = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedDate?.name),
      timeZone: timezone ?? Localize.getTimeZone(),
    };
    dispatch(getPNLReport(form)).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        setOperatingExpense(0);
        fetchSalesTransactions();
      }
    });
  };

  const fetchSalesTransactions = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedDate?.name),
      timeZone: timezone ?? Localize.getTimeZone(),
    };
    dispatch(getSalesTransactions(form)).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        setSalesTransactions(res?.payload?.body);
      }
    });
  };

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

  useEffect(() => {
    if (route?.params?.access) {
      fetchPNLReportSummary();
    } else {
      setShowModal(true);
    }
  }, [selectedDate]);

  const DateSelect = ({date, type, onPress}) => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {marginBottom: moderateScale(-5)},
        ]}>
        <Text style={styles.regularBold}>{date}</Text>
        <Button
          title={type}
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
    );
  };

  // Calculation
  const netSales =
    (PNLReportSummary?.grossSales || 0) -
    (PNLReportSummary?.salesTax || 0) -
    (PNLReportSummary?.discounts || 0) -
    (PNLReportSummary?.salesReturn || 0);

  const COGS =
    (PNLReportSummary?.openingInventory || 0) +
    (PNLReportSummary?.purchases || 0) -
    (PNLReportSummary?.closingInventory || 0);

  const grossProfit = netSales - COGS;
  const cleanedOE =
    operatingExpense &&
    convertToNumberForm(operatingExpense?.replace(/[()]/g, ''));

  const netProfit = grossProfit + PNLReportSummary?.otherIncome - cleanedOE;

  const download = async data => {
    downldOptnsrbsheet.current.open();
    // await generatePDF({data, t, type: 'profit'});
  };
  console.log(filterOptions, 'j');
  const onSelectOption = async option => {
    let storeData = invoiceSetup?.find(e => e?.invoicePrintType === 'Desktop');
    let data = {
      period: DisplayDate2(),
      currency: userData?.profileSettings?.currency?.currencyShortName?.trim(),
      reportData:
        option?.optionType === 'profitLoss'
          ? PNLReportSummary
          : salesTransactions,
      paymentMethods: filterOptions,
      operatingExpense: operatingExpense,
      netSales: netSales,
      COGS: COGS,
      grossProfit: grossProfit,
      netProfit: netProfit,
      printDate: moment().format('ddd, DD-MMM-YYYY  hh:mma'),
      storeAddress: storeData?.address,
      storeContact: storeData?.contactNumber,
      storeLogo: storeData?.invoiceLogo,
      storeName:
        storeData?.bussinessName ?? userData?.profileSettings?.shopName,
    };
    if (option.optionType === 'profitLoss') {
      await generatePDF({data, t, type: 'profit'});
    } else {
      dispatch(setLoading1(true));
      await generatePDF({
        data: data,
        t,
        type: 'salestransactions',
      });
      dispatch(setLoading1(false));
    }
  };
  return (
    <Wrapper>
      <BackButton
        title={t('PROFIT_LOSS')}
        onPress={() => navigation.goBack()}
        rightBtn={Platform.OS === 'windows' ? '' : 'download'}
        type="Feather"
        style={{marginBottom: moderateScale(0)}}
        rightButtonPress={async () => {
          download();
        }}
      />
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />

      <DateSelect
        date={DisplayDate()}
        type={
          selectedDate?.name === 'Custom2' ? t('CUSTOM') : selectedDate?.name
        }
        onPress={() => listRef.current.open()}
      />

      <View style={[styless.dateRow, {marginBottom: moderateScale(5)}]}>
        <Text style={styless.salesStyle}>{t('SALES')}</Text>
        <Text style={styless.salesStyle}>PKR</Text>
      </View>

      {/* Gross Sales */}

      <View>
        {filterOptions?.map((option, index) => {
          if (!option?.id || !option?.name) return null;

          const matchedEntry = Object.entries(PNLReportSummary || {}).find(
            ([key]) => key.toLowerCase().includes(option.name.toLowerCase()),
          );

          if (!matchedEntry) return null;

          const [, value] = matchedEntry;
          return (
            <View style={styless.row}>
              <Text style={styless.totalStyles}>{option.name}</Text>
              <Text style={[styless.amount]}>{formatNumber(value)}</Text>
            </View>
          );
        })}

        <View style={styless.row}>
          {!(
            PNLReportSummary?.salesTax === 0 &&
            PNLReportSummary?.discounts === 0 &&
            PNLReportSummary?.salesReturn === 0
          ) ? (
            <Text style={[styless.totalStyles, {fontFamily: theme.fonts.bold}]}>
              {t('GROSS_SALES')}
            </Text>
          ) : (
            <Text style={[styless.totalStyles]}>{t('SALES')}</Text>
          )}

          <Text
            style={[
              styless.amount,
              styless.bold,
              {fontFamily: theme.fonts.bold},
            ]}>
            {formatNumber(PNLReportSummary?.grossSales)}
          </Text>
        </View>
      </View>

      {/* Sales Tax */}
      {PNLReportSummary?.salesTax === 0 ? null : (
        <View style={styless.row}>
          <Text style={styless.totalStyles}>{t('SALES_TAX')}</Text>
          <Text style={[styless.amount, styless.negative]}>
            ({formatNumber(PNLReportSummary?.salesTax)})
          </Text>
        </View>
      )}

      {/* Discounts */}
      {PNLReportSummary?.discounts === 0 ? null : (
        <View style={styless.row}>
          <Text style={styless.totalStyles}>{t('DISCOUNTS')}</Text>
          <Text style={[styless.amount, styless.negative]}>
            ({formatNumber(PNLReportSummary?.discounts)})
          </Text>
        </View>
      )}

      {/* Sales Return */}
      {PNLReportSummary?.salesReturn === 0 ? null : (
        <View style={styless.row}>
          <Text style={styless.totalStyles}>{t('SALES_RETURN')}</Text>
          <Text style={[styless.amount, styless.negative]}>
            ({formatNumber(PNLReportSummary?.salesReturn)})
          </Text>
        </View>
      )}

      {/* Sales Net */}
      {!(
        PNLReportSummary?.salesTax === 0 &&
        PNLReportSummary?.discounts === 0 &&
        PNLReportSummary?.salesReturn === 0
      ) && (
        <View style={styless.row}>
          <Text style={[styless.totalStyles, {fontFamily: theme.fonts.bold}]}>
            {t('SALES_NET')}
          </Text>
          <Text
            style={[
              styless.amount,
              styless.bold,
              {fontFamily: theme.fonts.bold},
            ]}>
            {formatNumber(netSales)}
          </Text>
        </View>
      )}

      <View style={styless.revenueStyle}>
        <Text style={styless.salesStyle}>{t('COST_OF_GOODS_SOLD')}</Text>
      </View>

      {/* Opening Inventory */}
      <View style={styless.row}>
        <Text style={styless.totalStyles}>{t('OPENING_INVENTORY')}</Text>
        <Text style={styless.amount}>
          {formatNumber(PNLReportSummary?.openingInventory)}
        </Text>
      </View>

      {/* Purchases */}
      <View style={styless.row}>
        <Text style={styless.totalStyles}>{t('PURCHASES')}</Text>
        <Text style={styless.amount}>
          {formatNumber(PNLReportSummary?.purchases)}
        </Text>
      </View>

      {/* Closing Inventory */}
      <View style={styless.row}>
        <Text style={styless.totalStyles}>{t('CLOSING_INVENTORY')}</Text>
        <Text style={[styless.amount, styless.negative]}>
          ({formatNumber(PNLReportSummary?.closingInventory)})
        </Text>
      </View>

      {/* COGS */}
      <View style={styless.row}>
        <Text style={[styless.totalStyles, {fontFamily: theme.fonts.bold}]}>
          {t('COGS')}
        </Text>
        <Text
          style={[
            styless.amount,
            styless.bold,
            styless.negative,
            {fontFamily: theme.fonts.bold},
          ]}>
          ({formatNumber(COGS)})
        </Text>
      </View>

      {/* Gross Profit */}
      <View style={[styless.row, styless.line]}>
        <Text
          style={[
            styless.amount,
            styless.bold,
            {fontFamily: theme.fonts.bold},
          ]}>
          Gross Profit / (Loss)
        </Text>
        <Text
          style={[
            styless.amount,
            styless.bold,
            {fontFamily: theme.fonts.bold},
            grossProfit < 0 && {color: theme.colors.red},
          ]}>
          {grossProfit < 0
            ? `(${formatNumber(Math.abs(grossProfit))})`
            : formatNumber(grossProfit)}
        </Text>
      </View>

      {/* Other Income */}
      {PNLReportSummary?.otherIncome === 0 ? null : (
        <View style={[styless.row, {marginTop: moderateScale(10)}]}>
          <Text
            style={[styless.totalStyles, {fontFamily: theme.fonts.semiBold}]}>
            {t('OTHER_INCOME')}
          </Text>
          <Text style={styless.amount}>
            {formatNumber(PNLReportSummary?.otherIncome)}
          </Text>
        </View>
      )}

      {/* Operating Expense */}
      <View style={[styless.row]}>
        <Text style={[styless.totalStyles, {fontFamily: theme.fonts.semiBold}]}>
          {t('OPERATING_EXPENSES')}
        </Text>
        <Input
          labelValue={`(${operatingExpense})`}
          onChangeText={val => {
            onChangeNumber(val, setOperatingExpense, setError, 'price', t);
          }}
          keyboardType="numeric"
          placeholder={'(0)'}
          customStyle={{width: '40%'}}
          inputStyle={{
            alignItems: 'flex-end',
            color: theme.colors.red,
            fontFamily: theme.fonts.regular,
            fontSize: theme.fontSizes.regular,
            textAlign: 'right',
          }}
          placeholderTextColor={theme.colors.red}
        />
      </View>

      {/* Net Profit */}
      <View
        style={[
          styless.row,
          styless.line,
          {marginTop: moderateScale(10), marginBottom: moderateScale(50)},
        ]}>
        <Text
          style={[
            styless.amount,
            styless.bold,
            {fontFamily: theme.fonts.bold},
          ]}>
          Net Profit / (Loss)
        </Text>
        <Text
          style={[
            styless.amount,
            styless.bold,
            {fontFamily: theme.fonts.bold},
            grossProfit < 0 && {color: theme.colors.red},
          ]}>
          {netProfit < 0
            ? `(${formatNumber(Math.abs(netProfit))})`
            : formatNumber(netProfit)}
        </Text>
      </View>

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
                todayBackgroundColor={theme.colors.primary}
                selectedDayColor={theme.colors.primary}
                selectedDayTextColor={theme.colors.surface}
                onDateChange={onDateChange}
                selectedStartDate={selectedStartDate}
                selectedEndDate={selectedEndDate}
              />

              <View
                style={[styles.row, styles.justifyBetween, styles.selfAlign]}>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={[styles.calendarBtn, styles.marginRL]}>
                  <Text style={{color: '#5422C6'}}>{t('CLOSE')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    setSelectedDate({name: 'Custom2'});
                  }}
                  style={styles.calendarBtn2}>
                  <Text style={[{color: 'white'}]}>{t('SET_RANGE')}</Text>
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
          <View style={styles.calendarView}>
            <View style={styles.calendar}>
              <CalendarPicker
                startFromMonday={true}
                allowRangeSelection={true}
                todayBackgroundColor={theme.colors.primary}
                selectedDayColor={theme.colors.primary}
                selectedDayTextColor={theme.colors.surface}
                onDateChange={onDateChange}
                selectedStartDate={selectedStartDate}
                selectedEndDate={selectedEndDate}
              />

              <View
                style={[styles.row, styles.justifyBetween, styles.selfAlign]}>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={[styles.calendarBtn, styles.marginRL]}>
                  <Text style={{color: '#5422C6'}}>{t('CLOSE')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    setSelectedDate({name: 'Custom2'});
                  }}
                  style={styles.calendarBtn2}>
                  <Text style={[{color: 'white'}]}>{t('SET_RANGE')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      <CustomRBSheet
        rbsheetRef={downldOptnsrbsheet}
        height={moderateScale(250)}>
        <List
          title={t('SELECT_REPORT')}
          data={options}
          selected={selectedOption}
          onSelect={option => {
            onSelectOption(option);
          }}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default ProfitLossReport;

const styless = StyleSheet.create({
  salesStyle: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.medium,
  },

  totalStyles: {
    color: theme.colors.backdrop,
    fontFamily: theme.fonts.medium,
    fontSize: theme.fontSizes.regular,
  },

  revenueStyle: {
    marginVertical: moderateScale(10),
  },

  sectionTitle: {
    marginTop: 20,
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // alignItems:'center',
    // backgroundColor:'red',
    alignItems: 'center',
    marginBottom: moderateScale(3),
  },
  amount: {
    fontFamily: theme.fonts.regular,
    color: theme.colors.darkGrey,
    fontSize: theme.fontSizes.regular,
  },
  negative: {
    color: theme.colors.red,
  },
  bold: {
    fontFamily: theme.fonts.semiBold,
    color: theme.colors.darkText,
  },
  line: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginVertical: moderateScale(20),
    paddingVertical: moderateScale(10),
    borderColor: theme.colors.border,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  border: {
    borderWidth: 1,
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(30),
    borderColor: theme.colors.border,
    paddingHorizontal: moderateScale(10),
  },
  rangeStyle: {
    color: theme.colors.darkGrey,
    fontSize: theme.fontSizes.regular,
    fontFamily: theme.fonts.semiBold,
    marginBottom: moderateScale(4),
    marginRight: moderateScale(5),
  },
  medium: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.medium,
    fontSize: theme.fontSizes.regular,
  },
});
