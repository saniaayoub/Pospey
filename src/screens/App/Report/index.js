import {useIsFocused} from '@react-navigation/native';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import BackButton from '../../../components/BackButton';
import Card from '../../../components/Card';
import PopUp from '../../../components/PopUp';
import {getDateFilterValue} from '../../../helper/functions';
import CustomRBSheet from '../../../components/RBSheet';
import DropDown from '../../../components/dropdown';
import Wrapper from '../../../components/wrapper';
import {height} from '../../../config/constants';
import {checkRestrictedFeatures, generatePDF} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import moment from 'moment-timezone';
import {
  getAllCustomers,
  getAllTables,
  getCustomerSales,
} from '../../../store/Customers';
import {
  Platform,
  View,
  Modal,
  TouchableOpacity,
  Text,
  Alert,
} from 'react-native';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import theme from '../../../config/theme';
import Btns from '../../../components/Btns';
import List from '../../../components/list';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';
import {UserRoles} from '../../../helper/enums';
import {getShopTime} from '../../../store/Profile';

const Report = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {subscriptions, restrictedFeatures} = useAppSelector(
    state => state.onBoarding,
  );

  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {invoiceSetup, timezone} = useAppSelector(state => state?.Profile);

  const infoRBSheet = useRef();
  const choiceRBSheet = useRef();
  const overallRBSheet = useRef();
  const isFocus = useIsFocused();

  // New RBSheet for report filters with two dropdowns
  const filterRBSheet = useRef();
  const [filterA, setFilterA] = useState(null);
  const [filterB, setFilterB] = useState(null);

  const [flag, setFlag] = useState(true);
  const [reportType, setReportType] = useState();
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [selectedEndDate, setSelectedEndDate] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState({name: t('TODAY')});
  const choiceRBSheet2 = useRef();
  const heightPerOption = moderateScale(80);
  const choiceOptions = [
    {name: t('INDIVIDUAL_CUSTOMER_REPORT')},
    {name: t('OVERALL_CUSTOMERS_REPORT')},
  ];
  const choiceOptions2 = [
    {name: t('INDIVIDUAL_TABLE_REPORT')},
    {name: t('OVERALL_TABLE_REPORT')},
  ];
  const [selectedChoice, setSelectedChoice] = useState(null);

  // date options copied from SalesSummary
  const CustomDates = [
    {name: t('TODAY')},
    {name: t('LAST_15_DAYS')},
    {name: t('THIS_MONTH')},
    {name: t('ALL_TIME')},
    {name: t('CUSTOM')},
  ];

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
        startDate = moment('2000-01-01').startOf('day');
        endDate = moment().endOf('day');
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

  // get customers from store (will be populated when opening sheet)
  const {customers, tables} = useAppSelector(state => state.Customers);

  // Map lists for dropdowns
  const filterAList =
    reportType === 'table'
      ? [
          {
            id: 0,
            value: t('TAKE_AWAY'),
            name: t('TAKE_AWAY'),
          },
          ...tables.map(c => ({
            ...c,
            id: c?.customerId,
            value: c?.name,
          })),
        ]
      : customers
      ? customers.map(c => ({
          ...c,
          id: c?.customerId,
          value: c?.name,
        }))
      : [];

  const filterBList = CustomDates.map(d => ({id: d.name, value: d.name}));

  const handleGenerate = (type, data) => {
    // require a single customer selection
    if (!filterB && !filterA?.id) {
      // nothing selected
      return;
    }

    let storeData = invoiceSetup?.find(e => e?.invoicePrintType === 'Desktop');

    const downloadPayload = {
      period: DisplayDate2(),
      currency: userData?.profileSettings?.currency?.currencySymbol?.trim(),
      reportData: data,
      printDate: moment().format('ddd, DD-MMM-YYYY  hh:mma'),
      storeAddress: storeData?.address,
      storeContact: storeData?.contactNumber,
      storeLogo: storeData?.invoiceLogo,
      storeName:
        storeData?.bussinessName ?? userData?.profileSettings?.shopName,
      type: type,
      name: filterA?.name,
    };
    generatePDF({
      data: downloadPayload,
      t,
      type: reportType === 'table' ? 'TableSales' : 'CustomerSales',
    }).then(() => {
      filterRBSheet.current?.close();
    });
  };

  const getReportData = type => {
    // fetch customers then open sheet
    filterRBSheet.current?.close();
    const {startDateTime, endDateTime} = getDatesByRange(filterB?.id);

    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      timeZone: timezone ?? Localize.getTimeZone(),
      dateFilterType: getDateFilterValue(filterB?.id),
      customerId: filterA ? filterA?.id : 0,
      isTableOrTakeAway: reportType === 'table' ? true : false,
    };

    dispatch(getCustomerSales(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        // open sheet
        handleGenerate(type, res?.payload?.body);
      }
    });
  };

  const getData = () => {
    // fetch customers then open sheet

    let form = {
      search: '',
      pageNumber: 1,
      pageSize: 10000,
    };

    dispatch(getAllCustomers(form));
    dispatch(getAllTables(form));
    fetchShopTime();
  };

  const openOverallSheet = () => {
    // initialize dates
    setSelectedStartDate(moment().startOf('day'));
    setSelectedEndDate(moment().endOf('day'));
    setSelectedDate({name: t('TODAY')});
    setTimeout(() => {
      overallRBSheet.current?.open();
    }, 200);
  };

  const fetchShopTime = () => {
    dispatch(getShopTime());
  };

  useEffect(() => {
    // initialize custom dates
    setSelectedStartDate(moment().startOf('day'));
    setSelectedEndDate(moment().endOf('day'));
    getData();
  }, []);

  const onDateChange = (date, type) => {
    if (type === 'END_DATE') {
      setSelectedEndDate(date);
    } else {
      setSelectedStartDate(date);
      setSelectedEndDate(moment().endOf('day'));
    }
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
    if (isFocus) {
      checkRestrictedFeatures(subscriptions, dispatch);
    }
  }, [isFocus]);

  let list = [
    {
      title: t('SALES_SUMMARY'),
      leftIcon: 'chart-line',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef.navigate('SalesSummary', {
          access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
        });
      },
    },
    {
      title: t('STOCK_SALES_SUMMARY'),
      leftIcon: 'cube-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef.navigate('StockSalesSummary', {
          access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
        });
      },
    },

    {
      title: t('PEND_PAYMENTS_REPORT'),
      leftIcon: 'pending-actions',
      rightIcon: 'arrow-right',
      iconType: 'MaterialIcons',
      onPress: () => {
        navigation.navigate('PendingPayments', {
          access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
        });
      },
    },

    {
      title: t('PROFIT_LOSS_REPORT'),
      leftIcon: 'trending-down',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef.navigate('ProfitLossReport', {
          access: !restrictedFeatures?.some(
            e => e?.name === 'Advanced Reports',
          ),
        });
      },
    },
    {
      title: t('INV_MOVEMENT_REPORT'),
      leftIcon: 'checklist',
      rightIcon: 'arrow-right',
      iconType: 'Octicons',
      onPress: () => {
        navigation.navigate('InventoryFlow', {
          access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
        });
      },
    },
    {
      title: t('PAY_SALES_REPORT'),
      leftIcon: 'paysales',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigation.navigate('PaymentSalesReport', {
          access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
        });
      },
    },
    ...(Platform.OS !== 'windows'
      ? [
          {
            title: t('STATISTICS'),
            leftIcon: 'stats-chart',
            rightIcon: 'arrow-right',
            iconType: 'MaterialCommunityIcons',
            onPress: () => {
              navigation.navigate('Statistics', {
                access: !restrictedFeatures?.some(
                  e => e?.name === 'Advanced Reports',
                ),
              });
            },
          },
        ]
      : []),

    {
      title: t('CUSTOMER_SALES_REPORT'),
      leftIcon: 'customersales',
      rightIcon: 'arrow-right',
      iconType: 'Octicons',
      onPress: () => {
        choiceRBSheet.current?.open();
        setReportType('customer');
      },
    },
    {
      title: t('TABLE_SALES_REPORT'),
      leftIcon: 'tablesales',
      rightIcon: 'arrow-right',
      iconType: 'Octicons',
      onPress: () => {
        choiceRBSheet2.current.open();
        setReportType('table');
      },
    },
  ];

  if (userData.role === UserRoles.StockManager) {
    list = [
      // {
      //   title: t('STOCK_SALES_SUMMARY'),
      //   leftIcon: 'cube-outline',
      //   rightIcon: 'arrow-right',
      //   iconType: 'MaterialCommunityIcons',
      //   onPress: () => {
      //     navigationRef.navigate('StockSalesSummary', {
      //       access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
      //     });
      //   },
      // },

      {
        title: t('INV_MOVEMENT_REPORT'),
        leftIcon: 'checklist',
        rightIcon: 'arrow-right',
        iconType: 'Octicons',
        onPress: () => {
          navigation.navigate('InventoryFlow', {
            access: !restrictedFeatures?.some(e => e?.name === 'Basic Reports'),
          });
        },
      },
    ];
  }
  return (
    <Wrapper>
      <BackButton
        title={t('REPORT')}
        onPress={() => navigation.goBack()}
        rightBtn="information-outline"
        rightButtonPress={() => infoRBSheet.current.open()}
      />

      {list?.map(data => {
        return (
          <Card
            title={data?.title}
            leftIcon={data?.leftIcon}
            rightIcon={data?.rightIcon}
            iconType={data?.iconType}
            onPress={data?.onPress}
          />
        );
      })}

      <CustomRBSheet rbsheetRef={infoRBSheet} height={height * 0.3}>
        <PopUp
          title={t('REPORT')}
          text={t('IF_YOU_NEED_ADDITIONAL_REPORTS')}
          onPress={() => infoRBSheet?.current?.close()}
        />
      </CustomRBSheet>

      {/* Choice sheet: Individual or Overall */}
      <CustomRBSheet
        rbsheetRef={choiceRBSheet}
        onClose={() => setSelectedChoice(null)}
        height={Math.min(
          choiceOptions.length * heightPerOption + 100,
          moderateScale(300),
        )}>
        <List
          title={t('CUSTOMER_SALES_REPORT')}
          data={choiceOptions}
          selected={selectedChoice}
          onSelect={option => {
            setSelectedChoice(option);
            // small delay for sheet animation parity with other screens
            setTimeout(() => {
              choiceRBSheet.current?.close();
              setFilterA(null);
              setFilterB(null);
              if (option?.name === t('INDIVIDUAL_CUSTOMER_REPORT')) {
                setTimeout(() => {
                  filterRBSheet.current?.open();
                }, 200);
              } else {
                openOverallSheet();
              }
            }, 200);
          }}
        />
      </CustomRBSheet>
      <CustomRBSheet
        rbsheetRef={choiceRBSheet2}
        onClose={() => setSelectedChoice(null)}
        height={Math.min(
          choiceOptions2.length * heightPerOption + 100,
          moderateScale(300),
        )}>
        <List
          title={t('TABLE_SALES_REPORT')}
          data={choiceOptions2}
          selected={selectedChoice}
          onSelect={option => {
            setSelectedChoice(option);
            setFilterA(null);
            setFilterB(null);
            choiceRBSheet2.current?.close();
            if (option?.name === t('INDIVIDUAL_TABLE_REPORT')) {
              setTimeout(() => {
                filterRBSheet.current?.open();
              }, 200);
            } else {
              openOverallSheet();
            }
          }}
        />
      </CustomRBSheet>

      {/* Overall customers report sheet: only date dropdown */}
      <CustomRBSheet rbsheetRef={overallRBSheet} height={moderateScale(350)}>
        <View style={styles.marginTS}>
          <DropDown
            value={filterB?.value}
            placeholder={t('SELECT_DATE')}
            rightIcon
            label={t('SELECT_DATE')}
            customStyle={{width: '100%'}}
            onSelect={item => {
              if (item?.id === t('CUSTOM')) {
                overallRBSheet.current.close();
                setFlag(true);
                setTimeout(() => setModalVisible(true), 200);
              } else {
                setFilterB(item);
                setSelectedDate({name: item?.id || item?.value});
                try {
                  const {startDateTime, endDateTime} = getDatesByRange(
                    item?.id,
                  );
                  setSelectedStartDate(moment(startDateTime));
                  setSelectedEndDate(moment(endDateTime));
                } catch (e) {}
              }
            }}
            bottomList
            initialValue={t('SELECT_DATE')}
            list={filterBList}
          />

          <Btns
            btnText1={t('CANCEL')}
            btnText2={t('GENERATE')}
            onBtn1Press={() => overallRBSheet.current?.close()}
            onBtn2Press={() => {
              getReportData(reportType === 'table' ? 'overallT' : 'overallC');
            }}
            btn2disable={!filterB?.value}
            btnStyle={{
              backgroundColor: filterB?.value
                ? theme.colors.primary
                : theme.colors.disable,
            }}
            borderColor={theme.colors.border}
          />
        </View>
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={filterRBSheet} height={moderateScale(400)}>
        <View>
          <DropDown
            value={filterA?.value}
            placeholder={
              reportType === 'table' ? t('SELECT_TABLE') : t('SELECT_CUSTOMER')
            }
            rightIcon
            label={
              reportType === 'table' ? t('SELECT_TABLE') : t('SELECT_CUSTOMER')
            }
            customStyle={{width: '100%', marginBottom: moderateScale(16)}}
            onSelect={item => {
              setFilterA(item);
            }}
            bottomList
            initialValue={
              reportType === 'table' ? t('SELECT_TABLE') : t('SELECT_CUSTOMER')
            }
            list={filterAList}
          />

          <DropDown
            value={filterB?.value}
            placeholder={t('SELECT_DATE')}
            rightIcon
            label={t('SELECT_DATE')}
            customStyle={{width: '100%'}}
            onSelect={item => {
              if (item?.id === t('CUSTOM')) {
                // open calendar modal for custom range
                setFlag(false);
                filterRBSheet.current.close();
                setTimeout(() => setModalVisible(true), 200);
              } else {
                setFilterB(item);
                // mirror selected preset for DisplayDate2
                setSelectedDate({name: item?.id || item?.value});
                // update start/end dates to match the preset
                try {
                  const {startDateTime, endDateTime} = getDatesByRange(
                    item?.id,
                  );
                  setSelectedStartDate(moment(startDateTime));
                  setSelectedEndDate(moment(endDateTime));
                } catch (e) {}
              }
            }}
            bottomList
            initialValue={t('SELECT_DATE')}
            list={filterBList}
          />

          <Btns
            btnText1={t('CANCEL')}
            btnText2={t('GENERATE')}
            onBtn1Press={() => filterRBSheet.current?.close()}
            onBtn2Press={() => {
              getReportData(
                reportType === 'table' ? 'individualT' : 'individualC',
              );
            }}
            btn2disable={!filterA?.value || !filterB?.value}
            btnStyle={{
              backgroundColor:
                filterB?.value && filterA?.value
                  ? theme.colors.primary
                  : theme.colors.disable,
            }}
            borderColor={theme.colors.border}
          />
        </View>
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
                    setFilterB({id: 'Custom2', value: t('CUSTOM')});
                    setSelectedDate({name: 'Custom2'});

                    setTimeout(() => {
                      if (!flag) {
                        filterRBSheet.current.open();
                      } else {
                        overallRBSheet.current.open();
                      }
                    }, 200);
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
                    setFilterB({id: 'Custom2', value: t('CUSTOM')});
                    setSelectedDate({name: 'Custom2'});

                    setTimeout(() => {
                      if (!flag) {
                        filterRBSheet.current.open();
                      } else {
                        overallRBSheet.current.open();
                      }
                    }, 200);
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
    </Wrapper>
  );
};

export default Report;
