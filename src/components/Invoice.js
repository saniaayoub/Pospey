import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import theme from '../config/theme';

const Invoice = ({
  billed,
  customer,
  invoiceDateTitle,
  date,
  tableName,
  table
}) => {
  return (
    <View style={styles.mTop}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        {/* <Text style={[styles.invoice]}>{invoiceNumber}</Text> */}
      </View>

      <View>
        <Text style={styles.invoice}>
          {billed}
          <Text style={styles.light}> {customer}</Text>
        </Text>

{tableName?(
   <Text style={styles.invoice}>
   {table}
   <Text style={styles.light}> {tableName}</Text>
 </Text>
):null}
        <Text style={[styles.invoice, {marginBottom: verticalScale(5)}]}>
          {invoiceDateTitle}
          <Text style={styles.light}> {date}</Text>
        </Text>
      </View>
      
    </View>
  );
};

export default Invoice;

const styles = StyleSheet.create({
  mTop: {
    marginBottom: moderateScale(10),
  },
  light: {
    color: theme.colors.darkGrey,
    fontSize: moderateScale(14),
  },
  invoice: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.medium,
  },
});
