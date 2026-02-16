import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect, useIsFocused} from '@react-navigation/native';
import i18n from 'i18next';
import moment from 'moment';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import {isTablet} from 'react-native-device-info';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import List from '../../../components/list';
import Widget from '../../../components/widget';
import Wrapper from '../../../components/wrapper';
import {
  checkCameraPermission,
  environment,
  versionCode,
} from '../../../config/constants';
import images from '../../../config/images';
import theme from '../../../config/theme';
import {EnvironmentEnum, UserRoles} from '../../../helper/enums';
import {
  checkRestrictedFeatures,
  formatNumber,
  linkTest,
  getDateFilterValue,
} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {
  getHomeSummary,
  getTaxSettings,
  setCustomers,
  setIMReport,
  setNotifications,
  setSaleSummary,
  setStockSummary,
  setTotalCustomers,
} from '../../../store/Customers';
import {setOrders} from '../../../store/Orders';
import {
  getAllCategories,
  getAllProducts,
  setProducts,
  setTotalProducts,
} from '../../../store/Products';
import {
  getinvoiceSetup,
  getPaymentMethods,
  getPrinter,
  getShopTime,
} from '../../../store/Profile';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  getSubscriptions,
  logOut,
  setShowVersion,
  setUserData,
} from '../../../store/onBoarding';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';

