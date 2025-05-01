import {
  CommonActions,
  useFocusEffect,
  useIsFocused,
} from '@react-navigation/native';
import i18n from 'i18next';
import moment from 'moment';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Alert,
  BackHandler,
  Image,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CalendarPicker from 'react-native-calendar-picker';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import CustomRBSheet from '../../../components/RBSheet';
import List from '../../../components/list';
import Widget from '../../../components/widget';
import Wrapper from '../../../components/wrapper';
import {
  checkCameraPermission,
  navigate,
  versionCode,
} from '../../../config/constants';
import images from '../../../config/images';
import theme from '../../../config/theme';
import {UserRoles} from '../../../helper/enums';
import {getUserLocale, linkTest} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {
  getHomeSummary,
  getTaxSettings,
  setCustomers,
  setNotifications,
  setSaleSummary,
  setStockSummary,
  setTotalCustomers,
} from '../../../store/Customers';
import {setOrders} from '../../../store/Orders';
import {
  getAllProducts,
  setProducts,
  setTotalProducts,
} from '../../../store/Products';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PopUp from '../../../components/PopUp';
import {getinvoiceSetup, getPrinter} from '../../../store/Profile';

const Home = ({navigation}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const isFocus = useIsFocused();
  const userLocale = getUserLocale();
  const langDir = i18n?.dir();
  const listRef = useRef();
  const versionRBSheet = useRef();
  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );
  const {billStore, customerBills} = useAppSelector(state => state.Orders);
  const {userData} = useAppSelector(state => state.onBoarding);
  const {stockHomeSummary} = useAppSelector(state => state.Customers);

  const [selectedStartDate, setSelectedStartDate] = useState(
    moment().startOf('day'),
  );
  const [summary, setSummary] = useState([]);
  const [selectedEndDate, setSelectedEndDate] = useState(moment().endOf('day'));
  const [selectedDate, setSelectedDate] = useState({name: t('TODAY')});
  const [modalVisible, setModalVisible] = useState(false);

  const {products, totalProducts, searchLoader} = useAppSelector(
    state => state.Products,
  );

  useFocusEffect(
    useCallback(() => {
      toggle();
    }, []),
  );

  const toggle = async () => {
    const form = {
      search: '',
      pageNumber: '1',
      pageSize: '2000',
    };

    await dispatch(getAllProducts(form));
  };

  useEffect(() => {
    getSettingsTax();
    // checkAccessAll('Printer', setPrinterAccess);
  }, []);

  const getSettingsTax = () => {
    dispatch(getTaxSettings());
  };

  const CustomDates = [
    {name: t('TODAY')},
    {name: t('LAST_15_DAYS')},
    {name: t('THIS_MONTH')},
    {name: t('ALL_TIME')},
    {name: t('CUSTOM')},
  ];

  const Features = [
    {
      text: t('QUICK_BILL'),
      icon: 'receipt-outline',
      type: 'Ionicons',
      id: 1,
      onPress: navigation => {
        navigation.navigate('QuickBill');
      },
    },
    ...(userData?.profileSettings?.shopType === 'Restaurant'
      ? [
          {
            text: t('QUICK_MENU'),
            icon: 'restaurant-menu',
            type: 'MaterialIcons',
            id: 1,
            onPress: () => {
              let foundIndex = customerBills?.findIndex(
                e => e?.customerId === null,
              );
              let temp = customerBills?.length ? [...customerBills] : [];

              if (foundIndex !== -1) {
                // found existing
                navigationRef.navigate('QuickMenu', {
                  data: temp[foundIndex],
                });
              } else {
                navigationRef.navigate('QuickMenu');
              }
            },
          },
        ]
      : []),
    {
      text: t('STOCKS'),
      icon: 'box',
      type: 'Feather',
      id: 2,
      onPress: navigation => {
        navigation.navigate('Stocks');
      },
    },
    {
      text: t('ORDERS'),
      icon: 'profile',
      type: 'AntDesign',
      id: 3,
      onPress: navigation => {
        navigation.navigate('Orders');
      },
    },
    {
      text: t('CUSTOMER'),
      icon: 'person-outline',
      type: 'MaterialIcons',
      id: 4,
      onPress: navigation => {
        navigation.navigate('Customers');
      },
    },
  ];

  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  useEffect(() => {
    const Summary = [
      {
        title: t('TOTAL_SALES'),
        text: stockHomeSummary?.totalSales,
        currency: currency,
      },
      {
        title: t('AVG_ORDER'),
        text: stockHomeSummary?.avgOrderValue,
        currency: currency,
      },
      {
        title: t('TOTAL_ORDER'),
        text: stockHomeSummary?.totalOrders,
      },
    ];
    setSummary(Summary);
  }, [stockHomeSummary]);

  useEffect(() => {
    isFocus && clearData();
    let form = {
      search: '',
      pageNumber: 1,
      pageSize: 1000,
    };
    isFocus && dispatch(getPrinter(form));

    isFocus && fetchInvoiceData();
    if (
      isFocus &&
      (userData.role === UserRoles.SuperUser ||
        userData.role === UserRoles.Manager)
    ) {
      fetchSummary();
    }
  }, [isFocus, selectedDate]);

  const fetchInvoiceData = async () => {
    await dispatch(getinvoiceSetup());
  };

  const fetchSummary = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      version: versionCode,
    };
    dispatch(getHomeSummary(form)).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        let ver = await AsyncStorage.getItem('versionMatch');

        if (
          (ver === null && !res?.payload?.body?.versionMatch) ||
          (ver !== null &&
            ver !== res?.payload?.body?.versionMatch.toString() &&
            !res?.payload?.body?.versionMatch)
        ) {
          versionRBSheet?.current?.open();
        }
        await AsyncStorage.setItem(
          'versionMatch',
          res?.payload?.body?.versionMatch.toString(),
        );
      }
    });
  };

  const SummaryData = () => {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.row,
          {paddingRight: moderateScale(100)},
        ]}>
        {summary?.map((e, i) => {
          return (
            <Card
              key={i}
              text={e?.text}
              title={e?.title}
              currency={e?.currency}
            />
          );
        })}
      </ScrollView>
    );
  };

  const Card = ({text, title, currency, width}) => {
    let value = text?.toLocaleString(userLocale, {
      maximumFractionDigits: 2,
    });
    return (
      <View
        style={[
          styles.borderContainer4,
          styles.paddingHS,
          styles.marginRM,
          {
            justifyContent: 'center',
            paddingVertical: moderateScale(3),
            height: moderateScale(68),
            width: width ? width : '40%',
          },
        ]}>
        <Text
          style={[
            styles.normalSmall,
            {marginBottom: verticalScale(5), color: theme.colors.darkGrey},
          ]}>
          {title}
        </Text>
        <Text
          style={[
            styles.text,
            {
              fontFamily: theme.fonts.semiBold,
              color: theme.colors.primary,
            },
          ]}>
          {currency ? `${currency} ` : ''}
          {value}
        </Text>
      </View>
    );
  };

  const DateSelect = ({date, type, onPress}) => {
    return (
      <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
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

  if (userData?.role !== UserRoles?.Staff) {
    Features.push(
      {
        text: t('REPORT'),
        icon: 'clipboard-text-outline',
        type: 'MaterialCommunityIcons',
        id: 5,
        onPress: navigation => {
          navigation.navigate('Report');
        },
      },
      {
        text: t('SHOP'),
        icon: 'store-plus-outline',
        type: 'MaterialCommunityIcons',
        id: 6,
        onPress: navigation => {
          navigation.navigate('Shop');
        },
      },
      // {
      //   text: t('QUICK_START'),
      //   icon: 'add-shopping-cart',
      //   type: 'MaterialIcons',
      //   id: 4,
      //   onPress: navigation => {
      //     navigation.navigate('Customers');
      //   },
      // },
    );
  }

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
        endDate = moment(selectedEndDate).endOf('day');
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

  const clearData = () => {
    dispatch(setProducts([]));
    dispatch(setTotalProducts(0));
    dispatch(setCustomers([]));
    dispatch(setTotalCustomers(0));
    dispatch(setNotifications([]));
    dispatch(setSaleSummary({}));
    dispatch(setStockSummary({}));
    dispatch(setOrders([]));
  };

  const BillingTab = () => {
    return (
      <TouchableOpacity
        onPress={() => {
          if (billStore?.length) {
            navigationRef.navigate('BillGeneration');
          } else {
            navigationRef.navigate('BillScanScreen');
          }
        }}
        style={[
          styles.borderContainer,
          styles.marginBS,
          styles.paddingVS,
          {
            marginTop: moderateScale(30),
            paddingTop:
              langDir === 'rtl' && Platform.OS === 'ios'
                ? moderateScale(0)
                : moderateScale(10),
          },
        ]}>
        <View
          style={[
            styles.absImg,
            {
              bottom: Platform.OS === 'ios' ? verticalScale(18) : 25,
            },
          ]}>
          <View
            style={{
              width: moderateScale(130),
              height: moderateScale(130),
            }}>
            <Image
              source={images.images.basket}
              style={styles.fullWidth}
              resizeMode="contain"
            />
          </View>
        </View>
        <View
          style={[
            styles.flexColumn,
            {
              width: '60%',
              alignItems: langDir === 'rtl' ? 'flex-end' : 'flex-start',
            },
          ]}>
          <Text
            style={[
              styles.heading3,
              {
                marginTop: -moderateScale(5),
              },
            ]}>
            {t('NEW_BILLING')}
          </Text>
          <View
            style={[
              styles.row,
              styles.justifyBetween,
              styles.paddingRS,
              {alignItems: 'center', width: '100%'},
            ]}>
            {langDir === 'rtl' ? (
              <Icon
                name={'arrow-left-long'}
                size={moderateScale(24)}
                color={theme.colors.darkText}
                type={'FontAwesome6'}
                style={{marginTop: moderateScale(3)}}
              />
            ) : null}
            <Text style={[styles.regularBold]}>{t('MY_STORE_BILLS')}</Text>
            {langDir === 'ltr' && (
              <Icon
                name={'arrow-right-long'}
                size={moderateScale(24)}
                color={theme.colors.darkText}
                type={'FontAwesome6'}
                style={{marginTop: moderateScale(3)}}
              />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const navigateToScan = async () => {
    if (hasCameraPermission === 'denied') {
      let check = await checkCameraPermission(dispatch);

      if (check) {
        navigationRef.navigate('ScanScreen');
      }
    } else {
      navigationRef.navigate('ScanScreen');
    }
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
    <Wrapper>
      {/* ============== NEW BILLING ==========*/}
      <BillingTab />

      {/* ============== ADD PRODUCT ==========*/}
      <Text style={[styles.regularBold, styles.marginBXS]}>
        {t('ADD_PRODUCT')}
      </Text>
      <View style={[styles.row, styles.justifyBetween]}>
        <Widget
          icon="playlist-add"
          type={'MaterialIcons'}
          style={styles.homwidget}
          text={t('ADD_MANUALLY')}
          onPress={() => navigate({navigation, to: 'AddProduct'})}
        />
        <Widget
          icon="add-shopping-cart"
          type={'MaterialIcons'}
          style={styles.homwidget}
          text={t('SCAN_PRODUCT')}
          onPress={navigateToScan}
        />
      </View>

      {/* ============== OTHER FEATURES ==========*/}
      <Text style={[styles.regularBold, styles.marginBXS]}>
        {t('OTHER_FEATURES')}
      </Text>
      <View style={[styles.row, styles.flexWrap]}>
        {Features.map((e, i) => {
          return (
            <Widget
              key={i}
              font={e?.text === t('QUICK_MENU') ? 9.5 : 10}
              icon={e?.icon}
              type={e?.type}
              text={e?.text}
              onPress={() => e?.onPress(navigation)}
              style={{
                minWidth: '23.5%',
                maxWidth: '23.5%',
                marginLeft:
                  e?.text === t('QUICK_BILL') ||
                  (userData?.profileSettings?.shopType !== 'Restaurant' &&
                    e?.text === t('REPORT')) ||
                  (userData?.profileSettings?.shopType === 'Restaurant' &&
                    e?.text === t('CUSTOMER'))
                    ? 0
                    : moderateScale(5),
              }}
            />
          );
        })}
      </View>
      {userData.role === UserRoles.SuperUser ||
      userData.role === UserRoles.Manager ? (
        <>
          {/* ==============  SUMMARY ==========*/}
          <Text style={[styles.regularBold, styles.marginVXS]}>
            {t('SUMMARY')}
          </Text>

          <Card
            text={stockHomeSummary?.stockValue}
            title={t('STOCK_VALUE')}
            width={'100%'}
            currency={currency}
          />

          <DateSelect
            date={DisplayDate()}
            type={
              selectedDate?.name === 'Custom2'
                ? t('CUSTOM')
                : selectedDate?.name
            }
            onPress={() => listRef.current.open()}
          />

          <SummaryData />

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
        </>
      ) : null}

      <CustomRBSheet rbsheetRef={versionRBSheet} height={moderateScale(250)}>
        <PopUp
          title={t('NEW_VERSION')}
          text={t('NEW_VERSION_TEXT')}
          btns={true}
          btnTitle1={t('CLOSE')}
          btnTitle2={t('UPDATE')}
          onBtn1Press={() => versionRBSheet.current.close()}
          onBtn2Press={() => {
            linkTest();
          }}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};
export default Home;
