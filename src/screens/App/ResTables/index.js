import {useIsFocused} from '@react-navigation/native';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Image,
  Keyboard,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import Icon from '../../../components/Icon';
import NoDataComp from '../../../components/NoDataComp';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import {height} from '../../../config/constants';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {navigationRef} from '../../../navigation';
import {
  addTables,
  getAllTables,
  setTotalTables,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {getTableOrder} from '../../../store/Orders';
import {deleteTable} from '../../../store/Products';
import i18next from 'i18next';

const ResTables = ({navigation, route}) => {
  const {t} = useTranslation();
  const bill = route?.params?.bill;
  const langDir = i18next.dir();

  const dispatch = useAppDispatch();
  const addRbSheet = useRef();
  const popUpRef = useRef();
  const deleteRbRef = useRef();

  const {tables, totalTables, searchLoader} = useAppSelector(
    state => state.Customers,
  );

  const {customerBills} = useAppSelector(state => state.Orders);
  const [selectedTable, setSelectedTable] = useState(null);
  const [updatedTable, setUpdatedTable] = useState(null);
  const [table, setTable] = useState(null);
  const [type, setType] = useState(null);
  const [istakeawayhasorder, setistakeawayhasOrder] = useState(false);

  const isFocus = useIsFocused();

  useEffect(() => {
    if (isFocus) {
      setType(null);
      checkIsTakeAwayOrder();
    }
  }, [isFocus]);

  const checkIsTakeAwayOrder = () => {
    getOrder({customerId: 0, type: 'check'});
  };
  const getOrder = table => {
    dispatch(getTableOrder({tableId: table?.customerId})).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let obj1 = res?.payload?.body;
        let obj2;

        if (table?.customerId === 0 && table.type === 'check') {
          setistakeawayhasOrder(obj1 ? true : false);
          return;
        }
        if (obj1) {
          obj2 = {
            customerId: obj1?.customer ? obj1.customer.customerId : null,
            customerName: obj1?.customer ? obj1.customer.name : null,
            tableName: obj1?.table
              ? obj1.table.name
              : table
              ? table?.name
              : null,
            tableId:
              table?.customerId == 0
                ? 0
                : obj1?.table
                ? obj1.table.customerId
                : null,
            walkIn: obj1?.customer ? obj1.customer.walkIn : false,
            cashCollected:
              obj1?.collectedAmount !== undefined ? obj1.collectedAmount : 0,
            total: obj1?.grossAmount !== undefined ? obj1.grossAmount : 0,
            netAmount:
              obj1?.netAmount !== undefined
                ? obj1.netAmount - obj1?.taxAmount
                : 0,
            discount:
              obj1?.discountAmount !== undefined ? obj1.discountAmount : 0,
            balance: obj1?.customer ? obj1.customer.balance : 0,
            products:
              obj1.orderDetails
                ?.filter(od => od.hasMadeDiscard == false)
                ?.map(item => ({
                  id:
                    item?.orderDetailId !== undefined
                      ? item.orderDetailId
                      : null,
                  productNote: item?.productNote ?? '',
                  quantity: item?.quantity !== undefined ? item.quantity : 0,
                  retailRate: item?.rate !== undefined ? item.rate : 0,
                  amount:
                    item?.grossAmount !== undefined ? item.grossAmount : 0,
                  item: item?.productName !== undefined ? item.productName : '',
                  productId:
                    item?.productId !== undefined ? item.productId : null,
                  originalPrice: item?.product ? item.product.retailRate : 0,
                  availableStock: item?.product?.isQuantityManaged
                    ? item?.product?.receiptQuantity -
                      item?.product?.issuedQuantity
                    : Number.MAX_SAFE_INTEGER,
                  taxRate:
                    item?.taxAppliedRate !== undefined
                      ? item.taxAppliedRate
                      : null,
                })) || [],
            removedProducts:
              obj1.orderDetails
                ?.filter(od => od.hasMadeDiscard == true)
                ?.map(item => ({
                  id:
                    item?.orderDetailId !== undefined
                      ? item.orderDetailId
                      : null,
                  productNote: item?.productNote ?? '',
                  quantity: item?.quantity !== undefined ? item.quantity : 0,
                  retailRate: item?.rate !== undefined ? item.rate : 0,
                  amount:
                    item?.grossAmount !== undefined ? item.grossAmount : 0,
                  item: item?.productName !== undefined ? item.productName : '',
                  productId:
                    item?.productId !== undefined ? item.productId : null,
                  originalPrice: item?.product ? item.product.retailRate : 0,
                  availableStock: item?.product?.isQuantityManaged
                    ? item?.product?.receiptQuantity -
                      item?.product?.issuedQuantity
                    : Number.MAX_SAFE_INTEGER,
                  taxRate:
                    item?.taxAppliedRate !== undefined
                      ? item.taxAppliedRate
                      : null,
                })) || [],
            paymentReceiptId: null,
            fbrAmount: 0,
            taxRate:
              obj1?.taxAppliedRate !== undefined ? obj1.taxAppliedRate : 0,
          };
        } else {
          obj2 = {
            ...bill,
            tableName: table?.customerId == 0 ? t('TAKE_AWAY') : table?.name,
            tableId: table?.customerId,
          };
        }

        navigationRef.navigate('QuickMenu', {
          data: obj2,
          pdfData: obj1,
        });
      }
    });
  };

  const renderItem = ({item}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          if (type === 'delete') {
            setSelectedTable(item);
            deleteRbRef.current.open();
          } else {
            getOrder(item);
          }
        }}
        style={[
          styles.greyBorder,
          styles.row,
          styles.paddingS,
          styles.marginBS,
          Platform.OS == 'windows' && {zIndex: -1},
        ]}>
        <View
          style={[
            {width: '100%'},
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
          ]}>
          <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
            {item?.name}
          </Text>
          {item?.hasPendingOrder ? (
            <Icon
              name={'restaurant-outline'}
              type={'Ionicons'}
              color={theme.colors.primary}
              size={moderateScale(20)}
            />
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const Walkin = () => {
    return (
      <TouchableOpacity
        disabled={type === 'delete'}
        onPress={() => {
          getOrder({customerId: 0});
        }}
        style={[
          styles.greyBorder,
          styles.marginTM,
          styles.row,
          styles.marginBS,
          styles.paddingVXS,
          type === 'delete' && {opacity: 0.3},
          Platform.OS == 'windows' && {zIndex: -1},
          {width: '100%'},
          styles.centerAlign,
          styles.justifyBetween,
        ]}>
        <View style={[styles.row, styles.centerAlign]}>
          <Image
            source={images.images.lunchBox}
            style={{width: moderateScale(56), height: moderateScale(56)}}
            resizeMode="contain"
          />
          <Text
            style={[
              styles.regularBold,
              styles.marginLS,
              {color: theme.colors.darkText},
            ]}>
            {t('TAKE_AWAY')}
          </Text>
        </View>

        {istakeawayhasorder ? (
          <Icon
            name={'restaurant-outline'}
            type={'Ionicons'}
            color={theme.colors.primary}
            size={moderateScale(20)}
          />
        ) : null}
      </TouchableOpacity>
    );
  };

  const navigateToAdd = () => {
    setTable('');
    addRbSheet?.current?.open();
  };

  const handleAddTable = async (values, resetForm) => {
    Keyboard.dismiss();
    addRbSheet?.current?.close();

    const form = {
      name: table,
    };

    dispatch(addTables(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setTimeout(() => {
          popUpRef?.current?.open();
        }, 200);
        setUpdatedTable({
          name: table,
          customerId: res?.payload?.body?.customerId,
        });
      }
    });
  };

  const onPressBack = () => {
    let foundIndex = customerBills?.findIndex(
      e => e?.tableId === bill?.tableId,
    );

    let temp = [...customerBills];

    if (foundIndex != -1) {
      //found existing
      navigationRef.navigate('QuickMenu', {
        data: temp[foundIndex],
      });
    } else {
      navigationRef.navigate('QuickMenu', {
        data: bill,
      });
    }
  };

  const handleDeleteTable = async () => {
    deleteRbRef.current.close();

    const form = {
      customerId: selectedTable?.customerId,
    };

    dispatch(deleteTable(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setUpdatedTable({...selectedTable, deleteObject: true});

        dispatch(setTotalTables(totalTables - 1));
        Toast.show({
          type: 'success',
          text1: t('RESTABLE_DELETE_SUCCESS'),
        });
      }
    });
  };
  if (isFocus) {
    return (
      <SearchableFlatlist
        scanHide={true}
        rightButtonPress={() => {
          setType('delete');
        }}
        disable={type == 'delete'}
        rightIcon={'trash-can-outline'}
        onPressRight={navigateToAdd}
        onBackPress={onPressBack}
        newFetchedList={tables}
        total={totalTables}
        setTotal={setTotalTables}
        totalTitle={t('TOT_TABLES')}
        loader={searchLoader}
        getAllItems={getAllTables}
        renderItem={renderItem}
        title={t('RESTAURANT_TABLES')}
        extraCard={true}
        Walkin={() => <Walkin />}
        updatedItem={updatedTable}
        idName={'customerId'}
        NoDataComp={() => {
          return (
            <View style={[styles.centerAlign, {height: height / 4.5}]}>
              <NoDataComp type="tables" text={t('NO_TABLE_FOUND')} />
            </View>
          );
        }}>
        <CustomRBSheet
          onClose={() => setType(null)}
          rbsheetRef={deleteRbRef}
          height={moderateScale(200)}>
          <PopUp
            title={`${t('DELETE_TABLE')}`}
            startText={`${t('ARE_YOU_SURE_DELETE')} `}
            name={selectedTable?.name}
            endText={langDir === 'rtl' ? `؟` : '?'}
            btns={true}
            greyBorder={true}
            onBtn1Press={() => deleteRbRef.current.close()}
            onBtn2Press={() => handleDeleteTable()}
          />
        </CustomRBSheet>

        <CustomRBSheet rbsheetRef={addRbSheet} height={moderateScale(250)}>
          <ProductInputs
            reference={addRbSheet}
            type="tables"
            value={table}
            title={t('ADD_TABLE')}
            setValue={setTable}
            onSubmit={handleAddTable}
          />
        </CustomRBSheet>

        <CustomRBSheet rbsheetRef={popUpRef} height={moderateScale(230)}>
          <PopUp
            btns={true}
            btnTitle1={t('CLOSE')}
            btnTitle2={t('ADD_MORE')}
            onBtn1Press={() => {
              popUpRef.current.close();
            }}
            onBtn2Press={() => {
              popUpRef.current.close();
              setTimeout(() => {
                setTable('');
                addRbSheet?.current?.open();
              }, 200);
            }}
            title={t('TABLE_ADDED')}
            startText={`${t('TABLE')} `}
            name={table}
            endText={` ${t('HAS_BEEN_SUCCESSFULLY_ADDED')}`}
          />
        </CustomRBSheet>
      </SearchableFlatlist>
    );
  }
  return null;
};

export default ResTables;
