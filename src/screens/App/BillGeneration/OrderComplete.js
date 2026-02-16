import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {BackHandler, Keyboard, Platform, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {
  formatNumber,
  printPDF,
  sendPDFViaWhatsApp,
} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  setBillStore,
  setCustomerBill,
  setSelectedBill,
} from '../../../store/Orders';
import {getinvoiceSetup} from '../../../store/Profile';

const OrderComplete = ({navigation, route}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const data = route?.params?.data;
  const phoneInputRef = useRef();

  const userData = useAppSelector(state => state?.onBoarding.userData);
  const selectedBill = useAppSelector(state => state?.Orders.selectedBill);
  const {invoiceSetup, printers} = useAppSelector(state => state?.Profile);
  const {printerType} = useAppSelector(state => state?.Orders);

  let currency = userData?.profileSettings?.currency?.currencySymbol?.trim();

  const fromQuickBill = route?.params?.from === 'QuickBill';
  const fromQuickMenu = route?.params?.from === 'QuickMenu';
  const {billStore, customerBills} = useAppSelector(state => state.Orders);

  const [bill, setBill] = useState({});
  const [phoneNum, setPhoneNum] = useState('');
  const [phoneErr, setPhoneErr] = useState('');

  useEffect(() => {
    setBill({...data});
    if (!fromQuickBill || !fromQuickMenu) {
      selectedBill?.id && removeBillFromList();
    }
    if (fromQuickMenu) {
      let temp = customerBills?.filter(
        e => e?.customerId !== data?.customer?.customerId,
      );

      dispatch(setCustomerBill(temp));
    }
  }, []);

  useEffect(() => {
    dispatch(getinvoiceSetup());
  }, []);

  const updateStock = (bills, newBill) => {
    let updatedBills = bills.map(bill => {
      // Replace the products array with a new array to avoid mutating the original
      let temp = bill?.products?.map(product => {
        // Find matching product in newBill
        const matchingProduct = newBill.products.find(
          newProduct => newProduct.productId === product.productId,
        );

        if (matchingProduct) {
          // Create a copy of the product to avoid modifying the original object
          const updatedProduct = {...product};

          // Ensure availableStock doesn't go below 0 and decrease by matchingProduct's quantity
          if (
            updatedProduct.availableStock - matchingProduct.quantity >=
            updatedProduct?.quantity
          ) {
            updatedProduct.availableStock -= matchingProduct.quantity;
          } else {
            updatedProduct.quantity =
              updatedProduct.availableStock - matchingProduct.quantity;
            updatedProduct.availableStock = 0;
          }

          // Total amount update not done
          // Stock quantity reaching 0 not handled

          return updatedProduct;
        }

        // If no matching product is found, return the original product
        return product;
      });
      return {...bill, products: temp};
    });

    dispatch(setBillStore(updatedBills));
    dispatch(setSelectedBill(updatedBills[0] ? updatedBills[0] : {}));
  };

  useEffect(() => {
    const backAction = () => {
      goBack();
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  const removeBillFromList = () => {
    let temp = billStore?.filter(e => e?.id !== selectedBill?.id);

    // updateStock([...temp], {...selectedBill});
    dispatch(setBillStore(temp));
    dispatch(setSelectedBill(temp[0] ? temp[0] : {}));
  };

  const goBack = () => {
    if (fromQuickBill) {
      if (Platform.OS == 'windows') {
        navigationRef.navigate('HomeScreen');
      } else {
        navigationRef.navigate('QuickBill');
      }
    } else if (fromQuickMenu) {
      navigationRef.navigate('QuickMenu');
    } else {
      if (billStore?.length) {
        navigationRef.navigate('BillGeneration');
      } else {
        navigationRef.navigate('BillScanScreen');
      }
    }
  };

  const onPressWhatsapp = () => {
    if (data?.customer?.walkIn || !data?.customer?.mobileNo) {
      phoneInputRef?.current?.open();
    } else {
      sendPDFViaWhatsApp({
        invoiceData: data,
        phoneNum: null,
        invoiceSetup,
        t: t,
        currency: currency,
        userData: userData,
        dispatch: dispatch,
      });
    }
  };

  return (
    <View style={[styles.main, {justifyContent: 'center'}]}>
      {/* <View style={[styles.qrCodeImg, styles.marginTXL, styles.marginBL]}>
        <Image
          source={images.images.QRcode}
          style={{width: '100%', height: '100%'}}
          resizeMode="contain"
        />
      </View> */}

      <View style={[styles.successCircle, styles.centerAlign]}>
        <Icon
          name={'check-outline'}
          color={theme.colors.success}
          size={moderateScale(32)}
          type="MaterialCommunityIcons"
        />
      </View>

      <Text style={[styles.heading2, styles.selfAlign, styles.marginVS]}>
        {bill?.paymentReceiptId == null
          ? t('ORDER_COMPLETE')
          : t('ORDER_UPDATED')}
      </Text>

      <Text
        style={[
          styles.normalSmall,
          {width: '80%', textAlign: 'center', color: theme.colors.darkGrey},
          styles.selfAlign,
        ]}>
        {t('ORDER_CREATION_TIME')}: {moment().format('hh:mm a')} {'\n'}
        {t('TOTAL_BILL_AMOUNT')}: {currency} {formatNumber(bill?.netAmount)}
      </Text>
      <View
        style={
          Platform.OS === 'windows' ? {width: '50%', alignSelf: 'center'} : {}
        }>
        <View
          style={[
            styles.row,
            styles.justifyBetween,
            styles.marginTXL,

            {marginBottom: -moderateScale(25)},
          ]}>
          {/* {data?.customer?.walkIn ? null : ( */}
          {Platform.OS == 'windows' ? null : (
            <Button
              onPress={onPressWhatsapp}
              title={t('SHARE_VIA_WHATSAPP')}
              style={[
                styles.whiteBtn,
                {
                  paddingVertical: moderateScale(8),
                  width: '56%',
                },
              ]}
              iconColor={theme.colors.primary}
              leftIcon="whatsapp"
              textStyle={[styles.normalSmall, {color: theme.colors.primary}]}
            />
          )}

          {/* )} */}

          <Button
            onPress={() => {
              printPDF({
                invoiceData: data,
                currency,
                invoiceSetup,
                printers,
                userData,
                t,
                printerType,
                dispatch,
              });
            }}
            title={t('PRINT_BILL')}
            leftIcon="printer-outline"
            iconColor={theme.colors.primary}
            style={[
              styles.whiteBtn,
              {
                paddingVertical: moderateScale(8),
                width: Platform.OS === 'windows' ? '100%' : '40%',
              },
            ]}
            textStyle={[styles.normalSmall, {color: theme.colors.primary}]}
          />
        </View>
        <Button
          onPress={goBack}
          title={t('CREATE_NEW_BILL')}
          style={[styles.marginBXS]}
        />
        <Button
          onPress={() => {
            navigationRef.navigate('HomeScreen');
          }}
          title={t('GO_TO_HOMEPAGE')}
          style={[styles.whiteBtn, styles.marginVS]}
          textStyle={[styles.regularBold, {color: theme.colors.primary}]}
        />
      </View>
      <CustomRBSheet
        onClose={() => {
          setPhoneNum('');
          setPhoneErr('');
        }}
        rbsheetRef={phoneInputRef}
        height={moderateScale(250)}>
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
            phoneInputRef?.current?.close();
            sendPDFViaWhatsApp({
              invoiceData: data,
              phoneNum: phoneNum,
              invoiceSetup,
              currency: currency,
              t: t,
              userData: userData,
              dispatch: dispatch,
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

export default OrderComplete;
