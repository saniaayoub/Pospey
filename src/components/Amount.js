import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import theme from '../config/theme';
import {useTranslation} from 'react-i18next';
import {formatNumber, getUserLocale} from '../helper/functions';

const Amount = ({
  grossAmount,
  discount,
  netAmount,
  currency,
  totalItem,
  totalQty,
  cashPaid,
  balance,
  taxRate,
  taxAmount,
  balanceTitle,
  shippingAmount,
  onlineOrderRefNo,
  itemDiscount,
}) => {
  const {t} = useTranslation();
  const userLocale = getUserLocale();
  return (
    <View>
      <View
        style={{
          marginHorizontal: moderateScale(10),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <View>
          <Text style={styles.amountHeading}>{t('TOTAL_ITEM')}</Text>
          <Text
            style={[styles.amountHeading, {marginBottom: moderateScale(10)}]}>
            {t('TOTAL_QTY')}
          </Text>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          <Text style={styles.amount}>{totalItem}</Text>
          <Text style={[styles.amount]}>{totalQty}</Text>
        </View>
      </View>
      <View style={styles.hrl} />
      <View
        style={{
          marginTop: moderateScale(10),
          marginHorizontal: moderateScale(10),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <View>
          {itemDiscount > 0 ? (
            <Text
              style={[
                styles.amountHeading,
                {marginBottom: taxRate ? moderateScale(10) : moderateScale(10)},
              ]}>
              {t('ITEM_DISCOUNT')}
            </Text>
          ) : null}
          {discount == 0 ? null : (
            <>
              <Text style={styles.amountHeading}>{t('SUB_TOTAL')}</Text>
              <Text style={styles.amountHeading}>{t('DISCOUNT')}</Text>
            </>
          )}
          {taxRate && !onlineOrderRefNo ? (
            <Text style={styles.amountHeading}>
              {t('TAX')} ({taxRate}%)
            </Text>
          ) : null}

          {shippingAmount > 0 ? (
            <Text style={styles.amountHeading}>{t('SHIPPING_AMOUNT')}</Text>
          ) : null}

          <Text
            style={[
              styles.amountHeading,
              {marginBottom: taxRate ? moderateScale(10) : moderateScale(10)},
            ]}>
            {t('GRAND_TOTAL')}
          </Text>

          {!taxRate && taxAmount > 0 && !onlineOrderRefNo ? (
            <Text style={styles.amountHeading}>{t('TAX')}</Text>
          ) : null}
        </View>
        <View style={{alignItems: 'flex-end'}}>
          {itemDiscount > 0 ? (
            <Text style={styles.amount}>
              {currency} {formatNumber(itemDiscount)}
            </Text>
          ) : null}

          {discount == 0 ? null : (
            <>
              <Text style={styles.amount}>
                {currency} {grossAmount}
              </Text>

              <Text style={styles.amount}>
                {currency} {discount}
              </Text>
            </>
          )}

          {/* if >0 then shipping show */}
          {shippingAmount > 0 ? (
            <Text style={styles.amount}>
              {currency} {shippingAmount}
            </Text>
          ) : null}

          {taxRate && !onlineOrderRefNo ? (
            <Text style={styles.amount}>
              {currency} {taxAmount}
            </Text>
          ) : null}

          <Text
            style={[
              styles.amount,
              {marginBottom: taxRate ? moderateScale(10) : moderateScale(10)},
            ]}>
            {currency} {netAmount}
          </Text>

          {!taxRate && taxAmount > 0 && !onlineOrderRefNo ? (
            <Text style={styles.amount}>
              {currency} {formatNumber(taxAmount)}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.hrl} />
      <View
        style={{
          marginHorizontal: moderateScale(10),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: moderateScale(10),
        }}>
        <View>
          <Text style={styles.amountHeading}>{t('CASH_PAID')}</Text>
          <Text
            style={[styles.amountHeading, {marginBottom: moderateScale(10)}]}>
            {t('BALANCE_TITLE')}
          </Text>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          <Text style={styles.amount}>
            {currency} {cashPaid}
          </Text>
          <Text style={[styles.amount]}>
            {currency} {balance}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default Amount;

const styles = StyleSheet.create({
  amount: {
    color: theme.colors.darkGrey,
    fontSize: moderateScale(14),
    fontFamily: theme.fonts.semiBold,
    marginBottom: verticalScale(3),
  },
  amountHeading: {
    color: theme.colors.darkText,
    fontSize: moderateScale(14),
    fontFamily: theme.fonts.semiBold,
    marginBottom: verticalScale(3),
  },
  hrl: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    width: '100%',
  },
});
