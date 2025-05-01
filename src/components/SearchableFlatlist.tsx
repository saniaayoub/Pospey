import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import {checkCameraPermission, height} from '../config/constants';
import {useTranslation} from 'react-i18next';
import CustomRBSheet from './RBSheet';
import PopUp from './PopUp';
import {getUserLocale} from '../helper/functions';

const SearchableFlatlist = ({
  autoFocus,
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
  processData = null,
  infoText = null,
  infoHeight = 0.5,
  headerStyle,
  rightIcon,
  rightButtonPress,
  paymentStatusFilter,
  setUpdatedProduct,
  from,
}: any) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const infoRBSheet = useRef<any>();

  const [searchValue, setSearchValue] = useState('');
  const [currentList, setCurrentList] = useState<Array<object>>([]);
  const [processedList, setProcessedList] = useState<Array<object>>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const debounce = useDebounce(searchValue, 250);

  useEffect(() => {
    updatedItem !== null && updateList();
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
    // console.log('not found', isFound, temp);
    setCurrentList(temp);
  };

  useEffect(() => {
    checkHasMore();
  }, [newFetchedList]);

  useEffect(() => {
    rerender && onRefresh();
  }, [rerender]);

  useEffect(() => {
    setCurrentList([]);
    setHasMore(true);
    fetchList(debounce, 1, 10);
    setTotal && dispatch(setTotal(0));
  }, [debounce, selectedDate, paymentStatusFilter]);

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
        PaymentStatusFilter: paymentStatusFilter,
      };
    } else {
      form = {
        search: searchValue,
        pageNumber: pageNumber,
        pageSize: pageSize,
        PaymentStatusFilter: paymentStatusFilter,
      };
    }

    setPageNumber(pageNumber);
    dispatch(getAllItems(form));
  };

  const checkHasMore = () => {
    // console.log(pageNumber, newFetchedList, 'heererer');
    if (newFetchedList?.length > 0) {
      if (pageNumber === 1) {
        setCurrentList(newFetchedList);
      } else {
        if (idName === 'customerId') {
          setCurrentList((prev: any) => {
            const existingIds = new Set(prev.map(item => item[idName]));
            const updatedItems = [...prev];

            newFetchedList.forEach(item => {
              if (!existingIds.has(item[idName])) {
                updatedItems.push(item);
                existingIds.add(item[idName]);
              }
            });

            return updatedItems;
          });
        } else {
          setCurrentList((prev: any) => [...prev, ...newFetchedList]);
        }
      }
    } else if (pageNumber > 1) {
      setHasMore(false);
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
      let check = await checkCameraPermission(dispatch);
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
    if (currentList?.length && processData !== null) {
      const temp = processData(currentList, pageNumber);
      setProcessedList(temp);
      // console.log(processedList, 'processed List');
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
          rightButtonPress={
            rightButtonPress
              ? rightButtonPress
              : () => {
                  infoRBSheet.current.open();
                }
          }
        />
      )}

      {children}
      {searchable && viewBill ? (
        <SearchComp
          placeholder={t('SEARCH')}
          leftIcon="search"
          navigate={autoFocus}
          customStyle={{marginTop: 0}}
          labelValue={searchValue}
          onChangeText={setSearchValue}
          onPressRight={onPressRight ? onPressRight : navigateToScan}
          scanHide={scanHide}
          addUserHide={selectedDate ? true : false}
        />
      ) : null}

      {extraCard && <Walkin />}

      {total ? (
        <Text style={[styles.regularBold, styles.marginTS]}>
          {totalTitle}{' '}
          {total?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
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
          nestedScrollEnabled={true}
          keyboardShouldPersistTaps={'handled'}
          data={processedList?.length ? processedList : currentList}
          renderItem={renderItem}
          keyExtractor={(elem, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            headerStyle ? headerStyle : styles.marginTM,

            {paddingBottom: moderateScale(20)},
          ]}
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
          <View style={[styles.noData, {marginTop: moderateScale(120)}]}>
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
