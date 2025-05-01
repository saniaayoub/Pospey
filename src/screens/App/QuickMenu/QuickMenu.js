import i18next from 'i18next';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  BackHandler,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import ImgBack from '../../../assets/images/ImgBack.svg';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Icon from '../../../components/Icon';
import List from '../../../components/list';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import {
  convertToNumberForm,
  fbrCharges,
  height,
  onChangeNumber,
} from '../../../config/constants';
import theme from '../../../config/theme';
import styless from '../../../GlobalStyles';
import {PaymentMethodEnum} from '../../../helper/enums';
import {areProductsMatching, getUserLocale} from '../../../helper/functions';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {addOrder, setCustomerBill} from '../../../store/Orders';

const QuickMenu = ({route, navigation}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const langDir = i18next.dir();
  const confirmBillRbRef = useRef();
  const deletePopUp = useRef();
  const savePopUp = useRef();
  const cardRbRef = useRef();
  const userLocale = getUserLocale();
  const [cardOptn, setCardOptn] = useState('');
  const CardOptions = [{name: t('CARD')}, {name: t('CASH')}];
  const {taxSettings} = useAppSelector(state => state.Customers);
  const {products} = useAppSelector(state => state.Products);
  const customerBills = useAppSelector(state => state.Orders.customerBills);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();

  const newItemTemplate = {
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

  useEffect(() => {
    const backAction = () => {
      console.log('why');
      // resetToHomeScreen();
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, []);
  // const resetToHomeScreen = () => {
  //   navigationRef.goB
  //   });
  // };
  const [bill, setBill] = useState({...newItemTemplate});
  const [paidAmount, setPaidAmount] = useState(0);
  const [discountInput, setDiscountInput] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [type, setType] = useState('');
  const [netAmount, setNetAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);

  useEffect(() => {
    if (bill) {
      let taxAmt = 0;
      let grsAmt = bill?.total;

      if (bill?.taxRate) {
        if (cardOptn === PaymentMethodEnum.Card) {
          taxAmt = grsAmt * (taxSettings?.cardTaxRate / 100);
        } else {
          taxAmt = grsAmt * (bill?.taxRate / 100);
        }
      } else {
        taxAmt = bill?.products?.reduce((total, item) => {
          return item?.taxRate
            ? total + (item?.taxRate / 100) * item?.retailRate * item?.quantity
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

  const calculateTotalAmount = bill => {
    let total = bill?.products?.reduce((total, item) => {
      return total + item?.quantity * item?.retailRate;
    }, 0);

    setBill({
      ...bill,
      total: total,
      netAmount: total - bill?.discount,
    });
  };

  const addItem = (price, quantity, productId, name, avlStock, taxRate) => {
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
        productId: productId,
        originalPrice: price,
        availableStock: avlStock,
        taxRate: null,
      };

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

  const handleToggleSelect = item => {
    const productList = bill?.products.filter(
      product => product.productId === item.productId,
    );
    if (productList.length == 1) {
      const updatedList = bill.products.filter(
        product => product.productId !== item.productId,
      );
      if (updatedList?.length) {
        setBill({...bill, products: updatedList});
        calculateTotalAmount({...bill, products: updatedList});
      } else {
        setBill({
          ...bill,
          total: 0,
          discount: 0,
          netAmount: 0,
          products: updatedList,
        });
      }
    } else {
      let avlStock =
        (item?.isQuantityManaged
          ? item?.receiptQuantity - item?.issuedQuantity
          : Number.MAX_SAFE_INTEGER) - 1;
      addItem(
        item?.retailRate,
        1,
        item?.productId,
        item?.productName,
        avlStock,
        item?.taxRate,
      );
    }
  };

  const onChangeBillDiscount = val => {
    if (convertToNumberForm(val) > bill?.total) {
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
        setCustomerBill(newItemTemplate);

        navigation.navigate('HomeTabs', {
          screen: t('HOME'),
          params: {
            screen: 'OrderComplete',
            params: {
              data: res?.payload?.body,
              from: 'QuickMenu',
            },
          },
        });
      }
    });
  };

  const updateQty = (productId, type) => {
    const updatedCart = bill?.products?.map(item => {
      if (item?.productId === productId) {
        return {
          ...item,
          quantity: type === 'inc' ? item?.quantity + 1 : item?.quantity - 1, // Increase quantity
          availableStock:
            type === 'inc'
              ? item?.availableStock - 1
              : item?.availableStock + 1,
        };
      }
      return item;
    });

    calculateTotalAmount({...bill, products: updatedCart});
  };

  const renderItem = ({item}) => {
    const displayName =
      item.productName.length > 9
        ? item.productName.slice(0, 7) + '...'
        : item.productName;

    const isSelected = bill?.products?.some(
      product => product.productId === item.productId,
    );
    let itemQty = bill?.products?.find(
      product => product.productId === item.productId,
    )?.quantity;

    let avlStock = bill?.products?.find(
      product => product.productId === item.productId,
    )?.availableStock;
    return (
      <View style={styles.cardContainer}>
        <View
          style={[styles.card, isSelected && styles.cardSelected]}
          // Pass the entire item
        >
          <TouchableOpacity
            onPress={() => handleToggleSelect(item)}
            style={styles.imageView}>
            {/* <Image source={{uri: item?.image}} style={styles.image} /> */}
            {item?.image ? (
              <Image source={{uri: item?.image}} style={styles.image} />
            ) : (
              <View style={[styless.centerAlign, styles.image]}>
                <ImgBack width={moderateScale(50)} height={moderateScale(50)} />
              </View>
            )}
          </TouchableOpacity>
          <Text onPress={() => handleToggleSelect(item)} style={styles.name}>
            {displayName}
          </Text>
          {isSelected && (
            <View>
              <TouchableOpacity
                onPress={() => handleToggleSelect(item)}
                style={styles.checkView}>
                <MaterialCommunityIcons
                  name="check-outline"
                  color={theme.colors.surface}
                  size={moderateScale(10)}
                />
              </TouchableOpacity>
              <View style={[styles.counterContainer]}>
                <Pressable
                  style={styles.counterButton}
                  onPress={() => {
                    if (itemQty === 1) {
                      // remove from list
                      handleToggleSelect(item);
                    } else {
                      updateQty(item?.productId, 'dec');
                    }
                  }} // Adjust this to decrease the quantity
                >
                  {itemQty === 1 ? (
                    <Icon
                      name={'trash-can-outline'}
                      type="MaterialCommunityIcons"
                      color={theme.colors.danger}
                      size={moderateScale(12)}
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
                <Text style={styles.counterValue}>
                  {
                    bill.products.find(
                      product => product.productId === item.productId,
                    )?.quantity
                  }
                </Text>
                <Pressable
                  style={styles.counterButton}
                  onPress={() =>
                    avlStock <= 0
                      ? console.log('do nothin')
                      : updateQty(item?.productId, 'inc')
                  }>
                  <Icon
                    name={'plus'}
                    size={moderateScale(12)}
                    color={
                      avlStock <= 0
                        ? theme.colors.placeholder
                        : theme.colors.darkText
                    }
                    type={'FontAwesome6'}
                  />
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  const removeBill = () => {
    let updatedBills = customerBills?.filter(
      e => e?.customerId !== bill?.customerId,
    );

    dispatch(setCustomerBill(updatedBills));
    const paramBill = {
      ...newItemTemplate,
      customerId: bill.customerId,
      customerName: bill.customerName,
      walkIn: bill.walkIn,
      balance: bill.balance,
    };

    setBill(paramBill);
    saveBill(paramBill);

    deletePopUp.current.close();
  };

  const sendNewBill = () => {
    // new bill

    navigation.navigate('HomeTabs', {
      screen: t('HOME'), // 'HomeStack' or however it's registered
      params: {
        screen: 'Customers',
        params: {
          bill: {...newItemTemplate},
          from: 'QuickMenu',
        },
      },
    });
  };

  const onPressNavigate = prop => {
    if (prop === 'back') {
      setType('goBack');
    }

    if (bill?.products?.length) {
      let foundIndex = customerBills?.findIndex(
        e => bill?.customerId === e?.customerId,
      );

      if (foundIndex != -1) {
        const check = areProductsMatching(
          bill?.products,
          customerBills[foundIndex]?.products,
        );

        if (!check) {
          savePopUp.current.open();
          return;
        }
      } else {
        savePopUp.current.open();
        return;
      }
    }

    if (prop === 'back') {
      navigation.reset({
        index: 0,
        routes: [{name: 'HomeTabs'}],
      });
    } else {
      console.log('hi');
      navigation.navigate('HomeTabs', {
        screen: t('HOME'), // 'HomeStack' or however it's registered
        params: {
          screen: 'Customers',
          params: {
            bill: bill,
            from: 'QuickMenu',
          },
        },
      });
    }
  };

  const saveBill = (paramBill = null) => {
    const tempBill = paramBill ? paramBill : bill;

    let temp = customerBills?.length ? customerBills?.map(e => e) : [];

    //old found index in redux
    let oldBillIndex = customerBills?.findIndex(
      e => tempBill?.customerId === e?.customerId,
    );

    // old bill save
    console.log(customerBills, 'aa');
    if (oldBillIndex != -1) {
      //if found
      temp[oldBillIndex] = {...tempBill};
      dispatch(setCustomerBill(temp));
    } else {
      //if not found
      dispatch(setCustomerBill([...customerBills, tempBill]));
    }
  };

  const openConfirmSheet = () => {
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
    confirmBillRbRef?.current?.open();
  };

  return (
    <View style={styles.container}>
      <BackButton
        title={t('QUICK_MENU')}
        onPress={() => onPressNavigate('back')}
        rightBtn="information-outline"
        extraBtn="trash-can-outline"
        extraBtnDisable={!bill?.products?.length > 0}
        onPressExtra={() => deletePopUp.current.open()}
        style={styles.headerStyle}
      />

      <FlatList
        data={products}
        numColumns={3}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        style={styles.list}
      />

      <View style={[styles.footerView]}>
        <View style={[styless.centerAlign]}>
          <Button
            title={bill?.customerName}
            style={styles.whiteBtn}
            textStyle={styles.btnText}
            onPress={onPressNavigate}
          />

          <Button
            title={t('SAVE')}
            style={styles.btnSave}
            onPress={() => saveBill(bill)}
            textStyle={[styless.btntxt, {fontFamily: theme.fonts.semiBold}]}
          />
        </View>

        <View
          style={{
            width: langDir === 'rtl' ? '50%' : '55%',
            marginLeft: -moderateScale(10),
          }}>
          <TouchableOpacity style={styles.billView} onPress={openConfirmSheet}>
            <View style={styles.createView}>
              <Text style={styless.normalBold}>
                {t('TOTAL')} {currency}{' '}
                {netAmount?.toLocaleString(userLocale, {
                  maximumFractionDigits: 2,
                })}
              </Text>
              <View
                style={[
                  styless.row,
                  styless.centerAlign,
                  styless.justifyBetween,
                ]}>
                <Text
                  style={[
                    styless.heading2,
                    {fontSize: theme.fontSizes.medium},
                  ]}>
                  {t('CREATE_BILL')}
                </Text>
                <Icon
                  name={'arrow-right'}
                  type={'MaterialCommunityIcons'}
                  size={moderateScale(24)}
                  color={theme.colors.darkText}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <CustomRBSheet
        onClose={() => {
          setDiscountInput('0');
          setDiscountError('');
          setPaidAmount('');
          setBill({...bill, discount: 0, netAmount: bill?.total});
        }}
        rbsheetRef={confirmBillRbRef}
        height={moderateScale(500)}>
        <ProductInputs
          type="bill"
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
          value3={cardOptn}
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
            bill?.walkIn == true &&
            netAmount > convertToNumberForm(paidAmount ? paidAmount : 0)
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

      <CustomRBSheet
        onClose={() => {
          setType('');
        }}
        rbsheetRef={savePopUp}
        height={moderateScale(250)}>
        <PopUp
          title={type === 'goBack' ? t('GO_BACK') : t('SAVE')}
          text={t('CLOSE_BILL_CONFIRM')}
          btnTitle1={t('DISCARD')}
          btnTitle2={t('SAVE')}
          onBtn2Press={() => {
            saveBill(bill);
            savePopUp?.current.close();
            if (type === 'goBack') {
              navigation.navigate('HomeTabs', {
                screen: t('HOME'),
                params: {
                  screen: 'HomeScreen',
                },
              });
            } else {
              sendNewBill();
            }
          }}
          btns={true}
          greyBorder={true}
          onBtn1Press={() => {
            savePopUp?.current.close();
            if (type === 'goBack') {
              navigation.navigate('HomeTabs', {
                screen: t('HOME'),
                params: {
                  screen: 'HomeScreen',
                },
              });
            } else {
              sendNewBill();
            }
          }}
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

      <CustomRBSheet rbsheetRef={cardRbRef} height={moderateScale(200)}>
        <List
          data={CardOptions}
          selected={cardOptn}
          onSelect={val => {
            console.log(val);
            setCardOptn(val);
            cardRbRef.current.close();
            setTimeout(() => {
              confirmBillRbRef?.current.open();
            }, 200);
          }}
        />
      </CustomRBSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent: 'space-between',
  },
  btnSave: {
    marginTop: verticalScale(5),
    paddingVertical: verticalScale(5),
    width: '85%',
    marginBottom: moderateScale(10),
  },
  headerStyle: {
    marginBottom: 0,
    maxHeight: height * 0.07,
    paddingBottom: moderateScale(10),
    paddingHorizontal: moderateScale(20),
  },

  list: {
    marginTop: moderateScale(5),
    paddingHorizontal: moderateScale(10),
  },

  whiteBtn: {
    paddingVertical: verticalScale(5),
    marginTop: verticalScale(8),
    marginBottom: moderateScale(0),
    paddingHorizontal: moderateScale(5),
    justifyContent: 'flex-start',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: '85%',
  },
  btnText: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.regular,
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    margin: moderateScale(6),
    maxWidth: '30%',
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: moderateScale(10),
    alignItems: 'center',
    padding: moderateScale(5),
    borderColor: theme.colors.border,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    elevation: 1,
  },
  cardSelected: {
    backgroundColor: theme.colors.secondary,
  },
  image: {
    width: moderateScale(60),
    height: moderateScale(60),
  },
  name: {
    width: '100%',
    fontSize: theme.fontSizes.regular,
    paddingHorizontal: moderateScale(15),
    textAlign: 'center',
    color: theme.colors.darkText,
    marginTop: verticalScale(5),
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(5),
  },
  counterButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.btnBack,
    borderRadius: moderateScale(200),
    width: moderateScale(20),
    height: moderateScale(20),
  },
  counterText: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.onSurface,
    fontFamily: theme.fonts.semiBold,
  },
  counterValue: {
    fontSize: theme.fontSizes.small,
    color: theme.colors.onSurface,
    fontFamily: theme.fonts.semiBold,
    paddingHorizontal: scale(15),
  },

  imageView: {
    paddingHorizontal: scale(12),
    backgroundColor: 'white',
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  checkView: {
    backgroundColor: theme.colors.primary,
    padding: moderateScale(5),
    borderRadius: moderateScale(100),
    alignSelf: 'flex-start',
    position: 'absolute',
    right: -10,
    bottom: 105,
  },

  footerView: {
    borderColor: theme.colors.background,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface, // Ensure the background is set for proper shadow effect

    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,

    // Shadow for Android
    elevation: 4,
  },
  shadow: {
    shadowRadius: 2,
    shadowOpacity: 0.2,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowColor: '#000000',
    elevation: 4,
  },
  billView: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: moderateScale(10),
    borderRadius: moderateScale(10),
    marginHorizontal: scale(10),
  },

  rs: {
    color: theme.colors.darkGrey,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.regular,
  },

  create: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.bold,
    fontSize: theme.fontSizes.medium,
  },
  createView: {
    paddingVertical: moderateScale(5),
    flexDirection: 'column',
  },
});

export default QuickMenu;
