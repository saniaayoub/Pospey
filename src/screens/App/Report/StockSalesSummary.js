import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {getStockSummary} from '../../../store/Customers';
import {useAppSelector} from '../../../store/hooks';
import {setTotalProducts} from '../../../store/Products';
import i18next from 'i18next';
import {getUserLocale} from '../../../helper/functions';
import ErrorModal from '../../../components/ErrorModal';

const StockSalesSummary = ({navigation, route}) => {
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {stockSummary, searchLoader} = useAppSelector(state => state.Customers);
  const listRef = useRef();
  const langDir = i18next?.dir();
  const userLocale = getUserLocale();

  // const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!route?.params?.access) {
      setShowModal(true);
    }
  }, []);

  const renderItem = ({item}) => {
    return (
      <View style={[styles.greyBorder, styles.paddingS, styles.marginBS]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
            {item?.productName}
          </Text>
        </View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}></View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text
            style={[
              styles.normalSmall,
              {marginBottom: -moderateScale(5), color: theme.colors.darkGrey},
            ]}>
            {t('UNITS_SOLD')}:{' '}
            {item?.unitsSold?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>

          <Text style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
            {t('TOTAL_SALES')}:{' '}
            {item?.totalSale?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        {item?.isQuantityManaged ? (
          <View
            style={[
              styles.row,
              styles.centerAlign,
              styles.justifyBetween,
              styles.fullWidth,
            ]}>
            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    item?.stockQuantity === 0
                      ? theme.colors.danger
                      : item?.stockQuantity <= 5
                      ? theme.colors.warning
                      : theme.colors.darkGrey,
                },
              ]}>
              {item?.stockQuantity === 0
                ? t('OUT_OF_STOCK')
                : `${t('STOCK_QTY')}: ${item.stockQuantity.toLocaleString(
                    userLocale,
                    {
                      maximumFractionDigits: 2,
                    },
                  )} ${
                    item?.quantityType?.includes('Kg')
                      ? 'kg'
                      : item?.quantityType === 'Piece'
                      ? 'pc'
                      : 'ltr'
                  }`}
            </Text>

            <Text style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
              {t('TOTAL_COST')}:{' '}
              {item?.averageCost?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const HeaderComp = () => {
    return (
      <View
        style={[
          styles.row,
          styles.fullWidth,
          styles.justifyBetween,
          styles.marginBM,
        ]}>
        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('TOTAL_SALES')}
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {userData?.profileSettings?.currency?.currencySymbol?.trim()}{' '}
            {stockSummary?.totalSales?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            // styles.justifyBetween,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('ALL_PRODUCTS')}
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {stockSummary?.allProducts?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        <View
          style={[
            styles.borderContainer4,
            styles.paddingLS,
            // styles.justifyBetween,
            langDir === 'rtl' && styles?.paddingRS,
            {paddingVertical: moderateScale(3), height: 'auto'},
          ]}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginBS,
              {
                color: theme.colors.darkGrey,
              },
            ]}>
            {t('STOCK_QTY')}.
          </Text>
          <Text
            style={[
              styles.text,
              {
                fontFamily: theme.fonts.semiBold,
                color: theme.colors.primary,
              },
            ]}>
            {stockSummary?.stockQuantity?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SearchableFlatlist
      title={t('STOCK_SALES')}
      scanHide={true}
      selectedDate={true}
      newFetchedList={stockSummary?.products}
      setTotal={setTotalProducts}
      loader={searchLoader}
      getAllItems={getStockSummary}
      renderItem={renderItem}
      NoDataComp={() => {
        return <NoDataComp />;
      }}>
      <HeaderComp />
      {/* <ErrorModal isVisible={showModal} setIsVisible={setShowModal} /> */}
    </SearchableFlatlist>
  );
};

export default StockSalesSummary;
