import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {height} from '../../../config/constants';
import {getUserLocale} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppSelector} from '../../../store/hooks';
import {getAllProducts, setTotalProducts} from '../../../store/Products';
import theme from '../../../config/theme';
import ImgBack from '../../../assets/images/ImgBack.svg';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import styles from '../../../GlobalStyles';

const Stocks = ({navigation, route}) => {
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {products, totalProducts, searchLoader} = useAppSelector(
    state => state.Products,
  );

  const [updatedProduct, setUpdatedProduct] = useState({});
  const userLocale = getUserLocale();

  const renderItem = ({item, index}) => {
    return (
      <TouchableOpacity
        onPress={() =>
          navigationRef.navigate('Product', {
            productFromStock: item,
            setUpdatedProduct: setUpdatedProduct,
          })
        }
        style={[
          styles.greyBorder,
          styles.row,
          styles.paddingS,
          styles.marginBM,
          styles.centerAlign,
          styles.justifyEvenly,
        ]}>
        <View
          style={[
            styles.productImg3,
            styles.centerAlign,
            styles.marginRL,
            {borderWidth: item?.image ? 0 : 1},
          ]}>
          {item?.image ? (
            <Image
              source={{uri: item?.image}}
              style={styles.fullWidthHeight}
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
            {width: '43%'},
          ]}>
          <Text style={[styles.normalSmall]}>{item.productName}</Text>
        </View>
        <View style={[styles.flexColumn, styles.alignEnd, {width: '35%'}]}>
          <Text style={[styles.heading3, {fontSize: theme.fontSizes.medium}]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {item?.retailRate?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>

          {item?.isQuantityManaged ? (
            <Text
              style={[
                styles.normalSmall,
                {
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
                : `${t('QUANTIT')}: ${(
                    item?.receiptQuantity - item?.issuedQuantity
                  ).toLocaleString(userLocale, {
                    maximumFractionDigits: 2,
                  })} ${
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
      totalTitle={t('TOTAL_STOCKS')}
      loader={searchLoader}
      getAllItems={getAllProducts}
      renderItem={renderItem}
      updatedItem={updatedProduct}
      idName={'productId'}
      infoText={t('TYPES_OF_STOCK')}
      infoHeight={0.5}
      setUpdatedProduct={setUpdatedProduct}
      NoDataComp={() => {
        return (
          <View style={[styles.centerAlign, {height: height / 3}]}>
            <NoDataComp />
          </View>
        );
      }}
    />
  );
};

export default Stocks;