const Home = ({navigation}) => {
  const dispatch = useAppDispatch();
  const listRef = useRef();
  const langDir = i18n?.dir();
  const {t} = useTranslation();

  const isFocus = useIsFocused();
  const versionRBSheet = useRef();
  const accessRbSheet = useRef();

  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );

  const {billStore} = useAppSelector(state => state.Orders);
  const {userData, accessToken, restrictedFeatures, subscriptions} =
    useAppSelector(state => state.onBoarding);
  const {stockHomeSummary} = useAppSelector(state => state.Customers);
  const timezone =
    useAppSelector(state => state.Profile.timezone) ?? Localize.getTimeZone();

  const {products} = useAppSelector(state => state.Products);

  const [selectedStartDate, setSelectedStartDate] = useState(
    moment().startOf('day'),
  );

  const [summary, setSummary] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState({name: t('TODAY')});
  const [selectedEndDate, setSelectedEndDate] = useState(moment().endOf('day'));

  useFocusEffect(
    useCallback(() => {
      toggle();
    }, []),
  );

  const toggle = async () => {
    const form = {
      search: '',
      pageNumber: 1,
      pageSize: 2000,
      isSellable: true,
      forQuickMenu:
        userData?.profileSettings?.shopType === 'Restaurant' ? true : false,
    };

    await dispatch(getAllProducts(form));
  };

  useEffect(() => {
    // dispatch(setUserData({...userData, role: UserRoles.SuperUser}));
    if (
      userData.role === UserRoles.Waiter &&
      userData.profileSettings?.shopType !== 'Restaurant'
    ) {
      accessRbSheet?.current?.open();
    } else {
      getSettingsTax();
      dispatch(getShopTime());
    }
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

  let Features = [
    ...((userData.role === UserRoles.SuperUser ||
      userData.role === UserRoles.Manager ||
      userData.role === UserRoles.Cashier) &&
    userData?.profileSettings?.shopType !== 'Restaurant'
      ? [
          {
            text: t('QUICK_BILL'),
            icon: 'receipt-outline',
            type: 'Ionicons',
            id: 1,
            onPress: navigation => {
              navigation.navigate(t('QUICK_BILL'));
            },
          },
        ]
      : []),
    ...(userData.role !== UserRoles.StockManager
      ? [
          {
            text: t('STOCKS'),
            icon: 'box',
            type: 'Feather',
            id: 2,
            onPress: navigation => {
              navigation.navigate('Stocks');
            },
          },
        ]
      : []),
    ...(userData.role !== UserRoles.StockManager &&
    userData.role !== UserRoles.Waiter
      ? [
          {
            text: t('ORDERS'),
            icon: 'profile',
            type: 'AntDesign',
            id: 3,
            onPress: navigation => {
              navigation.navigate('Orders');
            },
          },
        ]
      : []),

    ...(userData.role !== UserRoles.StockManager &&
    userData.role !== UserRoles.Waiter
      ? [
          {
            text: t('CUSTOMER'),
            icon: 'person-outline',
            type: 'MaterialIcons',
            id: 4,
            onPress: navigation => {
              navigation.navigate('Customers');
            },
          },
        ]
      : []),
    ...(userData.role !== UserRoles.Cashier &&
    userData.role !== UserRoles.Waiter
      ? [
          {
            text: t('REPORT'),
            icon: 'clipboard-text-outline',
            type: 'MaterialCommunityIcons',
            id: 5,
            onPress: navigation => {
              navigation.navigate('Report');
            },
          },
        ]
      : []),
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
    let form = {
      search: '',
      pageNumber: 1,
      pageSize: 1000,
    };
    const removeForm = async () => {
      await AsyncStorage.removeItem('form');
    };

    if (isFocus) {
      if (
        userData.role === UserRoles.Waiter &&
        userData.profileSettings?.shopType !== 'Restaurant'
      ) {
        // console.log('logout');
      } else {
        clearData();
        dispatch(getPrinter(form));
        dispatch(getPaymentMethods());
        dispatch(getSubscriptions()).then(res => {
          if (res?.error?.message !== 'Rejected') {
            checkRestrictedFeatures(res?.payload?.body?.row, dispatch);
          }
        });
        fetchInvoiceData();
        dispatch(getAllCategories());
        removeForm();
        if (
          userData.role === UserRoles.SuperUser ||
          userData.role === UserRoles.Manager
        ) {
          fetchSummary();
        }
      }
    }
  }, [isFocus]);
  useEffect(() => {
    if (
      userData.role === UserRoles.SuperUser ||
      userData.role === UserRoles.Manager
    ) {
      fetchSummary();
    }
  }, [selectedDate]);

  const fetchInvoiceData = async () => {
    await dispatch(getinvoiceSetup());
  };

  const fetchSummary = () => {
    const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      version: versionCode,
      dateFilterType: getDateFilterValue(selectedDate?.name),
      timeZone: timezone,
    };
    dispatch(getHomeSummary(form)).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        let ver = await AsyncStorage.getItem('versionMatch');

        if (
          (ver === null && !res?.payload?.body?.versionMatch) ||
          (ver !== null &&
            ver !== res?.payload?.body?.versionMatch?.toString() &&
            !res?.payload?.body?.versionMatch)
        ) {
          dispatch(setShowVersion(true));
        }
        await AsyncStorage.setItem(
          'versionMatch',
          res?.payload?.body?.versionMatch?.toString(),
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
    let value = formatNumber(text);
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
            styles.marginVM,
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

  const clearData = () => {
    dispatch(setProducts([]));
    dispatch(setTotalProducts(0));
    dispatch(setCustomers([]));
    dispatch(setTotalCustomers(0));
    dispatch(setNotifications([]));
    dispatch(setSaleSummary({}));
    dispatch(setIMReport([]));
    dispatch(setStockSummary({}));
    dispatch(setOrders([]));
  };

  const navigateToScan = async () => {
    if (hasCameraPermission === 'denied') {
      let check = await checkCameraPermission(dispatch, t);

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
    <Wrapper
      style={
        userData.role === UserRoles.Waiter ||
        userData.role === UserRoles.StockManager
          ? {
              paddingHorizontal: moderateScale(0),
            }
          : {}
      }>
      {environment === EnvironmentEnum.Staging ? (
        <Text>{environment}</Text>
      ) : null}
      {/* ============== NEW BILLING ==========*/}

      <TouchableOpacity
        onPress={() => {
          if (
            userData?.profileSettings?.shopType === 'Restaurant' &&
            userData.role !== UserRoles.StockManager
          ) {
            navigationRef.navigate(t('QUICK_MENU'));
          } else if (userData.role === UserRoles.StockManager) {
            navigationRef.navigate('Stocks');
          } else if (billStore?.length) {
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
          userData.role === UserRoles.Waiter ||
          userData.role === UserRoles.StockManager
            ? styles.marginHL
            : null,
        ]}>
        <View
          style={[
            styles.absImg,
            {
              bottom:
                userData.role === UserRoles.StockManager
                  ? Platform.OS === 'ios'
                    ? moderateScale(25)
                    : moderateScale(5)
                  : userData?.profileSettings?.shopType === 'Restaurant'
                  ? Platform.OS === 'ios'
                    ? moderateScale(50)
                    : moderateScale(30)
                  : Platform.OS === 'ios'
                  ? moderateScale(10)
                  : -moderateScale(25),
            },
          ]}>
          <View
            style={[
              userData?.profileSettings?.shopType === 'Restaurant'
                ? {width: moderateScale(165), height: moderateScale(175)}
                : {width: moderateScale(130), height: moderateScale(130)},
              {
                bottom:
                  Platform.OS === 'android'
                    ? moderateScale(47)
                    : moderateScale(8),
              },
              isTablet() && {bottom: moderateScale(10)},
            ]}>
            <Image
              source={
                userData?.role === UserRoles.StockManager
                  ? images.images.stock
                  : userData?.profileSettings?.shopType === 'Restaurant'
                  ? images.images.cap
                  : images.images.basket
              }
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
            {userData?.role === UserRoles.StockManager
              ? t('ALL_STOCKS')
              : t('NEW_BILLING')}
          </Text>
          <View
            style={[
              styles.row,
              Platform.OS == 'windows'
                ? styles.justifyStart
                : styles.justifyBetween,
              styles.paddingRS,
              {alignItems: 'center', width: '100%'},
            ]}>
            {langDir === 'rtl' ? (
              <Icon
                name={
                  Platform.OS == 'windows'
                    ? 'long-arrow-left'
                    : 'arrow-left-long'
                }
                size={moderateScale(24)}
                color={theme.colors.darkText}
                type={Platform.OS == 'windows' ? 'FontAwesome' : 'FontAwesome6'}
                style={{
                  marginTop: moderateScale(3),
                  ...(Platform.OS === 'windows' && {
                    marginRight: moderateScale(8),
                  }), // ✅ add space for Windows
                }}
              />
            ) : null}
            <Text style={[styles.regularBold]}>
              {userData.role === UserRoles.StockManager
                ? t('MY_STORE_STOCKS')
                : userData.role === UserRoles.Waiter ||
                  userData?.profileSettings?.shopType === 'Restaurant'
                ? t('MY_QM')
                : t('MY_STORE_BILLS')}
            </Text>
            {langDir === 'ltr' && (
              <Icon
                name={
                  Platform.OS == 'windows'
                    ? 'long-arrow-right'
                    : 'arrow-right-long'
                }
                size={moderateScale(24)}
                color={theme.colors.darkText}
                type={Platform.OS == 'windows' ? 'FontAwesome' : 'FontAwesome6'}
                style={{
                  marginTop: moderateScale(3),
                  ...(Platform.OS === 'windows' && {
                    marginLeft: moderateScale(8),
                  }),
                }}
              />
            )}
          </View>
        </View>
      </TouchableOpacity>

      {userData.role !== UserRoles.Cashier &&
      userData.role !== UserRoles.Waiter ? (
        <>
          {/* ============== ADD PRODUCT ==========*/}
          <Text
            style={[
              styles.regularBold,
              styles.marginBXS,
              userData.role === UserRoles.StockManager ? styles.marginTL : null,
              userData.role === UserRoles.StockManager ? styles.marginHL : null,
              userData.role === UserRoles.StockManager ? styles.marginBS : null,
            ]}>
            {t('ADD_PRODUCT')}
          </Text>
          <View
            style={[
              styles.row,
              styles.justifyBetween,
              userData.role === UserRoles.StockManager ? styles.marginHL : null,
            ]}>
            <Widget
              icon="playlist-add"
              type={'MaterialIcons'}
              style={styles.homwidget}
              text={t('ADD_MANUALLY')}
              onPress={() => {
                const restriction = restrictedFeatures?.find(
                  e => e?.name === 'Add Products',
                );
                const access =
                  !restriction || products?.length < restriction?.limit;

                navigation.navigate('AddProduct', {access: access});
              }}
            />
            <Widget
              icon="add-shopping-cart"
              type={'MaterialIcons'}
              style={styles.homwidget}
              text={t('SCAN_PRODUCT')}
              onPress={navigateToScan}
            />
          </View>
        </>
      ) : null}

      {/* ============== OTHER FEATURES ==========*/}
      <Text
        style={[
          styles.regularBold,
          userData.role === UserRoles.Waiter ||
          userData?.role === UserRoles.Cashier ||
          userData?.role === UserRoles.StockManager
            ? styles.marginBS
            : styles.marginBXS,
          userData.role === UserRoles.StockManager ||
          userData.role === UserRoles.Waiter
            ? styles.marginHL
            : null,
        ]}>
        {t('OTHER_FEATURES')}
      </Text>
      <View
        style={[
          styles.row,
          styles.flexWrap,
          styles.justifyBetween,
          userData.role === UserRoles.Waiter ||
          userData.role === UserRoles.StockManager
            ? styles.marginHL
            : null,
        ]}>
        {Features.map((e, i) => {
          return (
            <Widget
              key={i}
              font={
                isTablet() || Platform.OS === 'windows'
                  ? 16
                  : userData?.role === UserRoles.Cashier ||
                    userData?.role === UserRoles.Waiter ||
                    userData?.role === UserRoles.StockManager
                  ? 14
                  : 9
              }
              icon={e?.icon}
              type={e?.type}
              text={e?.text}
              Svg={e?.Svg}
              onPress={() => e?.onPress(navigation)}
              style={[
                {
                  minWidth:
                    userData?.role === UserRoles.StockManager ||
                    userData?.role === UserRoles.Cashier ||
                    userData?.role === UserRoles.Waiter
                      ? '48%'
                      : '23%',
                  maxWidth:
                    userData?.role === UserRoles.StockManager ||
                    userData?.role === UserRoles.Cashier ||
                    userData?.role === UserRoles.Waiter
                      ? '48%'
                      : '23%',
                },
                // userData?.role !== UserRoles.Cashier && {
                //   marginLeft:
                //     e?.text === t('QUICK_BILL') ||
                //     (userData?.profileSettings?.shopType !== 'Restaurant' &&
                //       e?.text === t('REPORT'))
                //       ? // ||
                //         // (userData?.profileSettings?.shopType === 'Restaurant' &&
                //         //   e?.text === t('CUSTOMER'))
                //         0
                //       : moderateScale(5),
                // },
              ]}
            />
          );
        })}
      </View>
      {userData.role === UserRoles.SuperUser ||
      userData.role === UserRoles.Manager ? (
        <>
          {/* ==============  SUMMARY ==========*/}
          <Text style={[styles.regularBold, styles.marginBXS]}>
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
          {Platform.OS == 'windows' && modalVisible ? (
            <View style={styles.overlay}>
              <View style={styles.calendarView}>
                <View style={styles.calendar}>
                  <CalendarPicker
                    startFromMonday={true}
                    allowRangeSelection={false}
                    todayBackgroundColor={theme.colors.primary}
                    selectedDayColor={theme.colors.primary}
                    selectedDayTextColor={theme.colors.surface}
                    onDateChange={onDateChange}
                    selectedStartDate={selectedStartDate}
                    selectedEndDate={selectedEndDate}
                  />

                  <View
                    style={[
                      styles.row,
                      styles.justifyBetween,
                      styles.selfAlign,
                    ]}>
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
                    todayBackgroundColor={theme.colors.secondary2}
                    todayTextStyle={{color: theme.colors.text}}
                    selectedDayColor={theme.colors.primary}
                    selectedDayTextColor={theme.colors.surface}
                    onDateChange={onDateChange}
                    selectedStartDate={selectedStartDate}
                    selectedEndDate={selectedEndDate}
                  />

                  <View
                    style={[
                      styles.row,
                      styles.justifyBetween,
                      styles.selfAlign,
                    ]}>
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

      <CustomRBSheet
        closeOnPressBack={false}
        closeOnPressMask={false}
        closeOnDrag={false}
        rbsheetRef={accessRbSheet}
        height={moderateScale(250)}>
        <PopUp
          title={t('ACCESS_ERROR')}
          text={t('WAITERS_ONLY_RESTAURANT')}
          onPress={() => {
            accessRbSheet.current.close();
            dispatch(logOut());
          }}
          style={styles.marginTM}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};
export default Home;
