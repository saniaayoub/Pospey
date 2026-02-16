import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  BackHandler,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {isTablet} from 'react-native-device-info';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Icon from '../../../components/Icon';
import Loader from '../../../components/Loader';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import QuickBillCalc from '../../../components/QuickBillCalc';
import CustomRBSheet from '../../../components/RBSheet';
import SubsErrorModal from '../../../components/SubsErrorModal';
import SwipeableList from '../../../components/SwipeableList';
import List from '../../../components/list';
import {
  convertToNumberForm,
  fbrCharges,
  height,
  onChangeNumber,
} from '../../../config/constants';
import theme from '../../../config/theme';
import {PaymentMethodEnum} from '../../../helper/enums';
import {formatNumber, getUserLocale} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {addOrder} from '../../../store/Orders';
import {getAllProductsByCode, setSearchLoader} from '../../../store/Products';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';

const QuickBill = ({route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const searchLoader = useAppSelector(state => state.Products.searchLoader);
  const {taxSettings} = useAppSelector(state => state.Customers);
  const {paymentMethods} = useAppSelector(state => state.Profile);

  const CardOptions = paymentMethods?.map(m => {
    return {name: m.paymentMethod, id: m.paymentMethodId};
  });
  const addNoteRBRef = useRef();
  const backPopUp = useRef();
  const infoRBSheet = useRef();
  const priceRbRef = useRef();
  const discountRbRef = useRef();
  const confirmBillRbRef = useRef();
  const productquantityRbRef = useRef();
  const cardRbRef = useRef();
  const [showModal, setShowModal] = useState(false);
  const newItemTemplate = {
    id: 1,
    customerId: null,
    customerName: t('WALK_IN_CUSTOMER'),
    walkIn: true,
    cashCollected: 0,
    total: 0,
    netAmount: 0,
    discount: 0,
    balance: 0,
    products: [],
    orderNote: null,
    paymentReceiptId: null,
    fbrAmount:
      taxSettings?.taxEnabled && taxSettings?.fbrchargesEnabled
        ? fbrCharges
        : 0,
    taxRate:
      taxSettings?.taxEnabled && !taxSettings?.perProductTaxEnabled
        ? taxSettings?.taxRate
        : null,
  };

  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const [bill, setBill] = useState({...newItemTemplate});
  const [note, setNote] = useState(null);
  const [discountInput, setDiscountInput] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [paidAmount, setPaidAmount] = useState(0);
  const [discountUnit, setDiscountUnit] = useState('%');
  const [totAftDis, setTotAftDis] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productquantity, setProductquantity] = useState(null);
  const [index, setIndex] = useState(null);
  const [unit, setUnit] = useState(null);
  const [error, setError] = useState('');
  const [productPrice, setProductPrice] = useState(0);
  const [prodPriceAfterDis, setProdPriceAfterDis] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [cardOptn, setCardOptn] = useState(PaymentMethodEnum.Cash);
  const selectedPaymentOption = CardOptions?.find(
    option => option.id === cardOptn || option.name === cardOptn,
  ) || {name: 'Cash', id: PaymentMethodEnum.Cash};

  const [netAmount, setNetAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [grossAmount, setGrossAmount] = useState(0);
  const roundTo = num => Math.round((num + Number.EPSILON) * 100) / 100;
  const roundToWholeNumber = num => Math.round(num);

  useEffect(() => {
    // setShowModal(true);
    if (bill) {
      let taxAmt = 0;
      let grsAmt = bill?.total;
      setGrossAmount(grsAmt);

      grsAmt = grsAmt - bill?.discount;

      if (bill?.taxRate) {
        if (cardOptn === PaymentMethodEnum.Card) {
          taxAmt = grsAmt * (taxSettings?.cardTaxRate / 100);
        } else {
          taxAmt = grsAmt * (bill?.taxRate / 100);
        }
      } else {
        taxAmt = bill?.products?.reduce((total, item) => {
          let quantity = item?.quantity;
          if (item?.quantityType) {
            quantity = item?.quantityType?.split(' ');
            quantity[0] = Number(quantity[0]);
            if (quantity[1] === 'ml' || quantity[1] === 'g') {
              quantity[0] = quantity[0] / 1000;
            }
          }

          return item?.taxRates
            ? total + (item?.taxRate / 100) * item?.retailRate * item?.quantity
            : total;
        }, 0);
        grsAmt = grsAmt + taxAmt;
      }
      // Apply rounding to tax if roundTaxAmount is enabled
      if (taxSettings?.roundTaxAmount) {
        taxAmt = roundToWholeNumber(taxAmt);
      }
      let netAmt = bill?.netAmount + taxAmt;
      // netAmt += bill?.fbrAmount;
      let roundedNetAmt = roundTo(netAmt);
      setNetAmount(roundedNetAmt);
      setTaxAmount(taxAmt);

      setPaidAmount(formatNumber(roundedNetAmt));
    }
  }, [bill, cardOptn]);
  useEffect(() => {
    route?.params?.data && setBill({...route?.params?.data});
  }, [route?.params?.data]);

  useEffect(() => {
    dispatch(setSearchLoader(false));
    const backAction = () => {
      navigationRef.navigate(t('QUICK_BILL'), {from: 'QuickBill'});
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  const handleAddItem = ({item, quantity}) => {
    const regex = /[a-zA-Z]/;
    if (regex.test(item)) {
      //Item is quickCode. Call API to get product
      fetchList('', item, quantity);
    } else {
      //Item is price. Create item without productId
      addItem(Number(item), quantity);
    }
  };

  const fetchList = (searchValue, quickCode, quantity) => {
    let form = {
      productBarcode: searchValue,
      quickCode: quickCode,
      isSellable: true,
    };

    dispatch(getAllProductsByCode(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let pro = res?.payload?.body?.products;

        if (pro?.length) {
          let avlStock =
            (pro[0]?.isQuantityManaged
              ? pro[0]?.receiptQuantity - pro[0]?.issuedQuantity
              : Number.MAX_SAFE_INTEGER) - 1;
          if (avlStock >= quantity) {
            addItem(
              pro[0]?.retailRate,
              quantity,
              pro[0]?.productId,
              pro[0]?.productName,
              pro[0]?.quantityType,
              avlStock,
              pro[0]?.taxRate,
            );
          } else {
            Toast.show({
              type: 'error',
              text1: t('INSUFFICIENT_STOCK'),
            });
          }
        } else {
          Toast.show({
            type: 'error',
            text1: t('NO_PROD_FOUND_WITH_THIS_CODE'),
          });
        }
      }
    });
  };

  const addItem = (
    price,
    quantity,
    productId,
    name,
    quantityType,
    availableStock,
    taxRate,
  ) => {
    let qty = quantity || 1;
    const maxId = Math.max(...bill.products.map(item => item?.id), 0);
    const newId = maxId + 1;
    const index = bill?.products?.findIndex(e => e?.productId === productId);
    let product;

    if (index !== -1 && productId) {
      let temp = [...bill.products];
      temp[index].quantity = temp[index]?.quantity + qty;
      temp[index].amount = temp[index]?.quantity * temp[index]?.retailRate;

      setBill({...bill, products: temp});
      calculateTotalAmount({...bill, products: temp});
    } else {
      product = {
        id: newId,
        quantity: qty,
        retailRate: Number(price),
        amount: qty * Number(price),
        item: name ? name : `Item ${newId}`,
        taxRate: 0,
      };

      if (productId) {
        product = {
          ...product,
          productId: productId,
          quantityType: quantityType?.includes('Kg')
            ? '1 Kg'
            : quantityType === 'Litre'
            ? '1 Ltr'
            : quantityType,
          originalPrice: price,
          availableStock: availableStock,
          taxRate: taxRate,
        };
      }
      if (taxSettings?.taxEnabled && taxSettings?.perProductTaxEnabled) {
        product = {
          ...product,
          retailRate: product?.retailRate,
          originalPrice: product?.originalPrice,
          taxRate: taxRate,
        };
      }

      setBill({...bill, products: [product, ...bill.products]});
      calculateTotalAmount({...bill, products: [product, ...bill.products]});
    }
  };

  const addcustomer = () => {
    navigationRef.navigate('Customers', {
      from: 'QuickBill',
      bill: bill,
    });
  };

  const calculateNewPrice = weight => {
    const totalPrice = Number(weight) * bill?.products[index]?.originalPrice;

    setProductPrice(formatNumber(totalPrice)?.toString());
  };

  const calculateTotalAmount = bill => {
    let total = 0;

    total = bill?.products?.reduce((total, item) => {
      // normal item case
      if (!item?.productId) {
        return total + item?.quantity * item?.retailRate;
      } else {
        // other item case
        let quantity = item?.quantityType?.split(' ');

        quantity[0] = Number(quantity[0]);
        if (quantity[1] === 'ml' || quantity[1] === 'g') {
          quantity[0] = quantity[0] / 1000;
        }

        let temp =
          item?.quantityType === 'Piece'
            ? total + item?.quantity * item?.retailRate
            : total + item?.quantity * item?.retailRate * quantity[0];

        return temp;
      }
    }, 0);
    setBill({
      ...bill,
      total: total,
      netAmount: total - bill?.discount,
    });
  };

  const addDiscount = val => {
    let value = val ? val : discountInput;
    let amount = typeof value == 'string' ? convertToNumberForm(value) : value;
    if (amount > grossAmount) {
      return;
    }
    if (discountUnit === '%') {
      amount = (amount * grossAmount) / 100;
    }
    calculateTotalAmount({
      ...bill,
      discount: amount,
    });
    setDiscountError('');
    if (!val) {
      discountRbRef.current.close();
    }
  };

  const onChangeBillDiscount = val => {
    if (convertToNumberForm(val) > grossAmount && discountUnit !== '%') {
      setDiscountError(t('DISCOUNT_GREATER'));
    } else {
      let value;
      if (val === '') {
        value = '0';
        setDiscountInput(value);
        addDiscount(value);
      } else if (val?.substring(0, 1) === '0') {
        value = val?.substring(1, 2);
        setDiscountInput(value);
        addDiscount(value);
      } else {
        if (discountUnit === '%' && grossAmount) {
          if (convertToNumberForm(val) <= 100) {
            onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
            addDiscount(val);
          }
        } else {
          onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
          addDiscount(val);
        }
      }
    }
  };

  const generateBill = () => {
    confirmBillRbRef?.current?.close();

    let temp = bill?.products?.map(e => {
      return {
        productId: e?.productId,
        quantity: e?.quantity,
        retailRate: e?.retailRate,
      };
    });

    const form = {
      customerId: bill?.customerId,
      cashCollected:
        bill?.walkIn === true ||
        (bill?.walkIn === false &&
          convertToNumberForm(paidAmount) > netAmount &&
          !toggleCheckBox)
          ? netAmount
          : convertToNumberForm(paidAmount),
      discount: bill?.discount,
      paymentMethodId: cardOptn,

      products: temp,
      orderNote: bill?.orderNote,
    };

    dispatch(addOrder(form)).then(res => {
      if (res?.payload === 'Rejected') {
        setShowModal(true);
      } else if (res?.error?.message !== 'Rejected') {
        if (Platform.OS == 'windows') {
          navigationRef.navigate(t('HOME'), {
            screen: 'OrderComplete',
            params: {
              data: {
                ...res?.payload?.body,
                collectedAmount: convertToNumberForm(paidAmount),
                balAddCheck: toggleCheckBox,
              },
              from: 'QuickBill',
            },
          });
        } else {
          navigationRef.navigate('OrderComplete', {
            data: {
              ...res?.payload?.body,
              collectedAmount: convertToNumberForm(paidAmount),
              balAddCheck: toggleCheckBox,
            },
            from: 'QuickBill',
          });
        }
      }
    });
  };

  const initializeValues = index => {
    let quantity = bill?.products[index]?.quantityType?.split(' ');

    setProductquantity(quantity[0]);
    setUnit(quantity[1]);

    setSelectedProduct(bill?.products[index]);

    quantity[0] = Number(quantity[0]);
    if (quantity[1] === 'ml' || quantity[1] === 'g') {
      quantity[0] = quantity[0] / 1000;
    }

    setProductPrice(quantity[0] * bill?.products[index]?.retailRate);
  };

  const BillingDetails = () => {
    let name = !bill?.balance
      ? bill?.customerName
      : bill?.customerName?.length > 10
      ? `${bill?.customerName?.substring(0, 10)}...`
      : bill?.customerName;
    return (
      <View
        style={[
          styles.row,
          styles.fullWidth,
          styles.centerAlign,
          styles.justifyBetween,
          {
            paddingBottom: Platform.OS === 'windows' ? 0 : moderateScale(10),
            maxHeight: isTablet() ? height * 0.17 : height * 0.15,
            minHeight: isTablet() ? height * 0.17 : height * 0.15,
          },
        ]}>
        <View
          style={{
            width: '35%',
            height: '80%',
          }}>
          <View
            style={[
              styles.borderContainer3,
              {
                width: '95%',
                height: '100%',
                justifyContent: 'center',
              },
            ]}>
            <Text style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
              {t('TOTAL')}
            </Text>
            <Text style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
              {currency} {formatNumber(bill)}
            </Text>

            {taxAmount > 0 && !bill?.taxRate ? (
              <>
                <Text
                  style={[
                    styles.smallTabText,
                    {
                      paddingBottom: 0,
                      color: theme.colors.darkGrey,
                      fontFamily: theme.fonts.bold,
                    },
                  ]}>
                  {t('TAX')}: {currency} {formatNumber(taxAmount)}
                </Text>
              </>
            ) : null}
          </View>
        </View>
        <View
          style={[
            styles.flexColumn,
            styles.justifyBetween,
            {flex: 1, width: '65%', height: '80%'},
          ]}>
          <TouchableOpacity
            onPress={addcustomer}
            style={[
              styles.greyBorder,
              styles.paddingHXS,
              styles.justifyBetween,
              styles.row,
              {
                width: '100%',
                height: '45%',
                alignItems: 'center',
                borderRadius: moderateScale(4),
              },
            ]}>
            <Text style={[styles.normalSmall]}>{name}</Text>
            {bill?.balance === 0 ? null : (
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color:
                      bill?.balance <= 0
                        ? theme.colors.success
                        : theme.colors.danger,
                  },
                ]}>
                {t('BALANCE')}: {currency}{' '}
                {formatNumber(Math.abs(bill?.balance))}
              </Text>
            )}

            {bill?.customerName === t('WALK_IN_CUSTOMER') ? (
              <Icon
                name={'user-plus'}
                type="Feather"
                size={moderateScale(18)}
                color={theme.colors.primary}
              />
            ) : null}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setNote(bill?.orderNote);
              addNoteRBRef.current.open();
            }}
            style={[
              styles.greyBorder,
              styles.paddingHXS,
              styles.centerAlign,
              styles.row,
              {
                backgroundColor: theme.colors.secondary,
                height: '45%',
                width: '100%',
                alignItems: 'center',
                borderRadius: moderateScale(4),
                borderColor: theme.colors.primary,
              },
            ]}>
            <Icon
              name={'clipboard-text-outline'}
              type="MaterialCommunityIcons"
              size={moderateScale(18)}
              color={theme.colors.primary}
            />

            <Text
              style={[
                styles.normalSmall,
                styles.marginLXS,
                {
                  color: theme.colors.primary,
                  lineHeight: moderateScale(20),
                },
              ]}>
              {bill?.orderNote ? t('EDIT_NOTE') : t('ADD_NOTE')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const onCloseProdquantityRb = () => {
    setUnit(null);
    setProductPrice('');
    setProductquantity(null);
    setSelectedProduct(null);
    setProdPriceAfterDis('');
  };

  const onPressUnitKG = () => {
    if (unit === 'Kg' || unit == null) {
      setUnit('g');
      const weightInKg = Number(productquantity) / 1000;
      calculateNewPrice(weightInKg);
    } else {
      setUnit('Kg');
      calculateNewPrice(productquantity);
    }
  };

  const onPressUnitLtr = () => {
    if (unit === 'Ltr' || unit == null) {
      setUnit('ml');
      const weightInLtr = Number(productquantity) / 1000;
      calculateNewPrice(weightInLtr);
    } else {
      setUnit('Ltr');
      calculateNewPrice(productquantity);
    }
  };

  const onPressDiscountUnit = () => {
    if (discountUnit === '%') {
      setDiscountUnit(currency);
      let amount = formatNumber((Number(discountInput) * grossAmount) / 100);
      let total = grossAmount - convertToNumberForm(amount);

      setTotAftDis(total);
      setDiscountInput(amount);
    } else {
      setDiscountUnit('%');
      setDiscountError('');
      if (discountInput == '' || discountInput == '0') {
        setTotAftDis(grossAmount);
        setDiscountInput('0');
      } else {
        let input =
          typeof discountInput == 'string'
            ? convertToNumberForm(discountInput)
            : discountInput;
        let percent = (input / grossAmount) * 100;
        let total = grossAmount - input;
        setTotAftDis(total);
        setDiscountInput(formatNumber(percent));
      }
    }
  };

  const onChangeDiscount = val => {
    if (convertToNumberForm(val) > grossAmount && discountUnit !== '%') {
      setDiscountError(t('DISCOUNT_GREATER'));
    } else {
      if (discountUnit === '%' && grossAmount) {
        if (convertToNumberForm(val) <= 100) {
          let amount = formatNumber((Number(val) * grossAmount) / 100);
          let total = grossAmount
            ? formatNumber(grossAmount - convertToNumberForm(amount))
            : 0;

          setTotAftDis(convertToNumberForm(total));
          onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
        }
      } else if (grossAmount) {
        let total = formatNumber(grossAmount - convertToNumberForm(val));

        setTotAftDis(convertToNumberForm(total));
        onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
      }
    }
  };

  const onChangePrdPriceGrams = price => {
    let newquantity;
    const originalPrice = bill?.products[index]?.originalPrice;

    onChangeNumber(price, setProductPrice, setError, 'price', t);

    if (!price) {
      return;
    }
    if (convertToNumberForm(price) < originalPrice) {
      setUnit('g');
      newquantity = (convertToNumberForm(price) / originalPrice) * 1000;
    } else {
      setUnit('Kg');
      newquantity = convertToNumberForm(price) / originalPrice;
    }

    setProductquantity(newquantity.toFixed(2).toString());
  };

  const onChangeProdquantity = quantity => {
    onChangeNumber(quantity, setProductquantity, setError, 'quantity', t);
    let newquantity;
    if (unit === 'g' || unit === 'ml') {
      newquantity = Number(quantity) / 1000;
    } else {
      newquantity = Number(quantity);
    }
    calculateNewPrice(newquantity);
  };

  const onUpdateProquantity = () => {
    let updatedproducts = bill?.products?.map((e, i) => {
      if (i === index) {
        return {
          ...e,

          quantityType: `${productquantity} ${unit}`,
        };
      }
      return e;
    });

    calculateTotalAmount({...bill, products: updatedproducts});

    setIndex('');
    if (prodPriceAfterDis !== '' && prodPriceAfterDis !== null) {
      onUpdateProductPrice({...bill, products: updatedproducts});
    }
    productquantityRbRef?.current?.close();
  };

  const onPressItem = (index, item) => {
    setIndex(index);

    if (item?.quantityType === 'Piece') {
      priceRbRef?.current.open();
      setSelectedProduct(item);
      setProdPriceAfterDis(item?.retailRate);
    } else {
      productquantityRbRef?.current?.open();
      initializeValues(index);
    }
  };

  const onSelectquantity = (quantity, unit) => {
    setProductquantity(quantity?.toString());
    setUnit(unit);
    const weightInKgorLtr = quantity / 1000;
    calculateNewPrice(weightInKgorLtr);
  };

  const onChangePrdPriceLtr = price => {
    onChangeNumber(price, setProductPrice, setError, 'price', t);
    if (!price) {
      setProductquantity(0);
      return;
    }
    let newquantity;
    const originalPrice = bill?.products[index]?.originalPrice;

    if (convertToNumberForm(price ? price : 0) < originalPrice) {
      setUnit('ml');
      newquantity =
        (convertToNumberForm(price ? price : 0) / originalPrice) * 1000;
    } else {
      setUnit('Ltr');
      newquantity = convertToNumberForm(price ? price : 0) / originalPrice;
    }

    setProductquantity(newquantity.toFixed(2).toString());
  };

  const onChangePrdPrice = val => {
    let a = convertToNumberForm(val);

    if (selectedProduct?.quantityType !== 'Piece') {
      let pP =
        typeof productPrice == 'string'
          ? convertToNumberForm(productPrice)
          : productPrice;
      if (a <= pP) {
        onChangeNumber(val, setProdPriceAfterDis, setError, 'price', t);
      }
    } else {
      if (a <= selectedProduct?.originalPrice) {
        onChangeNumber(val, setProdPriceAfterDis, setError, 'price', t);
      }
    }
  };

  const onUpdateProductPrice = bill => {
    let updatedproducts;
    if (selectedProduct?.quantityType === 'Piece') {
      updatedproducts = bill?.products?.map((e, i) => {
        if (i === index) {
          return {
            ...e,
            retailRate:
              typeof prodPriceAfterDis == 'string'
                ? convertToNumberForm(prodPriceAfterDis)
                : prodPriceAfterDis,
          };
        }
        return e;
      });
    } else {
      let quantity = bill?.products[index]?.quantityType?.split(' ');
      quantity[0] = Number(quantity[0]);
      if (quantity[1] === 'ml' || quantity[1] === 'g') {
        quantity[0] = quantity[0] / 1000;
      }
      updatedproducts = bill?.products?.map((e, i) => {
        if (i === index) {
          return {
            ...e,
            retailRate:
              (typeof prodPriceAfterDis == 'string'
                ? convertToNumberForm(prodPriceAfterDis)
                : prodPriceAfterDis) / quantity[0],
          };
        }
        return e;
      });
    }

    calculateTotalAmount({...bill, products: updatedproducts});
    setProdPriceAfterDis('');
    setIndex('');
    priceRbRef?.current?.close();
  };

  const CreateBillComp = () => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {
            maxHeight: Platform.OS === 'windows' ? null : height * 0.08,
            minHeight: Platform.OS === 'windows' ? null : height * 0.08,
            // paddingBottom: isTablet() ? 0 : moderateScale(10),
            // paddingTop: Platform.OS === 'ios' && moderateScale(30),
          },
        ]}>
        {/* <Button
          //   onPress={() => deletePopUp.current.open()}
          leftIcon="search"
          iconSize={moderateScale(24)}
          style={[
            styles.whiteBtn,
            styles.paddingHL,
            styles.paddingVL,
            {marginVertical: 0, borderColor: theme.colors.border},
          ]}
          iconColor={theme.colors.darkGrey}
        /> */}
        <TouchableOpacity
          disabled={!bill?.products?.length}
          onPress={() => {
            setPaidAmount(formatNumber(netAmount));
            setDiscountInput(
              discountUnit == currency
                ? formatNumber(bill?.discount)
                : formatNumber(
                    Number(
                      (grossAmount ? bill?.discount / grossAmount : 0) * 100,
                    ),
                  ),
            );
            setToggleCheckBox(false);
            confirmBillRbRef.current.open();
          }}
          style={[
            styles.greyBorder,
            // styles.paddingVM,
            {
              width: '100%',
              backgroundColor: !bill?.products?.length && theme.colors.disable,
            },
          ]}>
          <View
            style={[
              styles.row,
              styles.marginVM,
              styles.centerAlign,
              styles.justifyBetween,
              {flexWrap: 'wrap'},
            ]}>
            <Text
              style={[
                styles.heading2,
                {
                  lineHeight: moderateScale(20),
                  verticalAlign: 'middle',
                  fontSize: theme.fontSizes.medium,
                  color: !bill?.products?.length && theme.colors.greylight,
                },
              ]}>
              {t('CREATE_BILL')}
            </Text>

            <Text
              style={[
                styles.normalBold,
                {
                  lineHeight: moderateScale(16),
                  verticalAlign: 'middle',
                  marginLeft: moderateScale(20),
                  color: !bill?.products?.length && theme.colors.greylight,
                },
              ]}>
              {t('NET_TOTAL')} {currency} {formatNumber(netAmount)}
            </Text>

            <Icon
              name={'arrow-right'}
              type={'MaterialCommunityIcons'}
              size={moderateScale(22)}
              color={
                !bill?.products?.length
                  ? theme.colors.greylight
                  : theme.colors.darkText
              }
            />
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  return (
    <View style={[styles.main, {paddingHorizontal: 0}]}>
      {<Loader isLoading={searchLoader} />}

      <View style={[styles.main]}>
        <BackButton
          title={t('QUICK_BILL')}
          onPress={() => {
            if (bill?.products?.length) {
              backPopUp.current.open();
            } else {
              navigationRef.navigate('HomeScreen');
            }
          }}
          rightBtn="information-outline"
          rightButtonPress={() => {
            infoRBSheet.current.open();
          }}
          style={{
            marginBottom: 0,
            maxHeight: height * 0.07,
            paddingBottom: moderateScale(10),
          }}
        />
        {Platform.OS == 'windows' ? (
          <View style={[styles.row, {flex: 1}]}>
            <View style={{flex: 1, marginRight: moderateScale(20)}}>
              <SwipeableList
                data={bill?.products}
                setData={setBill}
                bill={bill}
                calculateTotal={calculateTotalAmount}
                onPressItem={onPressItem}
              />
            </View>
            <View style={{flex: 1, height: '100%'}}>
              <BillingDetails />
              <QuickBillCalc onEnter={handleAddItem} />

              <CreateBillComp />
            </View>
          </View>
        ) : (
          <>
            <BillingDetails />
            <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
            <View
              style={{
                paddingBottom: moderateScale(10),
                marginTop: -moderateScale(10),
                maxHeight: height * 0.24,
                minHeight: height * 0.24,
              }}>
              <SwipeableList
                data={bill?.products}
                setData={setBill}
                bill={bill}
                calculateTotal={calculateTotalAmount}
                onPressItem={onPressItem}
              />
            </View>

            <QuickBillCalc onEnter={handleAddItem} />

            <CreateBillComp />
            <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
          </>
        )}

        <CustomRBSheet rbsheetRef={backPopUp} height={moderateScale(250)}>
          <PopUp
            title={t('GO_BACK')}
            text={t('DELETE_BILL_CONFIRM')}
            btnTitle1={t('DISCARD')}
            btnTitle2={t('STAY')}
            onBtn2Press={() => {
              backPopUp.current.close();
            }}
            btns={true}
            greyBorder={true}
            onBtn1Press={() => {
              navigationRef.navigate('HomeScreen');
            }}
          />
        </CustomRBSheet>

        <CustomRBSheet
          onClose={() => {
            setSelectedProduct(null);
            setProdPriceAfterDis('');
          }}
          rbsheetRef={priceRbRef}
          height={moderateScale(250)}>
          <ProductInputs
            type="price"
            title={bill?.products?.length && bill?.products[index]?.name}
            value={prodPriceAfterDis}
            setValue={onChangePrdPrice}
            onSubmit={() => onUpdateProductPrice(bill)}
            reference={priceRbRef}
            disableSubmitBtn={
              prodPriceAfterDis <= selectedProduct?.originalPrice
            }
          />
        </CustomRBSheet>

        <CustomRBSheet
          onClose={onCloseProdquantityRb}
          rbsheetRef={productquantityRbRef}
          height={moderateScale(520)}>
          {bill?.products?.length &&
          bill?.products[index]?.quantityType?.includes('g') ? (
            <ProductInputs
              type="quantityGram"
              value={productquantity}
              setValue={onChangeProdquantity}
              value2={formatNumber(productPrice)}
              setValue2={onChangePrdPriceGrams}
              value4={selectedProduct?.originalPrice}
              reference={productquantityRbRef}
              unit={unit}
              onPressUnit={onPressUnitKG}
              onSelectQty={onSelectquantity}
              onSubmit={onUpdateProquantity}
              value3={prodPriceAfterDis}
              setValue3={onChangePrdPrice}
              onSubmitPrice={onUpdateProductPrice}
            />
          ) : (
            <ProductInputs
              type="quantityLtr"
              value={productquantity}
              setValue={onChangeProdquantity}
              value2={productPrice}
              setValue2={onChangePrdPriceLtr}
              reference={productquantityRbRef}
              onSelectQty={onSelectquantity}
              onPressUnit={onPressUnitLtr}
              value3={prodPriceAfterDis}
              setValue3={onChangePrdPrice}
              onSubmitPrice={onUpdateProductPrice}
              onSubmit={onUpdateProquantity}
              unit={unit}
            />
          )}
        </CustomRBSheet>

        <CustomRBSheet rbsheetRef={discountRbRef} height={moderateScale(400)}>
          <ProductInputs
            type="discount"
            value={formatNumber(discountInput)}
            setValue={onChangeDiscount}
            error={discountError}
            reference={discountRbRef}
            onSubmit={addDiscount}
            value2={formatNumber(totAftDis)}
            setValue2={val => {
              if (convertToNumberForm(val) > grossAmount) {
              } else {
                if (val === '') {
                  setDiscountInput(0);
                  onChangeNumber(
                    val,
                    setTotAftDis,
                    setDiscountError,
                    'price',
                    t,
                  );
                } else {
                  let amount = bill?.total
                    ? grossAmount - convertToNumberForm(val)
                    : 0;
                  if (discountUnit === '%') {
                    let percent = formatNumber(
                      (Number(amount) / grossAmount) * 100,
                    );

                    setDiscountInput(percent);
                  } else {
                    setDiscountInput(amount);
                  }

                  onChangeNumber(
                    val,
                    setTotAftDis,
                    setDiscountError,
                    'price',
                    t,
                  );
                }
              }
            }}
            title={`${t('TOTALs')} ${currency} ${
              totAftDis === '' || totAftDis === '0' || totAftDis === 0
                ? formatNumber(grossAmount)
                : formatNumber(totAftDis)
            }`}
            unit={discountUnit}
            onPressUnit={onPressDiscountUnit}
          />
        </CustomRBSheet>

        <CustomRBSheet
          rbsheetRef={confirmBillRbRef}
          height={moderateScale(520)}>
          <ProductInputs
            type="bill"
            tax={`${t('TAX')} ${currency} ${formatNumber(taxAmount)} ${
              bill?.taxRate
                ? `(${
                    cardOptn === PaymentMethodEnum.Card
                      ? taxSettings?.cardTaxRate
                      : bill?.taxRate
                  }%)`
                : ''
            }`}
            setValue3={item => setCardOptn(item.id)}
            value3={selectedPaymentOption}
            value={discountInput}
            setValue={onChangeBillDiscount}
            error={discountError}
            value2={paidAmount}
            setValue2={val => {
              if (val === '') {
                setPaidAmount('0');
              } else if (val?.substring(0, 1) === '0') {
                setPaidAmount(val?.substring(1, 2));
              } else {
                setPaidAmount(val);
              }
            }}
            title={`${t('TOTAL')} ${currency} ${formatNumber(netAmount)}`}
            reference={confirmBillRbRef}
            onSubmit={generateBill}
            total={netAmount}
            bottomText={
              bill?.walkIn == true &&
              netAmount > convertToNumberForm(paidAmount ? paidAmount : 0)
                ? ``
                : `${t('DIFFERENCE_DUE')}:`
            }
            disableSubmitBtn={
              bill?.products?.length < 1 ||
              (bill?.walkIn == true &&
                netAmount > convertToNumberForm(paidAmount ? paidAmount : 0))
            }
            highlightColor={
              netAmount <= convertToNumberForm(paidAmount ? paidAmount : 0)
                ? theme.colors.success
                : theme.colors.danger
            }
            bottomHighlightTxt={
              bill?.walkIn == true &&
              netAmount > convertToNumberForm(paidAmount ? paidAmount : 0)
                ? t('PLEASE_ADD_CUSTOMER')
                : `${currency} ${formatNumber(
                    netAmount -
                      convertToNumberForm(paidAmount ? paidAmount : 0),
                  )
                    .toString()
                    .replace('-', '')}`
            }
            toggleCheckBox={toggleCheckBox}
            setToggleCheckBox={check => {
              setToggleCheckBox(check);
            }}
            checkbox={
              bill?.walkIn != true &&
              netAmount < convertToNumberForm(paidAmount ? paidAmount : 0)
                ? true
                : false
            }
            unit={discountUnit}
            onPressUnit={onPressDiscountUnit}
          />
        </CustomRBSheet>

        <CustomRBSheet
          scroll={false}
          rbsheetRef={infoRBSheet}
          height={height * 0.5}>
          <PopUp
            title={t('QUICK_BILL')}
            text={t('THE_QUICK_BILL_FEATURE')}
            onPress={() => {
              infoRBSheet?.current?.close();
            }}
          />
        </CustomRBSheet>

        <CustomRBSheet rbsheetRef={cardRbRef} height={moderateScale(200)}>
          <List
            data={CardOptions}
            selected={cardOptn}
            onSelect={val => {
              setCardOptn(val);
              cardRbRef.current.close();
              setTimeout(() => {
                confirmBillRbRef?.current.open();
              }, 200);
            }}
          />
        </CustomRBSheet>

        <CustomRBSheet
          onClose={() => {
            setNote(null);
          }}
          rbsheetRef={addNoteRBRef}
          height={moderateScale(380)}>
          <PopUp
            title={bill?.orderNote ? t('EDIT_NOTE') : t('ADD_NOTE')}
            input={t('NOTE')}
            onPress={() => {
              setBill({...bill, orderNote: note});
              addNoteRBRef?.current?.close();
            }}
            value={note}
            setValue={setNote}
            // disable={!note?.length}
            btnTitle1={t('SAVE')}
          />
        </CustomRBSheet>
      </View>
    </View>
  );
};

export default QuickBill;
