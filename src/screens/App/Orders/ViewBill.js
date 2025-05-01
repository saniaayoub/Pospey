import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  FlatList,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import Amount from '../../../components/Amount';
import BackButton from '../../../components/BackButton';
import Invoice from '../../../components/Invoice';
import theme from '../../../config/theme';
import CustomRBSheet from '../../../components/RBSheet';
import List from '../../../components/list';
import {getUserLocale} from '../../../helper/functions';
import PopUp from '../../../components/PopUp';
import {useAppSelector} from '../../../store/hooks';
import {convertToNumberForm} from '../../../config/constants';

const ViewBill = ({
  collectedAmount,
  storeName,
  onPress,
  invoiceData,
  invoiceNumber,
  billedTo,
  status,
  invoiceDate,
  grossAmount,
  discount,
  netAmount,
  currency,
  onShareWhatsapp,
  onPrintPDF,
  mobileNo,
  taxAmount,
  taxRate,
}) => {
  const {t} = useTranslation();
  const listRef = useRef();
  const options = [
    {name: t('PRINT'), icon: 'printer-outline'},
    {
      name: t('SHARE_VIA_WHATSAPP'),
      icon: 'whatsapp',
    },
  ];
  const phoneInputRef = useRef();
  const {invoiceSetup} = useAppSelector(state => state?.Profile);
  const [phoneNum, setPhoneNum] = useState('');
  const [phoneErr, setPhoneErr] = useState('');
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    if (selectedOption?.name == t('PRINT')) {
      onPrintPDF();
      setSelectedOption(null);
    } else if (selectedOption?.name == t('SHARE_VIA_WHATSAPP')) {
      if (mobileNo) {
        onShareWhatsapp({phoneNum: null});
      } else {
        listRef?.current?.close();
        setTimeout(() => {
          phoneInputRef?.current?.open();
        }, 200);
      }

      setSelectedOption(null);
    }
  }, [selectedOption]);

  const heightPerOption = verticalScale(80);
  const renderItem = ({item}) => {
    const itemRate = item?.grossAmount / item?.quantity;
    return (
      <TouchableOpacity style={styles.rowFront}>
        <Text style={[styles.itemCell, styles.fontstyle2]}>
          {item?.productName}
        </Text>
        <Text style={[styles.cell, styles.fontstyle2]}>
          {itemRate.toLocaleString(userLocale, {maximumFractionDigits: 2})}
        </Text>

        <Text style={[styles.cell, styles.fontstyle2]}>
          {item?.discountAmount?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
        </Text>

        {!taxRate && taxAmount > 0 ? (
          <Text style={[styles.cell, styles.fontstyle2]}>
            {item?.taxAppliedRate?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
            %
          </Text>
        ) : null}

        <Text style={[styles.cell, styles.fontstyle2]}>
          {item?.quantity.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
        </Text>

        <Text style={[styles.amountCell, styles.fontstyle2]}>
          {item?.netAmount.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
        </Text>
      </TouchableOpacity>
    );
  };
  const userLocale = getUserLocale();

  const totalQuantity = invoiceData?.reduce(
    (total, item) => total + item?.quantity,
    0,
  );
  return (
    <View style={{flex: 1, backgroundColor: theme.colors.surface}}>
      <BackButton
        title={`${t('VIEW_BILL')}`}
        subtitle={`(${invoiceNumber})`}
        onPress={onPress}
        rightBtn="dots-three-vertical"
        rightButtonPress={() => {
          listRef.current.open();
        }}
        style={{marginBottom: moderateScale(5)}}
      />

      <Invoice
        store={`${t('STORE_NAME')}:`}
        storeName={invoiceSetup[1]?.bussinessName ?? '-'}
        invoiceTitle={`${t('INVOICE_NO')}`}
        invoiceNumber={invoiceNumber}
        billed={`${t('BILLED_TO')}:`}
        customer={billedTo}
        statusTitle={`${t('STATUS')}:`}
        status={status}
        invoiceDateTitle={`${t('INVOICE_DATE')}:`}
        date={invoiceDate}
      />

      <View style={[styles.tableHeader]}>
        <Text style={[styles.itemHeaderCell, styles.fontstyle]}>
          {t('ITEM')}
        </Text>
        <Text style={[styles.headerCell, styles.fontstyle]}>{t('PRICE')}</Text>
        <Text style={[styles.headerCell, styles.fontstyle]}>{t('DISC')}</Text>
        {!taxRate && taxAmount > 0 ? (
          <Text style={[styles.headerCell, styles.fontstyle]}>{t('TAX')}</Text>
        ) : null}

        <Text style={[styles.headerCell, styles.fontstyle]}>{t('QTY')}</Text>
        <Text style={[styles.amountHeaderCell, styles.fontstyle]}>
          {t('AMT')}
        </Text>
      </View>
      {/* <ScrollView> */}

      <View
        style={{
          maxHeight: '38%',
          minHeight: '38%',
          paddingBottom:
            Platform.OS === 'android' ? moderateScale(10) : moderateScale(20),
        }}>
        <FlatList
          data={invoiceData}
          renderItem={renderItem}
          keyExtractor={(elem, index) => index.toString()}
          showsVerticalScrollIndicator={true}
          persistentScrollbar={true}
        />
      </View>

      <View style={{marginBottom: verticalScale(10)}}>
        <Amount
          grossAmount={grossAmount}
          discount={discount}
          netAmount={netAmount}
          currency={currency}
          totalItem={invoiceData?.length}
          totalQty={totalQuantity}
          cashPaid={collectedAmount?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
          taxRate={taxRate}
          taxAmount={taxAmount}
          balance={convertToNumberForm(netAmount) - collectedAmount}
        />
      </View>

      <CustomRBSheet
        rbsheetRef={listRef}
        height={Math.min(options.length * heightPerOption, moderateScale(400))}>
        <List
          data={options}
          selected={selectedOption}
          onSelect={option => setSelectedOption(option)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={() => {
          setPhoneNum('');
          setPhoneErr('');
        }}
        rbsheetRef={phoneInputRef}
        height={moderateScale(300)}>
        <PopUp
          title={t('SHARE_VIA_WHATSAPP')}
          value={phoneNum}
          type="phoneInput"
          setValue={setPhoneNum}
          error={phoneErr}
          setError={setPhoneErr}
          btns={true}
          btnTitle1={t('CANCEL')}
          btnTitle2={t('SHARE')}
          disable={phoneNum === '' || phoneErr !== ''}
          onBtn2Press={() => {
            Keyboard.dismiss();
            onShareWhatsapp({
              phoneNum: phoneNum,
            });
          }}
          onBtn1Press={() => {
            phoneInputRef?.current?.close();
          }}
        />
      </CustomRBSheet>
    </View>
  );
};

export default ViewBill;

const styles = StyleSheet.create({
  mTop: {
    marginVertical: verticalScale(15),
    borderBottomWidth: 0.8,
    borderColor: theme.colors.border,
  },
  light: {
    color: '#6B6F80',
    fontSize: moderateScale(14),
  },

  invoice: {
    color: '#292B33',
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.medium,
  },

  amount: {
    color: '#292B33',
    fontSize: moderateScale(12),
    fontFamily: theme.fonts.regular,
    marginBottom: verticalScale(3),
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#ECEDF1',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    borderTopWidth: 0.8,
    borderTopColor: '#ccc',
  },
  itemHeaderCell: {
    flex: 2.5,
    textAlign: 'left',
    paddingLeft: 5,
  },
  headerCell: {
    flex: 1.9,
    textAlign: 'center',
  },
  amountHeaderCell: {
    flex: 1.5,
    textAlign: 'center',
  },
  rowFront: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomColor: '#EEE',
    borderBottomWidth: 1,
    paddingVertical: 15,
    alignItems: 'center',
    paddingHorizontal: moderateScale(15),
  },
  itemCell: {
    flex: 2.5,
    paddingLeft: 5,
  },
  fontstyle2: {
    fontWeight: 500,
    color: theme.colors.darkText,
    fontSize: theme.fontSizes.small,
  },
  fontstyle: {
    fontWeight: 700,
    color: theme.colors.darkText,
    fontSize: theme.fontSizes.regular,
  },
  cell: {
    flex: 1.8,
    textAlign: 'center',
  },
  amountCell: {
    flex: 1.8,
    textAlign: 'right',
  },
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 15,
  },
  hiddenText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});
