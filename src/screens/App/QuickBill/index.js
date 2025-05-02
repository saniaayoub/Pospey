import i18next from 'i18next';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  BackHandler,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import Loader from '../../../components/Loader';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import QuickBillCalc from '../../../components/QuickBillCalc';
import CustomRBSheet from '../../../components/RBSheet';
import SwipeableList from '../../../components/SwipeableList';
import List from '../../../components/list';
import {
  convertToNumberForm,
  fbrCharges,
  height,
  onChangeNumber,
} from '../../../config/constants';
import theme from '../../../config/theme';
import {getUserLocale} from '../../../helper/functions';
import {addOrder} from '../../../store/Orders';
import {getAllProductsByCode, setSearchLoader} from '../../../store/Products';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {PaymentMethodEnum} from '../../../helper/enums';
import {navigationRef} from '../../../navigation';

const QuickBill = ({route, navigation}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const searchLoader = useAppSelector(state => state.Products.searchLoader);
  const {taxSettings} = useAppSelector(state => state.Customers);

  const CardOptions = [{name: t('CARD')}, {name: t('CASH')}];

  const backPopUp = useRef();
  const infoRBSheet = useRef();
  const priceRbRef = useRef();
  const discountRbRef = useRef();
  const confirmBillRbRef = useRef();
  const productquantityRbRef = useRef();
  const cardRbRef = useRef();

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

  const userLocale = getUserLocale();
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const [bill, setBill] = useState({...newItemTemplate});
  const [discountInput, setDiscountInput] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [paidAmount, setPaidAmount] = useState(0);
  const [discountUnit, setDiscountUnit] = useState(null);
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
  const [netAmount, setNetAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [grossAmount, setGrossAmount] = useState(0);

  useEffect(() => {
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
          let quantity = item?.quantityType?.split(' ');

          quantity[0] = Number(quantity[0]);
          if (quantity[1] === 'ml' || quantity[1] === 'g') {
            quantity[0] = quantity[0] / 1000;
          }

          return item?.taxRates
            ? total +
                (item?.taxRate / 100) * item?.retailRate * item?.quantity[0]
            : total;
        }, 0);
        grsAmt = grsAmt + taxAmt;
      }
      let netAmt = bill?.netAmount + taxAmt;
      netAmt += bill?.fbrAmount;

      setNetAmount(netAmt);
      setTaxAmount(taxAmt);
      setPaidAmount(
        netAmt?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        }),
      );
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
    };

    dispatch(getAllProductsByCode(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let pro = res?.payload?.body?.products;

        if (pro?.length) {
          let avlStock =
            (pro[0]?.isQuantityManaged
              ? pro[0]?.receiptQuantity - pro[0]?.issuedQuantity
              : Number.MAX_SAFE_INTEGER) - 1;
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
    navigation.navigate('Customers', {
      from: 'QuickBill',
      bill: bill,
    });
  };

  const calculateNewPrice = weight => {
    const totalPrice = Number(weight) * bill?.products[index]?.originalPrice;

    setProductPrice(
      totalPrice
        ?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })
        .toString(),
    );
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
      ...bill,
      discount: amount,
    });
    setDiscountError('');
    discountRbRef.current.close();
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
        ...bill,
        discount: val ? convertToNumberForm(val) : 0,
      });

      setDiscountError('');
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
      paymentMethodId:
        taxSettings?.taxEnabled &&
        taxSettings?.cardTaxEnabled &&
        !taxSettings?.perProductTaxEnabled
          ? cardOptn
          : PaymentMethodEnum.Cash,
      products: temp,
    };

    dispatch(addOrder(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        navigation.navigate('OrderComplete', {
          data: res?.payload?.body,
          from: 'QuickBill',
        });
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
    return (
      <View
        style={[
          styles.row,
          styles.fullWidth,
          styles.centerAlign,
          styles.justifyBetween,
          {
            paddingBottom: moderateScale(10),
            maxHeight: height * 0.15,
            minHeight: height * 0.15,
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
              {currency}{' '}
              {bill?.total?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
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
            <Text style={[styles.normalSmall]}>{bill?.customerName}</Text>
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
                {Math.abs(bill?.balance).toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })}
              </Text>
            )}
          </TouchableOpacity>

          <View style={[styles.row, styles.justifyBetween]}>
            <Button
              onPress={() => {
                setTotAftDis(
                  (grossAmount - bill?.discount).toLocaleString(userLocale, {
                    maximumFractionDigits: 2,
                  }),
                );
                setDiscountUnit(currency);
                setDiscountInput(bill?.discount);
                discountRbRef.current.open();
              }}
              title={
                bill?.discount
                  ? `${currency} ${bill?.discount?.toLocaleString(userLocale, {
                      maximumFractionDigits: 2,
                    })}`
                  : t('DISCOUNT')
              }
              leftIcon="percent"
              iconColor={theme.colors.primary}
              style={[
                styles.whiteBtn,
                styles.smallHeightBtn,
                {
                  width: '55%',
                  height:
                    Platform === 'ios' ? moderateScale(45) : moderateScale(40),
                },
              ]}
              textStyle={[styles.normalSmall, {color: theme.colors.primary}]}
            />
            <Button
              onPress={addcustomer}
              title={t('ADD')}
              leftIcon={'user-plus'}
              iconColor={theme.colors.surface}
              style={[
                styles.paddingVXS,
                {
                  marginVertical: 0,
                  height:
                    Platform === 'ios' ? moderateScale(45) : moderateScale(40),
                  width: '41%',
                },
              ]}
              textStyle={[styles.normalSmall, {color: theme.colors.surface}]}
            />
          </View>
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
      } else if (grossAmount) {
        let total = (grossAmount - convertToNumberForm(val))?.toLocaleString();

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
            maxHeight: height * 0.13,
            minHeight: height * 0.13,
            paddingBottom: moderateScale(10),
            paddingTop: Platform.OS === 'ios' && moderateScale(30),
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
          onPress={() => {
            setPaidAmount(
              netAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              }),
            );
            setDiscountInput(
              bill?.discount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              }),
            );
            setToggleCheckBox(false);
            confirmBillRbRef.current.open();
          }}
          style={[styles.greyBorder, styles.paddingVM, {width: '100%'}]}>
          <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
            <Text style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
              {t('CREATE_BILL')}
            </Text>
            <Text style={[styles.normalBold, {marginLeft: moderateScale(20)}]}>
              {t('NET_TOTAL')} {currency}{' '}
              {netAmount?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
            </Text>
            <Icon
              name={'arrow-right'}
              type={'MaterialCommunityIcons'}
              size={moderateScale(24)}
              color={theme.colors.darkText}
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
              // navigation.navigate('HomeTabs', {
              //   screen: t('HOME'),
              //   params: {screen: 'HomeScreen'},
              // });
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

        <BillingDetails />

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

        <CustomRBSheet rbsheetRef={backPopUp} height={moderateScale(250)}>
          <PopUp
            title={t('GO_BACK')}
            text={t('DELETE_BILL_CONFIRM')}
            btnTitle2={t('STAY')}
            onBtn2Press={() => {
              backPopUp.current.close();
            }}
            btns={true}
            greyBorder={true}
            onBtn1Press={() => {
              navigation.navigate('HomeTabs', {
                screen: t('HOME'),
                params: {screen: 'HomeScreen'},
              });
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
              value2={productPrice?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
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
                    let percent = (
                      (Number(amount) / grossAmount) *
                      100
                    )?.toLocaleString();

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

        <CustomRBSheet
          rbsheetRef={confirmBillRbRef}
          height={
            taxSettings?.taxEnabled &&
            taxSettings?.cardTaxEnabled &&
            !taxSettings?.perProductTaxEnabled
              ? moderateScale(520)
              : moderateScale(450)
          }>
          <ProductInputs
            type="bill"
            value3={cardOptn}
            tax={`${t('TAX')} ${currency} ${taxAmount?.toLocaleString(
              userLocale,
              {
                maximumFractionDigits: 2,
              },
            )} ${
              bill?.taxRate
                ? `(${
                    cardOptn === PaymentMethodEnum.Card
                      ? taxSettings?.cardTaxRate
                      : bill?.taxRate
                  }%)`
                : ''
            }`}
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
              bill?.walkIn != true &&
              netAmount < convertToNumberForm(paidAmount ? paidAmount : 0)
                ? true
                : false
            }
          />
        </CustomRBSheet>
        <CustomRBSheet rbsheetRef={infoRBSheet} height={height * 0.5}>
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
      </View>
    </View>
  );
};

export default QuickBill;
