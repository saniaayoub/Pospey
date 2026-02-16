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
import SubsErrorModal from '../../../components/SubsErrorModal';
import List from '../../../components/list';
import theme from '../../../config/theme';
import {
  formatNumber,
  generatePDF,
  getDateFilterValue,
} from '../../../helper/functions';
import {
  getIMReport,
  getReportData,
  setTotalCustomers,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';

const InventoryFlow = ({navigation, route}) => {
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {t} = useTranslation();
  const [showModal, setShowModal] = useState(false);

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
  const dispatch = useAppDispatch();
  const heightPerOption = moderateScale(80);
  const {invoiceSetup} = useAppSelector(state => state?.Profile);
  const listRef = useRef();
  const filterRBSheet = useRef();
  const [selectedFilter, setSelectedFilter] = useState({});
  const {imreport, imreportCount, searchLoader} = useAppSelector(
    state => state.Customers,
  );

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
    } else if (selectedFilter?.name == t('PAID')) {
      filterRBSheet.current.close();
    } else if (selectedFilter?.name == t('PARTIAL')) {
      filterRBSheet.current.close();
    } else if (selectedFilter?.name == t('CANCELLED')) {
      filterRBSheet.current.close();
    }
  }, [selectedFilter]);

  const renderItem = ({item}) => {
    return (
      <View style={[styles.greyBorder, styles.paddingS, styles.marginBS]}>
        <View style={[styles.row, styles.fullWidth]}>
          <Text
            style={[
              styles.regularBold,
              {marginTop: Platform.OS == 'android' ? -moderateScale(4) : 0},
            ]}>
            {item?.productName}
          </Text>
        </View>

        <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          <View style={[styles.justifyBetween, {width: '55%'}]}>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('OPENING_STOCK')}: {formatNumber(item?.openingStock)}
            </Text>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('PURCHASE')}: {formatNumber(item?.purchases)}
            </Text>

            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('RETURN_STOCK')}: {formatNumber(item?.returns)}
            </Text>
          </View>
          <View style={[styles.justifyBetween, {width: '55%'}]}>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('CLOSING_STOCK')}: {formatNumber(item?.closingStock)}
            </Text>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('ISSUED_STOCK')}: {formatNumber(item?.issued)}
            </Text>

            <Text
              style={[
                styles.normalSmall,
                {
                  color: theme.colors.darkGrey,
                },
              ]}>
              {t('REMOVE_STOCK')}: {formatNumber(item?.out)}
            </Text>
          </View>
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
        <Text style={styles.regularBold}>{date}</Text>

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
    );
  };

  const showOptions = () => {
    filterRBSheet.current.open();
  };

  const download = async data => {
    await generatePDF({data, t, type: 'inventory'});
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

  const downloadReport = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      search: '',
      pageNumber: 1,
      pageSize: imreportCount,
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedDate?.name),
    };

    dispatch(getReportData(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let storeData = invoiceSetup?.find(
          e => e?.invoicePrintType === 'Desktop',
        );

        download({
          period: DisplayDate2(),
          currency:
            userData?.profileSettings?.currency?.currencyShortName?.trim(),
          reportData: res?.payload?.body?.records,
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
      title={t('INV_MOVEMENT')}
      scanHide={true}
      newFetchedList={imreport}
      setTotal={setTotalCustomers}
      loader={searchLoader}
      getAllItems={getIMReport}
      renderItem={renderItem}
      NoDataComp={() => {
        return <NoDataComp text={t('NO_DATA_FOUND')} />;
      }}
      rightButtonPress={data => {
        downloadReport();
      }}
      type={'Feather'}
      rightIcon={Platform.OS === 'windows' ? '' : 'download'}
      fetchListByDates={true}
      getDatesByRange={getDatesByRange}
      selectedDate={selectedDate}>
      {/* <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} /> */}
      <DateSelect
        date={DisplayDate()}
        type={
          selectedDate?.name === 'Custom2' ? t('CUSTOM') : selectedDate?.name
        }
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
                <Text style={{color: theme.colors.primary}}>{t('CLOSE')}</Text>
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
    </SearchableFlatlist>
  );
};

export default InventoryFlow;
