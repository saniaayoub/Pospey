import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import theme from '../config/theme';
import {useTranslation} from 'react-i18next';
import {getUserLocale} from '../helper/functions';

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
          {discount == 0 ? null : (
            <>
              <Text style={styles.amountHeading}>{t('SUB_TOTAL')}</Text>
              <Text style={styles.amountHeading}>{t('DISCOUNT')}</Text>
            </>
          )}
          {taxRate ? (
            <Text style={styles.amountHeading}>
              {t('TAX')} ({taxRate}%)
            </Text>
          ) : null}
          <Text
            style={[
              styles.amountHeading,
              {marginBottom: taxRate ? moderateScale(10) : 0},
            ]}>
            {t('GRAND_TOTAL')}
          </Text>
          {!taxRate && taxAmount > 0 ? (
            <Text style={styles.amountHeading}>{t('TAX')}</Text>
          ) : null}
        </View>
        <View style={{alignItems: 'flex-end'}}>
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
          {taxRate ? (
            <Text style={styles.amount}>
              {currency} {taxAmount}
            </Text>
          ) : null}
          <Text style={styles.amount}>
            {currency} {netAmount}
          </Text>

          {!taxRate && taxAmount > 0 ? (
            <Text style={styles.amount}>
              {currency}{' '}
              {taxAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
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
