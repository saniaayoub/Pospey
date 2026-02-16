import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {height} from '../../../config/constants';
import {formatNumber} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppSelector} from '../../../store/hooks';
import {getAllProducts, setTotalProducts} from '../../../store/Products';
import theme from '../../../config/theme';
import {ImgBack} from '../../../assets/svgs';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import styles from '../../../GlobalStyles';
import {UserRoles} from '../../../helper/enums';

const Stocks = ({navigation, route}) => {
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {products, totalProducts, searchLoader} = useAppSelector(
    state => state.Products,
  );

  const [updatedProduct, setUpdatedProduct] = useState({});

  const renderItem = ({item, index}) => {
    let finalAmount = item?.retailRate;
    // if (taxSettings?.taxEnabled && taxSettings?.perProductTaxEnabled) {
    //   finalAmount = item?.retailRate + (item?.retailRate * item?.taxRate) / 100;
    // }
    return (
      <TouchableOpacity
        disabled={
          userData.role === UserRoles.Waiter ||
          userData.role === UserRoles.Cashier
        }
        onPress={() =>
          navigationRef.navigate('Product', {
            productFromStock: item,
            setUpdatedProduct: setUpdatedProduct,
          })
        }
        style={[
          styles.greyBorder,
          styles.row,
          styles.marginBM,
          styles.centerAlign,
          styles.paddingVS,
          styles.paddingHS,
          {width: '100%'},
        ]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            {justifyContent: 'flex-start'},
            {width: '65%'},
          ]}>
          <View
            style={[
              styles.productImg3,
              styles.marginRM,
              styles.centerAlign,
              {borderWidth: 1},
            ]}>
            {item?.image ? (
              <Image
                source={{uri: item?.image}}
                style={styles.fullWidthHeight}
                resizeMode="stretch"
              />
            ) : (
              <ImgBack width={moderateScale(40)} height={moderateScale(40)} />
            )}
          </View>
          <View style={[styles.row, {width: '70%'}]}>
            <Text style={[styles.normalSmall]}>{item.productName} </Text>
          </View>
        </View>
        <View style={[styles.flexColumn, styles.alignEnd, {width: '35%'}]}>
          <Text style={[styles.heading3, {fontSize: theme.fontSizes.medium}]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {formatNumber(finalAmount)}
          </Text>

          {item?.isQuantityManaged ? (
            <Text
              style={[
                styles.normalSmall,
                {
                  textAlign: 'right',
                  color:
                    item?.receiptQuantity - item?.issuedQuantity === 0
                      ? theme.colors.danger
                      : item?.receiptQuantity - item?.issuedQuantity <= 5
                      ? theme.colors.warning
                      : theme.colors.greyText,
                },
              ]}>
              {item?.receiptQuantity - item?.issuedQuantity === 0
                ? t('OUT_OF_STOCK')
                : `${t('QUANTIT')}: ${formatNumber(
                    item?.receiptQuantity - item?.issuedQuantity,
                  )} ${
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

  return (
    <SearchableFlatlist
      title={t('MY_STOCKS')}
      newFetchedList={products}
      total={totalProducts}
      setTotal={setTotalProducts}
      totalTitle={`${t('TOTAL_STOCKS')}:`}
      loader={searchLoader}
      getAllItems={getAllProducts}
      renderItem={renderItem}
      isSellable={null}
      updatedItem={updatedProduct}
      idName={'productId'}
      infoText={t('TYPES_OF_STOCK')}
      infoHeight={1}
      setUpdatedProduct={setUpdatedProduct}
      NoDataComp={() => {
        return (
          <View style={[styles.centerAlign, {height: height / 3.5}]}>
            <NoDataComp />
          </View>
        );
      }}
    />
  );
};

export default Stocks;
