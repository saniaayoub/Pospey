import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import List from '../../../components/list';
import NoDataComp from '../../../components/NoDataComp';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import {fbrCharges, height} from '../../../config/constants';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {OrderStatusEnum, UserRoles} from '../../../helper/enums';
import {
  getUserLocale,
  printPDF,
  sendPDFViaWhatsApp,
} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  deleteOrder,
  getAllOrders,
  setBillStore,
  setSelectedBill,
} from '../../../store/Orders';
import {getinvoiceSetup} from '../../../store/Profile';
import ViewBill from './ViewBill';

const Orders = () => {
  const {t} = useTranslation();
  const {taxSettings} = useAppSelector(state => state.Customers);
  const billOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('EDIT_ORDER'), icon: 'pencil-outline'},
    {name: t('DELETE_ORDER'), icon: 'trash-can-outline'},
    {name: t('PRINT'), icon: 'printer-outline'},
  ];

  const filterOptions = [
    {name: t('ALL')},
    {name: t('PAID')},
    {name: t('PARTIAL')},
    {name: t('CANCELLED')},
  ];

  const quickBillOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('DELETE_ORDER'), icon: 'trash-can-outline'},
    {name: t('PRINT'), icon: 'printer-outline'},
  ];

  const cancelledOptions = [
    {name: t('VIEW_BILL'), icon: 'receipt-outline', type: 'Ionicons'},
    {name: t('PRINT'), icon: 'printer-outline'},
  ];

  const heightPerOption = moderateScale(80);
  const {billStore, selectedBill} = useAppSelector(state => state.Orders);

  const dispatch = useAppDispatch();

  const listRef = useRef();
  const deleteRbRef = useRef();
  const filterRBSheet = useRef();
  const phoneInputRef = useRef();

  const [phoneNum, setPhoneNum] = useState('');
  const [phoneErr, setPhoneErr] = useState('');
  const {userData} = useAppSelector(state => state.onBoarding);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState({name: t('ALL')});
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [toggleCheckBox, setToggleCheckBox] = useState(true);
  const [options, setOptions] = useState([]);
  const [rerender, setRerender] = useState(false);
  const [viewBill, setViewBill] = useState(true);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState(0);

  const {orders, searchLoader} = useAppSelector(state => state.Orders);
  const {invoiceSetup, printers} = useAppSelector(state => state.Profile);

  let currency = userData?.profileSettings?.currency?.currencySymbol?.trim();

  useEffect(() => {
    if (selectedOption?.name == t('VIEW_BILL')) {
      listRef.current.close();
      setViewBill(false);
    } else if (selectedOption?.name == t('EDIT_ORDER')) {
      handleEditOrder({invoiceData: selectedOrder});
    } else if (selectedOption?.name == t('DELETE_ORDER')) {
      listRef.current.close();
      setTimeout(() => {
        deleteRbRef.current.open();
      }, 500);
    } else if (selectedOption?.name == t('PRINT')) {
      printPDF({
        invoiceData: selectedOrder,
        currency,
        userData,
        invoiceSetup,
        printers,
        t,
      });
      setSelectedOption(null);
    } else if (selectedOption?.name == t('SHARE_VIA_WHATSAPP')) {
      listRef?.current?.close();
      if (!selectedOrder?.customer?.mobileNo) {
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
        });
      }
      setSelectedOption(null);
    }
  }, [selectedOption]);

  useEffect(() => {
    if (selectedFilter?.name == t('ALL')) {
      setPaymentStatusFilter(0);
    } else if (selectedFilter?.name == t('PAID')) {
      setPaymentStatusFilter(1);
    } else if (selectedFilter?.name == t('PARTIAL')) {
      setPaymentStatusFilter(2);
    } else if (selectedFilter?.name == t('CANCELLED')) {
      setPaymentStatusFilter(4);
    }
    filterRBSheet.current.close();
  }, [selectedFilter]);

  useEffect(() => {
    dispatch(getinvoiceSetup());
  }, []);

  const showOptions = () => {
    filterRBSheet.current.open();
  };

  const handleEditOrder = ({invoiceData}) => {
    if (
      invoiceData?.orderStatusId == OrderStatusEnum.Created &&
      invoiceData?.paymentReceipts?.length > 0
    ) {
      const billIndex = billStore?.findIndex(
        e =>
          e?.paymentReceiptId ===
          invoiceData?.paymentReceipts[0]?.paymentReceiptId,
      );
      if (billIndex !== -1) {
        dispatch(setSelectedBill({...billStore[billIndex]}));
        navigationRef?.navigate('BillGeneration', {from: 'Orders'});
        listRef.current.close();
        return;
      }
      if (billStore && billStore.length < 5) {
        const maxId = billStore
          ? Math.max(...billStore.map(item => item?.id), 0)
          : 0;
        const newId = maxId + 1;

        const formattedBillNo = newId < 10 ? `0${newId}` : `${newId}`;

        const products = invoiceData?.orderDetails?.map(detail => {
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
          console.log(newProduct, detail, 'bb');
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

        const newItemTemplate = {
          id: newId,
          billNo: formattedBillNo,
          selected: true,
          customerId: invoiceData?.customer?.customerId,
          customerName: invoiceData?.customer?.walkIn
            ? t('WALK_IN_CUSTOMER')
            : invoiceData?.customer?.name,
          walkIn: invoiceData?.customer?.walkIn,
          cashCollected: invoiceData?.collectedAmount,
          total: invoiceData?.grossAmount - invoiceData?.taxAmount,
          netAmount: invoiceData?.fbrChargesAmount
            ? invoiceData?.netAmount -
              invoiceData?.fbrChargesAmount -
              invoiceData?.taxAmount
            : invoiceData?.netAmount,
          discount: invoiceData?.discountAmount,
          balance: invoiceData?.customer?.balance,
          products: products,
          paymentReceiptId: invoiceData?.paymentReceipts[0]?.paymentReceiptId, //change this.
          fbrAmount:
            taxSettings?.taxEnabled && taxSettings?.fbrchargesEnabled
              ? fbrCharges
              : 0,
          taxRate:
            taxSettings?.taxEnabled && !taxSettings?.perProductTaxEnabled
              ? taxSettings?.taxRate
              : null,
        };

        console.log(
          'apps',
          invoiceData,
          newItemTemplate,

          fbrCharges,
        );
        dispatch(setSelectedBill({...newItemTemplate}));

        if (billStore && billStore.length >= 1) {
          dispatch(setBillStore([...billStore, newItemTemplate]));
        } else {
          dispatch(setBillStore([newItemTemplate]));
        }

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
        // text2: 'This is some something 👋',
      });
    }

    listRef.current.close();
  };
  const userLocale = getUserLocale();

  const handleDeleteOrder = async () => {
    setRerender(false);

    deleteRbRef.current.close();

    if (
      selectedOrder?.orderStatusId == OrderStatusEnum.Created &&
      selectedOrder?.paymentReceipts?.length > 0
    ) {
      const form = {
        paymentReceiptId: selectedOrder?.paymentReceipts[0].paymentReceiptId,
        refundAmount: toggleCheckBox,
      };
      dispatch(deleteOrder(form)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          setRerender(true);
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

  const handleRBSheetClose = () => {
    setSelectedOption(null);
  };

  const formatDate = date => {
    const d = moment.tz(date, 'UTC').local();

    return d.format('LL');
  };

  const processData = (data, pg) => {
    if (!data || data.length === 0) return [];

    const transformedData = [];
    let lastDate = null;
    let today = formatDate(new Date());

    data?.forEach((item, index) => {
      const itemDate = formatDate(item?.modifiedDate ?? item?.orderDate);

      if (itemDate !== lastDate) {
        transformedData.push({
          type: 'date',
          date: itemDate == today ? t('TODAY') : itemDate,
        });
        lastDate = itemDate;
      }

      transformedData.push({type: 'item', item});
    });

    return transformedData;
  };

  const renderItem = ({item, index}) => {
    if (item?.type === 'item') {
      return <RenderItem item={item?.item} />;
    } else if (item.type === 'date') {
      return <DateBreaker date={item?.date} index={index} />;
    }
    return null;
  };

  const DateBreaker = ({date, index}) => {
    return (
      <Text
        style={[
          styles.regularBold,
          styles.marginBS,
          {color: theme.colors.primary},
        ]}>
        {date}
      </Text>
    );
  };

  const RenderItem = ({item}) => {
    const hasNullProduct = item?.orderDetails?.some(
      detail => detail.product === null,
    );

    const optionsList =
      item?.orderStatusId !== OrderStatusEnum.Created ||
      userData?.role === UserRoles?.Staff
        ? cancelledOptions
        : hasNullProduct
        ? quickBillOptions
        : billOptions;

    return (
      <TouchableOpacity
        disabled={item?.orderStatusId !== OrderStatusEnum.Created}
        onPress={() => {
          if (!item?.customer?.walkIn) {
            optionsList.push({
              name: t('SHARE_VIA_WHATSAPP'),
              icon: 'whatsapp',
            });
          }
          setSelectedOrder(item);
          setOptions(optionsList);
          listRef.current.open();
        }}
        style={[
          styles.greyBorder,
          item?.orderStatusId !== OrderStatusEnum.Created && {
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
                  item?.orderStatusId !== OrderStatusEnum.Created
                    ? theme.colors.lightTextClr
                    : theme.colors.darkText,
              },
            ]}>
            {item?.orderNo}
          </Text>
          {item?.orderStatusId !== OrderStatusEnum.Created ? (
            <Text style={[styles.text, {color: theme.colors.red}]}>
              {t('CANCELLED')}
            </Text>
          ) : hasNullProduct ? (
            <Text style={[styles.text, {color: theme.colors.primary}]}>
              {t('QUICK_BILL')}
            </Text>
          ) : null}
        </View>

        {item?.customer && (
          <Text
            style={[
              styles.normalSmall,
              {
                color:
                  item?.orderStatusId !== OrderStatusEnum.Created
                    ? theme.colors.lightTextClr
                    : theme.colors.darkGrey,
              },
            ]}>
            {t('CUSTOMER')}: {item?.customer?.name}
          </Text>
        )}

        {!item?.customer?.walkIn && (
          <Text
            style={[
              styles.normalSmall,
              {
                color:
                  item?.orderStatusId !== OrderStatusEnum.Created
                    ? theme.colors.lightTextClr
                    : theme.colors.darkGrey,
              },
            ]}>
            {t('MOBILE_NO')}: {item?.customer?.mobileNo}
          </Text>
        )}

        <Text
          style={[
            styles.normalSmall,
            {
              color:
                item?.orderStatusId !== OrderStatusEnum.Created
                  ? theme.colors.lightTextClr
                  : theme.colors.darkGrey,
            },
          ]}>
          {t('TOTAL_BILL')}: {item?.netAmount?.toLocaleString(userLocale)}
        </Text>
      </TouchableOpacity>
    );
  };
  const RenderViewbill = () => {
    return (
      <ViewBill
        collectedAmount={selectedOrder?.collectedAmount}
        mobileNo={
          selectedOrder?.customer?.walkIn
            ? null
            : selectedOrder?.customer?.mobileNo
        }
        onShareWhatsapp={({phoneNum}) => {
          sendPDFViaWhatsApp({
            invoiceData: selectedOrder,
            phoneNum: phoneNum,
            invoiceSetup,
            t: t,
            currency: currency,
            userData: userData,
          });
        }}
        onPrintPDF={() => {
          printPDF({
            invoiceData: selectedOrder,
            currency,
            invoiceSetup,
            userData,
            printers,
            t,
          });
        }}
        storeName={userData?.profileSettings?.shopName}
        invoiceNumber={selectedOrder?.orderNo}
        billedTo={
          selectedOrder?.customer?.walkIn
            ? t('WALK_IN_CUSTOMER')
            : selectedOrder?.customer?.name
        }
        status={
          selectedOrder?.collectedAmount >= selectedOrder.netAmount
            ? 'Paid'
            : selectedOrder?.collectedAmount > 0
            ? 'Partial Paid'
            : 'Not Paid'
        }
        invoiceDate={
          selectedOrder
            ? moment
                .utc(selectedOrder?.orderDate)
                .local()
                .format('ddd, DD-MMM-YYYY hh:mma')
            : ''
        }
        grossAmount={selectedOrder?.grossAmount.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}
        discount={selectedOrder?.discountAmount.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}
        netAmount={selectedOrder?.netAmount.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}
        taxRate={selectedOrder?.taxAppliedRate}
        taxAmount={selectedOrder?.taxAmount}
        invoiceData={selectedOrder?.orderDetails}
        onPress={() => {
          setViewBill(true);
        }}
        currency={currency}
      />
    );
  };

  return (
    <SearchableFlatlist
      title={t('ORDERS')}
      from={'orders'}
      rightIcon={'filter'}
      rightButtonPress={showOptions}
      selectedDate={true}
      newFetchedList={orders}
      loader={searchLoader}
      getAllItems={getAllOrders}
      renderItem={renderItem}
      rerender={rerender}
      viewBill={viewBill}
      paymentStatusFilter={paymentStatusFilter}
      NoDataComp={() => {
        return (
          <View style={[styles.centerAlign, {height: height / 3}]}>
            <NoDataComp type="sales" text={t('NO_ORDERS_FOUND')} />
          </View>
        );
      }}
      processData={processData}
      InvoiceComp={() => {
        return <RenderViewbill />;
      }}>
      <CustomRBSheet
        rbsheetRef={listRef}
        onClose={handleRBSheetClose}
        height={Math.min(options.length * heightPerOption, moderateScale(400))}>
        <List
          data={options}
          selected={selectedOption}
          onSelect={option => {
            setSelectedOption(option);
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={filterRBSheet}
        onClose={handleRBSheetClose}
        height={Math.min(
          filterOptions.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          data={filterOptions}
          selected={selectedFilter}
          onSelect={option => {
            setSelectedFilter(option);
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={deleteRbRef} height={moderateScale(280)}>
        <PopUp
          title={t('DELETE_ORDER')}
          btns={true}
          text={t('ARE_YOU_SURE_WANT_TO_DELETE_ORDER')}
          toggleCheckBox={toggleCheckBox}
          setToggleCheckBox={check => {
            setToggleCheckBox(check);
          }}
          checkBoxText={`${t(
            'REFUND_AMOUNT_START',
          )} ${currency} ${selectedOrder?.netAmount?.toLocaleString(
            userLocale,
          )} ${t('REFUND_AMOUNT_END')}`}
          checkbox={true}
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
              invoiceData: selectedOrder,
              phoneNum: phoneNum,
              invoiceSetup,
              t: t,
              currency: currency,
              userData: userData,
            });
          }}
          onBtn1Press={() => {
            phoneInputRef?.current?.close();
          }}
        />
      </CustomRBSheet>
    </SearchableFlatlist>
  );
};

export default Orders;
