import i18next from 'i18next';
import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Alert,
  FlatList,
  Keyboard,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Share from 'react-native-share';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import List from '../../../components/list';
import NoDataComp from '../../../components/NoDataComp';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import Wrapper from '../../../components/wrapper';
import {fbrCharges, navigate, width} from '../../../config/constants';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {
  OrderStatusEnum,
  PaymentStatusEnum,
  PaymentTypeEnum,
  UserRoles,
} from '../../../helper/enums';
import {
  checkFilePermissions,
  generateInvoicePDF,
  getUserLocale,
  printPDF,
  sendPDFViaWhatsApp,
} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {addPartialPayment, getPDFLink} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  deleteOrder,
  setBillStore,
  setSelectedBill,
} from '../../../store/Orders';
import ViewBill from '../Orders/ViewBill';
import {getinvoiceSetup} from '../../../store/Profile';

const CustomerDetails = ({navigation, route}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const {taxSettings} = useAppSelector(state => state.Customers);
  const langDir = i18next?.dir();
  const billOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('EDIT_ORDER'), icon: 'pencil-outline'},
    {name: t('DELETE_ORDER'), icon: 'trash-can-outline'},
    {name: t('PRINT'), icon: 'printer-outline'},
    {
      name: t('SHARE_VIA_WHATSAPP'),
      icon: 'whatsapp',
    },
  ];

  const quickBillOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('DELETE_ORDER'), icon: 'trash-can-outline'},
    {name: t('PRINT'), icon: 'printer-outline'},
    {
      name: t('SHARE_VIA_WHATSAPP'),
      icon: 'whatsapp',
    },
  ];

  const cancelledBillOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('PRINT'), icon: 'printer-outline'},
    {
      name: t('SHARE_VIA_WHATSAPP'),
      icon: 'whatsapp',
    },
  ];

  const paymantOptions = [
    {name: t('VIEW_PAYMENT'), icon: 'receipt-outline', type: 'Ionicons'},

    {name: t('DELETE_PAYMENT'), icon: 'trash-can-outline'},
    {name: t('PRINT'), icon: 'printer-outline'},
    {
      name: t('SHARE_VIA_WHATSAPP'),
      icon: 'whatsapp',
    },
  ];

  const cancelledPaymentOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('PRINT'), icon: 'printer-outline'},
    {
      name: t('SHARE_VIA_WHATSAPP'),
      icon: 'whatsapp',
    },
  ];

  const heightPerOption = moderateScale(80);

  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {billStore} = useAppSelector(state => state.Orders);

  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const customerEdit = route?.params?.customerEdit;
  const setCustomerEdit = route?.params?.setCustomerEdit;

  const {invoiceSetup, printers} = useAppSelector(state => state?.Profile);
  const cashPayRbRef = useRef();
  const listRef = useRef();
  const phoneInputRef = useRef();
  const deleteRbRef = useRef();
  const [phoneNum, setPhoneNum] = useState('');
  const [phoneErr, setPhoneErr] = useState('');
  const [amount, setAmount] = useState(null);
  const [customer, setCustomer] = useState(customerEdit);
  const [header, setHeader] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [options, setOptions] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [toggleCheckBox, setToggleCheckBox] = useState(true);
  const [viewBill, setViewBill] = useState(false);

  const userLocale = getUserLocale();

  useEffect(() => {
    dispatch(getinvoiceSetup());
  }, []);

  useEffect(() => {
    if (selectedOption?.name == t('VIEW_BILL')) {
      listRef.current.close();
      setViewBill(true);
    }
    if (selectedOption?.name == t('VIEW_PAYMENT')) {
      listRef.current.close();
      setViewBill(true);
    } else if (selectedOption?.name == t('EDIT_ORDER')) {
      handleEditOrder({invoiceData: selectedOrder});
    } else if (
      selectedOption?.name == t('DELETE_ORDER') ||
      selectedOption?.name == t('DELETE_PAYMENT')
    ) {
      listRef.current.close();
      setTimeout(() => {
        deleteRbRef.current.open();
      }, 500);
    } else if (selectedOption?.name == t('PRINT')) {
      printPDF({
        invoiceData: selectedOrder,
        currency,
        invoiceSetup,
        userData,
        printers,
        customer,
        t,
      });
      setSelectedOption(null);
    } else if (selectedOption?.name == t('SHARE_VIA_WHATSAPP')) {
      listRef.current.close();
      if (!customer?.mobileNo) {
        setTimeout(() => {
          phoneInputRef?.current?.open();
        }, 200);
      } else {
        sendPDFViaWhatsApp({
          invoiceData: selectedOrder,
          phoneNum: null,
          invoiceSetup,
          t: t,
          currency: currency,
          userData: userData,
          customer: customer,
        });
      }

      setSelectedOption(null);
    }
  }, [selectedOption]);

  const handleEditOrder = ({invoiceData}) => {
    if (
      invoiceData?.paymentStatusId == PaymentStatusEnum.Created &&
      invoiceData?.orderMaster !== null &&
      invoiceData.paymentTypeId !== PaymentTypeEnum.Refund
    ) {
      const billIndex = billStore?.findIndex(
        e => e?.paymentReceiptId === invoiceData?.paymentReceiptId,
      );

      if (billIndex !== -1) {
        dispatch(setSelectedBill({...billStore[billIndex]}));
        navigationRef?.navigate('BillGeneration', {from: 'Customers'});
        listRef.current.close();
        return;
      }
      if (billStore && billStore.length < 5) {
        const maxId = billStore
          ? Math.max(...billStore.map(item => item?.id), 0)
          : 0;
        const newId = maxId + 1;

        const formattedBillNo = newId < 10 ? `0${newId}` : `${newId}`;

        const products = invoiceData?.orderMaster?.orderDetails?.map(detail => {
          const newProduct = {...detail};

          if (detail?.product?.quantityType === 'Piece') {
            newProduct.quantityType = detail?.product?.quantityType;
            newProduct.quantity = detail?.quantity;
          } else {
            const qty = parseFloat(detail?.quantity);
            const isKg = detail?.product?.quantityType
              ?.toLowerCase()
              ?.includes('kg');
            const isLitre = detail?.product?.quantityType
              ?.toLowerCase()
              ?.includes('litre');

            if (qty < 1) {
              // Convert to g or ml
              const unit = isKg ? 'g' : isLitre ? 'ml' : '';
              const converted = Math.round(qty * 1000);

              newProduct.quantityType = `${converted} ${unit}`;
              newProduct.quantity = 1;
            } else if (qty % 1 !== 0) {
              // Split into integer and decimal parts
              const whole = Math.floor(qty);
              const decimal = qty - whole;
              const unit = isKg ? 'g' : isLitre ? 'ml' : '';
              const converted = Math.round(decimal * 1000);
              newProduct.quantityType = `${converted} ${unit}`;
              newProduct.quantity = whole + 1;
            } else if (qty >= 1) {
              const unit = isKg ? 'Kg' : isLitre ? 'Ltr' : '';
              newProduct.quantityType = `1 ${unit}`;
              newProduct.quantity = qty;
            }
          }

          return {
            productId: newProduct?.productId,
            retailRate: newProduct?.product?.retailRate,
            originalPrice: newProduct?.product?.retailRate,
            image: newProduct?.product?.image,
            name: newProduct?.product?.productName,
            quantity: newProduct?.quantity,
            quantityType: newProduct.quantityType,
            availableStock:
              (newProduct?.product?.isQuantityManaged
                ? newProduct?.product?.receiptQuantity -
                  newProduct?.product?.issuedQuantity
                : Number.MAX_SAFE_INTEGER) - 1,
            taxRate: newProduct?.taxAppliedRate
              ? newProduct?.taxAppliedRate
              : null,
          };
        });
        console.log(invoiceData, 'jj');
        const newItemTemplate = {
          id: newId,
          billNo: formattedBillNo,
          selected: true,
          customerId: customer?.customerId,
          customerName: customer?.walkIn
            ? t('WALK_IN_CUSTOMER')
            : customer?.name,
          walkIn: customer?.walkIn,
          cashCollected: invoiceData?.orderMaster?.collectedAmount,
          total:
            invoiceData?.orderMaster?.grossAmount -
            invoiceData?.orderMaster?.taxAmount,
          netAmount: invoiceData?.orderMaster?.fbrChargesAmount
            ? invoiceData?.orderMaster?.netAmount -
              invoiceData?.orderMaster?.fbrChargesAmount -
              invoiceData?.orderMaster?.taxAmount
            : invoiceData?.orderMaster?.netAmount,
          discount: invoiceData?.orderMaster?.discountAmount,
          balance: customer?.balance,
          products: products,
          paymentReceiptId: invoiceData?.paymentReceiptId, //change this.
          fbrAmount:
            taxSettings?.taxEnabled && taxSettings?.fbrchargesEnabled
              ? fbrCharges
              : 0,
          taxRate:
            taxSettings?.taxEnabled && !taxSettings?.perProductTaxEnabled
              ? taxSettings?.taxRate
              : null,
        };

        if (billStore && billStore.length >= 1) {
          dispatch(setBillStore([...billStore, newItemTemplate]));
        } else {
          dispatch(setBillStore([newItemTemplate]));
        }

        dispatch(setSelectedBill({...newItemTemplate}));

        navigationRef?.navigate('BillGeneration', {from: 'Orders'});
      } else {
        Toast.show({
          type: 'error',
          text1: t('MAXIMUM_5_BILLS'),
        });
      }
    } else {
      Toast.show({
        type: 'error',
        text1: t('THIS_BILL_HAS_ALREADY_BEEN_MODIFIED'),
      });
    }

    listRef.current.close();
  };

  const handleDeleteOrder = async () => {
    deleteRbRef.current.close();

    if (
      selectedOrder?.paymentStatusId == PaymentStatusEnum.Created &&
      selectedOrder?.paymentTypeId !== PaymentTypeEnum.Refund
    ) {
      const form = {
        paymentReceiptId: selectedOrder?.paymentReceiptId,
        refundAmount: toggleCheckBox,
      };

      dispatch(deleteOrder(form)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          let paymentReceiptsArr = customer?.paymentReceipts || [];

          paymentReceiptsArr = paymentReceiptsArr.map(receipt => {
            if (receipt?.paymentReceiptId === selectedOrder?.paymentReceiptId) {
              return {
                ...receipt,
                paymentStatusId: PaymentStatusEnum.Cancelled,
              };
            } else {
              return receipt;
            }
          });

          setCustomer({
            ...customer,
            paymentReceipts: [res?.payload?.body, ...paymentReceiptsArr],
            totalBill:
              selectedOrder?.orderMaster !== null
                ? customer?.totalBill - selectedOrder?.orderMaster?.netAmount
                : customer?.totalBill,
            amountPaid: toggleCheckBox
              ? customer?.amountPaid - Number(selectedOrder?.amount)
              : customer?.amountPaid,
            balance: toggleCheckBox
              ? customer?.balance + Number(selectedOrder?.amount)
              : customer?.balance,
          });

          setToggleCheckBox(true);

          Toast.show({
            type: 'success',
            text1: t('THIS_BILL_HAS_BEEN_DELETED_SUCCESSFULLY'),
          });
        }
      });
    } else {
      Toast.show({
        type: 'error',
        text1: t('THIS_BILL_HAS_ALREADY_BEEN_MODIFIED'),
      });
    }
  };

  const handlePartialPayment = async values => {
    Keyboard.dismiss();

    const form = {
      customerId: customer?.customerId,
      cashCollected: amount,
    };

    dispatch(addPartialPayment(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        cashPayRbRef.current.close();
        setAmount(null);
        setCustomer({
          ...customer,
          paymentReceipts: [res?.payload?.body, ...customer?.paymentReceipts],
          amountPaid: customer?.amountPaid + Number(amount),
          balance: customer?.balance - Number(amount),
        });
      }
    });
  };

  const handleRBSheetClose = () => {
    setSelectedOption(null);
  };

  const formatDate = date => {
    const d = moment.tz(date, 'UTC').local();

    return d.format('LL');
  };

  const today = new Date();
  const firstDate =
    customer?.paymentReceipts?.length <= 0
      ? 'Today'
      : formatDate(customer?.paymentReceipts[0]?.payDate) == formatDate(today)
      ? 'Today'
      : formatDate(customer?.paymentReceipts[0]?.payDate);

  useEffect(() => {
    setCustomerEdit(customer);
  }, [customer]);

  useEffect(() => {
    const Header = [
      {
        title: t('TOTAL_BILL'),
        text: `${currency} ${customer?.totalBill.toLocaleString(userLocale)}`,
      },
      {
        title: t('AMOUNT_PAID'),
        text: `${currency} ${customer?.amountPaid.toLocaleString(userLocale)}`,
      },
      {
        title: t('AMOUNT_LEFT'),
        text: `${currency} ${customer?.balance.toLocaleString(userLocale)}`,
      },
    ];

    setHeader(Header);
  }, [customer]);

  const processData = data => {
    if (!data || data.length === 0) return [];

    const transformedData = [];
    let lastDate = formatDate(customer?.paymentReceipts[0]?.payDate ?? today);

    data?.forEach((item, index) => {
      const itemDate = formatDate(item?.payDate);

      if (itemDate !== lastDate) {
        transformedData.push({type: 'date', date: itemDate});
        lastDate = itemDate;
      }

      transformedData.push({type: 'item', item});
    });

    return transformedData;
  };

  const paymentReceipts = processData(customer?.paymentReceipts);

  const renderItem = ({item}) => {
    if (item.type === 'item') {
      return <RenderItem item={item.item} />;
    } else if (item.type === 'date') {
      return <DateBreaker date={item.date} />;
    }
    return null;
  };

  const RenderItem = ({item}) => {
    if (item?.paymentTypeId === PaymentTypeEnum.Refund) {
      item = {
        ...item,
        orderMaster: null,
      };
    }

    let optionsList = [];

    if (item?.orderMaster == null) {
      optionsList =
        item?.paymentStatusId !== PaymentStatusEnum.Created ||
        userData?.role === UserRoles?.Staff ||
        item?.paymentTypeId === PaymentTypeEnum.Refund
          ? cancelledPaymentOptions
          : paymantOptions;
    } else {
      const orderMaster = item?.orderMaster;
      const hasNullProduct = orderMaster?.orderDetails?.some(
        detail => detail.product === null,
      );

      optionsList =
        orderMaster?.orderStatusId !== OrderStatusEnum.Created ||
        userData?.role === UserRoles?.Staff
          ? cancelledBillOptions
          : hasNullProduct
          ? quickBillOptions
          : billOptions;
    }

    return (
      <TouchableOpacity
        disabled={item?.paymentStatusId !== PaymentStatusEnum.Created}
        onPress={() => {
          setSelectedOrder(item);
          setOptions(optionsList);

          listRef.current.open();
        }}
        style={[
          styles.greyBorder,
          item?.paymentStatusId !== PaymentStatusEnum.Created && {
            backgroundColor: theme.colors.inputBack,
          },
          styles.paddingS,
          styles.marginBS,
        ]}>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          <Text
            style={[
              styles.regularBold,
              {
                color:
                  item?.paymentStatusId !== PaymentStatusEnum.Created
                    ? theme.colors.lightTextClr
                    : theme.colors.darkText,
              },
            ]}>
            {item?.orderMaster?.orderNo ??
              (item?.paymentTypeId === PaymentTypeEnum.Refund
                ? t('PAYMENT_REFUND')
                : t('BALANCE_PAID'))}
          </Text>
          <Text
            style={[
              styles.text,
              {
                color:
                  item?.paymentStatusId !== PaymentStatusEnum.Created
                    ? theme.colors.red
                    : item?.orderMaster
                    ? item?.orderMaster?.netAmount ==
                      item?.orderMaster?.collectedAmount
                      ? theme.colors.green
                      : theme.colors.red
                    : theme.colors.green,
              },
            ]}>
            {item?.paymentStatusId !== PaymentStatusEnum.Created
              ? t('CANCELLED')
              : item?.orderMaster
              ? item?.orderMaster?.netAmount ==
                item?.orderMaster?.collectedAmount
                ? t('PAID')
                : t('PARTIAL')
              : t('PAID')}
          </Text>
        </View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          {item?.orderMaster ? (
            <Text
              style={[
                styles.normalSmall,
                {
                  marginBottom: -moderateScale(5),
                  color:
                    item?.paymentStatusId !== PaymentStatusEnum.Created
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                },
              ]}>
              {t('TOTAL_ITEMS')}: {item?.orderMaster?.orderDetails?.length}
            </Text>
          ) : (
            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    item?.paymentStatusId !== PaymentStatusEnum.Created
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                },
              ]}>
              {t('TOTAL')}:{' '}
              {item?.orderMaster?.netAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              }) ??
                item?.amount?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })}
            </Text>
          )}
          {item?.amount ? (
            <Text
              style={[
                styles.normalSmall,
                {
                  marginBottom: -moderateScale(5),
                  color:
                    item?.paymentStatusId !== PaymentStatusEnum.Created
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                },
              ]}>
              {t('PAID')}:{' '}
              {item?.amount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
            </Text>
          ) : null}
        </View>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.fullWidth,
          ]}>
          {item?.orderMaster ? (
            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    item?.paymentStatusId !== PaymentStatusEnum.Created
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                },
              ]}>
              {t('TOTAL')}:{' '}
              {item?.orderMaster?.netAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              }) ??
                item?.amount?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })}
            </Text>
          ) : null}
          {item?.orderMaster &&
          item?.orderMaster?.netAmount - item?.orderMaster?.collectedAmount >
            0 ? (
            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    item?.paymentStatusId !== PaymentStatusEnum.Created
                      ? theme.colors.lightTextClr
                      : theme.colors.darkGrey,
                },
              ]}>
              {t('LEFT')}:{' '}
              {(
                item?.orderMaster?.netAmount -
                item?.orderMaster?.collectedAmount
              )?.toLocaleString(userLocale, {maximumFractionDigits: 2})}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  const DateBreaker = ({date}) => {
    return (
      <Text
        style={[
          styles.normalSmall,
          styles.marginBS,
          {color: theme.colors.darkGrey},
        ]}>
        {date}
      </Text>
    );
  };

  const HeaderComp = () => {
    return (
      <View style={[styles.row, styles.fullWidth, styles.justifyBetween]}>
        {header?.map(e => {
          return (
            <View
              key={e.id}
              style={[
                styles.borderContainer4,
                styles.paddingLS,
                langDir === 'rtl' && styles?.paddingRS,
                {paddingVertical: moderateScale(3), height: 'auto'},
              ]}>
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color: theme.colors.darkGrey,
                  },
                ]}>
                {e?.title}
              </Text>
              <Text
                style={[
                  styles.text,
                  {
                    fontFamily: theme.fonts.semiBold,
                    color: theme.colors.primary,
                  },
                ]}>
                {e?.text}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  if (viewBill) {
    let status = 'Not Paid';

    if (selectedOrder?.orderMaster == null) {
      status = 'Paid';
    } else {
      if (selectedOrder?.collectedAmount >= selectedOrder?.netAmount) {
        status = 'Paid';
      } else if (selectedOrder?.collectedAmount > 0) {
        status = 'Partial Paid';
      }
    }

    let items = [];

    if (selectedOrder?.orderMaster != null) {
      items = selectedOrder?.orderMaster?.orderDetails;
    }

    let grossAmount = selectedOrder?.amount;
    let discountAmount = 0;
    let netAmount = selectedOrder?.amount;

    if (selectedOrder?.orderMaster !== null) {
      grossAmount = selectedOrder?.orderMaster?.grossAmount;
      discountAmount = selectedOrder?.orderMaster?.discountAmount;
      netAmount = selectedOrder?.orderMaster?.netAmount;
    }

    return (
      <View style={[styles.main, styles.paddingHL]}>
        <ViewBill
          collectedAmount={selectedOrder?.orderMaster?.collectedAmount}
          onShareWhatsapp={({phoneNum}) => {
            sendPDFViaWhatsApp({
              invoiceData: selectedOrder,
              phoneNum: phoneNum,
              invoiceSetup,
              t: t,
              currency: currency,
              userData: userData,
              customer: customer,
            });
          }}
          mobileNo={customer?.mobileNo}
          onPrintPDF={() => {
            printPDF({
              invoiceData: selectedOrder,
              currency,
              invoiceSetup,
              userData,
              printers,
              customer,
              t,
            });
          }}
          storeName={userData?.profileSettings?.shopName}
          invoiceNumber={
            selectedOrder?.orderMaster?.orderNo ??
            (selectedOrder.paymentTypeId === PaymentTypeEnum.Refund
              ? t('PAYMENT_REFUND')
              : t('BALANCE_PAID'))
          }
          billedTo={customer?.name}
          status={
            selectedOrder?.orderMaster?.collectedAmount >=
            selectedOrder?.orderMaster?.netAmount
              ? 'Paid'
              : selectedOrder?.orderMaster?.collectedAmount > 0
              ? 'Partial Paid'
              : 'Not Paid'
          }
          invoiceDate={moment
            .utc(selectedOrder?.payDate)
            .local()
            .format('ddd, DD-MMM-YYYY hh:mma')}
          invoiceData={items}
          grossAmount={`${grossAmount?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}`}
          discount={`${discountAmount?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}`}
          netAmount={`${netAmount?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}`}
          onPress={() => {
            setViewBill(false);
          }}
          currency={currency}
        />
      </View>
    );
  } else
    return (
      <Wrapper>
        <BackButton
          title={`${
            customer?.name?.length > 15
              ? customer?.name?.slice(0, 15) + '...'
              : customer?.name
          }`}
          rightBtn={'pencil-outline'}
          rightButtonPress={() => {
            navigationRef.navigate('AddCustomers', {
              from: 'details',
              customer: customer,
              setCustomer: setCustomer,
            });
          }}
          onPress={() => navigate({navigation, back: true})}
        />
        <HeaderComp />
        <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          <Text style={styles.normalSmall}>{firstDate}</Text>
          <Button
            title={t('PARTIAL_PAY')}
            leftIcon={'wallet-outline'}
            iconColor={theme.colors.primary}
            onPress={() => cashPayRbRef.current.open()}
            style={[
              styles.whiteBtn,
              styles.partialPayBtn,
              {width: '38%'},
              langDir === 'rtl' && {width: '36%'},
            ]}
            textStyle={[
              styles.normalSmall,
              {
                color: theme.colors.primary,
              },
            ]}
          />
        </View>
        {paymentReceipts?.length > 0 ? (
          <FlatList
            data={paymentReceipts}
            renderItem={renderItem}
            keyExtractor={(elem, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.marginTM}
          />
        ) : (
          <View style={{flex: 1, marginTop: moderateScale(150)}}>
            <NoDataComp type="sales" text={t('NO_SALES_FOUND')} />
          </View>
        )}
        <CustomRBSheet
          rbsheetRef={listRef}
          onClose={handleRBSheetClose}
          height={Math.min(
            options.length * heightPerOption,
            moderateScale(400),
          )}>
          <List
            data={options}
            selected={selectedOption}
            onSelect={option => setSelectedOption(option)}
          />
        </CustomRBSheet>
        <CustomRBSheet rbsheetRef={cashPayRbRef} height={moderateScale(250)}>
          <ProductInputs
            type="cashpay"
            reference={cashPayRbRef}
            cashcollectedValue={amount}
            onChangeText={val => setAmount(val)}
            onSubmit={() => handlePartialPayment(amount)}
            confirmbuttonDisable={!amount}
          />
        </CustomRBSheet>
        <CustomRBSheet rbsheetRef={deleteRbRef} height={moderateScale(260)}>
          <PopUp
            title={
              selectedOrder?.orderMaster == null
                ? t('DELETE_PAYMENT')
                : t('DELETE_ORDER')
            }
            btns={true}
            text={
              selectedOrder?.orderMaster == null
                ? t('ARE_YOU_SURE_WANT_TO_DELETE_PAYMENT')
                : t('ARE_YOU_SURE_WANT_TO_DELETE_ORDER')
            }
            toggleCheckBox={toggleCheckBox}
            setToggleCheckBox={check => {
              setToggleCheckBox(check);
            }}
            checkBoxText={`${t(
              'REFUND_AMOUNT_START',
            )} ${currency} ${selectedOrder?.amount?.toLocaleString(
              userLocale,
            )} ${t('REFUND_AMOUNT_END')}`}
            checkbox={selectedOrder?.orderMaster == null ? false : true}
            onBtn1Press={() => deleteRbRef?.current.close()}
            onBtn2Press={handleDeleteOrder}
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
              sendPDFViaWhatsApp({
                invoiceData: selectedOrder,
                phoneNum: phoneNum,
                invoiceSetup,
                t: t,
                currency: currency,
                userData: userData,
                customer: customer,
              });
            }}
            onBtn1Press={() => {
              phoneInputRef?.current?.close();
            }}
          />
        </CustomRBSheet>
      </Wrapper>
    );
};

export default CustomerDetails;
