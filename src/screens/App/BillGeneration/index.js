import {useIsFocused} from '@react-navigation/native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import ImgBack from '../../../assets/images/ImgBack.svg';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import SearchComp from '../../../components/Search';
import List from '../../../components/list';
import theme from '../../../config/theme';
import {getUserLocale} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {setProducts} from '../../../store/Products';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  addOrder,
  setBillStore,
  setSelectedBill,
  setTempBill,
  updateOrder,
} from '../../../store/Orders';
import {
  convertToNumberForm,
  fbrCharges,
  height,
  onChangeNumber,
  width,
} from '../../../config/constants';
import {PaymentMethodEnum} from '../../../helper/enums';

const BillGeneration = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {taxSettings} = useAppSelector(state => state.Customers);
  const {billStore, selectedBill} = useAppSelector(state => state.Orders);
  const fromProduct =
    route?.params?.from === 'Product' ||
    route?.params?.from === 'Orders' ||
    route?.params?.from === 'Customers';

  const Options = [{name: t('PRICE_UPDATE')}, {name: t('QUANTITY_UPDATE')}];
  const CardOptions = [{name: t('CARD')}, {name: t('CASH')}];

  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const newItemTemplate = {
    id: 1,
    billNo: '01',
    selected: true,
    customerId: null,
    customerName: t('WALK_IN_CUSTOMER'),
    walkIn: true,
    cashCollected: 0,
    total: 0,
    netAmount: 0,
    discount: 0,
    balance: 0,
    products: [],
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

  const backPopUp = useRef();
  const deletePopUp = useRef();
  const priceRbRef = useRef();
  const discountRbRef = useRef();
  const productQtyRbRef = useRef();
  const confirmBillRbRef = useRef();
  const optionsRbRef = useRef();
  const cardRbRef = useRef();
  const isFocus = useIsFocused();
  const infoRBSheet = useRef();
  const userLocale = getUserLocale();
  const [discountInput, setDiscountInput] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [paidAmount, setPaidAmount] = useState(0);
  const [netAmount, setNetAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [grossAmount, setGrossAmount] = useState(0);
  const [count, setCount] = useState(0);
  const [avlStock, setAvlStock] = useState(null);
  const [prodID, setProdID] = useState(null);
  const [productPrice, setProductPrice] = useState('');
  const [prodPriceAfterDis, setProdPriceAfterDis] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [cardOptn, setCardOptn] = useState(PaymentMethodEnum.Cash);
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [productQty, setProductQty] = useState(null);
  const [index, setIndex] = useState(null);
  const [unit, setUnit] = useState(null);
  const [discountUnit, setDiscountUnit] = useState(null);
  const [totAftDis, setTotAftDis] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    isFocus && dispatch(setProducts([]));
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (isFocus && billStore?.length === 0) {
      navigationRef.navigate('BillScanScreen');
    }
  }, [isFocus]);

  useEffect(() => {
    if (selectedBill) {
      let taxAmt = 0;
      let grsAmt = selectedBill?.total;
      setGrossAmount(grsAmt);

      grsAmt = grsAmt - selectedBill?.discount;

      if (selectedBill?.taxRate) {
        if (cardOptn === PaymentMethodEnum.Card) {
          taxAmt = grsAmt * (taxSettings?.cardTaxRate / 100);
        } else {
          taxAmt = grsAmt * (selectedBill?.taxRate / 100);
        }
      } else {
        taxAmt = selectedBill?.products?.reduce((total, item) => {
          let quantity = item?.quantityType?.split(' ');
          quantity[0] = Number(quantity[0]);
          if (quantity[1] === 'ml' || quantity[1] === 'g') {
            quantity[0] = quantity[0] / 1000;
          }

          let qty =
            item?.quantityType === 'Piece' ? item?.quantity : quantity[0];
          return item?.taxRate
            ? total + (item?.taxRate / 100) * item?.retailRate * qty
            : total;
        }, 0);
        grsAmt = grsAmt + taxAmt;
      }

      let netAmt = selectedBill?.netAmount + taxAmt;

      netAmt += selectedBill?.fbrAmount;
      setNetAmount(netAmt);
      setTaxAmount(taxAmt);

      setPaidAmount(
        netAmt?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        }),
      );
    }
  }, [selectedBill, cardOptn]);

  const onPressBack = () => {
    onBillSelectorStore(selectedBill);
    backPopUp.current.close();
    if (fromProduct) {
      navigationRef.goBack();
    } else {
      navigationRef.navigate('HomeScreen');
    }
  };

  const onBillSelectorStore = (bill, type) => {
    const temp = billStore?.map(item => {
      if (selectedBill?.id === item?.id) {
        return {
          ...selectedBill,
          selected:
            type === 'store'
              ? false
              : item?.billNo === bill?.billNo
              ? true
              : false,
        };
      }
      return {
        ...item,
        selected:
          type === 'store'
            ? item?.selected
            : item?.billNo === bill?.billNo
            ? true
            : false,
      };
    });

    dispatch(setBillStore(temp));
    dispatch(
      setSelectedBill({...bill, selected: type === 'store' ? false : true}),
    );
  };

  const addNewItem = () => {
    navigationRef.navigate('BillScanScreen');
    onBillSelectorStore(selectedBill, 'store');
  };

  const removeBill = () => {
    let updatedBills = billStore?.filter(e => e?.id !== selectedBill?.id);

    if (updatedBills?.length == 0) {
      navigationRef.navigate('HomeScreen');
      dispatch(setBillStore([]));
      dispatch(setSelectedBill({}));
    } else {
      updatedBills = updatedBills?.map((e, i) => {
        if (updatedBills?.length - 1 === i) {
          return {...e, selected: true};
        } else return e;
      });

      dispatch(setBillStore(updatedBills));
      dispatch(setSelectedBill({...updatedBills[updatedBills?.length - 1]}));
    }
    deletePopUp.current.close();
  };

  const longPressTimeoutRef = useRef(null);
  const startIncrement = item => {
    setProdID(item?.productId);
    // Clear any existing interval

    if (item?.availableStock > 0) {
      updateQty(item); // Immediate increment
      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }
      longPressTimeoutRef.current = setTimeout(() => {
        console.log('long press detected');

        intervalRef.current = setInterval(() => {
          updateQty();
        }, 100);
      }, 400); // Long press threshold
    }
  };

  const updateQty = item => {
    setAvlStock(prev => {
      let stock = prev ? prev : item?.availableStock;
      console.log('abcv', stock, item?.availableStock, count);
      if (stock > 0) {
        setCount(prevCt => {
          let countt = prevCt ? prevCt : item?.quantity;
          console.log(countt + 1, 'addd');
          return countt + 1;
        });

        return stock - 1;
      }

      return avlStock;
    });
  };

  const startDecrement = (item, type) => {
    setProdID(item?.productId);
    if (item?.quantity === 1) {
      remProFromList(item?.productId);
    } else {
      updateDec(item); // Immediate decrement
      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }

      longPressTimeoutRef.current = setTimeout(() => {
        console.log('long press detected');

        intervalRef.current = setInterval(() => {
          updateDec(item); // Continuous decrement
        }, 150);
      }, 400); // Long press threshold
    }
  };

  const updateDec = item => {
    setCount(prevCt => {
      let countt = prevCt ? prevCt : item?.quantity;
      if (countt <= 1) {
        remProFromList(item?.productId);
        stopIncDec();
        return 0;
      } else {
        setAvlStock(prev => {
          let stock = prev ? prev : item?.availableStock;

          return stock + 1;
        });
        return countt - 1;
      }
    });
  };
  const stopIncDec = () => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    console.log(prodID, avlStock, 'abcv stopped');
    if (prodID != null) {
      const updatedCart = selectedBill?.products?.map(item => {
        if (item?.productId === prodID) {
          return {
            ...item,
            quantity: count,
            availableStock: avlStock,
          };
        }
        return item;
      });

      calculateTotalAmount({...selectedBill, products: updatedCart});
      setAvlStock(null);
      setCount(0);
      setProdID(null);
    }
  };

  const updateQuantityInput = (val, id) => {
    if (val === '0' || val === '-') return;

    const newQuantity = val === '' ? '' : parseInt(val);

    let temp = selectedBill?.products?.map(product => {
      if (product.productId === id) {
        const oldQuantity = product.quantity || 0;

        // If val is '', we treat it as no quantity yet
        const qtyToUse = val === '' ? 0 : newQuantity;

        const updatedStock = product.availableStock + oldQuantity - qtyToUse;

        return {
          ...product,
          quantity: newQuantity,
          availableStock: updatedStock < 0 ? 0 : updatedStock,
        };
      } else return product;
    });

    calculateTotalAmount({...selectedBill, products: temp});
  };
  const remProFromList = productId => {
    let temp = [...selectedBill?.products];
    temp = temp?.filter(e => e?.productId !== productId);
    if (temp?.length == 0) {
      removeBill();
    } else {
      calculateTotalAmount({...selectedBill, products: temp});
    }
  };

  const calculateTotalAmount = selectedBill => {
    let total = selectedBill?.products?.reduce((total, item) => {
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
    }, 0);

    dispatch(
      setSelectedBill({
        ...selectedBill,
        total: total,
        netAmount: total - selectedBill?.discount,
      }),
    );
  };

  const onCloseProdQtyRb = () => {
    setUnit(null);
    setProductPrice('');
    setProductQty(null);
    setSelectedProduct(null);
    setProdPriceAfterDis('');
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

  const onSelectProductOption = option => {
    setSelectedOption(option);
    optionsRbRef?.current?.close();
    if (option?.name === t('QUANTITY_UPDATE')) {
      productQtyRbRef?.current?.open();
    } else {
      priceRbRef.current?.open();
    }
  };

  const onUpdateProductPrice = selectedBill => {
    let price =
      typeof prodPriceAfterDis == 'string'
        ? convertToNumberForm(prodPriceAfterDis)
        : prodPriceAfterDis;
    let updatedproducts;
    if (selectedProduct?.quantityType === 'Piece') {
      updatedproducts = selectedBill?.products?.map((e, i) => {
        if (i === index) {
          return {
            ...e,
            retailRate: price,
          };
        }
        return e;
      });
    } else {
      let quantity = selectedBill?.products[index]?.quantityType?.split(' ');
      quantity[0] = Number(quantity[0]);
      if (quantity[1] === 'ml' || quantity[1] === 'g') {
        quantity[0] = quantity[0] / 1000;
      }

      updatedproducts = selectedBill?.products?.map((e, i) => {
        console.log(e, 'updTED');

        if (i === index) {
          return {
            ...e,
            taxRate: e?.taxRate / quantity[0],
            retailRate: price / quantity[0],
          };
        }
        return e;
      });
    }
    console.log(updatedproducts, 'updTED');
    calculateTotalAmount({...selectedBill, products: updatedproducts});
    setProdPriceAfterDis('');
    setIndex('');
    priceRbRef?.current?.close();
  };

  const addcustomer = () => {
    navigationRef.navigate('Customers', {
      from: 'Bill',
    });
  };

  // / ====  Quantity Price Conversions====///

  const onChangePrdPriceGrams = price => {
    let newQty;
    const originalPrice = selectedBill?.products[index]?.originalPrice;
    onChangeNumber(price, setProductPrice, setError, 'price', t);

    if (!price) {
      return;
    }
    if (convertToNumberForm(price) < originalPrice) {
      setUnit('g');
      newQty = (convertToNumberForm(price) / originalPrice) * 1000;
    } else {
      setUnit('Kg');
      newQty = convertToNumberForm(price) / originalPrice;
    }

    setProductQty(newQty.toFixed(2).toString());
  };

  const onChangePrdPriceLtr = price => {
    onChangeNumber(price, setProductPrice, setError, 'price', t);
    if (!price) {
      setProductQty(0);
      return;
    }
    let newQty;
    const originalPrice = selectedBill?.products[index]?.originalPrice;

    if (convertToNumberForm(price ? price : 0) < originalPrice) {
      setUnit('ml');
      newQty = (convertToNumberForm(price ? price : 0) / originalPrice) * 1000;
    } else {
      setUnit('Ltr');
      newQty = convertToNumberForm(price ? price : 0) / originalPrice;
    }

    setProductQty(newQty.toFixed(2).toString());
  };

  const onChangeProdQty = qty => {
    onChangeNumber(qty, setProductQty, setError, 'quantity', t);
    let newQty;
    if (unit === 'g' || unit === 'ml') {
      newQty = Number(qty) / 1000;
    } else {
      newQty = Number(qty);
    }
    calculateNewPrice(newQty);
  };

  ////  From bottom sheeet updateee quantity
  const onUpdateProQty = () => {
    productQtyRbRef?.current?.close();
    let updatedproducts = selectedBill?.products?.map((e, i) => {
      if (i === index) {
        return {
          ...e,
          // quantity: productQty,
          quantityType: `${productQty} ${unit}`,
          // taxRate: (productQty / 1000) * e?.taxRate,
          // retailRate: productPrice ? convertToNumberForm(productPrice) : 0,
        };
      }
      return e;
    });
    console.log('here', updatedproducts);
    calculateTotalAmount({...selectedBill, products: updatedproducts});

    setIndex('');
    if (prodPriceAfterDis !== '' && prodPriceAfterDis !== null) {
      onUpdateProductPrice({...selectedBill, products: updatedproducts});
    }
  };

  const onSelectQty = (qty, unit) => {
    setProductQty(qty?.toString());
    setUnit(unit);
    const weightInKgorLtr = qty / 1000;
    calculateNewPrice(weightInKgorLtr);
  };

  const calculateNewPrice = weight => {
    const totalPrice =
      Number(weight) * selectedBill?.products[index]?.originalPrice;

    setProductPrice(
      totalPrice
        ?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })
        .toString(),
    );
  };

  const onPressUnitKG = () => {
    if (unit === 'Kg' || unit == null) {
      setUnit('g');
      const weightInKg = Number(productQty) / 1000;
      calculateNewPrice(weightInKg);
    } else {
      setUnit('Kg');
      calculateNewPrice(productQty);
    }
  };

  const onPressUnitLtr = () => {
    if (unit === 'Ltr' || unit == null) {
      setUnit('ml');
      const weightInLtr = Number(productQty) / 1000;
      calculateNewPrice(weightInLtr);
    } else {
      setUnit('Ltr');
      calculateNewPrice(productQty);
    }
  };

  /// ==========  Discount Related Work ==============//
  const addDiscount = () => {
    let amount =
      typeof discountInput == 'string'
        ? convertToNumberForm(discountInput)
        : discountInput;

    if (amount > grossAmount) {
      return;
    }
    if (discountUnit === '%') {
      amount = (amount * grossAmount) / 100;
    }

    calculateTotalAmount({
      ...selectedBill,
      discount: amount,
    });
    setDiscountError('');
    discountRbRef.current.close();
  };

  const onChangeDiscount = val => {
    if (convertToNumberForm(val) > grossAmount && discountUnit !== '%') {
      setDiscountError(t('DISCOUNT_GREATER'));
    } else {
      if (discountUnit === '%' && grossAmount) {
        if (convertToNumberForm(val) <= 100) {
          let amount = ((Number(val) * grossAmount) / 100)?.toLocaleString();

          let total = grossAmount
            ? (grossAmount - convertToNumberForm(amount))?.toLocaleString()
            : 0;

          setTotAftDis(convertToNumberForm(total));
          onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
        }
      } else {
        let total = grossAmount
          ? (grossAmount - convertToNumberForm(val))?.toLocaleString()
          : 0;

        setTotAftDis(convertToNumberForm(total));
        onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
      }
    }
  };

  const onPressDiscountUnit = () => {
    if (discountUnit === '%') {
      setDiscountUnit(currency);
      let amount = (
        (Number(discountInput) * grossAmount) /
        100
      )?.toLocaleString();

      let total = grossAmount - convertToNumberForm(amount);

      setTotAftDis(total);
      setDiscountInput(amount);
    } else {
      setDiscountUnit('%');
      setDiscountError('');
      if (discountInput == '' || discountInput == '0') {
        setTotAftDis(grossAmount);
        setDiscountInput(0);
      } else {
        let input =
          typeof discountInput == 'string'
            ? convertToNumberForm(discountInput)
            : discountInput;
        let percent = (input / grossAmount) * 100;
        let total = grossAmount - input;

        setTotAftDis(total);
        setDiscountInput(percent);
      }
    }
  };

  const onChangeBillDiscount = val => {
    if (convertToNumberForm(val) > grossAmount) {
      setDiscountError(t('DISCOUNT_GREATER'));
    } else {
      if (val === '') {
        setDiscountInput('0');
      } else if (val?.substring(0, 1) === '0') {
        setDiscountInput(val?.substring(1, 2));
      } else {
        onChangeNumber(val, setDiscountInput, setDiscountError, 'price', t);
      }

      calculateTotalAmount({
        ...selectedBill,
        discount: val ? convertToNumberForm(val) : 0,
      });
      setDiscountError('');
    }
  };

  const generateBill = () => {
    confirmBillRbRef?.current?.close();

    let temp = selectedBill?.products?.map(e => {
      let quantity = e?.quantityType?.split(' ');
      quantity[0] = Number(quantity[0]);
      if (quantity[1] === 'ml' || quantity[1] === 'g') {
        quantity[0] = quantity[0] / 1000;
      }

      return {
        productId: e?.productId,
        quantity:
          e?.quantityType === 'Piece' ? e?.quantity : e?.quantity * quantity[0],
        retailRate: e?.retailRate,
      };
    });
    const form = {
      customerId: selectedBill?.customerId,
      paymentReceiptId: selectedBill?.paymentReceiptId,
      paymentMethodId:
        taxSettings?.taxEnabled &&
        taxSettings?.cardTaxEnabled &&
        !taxSettings?.perProductTaxEnabled
          ? cardOptn
          : PaymentMethodEnum.Cash,
      cashCollected:
        selectedBill?.walkIn === true ||
        (selectedBill?.walkIn === false &&
          convertToNumberForm(paidAmount) > netAmount &&
          !toggleCheckBox)
          ? netAmount
          : convertToNumberForm(paidAmount),

      discount: selectedBill?.discount,
      products: temp,
    };

    if (selectedBill?.paymentReceiptId == null) {
      dispatch(addOrder(form)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          navigationRef.navigate('OrderComplete', {data: res?.payload?.body});
        }
      });
    } else {
      dispatch(updateOrder(form)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          navigationRef.navigate('OrderComplete', {data: res?.payload?.body});
        }
      });
    }
  };

  const initializeValues = index => {
    let quantity = selectedBill?.products[index]?.quantityType?.split(' ');

    setProductQty(quantity[0]);
    setUnit(quantity[1]);

    setSelectedProduct(selectedBill?.products[index]);

    quantity[0] = Number(quantity[0]);
    if (quantity[1] === 'ml' || quantity[1] === 'g') {
      quantity[0] = quantity[0] / 1000;
    }

    setProductPrice(quantity[0] * selectedBill?.products[index]?.retailRate);
  };

  const intervalRef = useRef(null);

  const navigate = to => {
    navigationRef.navigate(to, {
      from: 'Bill',
      billID: selectedBill?.id,
    });
    dispatch(setTempBill({...newItemTemplate, id: selectedBill?.id}));
    onBillSelectorStore(selectedBill);
  };
  const renderItem = ({item, index}) => {
    let quantity;
    if (item?.quantityType !== 'Piece') {
      quantity = item?.quantityType?.split(' ');
      quantity[0] = Number(quantity[0]);
      if (quantity[1] === 'ml' || quantity[1] === 'g') {
        quantity[0] = quantity[0] / 1000;
      }
      console.log(
        (quantity[0] * item?.retailRate)?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        }),
        quantity[0],
        quantity,
      );
    }

    let stock = avlStock ? avlStock : item?.availableStock;

    return (
      <TouchableOpacity
        onPress={() => {
          setIndex(index);

          if (item?.quantityType === 'Piece') {
            priceRbRef?.current.open();
            setSelectedProduct(item);
            setProdPriceAfterDis(item?.retailRate);
          } else {
            productQtyRbRef?.current?.open();
            initializeValues(index);
          }
        }}
        style={[
          styles.greyBorder,
          styles.row,
          styles.paddingS,
          styles.marginBS,
          styles.centerAlign,
          styles.justifyEvenly,
        ]}>
        <View
          style={[
            styles.productImg3,
            styles.marginRM,
            styles.centerAlign,
            {borderWidth: 1, borderColor: theme.colors.border},
          ]}>
          {item?.image ? (
            <Image
              source={{uri: item?.image}}
              style={styles.fullWidthHeight}
              resizeMode="cover"
            />
          ) : (
            <ImgBack width={moderateScale(30)} height={moderateScale(35)} />
          )}
        </View>
        <View style={[styles.flexColumn, styles.centerText, {width: '40%'}]}>
          <Text style={[styles.normalSmall]}>
            {item?.name?.length >= 27
              ? `${item?.name?.substring(0, 27)}...`
              : item?.name}
          </Text>
          {item?.quantityType !== 'Piece' ? (
            <Text style={[styles.normalSmall]}>{item?.quantityType}</Text>
          ) : null}
        </View>

        <View style={[styles.flexColumn, styles.centerAlign, {width: '40%'}]}>
          <Text style={[styles.heading3, {fontSize: theme.fontSizes.medium}]}>
            {currency}{' '}
            {item?.quantityType !== 'Piece'
              ? (quantity[0] * item?.retailRate)?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })
              : item?.retailRate?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })}
          </Text>
          <View
            style={[
              styles.row,
              styles.justifyBetween,
              {
                marginTop: moderateScale(5),
                // marginLeft: -moderateScale(20),
              },
            ]}>
            <Pressable
              onPressIn={() => {
                startDecrement(item, 'dec');
              }}
              onPressOut={() => stopIncDec(item)} // Ensure interval stops when released
              onPressLeave={() => stopIncDec(item)}
              style={[
                styles.roundBtn2,
                styles.centerAlign,
                {backgroundColor: theme.colors.btnBack},
              ]}>
              {(prodID === item?.productId && count === 1) ||
              item?.quantity === 1 ||
              item?.quantity === '' ? (
                <Icon
                  name={'trash-can-outline'}
                  type="MaterialCommunityIcons"
                  color={theme.colors.danger}
                  size={moderateScale(18)}
                />
              ) : (
                <Icon
                  name={'minus'}
                  size={moderateScale(12)}
                  color={theme.colors.darkText}
                  type={'FontAwesome6'}
                />
              )}
            </Pressable>
            <TextInput
              value={
                count && prodID === item?.productId
                  ? count?.toString()
                  : item?.quantity?.toString()
              }
              onChangeText={val => {
                // Allow only numbers greater than 0 and not more than stock
                if (
                  /^\d+$/.test(val) &&
                  Number(val) <= item?.availableStock + item?.quantity
                ) {
                  updateQuantityInput(val, item?.productId);
                } else if (val === '') {
                  updateQuantityInput('', item?.productId); // allow clearing for now
                }
              }}
              style={[styles.qtyInput, {color: theme.colors.darkText}]}
              keyboardType="numeric"
              onBlur={() => {
                if (item?.quantity === '' || item?.quantity === 0) {
                  updateQuantityInput('1', item?.productId);
                }
              }}
            />
            {/* <Text
             style={[
               styles.marginHS,
               styles.heading3,
               {fontSize: theme.fontSizes.medium},
             ]}>
             {item?.quantity}
           </Text> */}
            <Pressable
              onPressIn={() => {
                console.log(stock, avlStock, 'abcv hell');
                if (!stock) {
                } else {
                  startIncrement(item, 'inc');
                }
              }}
              onPressOut={() => stopIncDec(item)} // Ensure interval stops when released
              onPressLeave={() => stopIncDec(item)} // Additional safeguard for accidental releases
              // onPress={() => {
              //   if (item?.availableStock <= 0) {
              //     console.log('do nothing');
              //   } else {
              //     startIncrement(item);
              //     // updateQty(item?.productId, 'inc');
              //   }
              // }}
              style={[
                styles.roundBtn2,
                styles.centerAlign,
                {backgroundColor: theme.colors.btnBack},
              ]}>
              <Icon
                name={'plus'}
                size={moderateScale(12)}
                color={
                  (prodID && prodID === item?.productId && stock === 0) ||
                  (!prodID && item?.availableStock == 0)
                    ? theme.colors.placeholder
                    : theme.colors.darkText
                }
                type={'FontAwesome6'}
              />
            </Pressable>
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  const BillHeader = () => {
    return (
      <View
        style={[
          styles.row,
          styles.justifyBetween,
          {
            minHeight: height * 0.03,
          },
        ]}>
        <View style={{width: '85%'}}>
          <ScrollView
            automaticallyAdjustContentInsets
            showsHorizontalScrollIndicator={false}
            horizontal
            contentContainerStyle={[styles.row, styles.justifyBetween]}>
            {billStore?.map((e, i) => {
              return (
                <TouchableOpacity
                  key={i}
                  onPress={() => onBillSelectorStore(e)}
                  style={
                    e?.id === selectedBill?.id
                      ? styles.borderContainer2
                      : [styles.borderContainer2, styles.unfocusedBill]
                  }>
                  <Text
                    style={[
                      {
                        color:
                          e?.id === selectedBill?.id
                            ? theme.colors.primary
                            : theme.colors.grey2,
                      },
                    ]}>
                    {t('BILL')}#{e?.billNo}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <TouchableOpacity
          disabled={billStore?.length >= 4}
          onPress={addNewItem}>
          <Icon
            name={'plus'}
            size={moderateScale(24)}
            color={
              billStore?.length >= 4
                ? theme.colors.border
                : theme.colors.primary
            }
            type={'FontAwesome6'}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const BillingDetails = () => {
    return (
      <View
        style={[
          styles.row,
          styles.fullWidth,
          styles.centerAlign,
          styles.justifyBetween,
          {
            maxHeight: height * 0.16,
            minHeight: height * 0.16,
          },
        ]}>
        <View style={{width: '35%', height: '80%'}}>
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
              {currency}{' '}
              {grossAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
            </Text>

            {taxAmount > 0 && !selectedBill?.taxRate ? (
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
                  {t('TAX')}: {currency}{' '}
                  {taxAmount?.toLocaleString(userLocale, {
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </>
            ) : null}
          </View>
        </View>
        <View
          style={[
            styles.flexColumn,
            styles.justifyBetween,
            {flex: 1, height: '80%', width: '65%'},
          ]}>
          <TouchableOpacity
            disabled={selectedBill?.paymentReceiptId != null}
            onPress={addcustomer}
            style={[
              styles.greyBorder,
              styles.paddingVXS,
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
            <Text style={[styles.normalSmall]}>
              {selectedBill?.customerName}
            </Text>
            {selectedBill?.balance === 0 ? null : (
              <Text
                style={[
                  styles.normalSmall,
                  {
                    color:
                      selectedBill?.balance <= 0
                        ? theme.colors.success
                        : theme.colors.danger,
                  },
                ]}>
                {t('BALANCE')}: {currency}{' '}
                {Math.abs(selectedBill?.balance).toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })}
              </Text>
            )}
          </TouchableOpacity>

          <View style={[styles.row, styles.justifyBetween]}>
            <Button
              title={
                selectedBill?.discount
                  ? `${currency} ${selectedBill?.discount?.toLocaleString(
                      userLocale,
                    )}`
                  : t('DISCOUNT')
              }
              leftIcon="percent"
              iconColor={theme.colors.primary}
              onPress={() => {
                setTotAftDis(
                  (grossAmount - selectedBill?.discount)?.toLocaleString(
                    userLocale,
                    {
                      maximumFractionDigits: 2,
                    },
                  ),
                );
                setDiscountUnit(currency);
                setDiscountInput(selectedBill?.discount);

                discountRbRef.current.open();
              }}
              style={[
                styles.whiteBtn,
                styles.smallHeightBtn,
                {width: '55%', height: moderateScale(40)},
              ]}
              textStyle={[styles.normalSmall, {color: theme.colors.primary}]}
            />
            <Button
              onPress={addcustomer}
              disable={selectedBill?.paymentReceiptId != null}
              title={t('ADD')}
              leftIcon={'user-plus'}
              iconColor={theme.colors.surface}
              style={[
                styles.paddingVXS,
                {marginVertical: 0, height: moderateScale(40), width: '41%'},
              ]}
              textStyle={[styles.normalSmall, {color: theme.colors.surface}]}
            />
          </View>
        </View>
      </View>
    );
  };

  const CreateBillComp = ({selectedBill}) => {
    return (
      <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
        <TouchableOpacity
          onPress={() => {
            setPaidAmount(
              netAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              }),
            );
            setDiscountInput(
              selectedBill?.discount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              }),
            );
            setToggleCheckBox(false);
            confirmBillRbRef?.current?.open();
          }}
          style={[styles.greyBorder, styles.paddingVXS, {width: '77%'}]}>
          <Text style={styles.normalBold}>
            {t('NET_TOTAL')} {currency}{' '}
            {netAmount?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>
          <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
            <Text style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
              {selectedBill?.paymentReceiptId == null
                ? t('CREATE_BILL')
                : t('UPDATE_BILL')}
            </Text>
            <Icon
              name={'arrow-right'}
              type={'MaterialCommunityIcons'}
              size={moderateScale(24)}
              color={theme.colors.darkText}
            />
          </View>
        </TouchableOpacity>
        <Button
          onPress={() => deletePopUp.current.open()}
          leftIcon="trash-can-outline"
          iconSize={moderateScale(24)}
          style={[
            styles.whiteBtn,
            styles.paddingHL,
            styles.paddingVM,
            {borderColor: theme.colors.red, marginVertical: 0},
          ]}
          iconColor={theme.colors.red}
        />
      </View>
    );
  };

  return (
    // <Wrapper>
    <View style={[styles.main, styles.justifyBetween]}>
      <View>
        <BackButton
          title={t('BILL_GENERATION')}
          onPress={() => backPopUp.current.open()}
          rightBtn="information-outline"
          rightButtonPress={() => {
            infoRBSheet.current.open();
          }}
          style={{
            marginBottom: moderateScale(10),
            maxHeight: height * 0.07,
            minHeight: height * 0.07,
            paddingBottom: moderateScale(20),
          }}
        />

        <BillHeader />

        <BillingDetails />

        <View
          style={{
            maxHeight: Platform.OS === 'ios' ? height * 0.38 : height * 0.42,
            minHeight: Platform.OS === 'ios' ? height * 0.38 : height * 0.42,
            paddingBottom: moderateScale(10),
          }}>
          <FlatList
            data={selectedBill?.products}
            renderItem={renderItem}
            keyExtractor={(elem, index) => index.toString()}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={[{justifyContent: 'center'}]}
          />
        </View>
      </View>
      <View style={[{maxHeight: height * 0.26}]}>
        <CreateBillComp selectedBill={selectedBill} />
        <SearchComp
          placeholder={t('SEARCH')}
          leftIcon="search"
          inputDisable={true}
          customStyle={styles.marginTS}
          onFocusNavigate={() => {
            navigate('SearchProduct');
          }}
          onPressRight={() => navigate('BillScanScreen')}
        />
      </View>

      <CustomRBSheet rbsheetRef={backPopUp} height={moderateScale(250)}>
        <PopUp
          title={t('GO_BACK')}
          text={t('CLOSE_BILL_CONFIRM')}
          btnTitle1={t('GO_BACK')}
          btnTitle2={t('STAY')}
          onBtn2Press={() => {
            backPopUp.current.close();
          }}
          btns={true}
          greyBorder={true}
          onBtn1Press={onPressBack}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={deletePopUp} height={moderateScale(250)}>
        <PopUp
          title={t('DELETE_BILL')}
          text={t('DELETE_BILL_CONFIRM')}
          btns={true}
          onBtn2Press={removeBill}
          onBtn1Press={() => deletePopUp?.current.close()}
          greyBorder={true}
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
          title={
            selectedBill?.products?.length &&
            selectedBill?.products[index]?.name
          }
          value={prodPriceAfterDis}
          setValue={onChangePrdPrice}
          onSubmit={() => onUpdateProductPrice(selectedBill)}
          reference={priceRbRef}
          disableSubmitBtn={prodPriceAfterDis <= selectedProduct?.originalPrice}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={discountRbRef} height={moderateScale(400)}>
        <ProductInputs
          type="discount"
          value={discountInput?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
          setValue={onChangeDiscount}
          error={discountError}
          reference={discountRbRef}
          onSubmit={addDiscount}
          value2={totAftDis?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
          setValue2={val => {
            if (convertToNumberForm(val) > grossAmount) {
            } else {
              if (val === '') {
                setDiscountInput(0);
                onChangeNumber(val, setTotAftDis, setDiscountError, 'price', t);
              } else {
                let amount = grossAmount
                  ? grossAmount - convertToNumberForm(val)
                  : 0;
                if (discountUnit === '%') {
                  let percent = (
                    (Number(amount) / grossAmount) *
                    100
                  )?.toLocaleString();

                  setDiscountInput(percent);
                } else {
                  setDiscountInput(amount);
                }

                onChangeNumber(val, setTotAftDis, setDiscountError, 'price', t);
              }
            }
          }}
          title={`${t('TOTAL')} ${currency} ${
            !totAftDis
              ? grossAmount?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })
              : totAftDis?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })
          }`}
          unit={discountUnit}
          onPressUnit={onPressDiscountUnit}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={confirmBillRbRef} height={moderateScale(520)}>
        <ProductInputs
          type="bill"
          tax={`${t('TAX')} ${currency} ${taxAmount?.toLocaleString(
            userLocale,
            {
              maximumFractionDigits: 2,
            },
          )} ${
            selectedBill?.taxRate
              ? `(${
                  cardOptn === PaymentMethodEnum.Card
                    ? taxSettings?.cardTaxRate
                    : selectedBill?.taxRate
                }%)`
              : ''
          }`}
          value3={cardOptn}
          setValue3={setCardOptn}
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
          title={`${t('TOTAL')} ${currency} ${netAmount?.toLocaleString(
            userLocale,
          )}`}
          reference={confirmBillRbRef}
          onSubmit={generateBill}
          total={netAmount}
          bottomText={
            selectedBill?.walkIn == true &&
            netAmount > convertToNumberForm(paidAmount ? paidAmount : 0)
              ? ``
              : `${t('DIFFERENCE_DUE')}:`
          }
          disableSubmitBtn={
            selectedBill?.walkIn == true &&
            netAmount > convertToNumberForm(paidAmount ? paidAmount : 0)
          }
          highlightColor={
            netAmount <= convertToNumberForm(paidAmount ? paidAmount : 0)
              ? theme.colors.success
              : theme.colors.danger
          }
          bottomHighlightTxt={
            selectedBill?.walkIn == true &&
            netAmount > convertToNumberForm(paidAmount ? paidAmount : 0)
              ? t('PLEASE_ADD_CUSTOMER')
              : `${currency} ${(
                  netAmount - convertToNumberForm(paidAmount ? paidAmount : 0)
                )
                  .toLocaleString(userLocale, {
                    maximumFractionDigits: 2,
                  })
                  .toString()
                  .replace('-', '')}`
          }
          toggleCheckBox={toggleCheckBox}
          setToggleCheckBox={check => {
            setToggleCheckBox(check);
          }}
          checkbox={
            selectedBill?.walkIn != true &&
            netAmount < convertToNumberForm(paidAmount ? paidAmount : 0)
              ? true
              : false
          }
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={onCloseProdQtyRb}
        rbsheetRef={productQtyRbRef}
        height={moderateScale(520)}>
        {selectedBill?.products?.length &&
        selectedBill?.products[index]?.quantityType?.includes('g') ? (
          <ProductInputs
            type="quantityGram"
            value={productQty}
            value2={productPrice?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
            value4={selectedProduct?.originalPrice}
            value3={prodPriceAfterDis}
            setValue={onChangeProdQty}
            setValue2={onChangePrdPriceGrams}
            setValue3={onChangePrdPrice}
            reference={productQtyRbRef}
            unit={unit}
            onPressUnit={onPressUnitKG}
            onSelectQty={onSelectQty}
            onSubmit={onUpdateProQty}
            onSubmitPrice={onUpdateProductPrice}
          />
        ) : (
          <ProductInputs
            type="quantityLtr"
            value={productQty}
            setValue={onChangeProdQty}
            value2={productPrice}
            setValue2={onChangePrdPriceLtr}
            reference={productQtyRbRef}
            onSelectQty={onSelectQty}
            onPressUnit={onPressUnitLtr}
            value3={prodPriceAfterDis}
            setValue3={onChangePrdPrice}
            value4={selectedProduct?.originalPrice}
            onSubmitPrice={onUpdateProductPrice}
            onSubmit={onUpdateProQty}
            unit={unit}
          />
        )}
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={optionsRbRef} height={moderateScale(200)}>
        <List
          data={Options}
          selected={selectedOption}
          onSelect={onSelectProductOption}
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

      <CustomRBSheet rbsheetRef={infoRBSheet} height={height * 0.85}>
        <PopUp
          title={t('BILL_GENERATION')}
          text={t('GENERATE_BILL_DETAIL')}
          onPress={() => {
            infoRBSheet?.current?.close();
          }}
        />
      </CustomRBSheet>
    </View>
  );
};

export default BillGeneration;
