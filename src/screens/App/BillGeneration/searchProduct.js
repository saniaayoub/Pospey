import React, {useEffect, useState} from 'react';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  getAllProducts,
  setProducts,
  setTotalProducts,
} from '../../../store/Products';
import ImgBack from '../../../assets/images/ImgBack.svg';
import Button from '../../../components/Button';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {
  setBillStore,
  setSelectedBill,
  setTempBill,
} from '../../../store/Orders';
import {useIsFocused} from '@react-navigation/native';
import {addUniqueProducts, getUserLocale} from '../../../helper/functions';
import {useTranslation} from 'react-i18next';

const SearchProduct = ({navigation, route}) => {
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const dispatch = useAppDispatch();
  const isFocus = useIsFocused();
  const billID = route?.params?.billID;
  const billStore = useAppSelector(state => state.Orders?.billStore);
  const order = useAppSelector(state => state.Orders?.selectedBill);
  const tempBill = useAppSelector(state => state.Orders?.tempBill);
  const {taxSettings} = useAppSelector(state => state.Customers);

  const {products, searchLoader} = useAppSelector(state => state.Products);
  const [addedProducts, setAddedProducts] = useState([]);
  const [render, setRender] = useState(true);

  useEffect(() => {
    isFocus && setRender(true);
    isFocus && populateAddedProductsArray();
  }, [isFocus]);

  const populateAddedProductsArray = () => {
    let temp = tempBill?.products?.map(e => e?.productId);
    setAddedProducts(temp);
  };

  const addItems = item => {
    let temp, check;

    if (billID) {
      temp = [...tempBill?.products];
    } else {
      temp = [];
    }

    if (check) {
      temp = temp?.map(e => {
        if (e?.productId === item?.productId) {
          return {
            ...e,
            availableStock: e?.availableStock - 1,
            quantity: e?.quantity + 1,
          };
        }
        return e;
      });
    } else {
      let productItem = {
        productId: item?.productId,
        quantity: 1,
        retailRate: item?.retailRate,
        originalPrice: item?.retailRate,
        image: item?.image,
        name: item?.productName,
        availableStock:
          (item?.isQuantityManaged
            ? item?.receiptQuantity - item?.issuedQuantity
            : Number.MAX_SAFE_INTEGER) - 1,
        quantityType: item?.quantityType?.includes('Kg')
          ? '1 Kg'
          : item?.quantityType === 'Litre'
          ? '1 Ltr'
          : item?.quantityType,
        taxRate: null,
      };

      if (taxSettings?.taxEnabled && taxSettings?.perProductTaxEnabled) {
        productItem = {
          ...productItem,
          taxRate: item?.taxRate,
        };
      }
      temp?.push(productItem);
    }

    dispatch(
      setTempBill({
        ...tempBill,
        products: temp,
      }),
    );

    setAddedProducts([...addedProducts, item?.productId]);
  };

  const removeItems = item => {
    let temp = [...tempBill?.products];

    const check = temp?.some(
      e => e?.productId === item?.productId && e?.quantity > 1,
    );

    if (check) {
      temp = temp?.map(e => {
        if (e?.productId === item?.productId) {
          return {
            ...e,
            availableStock: e?.availableStock + 1,
            quantity: e?.quantity - 1,
          };
        }
        return e;
      });
    } else {
      temp = temp?.filter(e => e?.productId !== item?.productId);
    }

    dispatch(
      setTempBill({
        ...tempBill,
        products: temp,
      }),
    );

    let a = addedProducts?.filter(e => e !== item?.productId);
    setAddedProducts([...a]);
  };

  const addToBill = () => {
    let temp = [...billStore];

    let check = false;
    let tempObject;
    temp = temp?.map(e => {
      if (e?.id === billID) {
        const updatedArray = addUniqueProducts(tempBill?.products, [
          ...e?.products,
        ]);
        let total = updatedArray.reduce((total, item) => {
          return total + item?.quantity * item?.retailRate;
        }, 0);

        let netAmount = total - e?.discount;
        tempObject = {
          ...e,
          products: updatedArray,
          total: total,
          netAmount: netAmount,
        };

        check = true;
        return tempObject;
      } else return e;
    });

    if (!check) {
      let total = tempBill?.products?.reduce((total, item) => {
        return total + item?.quantity * item?.retailRate;
      }, 0);

      let netAmount = total - tempBill?.discount;

      tempObject = {
        ...tempBill,
        total: total,
        netAmount: netAmount,
      };

      temp.push(tempObject);
    }

    dispatch(setBillStore(temp));
    dispatch(setSelectedBill(tempObject));
    dispatch(setTempBill({}));
    // navigationRef.navigate('BillGeneration');
    navigation.goBack();
  };

  const AddBtn = () => {
    if (!addedProducts?.length) return null;
    return (
      <Button
        onPress={addToBill}
        title={`${t('ADD_ITEM_START')}${addedProducts?.length} ${t(
          'ADD_ITEMS_END',
        )}`}
        style={[styles.marginTXL, {marginTop: 0}]}
      />
    );
  };

  const userLocale = getUserLocale();

  const renderItem = ({item, index}) => {
    const billProduct = order?.products?.find(
      e => e?.productId === item?.productId,
    );
    let billQuantity = billProduct?.quantity ?? 0;

    let remaining;
    if (item?.receiptQuantity - item?.issuedQuantity < billQuantity) {
      remaining = item?.receiptQuantity - item?.issuedQuantity;
    } else {
      remaining = item?.receiptQuantity - item?.issuedQuantity - billQuantity;
    }

    return (
      <TouchableOpacity
        onPress={() => {
          if (addedProducts?.includes(item?.productId)) {
            removeItems(item);
          } else {
            addItems(item);
          }
        }}
        disabled={item?.isQuantityManaged && remaining === 0}
        style={[
          styles.greyBorder,
          styles.row,
          styles.paddingS,
          styles.marginBM,
          styles.centerAlign,
          styles.justifyEvenly,
          {
            borderColor: addedProducts?.includes(item?.productId)
              ? theme.colors.primary
              : item?.isQuantityManaged && remaining === 0
              ? theme.colors.border
              : theme.colors.border,
            backgroundColor: addedProducts?.includes(item?.productId)
              ? theme.colors.secondary
              : item?.isQuantityManaged && remaining === 0
              ? theme?.colors.inputBack
              : theme.colors.surface,
          },
        ]}>
        <View
          style={[
            styles.productImg3,
            {borderWidth: 1, borderColor: theme.colors.border},
            styles.centerAlign,
            styles.marginRL,
          ]}>
          {item?.image ? (
            <Image
              source={{uri: item?.image}}
              style={[
                styles.fullWidthHeight,
                item?.isQuantityManaged &&
                  remaining === 0 && {
                    opacity: 0.5,
                  },
              ]}
              resizeMode="cover"
            />
          ) : (
            <ImgBack width={moderateScale(40)} height={moderateScale(40)} />
          )}
        </View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.centerText,
            {width: '40%'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              {
                color:
                  item?.isQuantityManaged && remaining === 0
                    ? theme.colors.lightTextClr
                    : theme.colors.darkText,
              },
            ]}>
            {item.productName}
          </Text>
        </View>
        <View style={[styles.flexColumn, styles.alignEnd, {width: '40%'}]}>
          <Text
            style={[
              styles.heading3,
              {
                fontSize: theme.fontSizes.medium,
                color:
                  item?.isQuantityManaged && remaining === 0
                    ? theme.colors.lightTextClr
                    : theme.colors.darkText,
              },
            ]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {item?.retailRate?.toLocaleString(userLocale)}
          </Text>
          {item?.isQuantityManaged ? (
            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    remaining === 0
                      ? theme.colors.danger
                      : remaining <= 5
                      ? theme.colors.warning
                      : theme.colors.greyText,
                },
              ]}>
              {remaining === 0
                ? t('OUT_OF_STOCK')
                : `${t('QUANTIT')}: ${remaining.toLocaleString(userLocale)} ${
                    item?.quantityType?.includes('Kg')
                      ? 'kg'
                      : item?.quantityType === 'Piece'
                      ? 'pc'
                      : 'ltr'
                  }`}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  if (!render) return null;
  return (
    <SearchableFlatlist
      title={t('SEARCH')}
      onBackPress={() => {
        dispatch(setTempBill({}));
        navigationRef.goBack();
      }}
      onPressRight={() => {
        setRender(false);
        dispatch(setProducts([]));
        navigationRef?.navigate('BillScanScreen', {
          billID: billID,
        });
      }}
      newFetchedList={products}
      setTotal={setTotalProducts}
      totalTitle={t('MY_STOCK')}
      loader={searchLoader}
      getAllItems={getAllProducts}
      renderItem={renderItem}
      BottomBtn={AddBtn}
      NoDataComp={() => {
        return <NoDataComp />;
      }}
    />
  );
};

export default SearchProduct;
