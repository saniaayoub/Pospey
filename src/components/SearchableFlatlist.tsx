import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../components/BackButton';
import SearchComp from '../components/Search';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import useDebounce from '../helper/debounce';
import {navigationRef} from '../navigation';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {checkCameraPermission, height, processData} from '../config/constants';
import {useTranslation} from 'react-i18next';
import CustomRBSheet from './RBSheet';
import PopUp from './PopUp';
import {
  formatNumber,
  getUserLocale,
  getDateFilterValue,
} from '../helper/functions';
import {setNotificationData} from '../store/onBoarding';
import {Localize} from './CrossPlatformWrappers/LocalizeWrapper';

const SearchableFlatlist = ({
  autoFocus,
  type,
  scanHide,
  onBackPress,
  onPressRight,
  newFetchedList = [],
  total,
  setTotal,
  totalTitle,
  loader,
  getAllItems,
  renderItem,
  NoDataComp,
  title,
  extraCard = false,
  Walkin,
  children,
  fetchListByDates,
  getDatesByRange,
  selectedDate,
  BottomBtn = null,
  rerender = false,
  searchable = true,
  viewBill = true,
  InvoiceComp,
  updatedItem = null,
  idName = '',
  dataKey = '',
  infoText = null,
  infoHeight = 0.5,
  rightIcon,
  rightButtonPress,
  paymentStatusFilter,
  setUpdatedProduct,
  from,
  disable = false,
  filterData = false,
  setShowModal,
  isSellable = null,
  transactionsIds = null,
  productId = null,
  paymentSales = false,
}: any) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const infoRBSheet = useRef<any>();
  const notificationData = useAppSelector(
    state => state?.onBoarding?.notificationData,
  );
  const timezone =
    useAppSelector(state => state?.Profile?.timezone) ?? Localize.getTimeZone();

  const [searchValue, setSearchValue] = useState('');
  const [currentList, setCurrentList] = useState<Array<object>>([]);
  const [processedList, setProcessedList] = useState<Array<object>>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const debounce = useDebounce(searchValue, 500);

  useEffect(() => {
    if (notificationData && title == t('NOTIFICATION')) {
      setCurrentList(prev => [notificationData, ...prev]);
      dispatch(setNotificationData(null));
    }
  }, [notificationData]);

  useEffect(() => {
    if (updatedItem) {
      if (updatedItem?.deleteObject) {
        removeFromList();
      } else {
        updateList();
      }
    }
  }, [updatedItem]);

  const updateList = () => {
    let isFound = false;
    let temp = currentList?.map(e => {
      if (e[idName] === updatedItem[idName]) {
        isFound = true;
        return {...updatedItem};
      } else return e;
    });
    if (!isFound) {
      temp = [{...updatedItem}, ...temp];
      dispatch(setTotal(total + 1));
    }
    setCurrentList(temp);
  };

  const removeFromList = () => {
    let temp = currentList?.filter(
      e =>
        e?.customerId !== updatedItem?.customerId ||
        e?.productId !== updatedItem?.productId,
    );
    setCurrentList(temp);
  };

  useEffect(() => {
    checkHasMore();
  }, [newFetchedList]);

  useEffect(() => {
    rerender && onRefresh();
  }, [rerender]);

  useEffect(() => {
    if (Platform.OS !== 'windows') {
      setCurrentList([]);
    }
    setHasMore(true);
    fetchList(debounce, 1, 10);
    setTotal && dispatch(setTotal(0));
  }, [debounce, selectedDate, paymentStatusFilter, transactionsIds]);

  const fetchList = (
    searchValue: string,
    pageNumber: number,
    pageSize: number,
  ) => {
    let form;

    if (fetchListByDates) {
      //For sales summary separate form

      const {startDateTime, endDateTime} = getDatesByRange(selectedDate?.name);

      form = {
        search: searchValue,
        pageNumber: pageNumber,
        pageSize: pageSize,
        startDateTime: startDateTime,
        endDateTime: endDateTime,
        dateFilterType: getDateFilterValue(selectedDate?.name),
        PaymentStatusFilter: paymentStatusFilter,
        timeZone: timezone,
      };

      if (paymentSales) {
        delete form.PaymentStatusFilter;
        form = {
          ...form,
          paymentMethodId: paymentStatusFilter,
        };
      }
    } else {
      form = {
        search: searchValue,
        pageNumber: pageNumber,
        pageSize: pageSize,
        PaymentStatusFilter: paymentStatusFilter,
        isSellable: isSellable,
      };
    }
    if (transactionsIds) {
      form = {...form, productId: productId, transactionTypes: transactionsIds};
    }
    setPageNumber(pageNumber);
    dispatch(getAllItems(form)).then(res => {
      if (res?.payload?.error === 'Rejected') {
        setShowModal(true);
      }
    });
  };

  const checkHasMore = () => {
    if (!newFetchedList?.length) {
      if (pageNumber > 1) {
        setHasMore(false);
      }
      return;
    }

    const applyFilter = (list: any[]) =>
      filterData ? list.filter(e => e?.balance > 0) : list;

    if (pageNumber === 1) {
      setCurrentList(applyFilter(newFetchedList));
      return;
    }

    // pageNumber > 1
    if (idName === 'customerId') {
      setCurrentList((prev: any) => {
        const existingIds = new Set(prev.map(item => item[idName]));
        const newItems = newFetchedList.filter(
          item => !existingIds.has(item[idName]),
        );
        return [...prev, ...newItems];
      });
    } else {
      setCurrentList((prev: any) => [...prev, ...applyFilter(newFetchedList)]);
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !loader) {
      fetchList(searchValue ? searchValue : '', pageNumber + 1, 10);
    }
  };
  const onRefresh = () => {
    if (!loader) {
      setHasMore(true);
      setCurrentList([]);
      setTotal && dispatch(setTotal(0));
      fetchList(searchValue ? searchValue : '', 1, 10);
    }
  };

  const renderFooter = () => {
    if (!loader) return null;
    return (
      <ActivityIndicator style={styles.marginVL} color={theme.colors.primary} />
    );
  };
  const onGoBack = () => {
    navigationRef?.goBack();
  };

  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );

  const navigateToScan = async () => {
    if (hasCameraPermission === 'denied') {
      let check = await checkCameraPermission(dispatch, t);
      if (check) {
        navigationRef.navigate('ScanScreen', {
          from: from ? from : 'Stocks',
          setValue: setSearchValue,
          setUpdatedProduct: setUpdatedProduct,
          setCurrentList: setCurrentList,
        });
      }
    } else {
      navigationRef.navigate('ScanScreen', {
        from: from ? from : 'Stocks',
        setValue: setSearchValue,
        setUpdatedProduct: setUpdatedProduct,
        setCurrentList: setCurrentList,
      });
    }
  };

  useEffect(() => {
    // only for date separate
    if (currentList?.length && dataKey !== '') {
      const temp = processData(currentList, dataKey, t);
      setProcessedList(temp);
    }
  }, [currentList]);
  const userLocale = getUserLocale();
  return (
    <View style={[styles.main]}>
      {viewBill && (
        <BackButton
          title={title}
          onPress={onBackPress ? onBackPress : onGoBack}
          rightBtn={
            rightIcon ? rightIcon : infoText ? 'information-outline' : null
          }
          type={type ? type : ''}
          rightButtonPress={
            rightButtonPress
              ? () => rightButtonPress(currentList)
              : () => {
                  infoRBSheet.current.open();
                }
          }
        />
      )}

      {children}
      {searchable && viewBill ? (
        <SearchComp
          inputDisable={disable}
          placeholder={t('SEARCH')}
          leftIcon={'search'}
          navigate={autoFocus}
          AddIconSvg={title === t('RESTAURANT_TABLES') ? 'table' : null}
          customStyle={[
            {marginTop: 0, marginBottom: moderateScale(15)},
            disable && {opacity: 0.5},
            Platform.OS === 'windows' && {zIndex: -1},
          ]}
          labelValue={searchValue}
          disableFlag={disable}
          onChangeText={setSearchValue}
          onPressRight={onPressRight ? onPressRight : navigateToScan}
          addUserHide={selectedDate ? true : false}
          scanHide={scanHide}
        />
      ) : null}

      {extraCard && <Walkin />}

      {total ? (
        <Text
          style={[
            styles.regularBold,
            styles.paddingBS,

            Platform.OS == 'windows' && {zIndex: -1},
          ]}>
          {totalTitle} {formatNumber(total)}
        </Text>
      ) : null}

      {pageNumber == 1 && loader ? (
        <ActivityIndicator
          style={styles.marginVL}
          color={theme.colors.primary}
        />
      ) : null}

      {currentList?.length > 0 && viewBill ? (
        <FlatList
          data={processedList?.length ? processedList : currentList}
          renderItem={renderItem}
          nestedScrollEnabled={true}
          keyboardShouldPersistTaps={'handled'}
          keyExtractor={(elem, index) => index?.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            // headerStyle ? headerStyle : styles.marginTM,
            {paddingBottom: moderateScale(20)},
          ]}
          style={Platform.OS === 'windows' ? {zIndex: -1} : {}}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : !viewBill ? (
        <InvoiceComp />
      ) : (
        !loader && (
          <View
            style={[
              styles.noData,
              {marginTop: moderateScale(120)},
              Platform.OS === 'windows' && {
                zIndex: -1000,
                marginTop: moderateScale(70),
              },
            ]}>
            <NoDataComp />
          </View>
        )
      )}

      {BottomBtn ? <BottomBtn /> : null}

      <CustomRBSheet rbsheetRef={infoRBSheet} height={height * infoHeight}>
        <PopUp
          title={title}
          text={infoText}
          onPress={() => {
            infoRBSheet?.current?.close();
          }}
        />
      </CustomRBSheet>
    </View>
  );
};

export default SearchableFlatlist;
