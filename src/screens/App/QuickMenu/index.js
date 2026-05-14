import {useIsFocused} from '@react-navigation/native';
import i18next from 'i18next';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import {isTablet} from 'react-native-device-info';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Octicons from 'react-native-vector-icons/Octicons';
import {ImgBack} from '../../../assets/svgs';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import DropDown from '../../../components/dropdown';
import Icon from '../../../components/Icon';
import List from '../../../components/list';
import NoDataComp from '../../../components/NoDataComp';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import SubsErrorModal from '../../../components/SubsErrorModal';
import {
  convertToNumberForm,
  fbrCharges,
  height,
  onChangeNumber,
} from '../../../config/constants';
import theme from '../../../config/theme';
import styless from '../../../GlobalStyles';
import {PaymentMethodEnum, UserRoles} from '../../../helper/enums';
import {
  formatNumber,
  isNullOrWhiteSpace,
  printPDF,
} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  addOrderQuickMenu,
  discardBillQM,
  getTableOrder,
  saveOrder,
  setCustomerBill,
} from '../../../store/Orders';
import {setLeftSidebarVisible, setSize} from '../../../store/Products';
import {verifyMasterPassword} from '../../../store/Profile';

const QuickMenu = ({route}) => {
  const dispatch = useAppDispatch();
  const printerType = useAppSelector(state => state.Orders.printerType);
  const {paymentMethods} = useAppSelector(state => state.Profile);

  const {t} = useTranslation();
  const savePopUp = useRef();
  const cardRbRef = useRef();
  const deletePopUp = useRef();
  const addNoteRBRef = useRef();
  const removeItemRbRef = useRef();
  const langDir = i18next.dir();
  const sizeBottomSheet = useRef();
  const confirmBillRbRef = useRef();
  const CardOptions = paymentMethods?.map(m => {
    return {
      name: m.paymentMethod,
      id: m.paymentMethodId,
      icon:
        m?.paymentMethod === 'Cash'
          ? 'cash-multiple'
          : m?.paymentMethod === 'Card'
          ? 'credit-card'
          : m?.paymentMethod === 'Online'
          ? 'Online'
          : 'foodpanda',
      type:
        m?.paymentMethod === 'Card' ? 'FontAwesome' : 'MaterialCommunityIcons',
    };
  });
  const heightPerOption = moderateScale(80);

  // icon: m.iconName, type: m.iconType
  const listRef = useRef();
  const [cardOptn, setCardOptn] = useState(PaymentMethodEnum.Cash);

  // Get the selected payment method object from CardOptions
  const selectedPaymentOption = CardOptions?.find(
    option => option.id === cardOptn || option.name === cardOptn,
  ) || {name: 'Cash', id: PaymentMethodEnum.Cash};

  const {taxSettings} = useAppSelector(state => state.Customers);
  const {products, size, categories, leftSidebarVisible} = useAppSelector(
    state => state.Products,
  );

  const customerBills = useAppSelector(state => state.Orders.customerBills);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const searchLoader = useAppSelector(state => state?.Products?.searchLoader);
  const [note, setNote] = useState('');
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const {invoiceSetup, printers} = useAppSelector(state => state?.Profile);
  const {width, height} = useWindowDimensions();
  const isLandscape = width > height;
  const [showModal, setShowModal] = useState(false);

  const newItemTemplate = {
    customerId: null,
    customerName:
      (isTablet() || Platform.OS === 'windows') && isLandscape
        ? t('WALK_IN')
        : t('WALK_IN_CUSTOMER'),
    tableName: t('TAKE_AWAY'),
    tableId: 0,
    walkIn: true,
    cashCollected: 0,
    total: 0,
    netAmount: 0,
    discount: 0,
    balance: 0,
    products: [],
    removedProducts: [],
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

  const [selectedCategory, setSelectedCategory] = useState({
    name: t('ALL_PRODUCTS'),
  });
  const [bill, setBill] = useState({...newItemTemplate});
  const [productId, setProductId] = useState(null);
  const [paidAmount, setPaidAmount] = useState(0);
  const [allProducts, setAllProducts] = useState(products);
  const [count, setCount] = useState(0);
  const [prodID, setProdID] = useState(null);
  const [avlStock, setAvlStock] = useState(null);
  const [discountInput, setDiscountInput] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [type, setType] = useState('');
  const [netAmount, setNetAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [discountUnit, setDiscountUnit] = useState('%');
  const [pdfData, setPdfData] = useState(null);
  const [pdfDataMap, setPdfDataMap] = useState(new Map());
  const [rightSidebarVisible, setRightSidebarVisible] = useState(false);
  const [selectedItems, setSelectedItems] = useState(true);
  const [print, setPrint] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState('');
  const [made, setMade] = useState(false);
  const [madeReason, setMadeReason] = useState('');
  const [isDeleteItem, setIsDeleteItem] = useState(false);

  const sizeOptions = [
    {name: t('SMALL'), value: 3},
    {name: t('MEDIUM'), value: 2},
    ...((isTablet() || Platform.OS === 'windows') && !isLandscape
      ? [{name: t('LARGE'), value: 1}]
      : []),
  ];

  const checkAreProductsMatching = bill => {
    const orderDetails = pdfData?.orderDetails || [];
    if (orderDetails.length === 0) return false;

    // Split pdf order details into made and discarded
    const madeItems = orderDetails.filter(od => od.hasMadeDiscard === false);
    const removedItems = orderDetails.filter(od => od.hasMadeDiscard === true);

    // Quick length check — ensures no extra/missing items
    if (madeItems.length !== bill.products.length) return false;
    if (removedItems.length !== bill.removedProducts.length) return false;

    // Compare made (non-discarded) products
    for (const product of bill.products) {
      const pdfItem = madeItems.find(
        od =>
          od.productId === product.productId &&
          (od.productNote || '').trim() === (product.productNote || '').trim(),
      );

      if (!pdfItem || pdfItem.quantity !== product.quantity) {
        return false;
      }
    }

    // Compare removed (discarded) products
    for (const removed of bill.removedProducts) {
      const pdfRemoved = removedItems.find(
        od =>
          od.productId === removed.productId &&
          (od.productNote || '').trim() === (removed.productNote || '').trim(),
      );

      if (!pdfRemoved || pdfRemoved.quantity !== removed.quantity) {
        return false;
      }
    }

    return true; // ✅ Everything matches perfectly
  };

  const [selectedOption, setSelectedOption] = useState(
    (isTablet() || Platform.OS === 'windows') && !isLandscape
      ? {name: t('MEDIUM'), value: 2}
      : {name: t('SMALL'), value: 3},
  );
  const [grossAmount, setGrossAmount] = useState(0);
  const intervalRef = useRef(null);
  const isFocus = useIsFocused();

  const getOrder = table => {
    dispatch(getTableOrder({tableId: table?.customerId})).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let obj1 = res?.payload?.body;

        if (obj1) {
          let obj2 = {
            customerId: obj1?.customer ? obj1.customer.customerId : null,
            customerName: obj1?.customer ? obj1.customer.name : null,
            tableName: obj1?.table ? obj1.table.name : null,
            tableId:
              table?.customerId == 0
                ? 0
                : obj1?.table
                ? obj1.table.customerId
                : null,
            walkIn: obj1?.customer ? obj1.customer.walkIn : false,
            cashCollected:
              obj1?.collectedAmount !== undefined ? obj1.collectedAmount : 0,
            total: obj1?.grossAmount !== undefined ? obj1.grossAmount : 0,
            netAmount:
              obj1?.netAmount !== undefined
                ? obj1.netAmount - obj1?.taxAmount
                : 0,
            discount:
              obj1?.discountAmount !== undefined ? obj1.discountAmount : 0,
            balance: obj1?.customer ? obj1.customer.balance : 0,
            products:
              obj1.orderDetails
                ?.filter(od => od.hasMadeDiscard === false)
                ?.map(item => ({
                  id:
                    item?.orderDetailId !== undefined
                      ? item.orderDetailId
                      : null,
                  productNote: item?.productNote ?? '',
                  quantity: item?.quantity !== undefined ? item.quantity : 0,
                  retailRate: item?.rate !== undefined ? item.rate : 0,
                  amount:
                    item?.grossAmount !== undefined ? item.grossAmount : 0,
                  item: item?.productName !== undefined ? item.productName : '',
                  productId:
                    item?.productId !== undefined ? item.productId : null,
                  originalPrice: item?.product ? item.product.retailRate : 0,
                  availableStock: item?.product?.isQuantityManaged
                    ? item?.product?.receiptQuantity -
                      item?.product?.issuedQuantity
                    : Number.MAX_SAFE_INTEGER,
                  taxRate:
                    item?.taxAppliedRate !== undefined
                      ? item.taxAppliedRate
                      : null,
                })) || [],
            removedProducts:
              obj1.orderDetails
                ?.filter(od => od.hasMadeDiscard === true)
                ?.map(item => ({
                  id:
                    item?.orderDetailId !== undefined
                      ? item.orderDetailId
                      : null,
                  productNote: item?.productNote ?? '',
                  quantity: item?.quantity !== undefined ? item.quantity : 0,
                  retailRate: item?.rate !== undefined ? item.rate : 0,
                  amount:
                    item?.grossAmount !== undefined ? item.grossAmount : 0,
                  item: item?.productName !== undefined ? item.productName : '',
                  productId:
                    item?.productId !== undefined ? item.productId : null,
                  originalPrice: item?.product ? item.product.retailRate : 0,
                  availableStock: item?.product?.isQuantityManaged
                    ? item?.product?.receiptQuantity -
                      item?.product?.issuedQuantity
                    : Number.MAX_SAFE_INTEGER,
                  taxRate:
                    item?.taxAppliedRate !== undefined
                      ? item.taxAppliedRate
                      : null,
                })) || [],
            paymentReceiptId: null,
            fbrAmount: 0,
            taxRate:
              obj1?.taxAppliedRate !== undefined ? obj1.taxAppliedRate : 0,
          };

          setBill(obj2);

          if (obj2.products.length > 0) {
            setPrint(true);
            setPdfData(obj1);

            const tempMap = new Map();

            obj1.orderDetails
              .filter(od => od.hasMadeDiscard === false)
              .forEach(orderDetail => {
                tempMap.set(orderDetail.productId, orderDetail.quantity);
              });

            setPdfDataMap(tempMap);
          }
        }
      }
    });
  };

  const deAuthorize = () => {
    if (
      userData.role === UserRoles.SuperUser ||
      userData.role === UserRoles.Manager
    ) {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
      setPassword('');
    }
  };

  const discardMadeItem = () => {
    if (productId && !isNullOrWhiteSpace(madeReason)) {
      const productItem = products.find(
        product => product.productId === productId,
      );

      const billProduct = bill?.products?.find(
        product => product.productId === productId,
      );

      if (productItem && billProduct) {
        const updatedRemovedProducts = [...bill.removedProducts];

        const existingIndex = updatedRemovedProducts.findIndex(
          item =>
            item.productId === productId && item.productNote === madeReason,
        );

        if (existingIndex !== -1) {
          // ✅ Item exists → increment quantity
          updatedRemovedProducts[existingIndex] = {
            ...updatedRemovedProducts[existingIndex],
            quantity:
              updatedRemovedProducts[existingIndex].quantity +
              (isDeleteItem ? billProduct?.quantity : 1),
          };
        } else {
          // ✅ Add new item
          updatedRemovedProducts.push({
            productId,
            quantity: isDeleteItem ? billProduct?.quantity : 1,
            productNote: madeReason,
            hasMadeDiscard: false,
          });
        }

        const tempBill = {
          ...bill,
          removedProducts: updatedRemovedProducts,
        };

        updateQtyItem(
          productItem,
          isDeleteItem ? 0 : billProduct?.quantity - 1,
          tempBill,
        );

        removeItemRbRef.current.close();
      }
    }
  };

  useEffect(() => {
    if (isFocus) {
      if (!route?.params?.data) {
        getOrder();
      }

      deAuthorize();

      const filteredCategories = categories?.filter(
        e => e?.sellableProductCount > 0,
      );

      if (Platform.OS == 'windows' && filteredCategories?.length > 0) {
        setSelectedCategory({
          id: filteredCategories[0].categoryId,
          name: filteredCategories[0].categoryName,
        });
      }
    }
  }, [isFocus]);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [isFocus]);

  useEffect(() => {
    if (selectedCategory && isFocus) {
      filterList(selectedCategory);
    }
  }, [isFocus, selectedCategory, products]);

  const filterList = async category => {
    if (category?.name === t('ALL_PRODUCTS')) {
      setAllProducts(products);
    } else {
      let filtered = products?.filter(
        e => e?.categoryId == (category?.categoryId ?? category?.id),
      );

      setAllProducts(filtered);
    }

    listRef?.current?.close();
  };

  useEffect(() => {
    if ((isTablet() || Platform.OS == 'windows') && isLandscape) {
      const newSize = calculateSize(leftSidebarVisible, rightSidebarVisible);
      dispatch(setSize(newSize));
    } else if ((isTablet() || Platform.OS == 'windows') && !isLandscape) {
      if (selectedOption?.name == t('LARGE')) {
        sizeBottomSheet.current.close();
        dispatch(setSize(2));
      } else if (selectedOption?.name == t('SMALL')) {
        sizeBottomSheet.current.close();
        dispatch(setSize(4));
      } else if (selectedOption?.name == t('MEDIUM')) {
        sizeBottomSheet.current.close();
        dispatch(setSize(3));
      }
    } else if (selectedOption?.name == t('SMALL')) {
      sizeBottomSheet.current.close();
      dispatch(setSize(3));
    } else if (selectedOption?.name == t('MEDIUM')) {
      sizeBottomSheet.current.close();
      dispatch(setSize(2));
    }
  }, [selectedOption, isLandscape]);

  const roundTo = num => Math.round((num + Number.EPSILON) * 100) / 100;
  const roundToWholeNumber = num => Math.round(num);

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
          return item?.taxRate
            ? total + (item?.taxRate / 100) * item?.retailRate * item?.quantity
            : total;
        }, 0);
      }
      // Apply rounding to tax if roundTaxAmount is enabled
      if (taxSettings.roundTaxAmount) {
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
    if (route?.params?.data) {
      const tempBill = {...route?.params?.data};
      const tempPdfData = {...route?.params?.pdfData};

      setDiscountInput(formatNumber(tempBill?.discount));
      setPaidAmount(formatNumber(tempBill?.netAmount));

      setBill(tempBill);

      if (
        tempBill?.products?.length > 0 &&
        tempPdfData?.orderDetails?.length > 0
      ) {
        setPrint(true);

        setPdfData(tempPdfData);

        const tempMap = new Map();

        tempPdfData.orderDetails
          .filter(od => od.hasMadeDiscard === false)
          .forEach(orderDetail => {
            tempMap.set(orderDetail.productId, orderDetail.quantity);
          });

        setPdfDataMap(tempMap);
      } else {
        setPrint(false);
        setPdfData(null);
        setPdfDataMap(new Map());
      }
    }
  }, [route?.params?.data]);

  useEffect(() => {
    if (route?.params?.from === 'Customers') {
      if (!((isTablet() || Platform.OS === 'windows') && isLandscape)) {
        setDiscountUnit(currency); //default
        confirmBillRbRef?.current?.open();
      } else if ((isTablet() || Platform.OS === 'windows') && isLandscape) {
        if (!rightSidebarVisible) toggleRightSidebar();
        setSelectedItems(false);
      }
    }
  }, [route?.params?.from]);

  const onChangeDiscount = val => {
    if (convertToNumberForm(val) > grossAmount && discountUnit !== '%') {
      setDiscountError(t('DISCOUNT_GREATER'));
    } else {
      let value;
      if (val === '' && Platform.OS !== 'windows') {
        value = '0';
        setDiscountInput(value);
        addDiscount(value);
      } else if (val?.substring(0, 1) === '0' && Platform.OS !== 'windows') {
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

  const addDiscount = val => {
    let amount = typeof val == 'string' ? convertToNumberForm(val) : val;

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
  };

  const onPressDiscountUnit = () => {
    if (discountUnit === '%') {
      setDiscountUnit(currency);
      let amount = formatNumber((Number(discountInput) * grossAmount) / 100);
      setDiscountInput(amount);
    } else {
      setDiscountUnit('%');
      setDiscountError('');
      if (discountInput == '' || discountInput == '0') {
        setDiscountInput('0');
      } else {
        let input =
          typeof discountInput == 'string'
            ? convertToNumberForm(discountInput)
            : discountInput;
        let percent = (input / grossAmount) * 100;
        setDiscountInput(formatNumber(percent));
      }
    }
  };

  const calculateTotalAmount = bill => {
    if (checkAreProductsMatching(bill)) {
      setPrint(true);
    } else {
      setPrint(false);
    }

    if (bill.products.length > 0) {
      let total = bill?.products?.reduce((total, item) => {
        return total + item?.quantity * item?.retailRate;
      }, 0);

      setBill({
        ...bill,
        total: total,
        netAmount: total - bill?.discount,
      });
    } else {
      setBill({
        ...bill,
        total: 0,
        discount: 0,
        netAmount: 0,
      });
    }
  };

  const discardBill = () => {
    try {
      if (checkAreProductsMatching(bill)) {
        if (isAuthorized) {
          let form = {
            tableId: bill?.tableId,
            masterPassword: password,
            hasMadeDiscard: made,
            madeDiscardReason: madeReason,
          };

          dispatch(discardBillQM(form)).then(res => {
            if (res?.error?.message !== 'Rejected') {
              deAuthorize();
              removeBill(false);
              deletePopUp.current.close();
            }
          });
        }
      } else {
        const obj1 = pdfData;

        if (obj1) {
          const obj2 = {
            customerId: obj1?.customer ? obj1.customer.customerId : null,
            customerName: obj1?.customer ? obj1.customer.name : null,
            tableName: obj1?.table ? obj1.table.name : null,
            tableId: obj1?.table ? obj1?.table.customerId : null,
            walkIn: obj1?.customer ? obj1.customer.walkIn : false,
            cashCollected:
              obj1?.collectedAmount !== undefined ? obj1.collectedAmount : 0,
            total: obj1?.grossAmount !== undefined ? obj1.grossAmount : 0,
            netAmount:
              obj1?.netAmount !== undefined
                ? obj1.netAmount - obj1?.taxAmount
                : 0,
            discount:
              obj1?.discountAmount !== undefined ? obj1.discountAmount : 0,
            balance: obj1?.customer ? obj1.customer.balance : 0,
            products:
              obj1.orderDetails
                ?.filter(od => od.hasMadeDiscard === false)
                ?.map(item => ({
                  id:
                    item?.orderDetailId !== undefined
                      ? item.orderDetailId
                      : null,
                  productNote: item?.productNote ?? '',
                  quantity: item?.quantity !== undefined ? item.quantity : 0,
                  retailRate: item?.rate !== undefined ? item.rate : 0,
                  amount:
                    item?.grossAmount !== undefined ? item.grossAmount : 0,
                  item: item?.productName !== undefined ? item.productName : '',
                  productId:
                    item?.productId !== undefined ? item.productId : null,
                  originalPrice: item?.product ? item.product.retailRate : 0,
                  availableStock: item?.product?.isQuantityManaged
                    ? item?.product?.receiptQuantity -
                      item?.product?.issuedQuantity
                    : Number.MAX_SAFE_INTEGER,
                  taxRate:
                    item?.taxAppliedRate !== undefined
                      ? item.taxAppliedRate
                      : null,
                })) || [],
            removedProducts:
              obj1.orderDetails
                ?.filter(od => od.hasMadeDiscard === true)
                ?.map(item => ({
                  id:
                    item?.orderDetailId !== undefined
                      ? item.orderDetailId
                      : null,
                  productNote: item?.productNote ?? '',
                  quantity: item?.quantity !== undefined ? item.quantity : 0,
                  retailRate: item?.rate !== undefined ? item.rate : 0,
                  amount:
                    item?.grossAmount !== undefined ? item.grossAmount : 0,
                  item: item?.productName !== undefined ? item.productName : '',
                  productId:
                    item?.productId !== undefined ? item.productId : null,
                  originalPrice: item?.product ? item.product.retailRate : 0,
                  availableStock: item?.product?.isQuantityManaged
                    ? item?.product?.receiptQuantity -
                      item?.product?.issuedQuantity
                    : Number.MAX_SAFE_INTEGER,
                  taxRate:
                    item?.taxAppliedRate !== undefined
                      ? item.taxAppliedRate
                      : null,
                })) || [],
            paymentReceiptId: null,
            fbrAmount: 0,
            taxRate:
              obj1?.taxAppliedRate !== undefined ? obj1.taxAppliedRate : 0,
          };

          setBill(obj2);

          if (obj2.products.length > 0) {
            setPrint(true);
          }
        } else {
          setBill({...newItemTemplate});
          setPrint(false);
        }

        deletePopUp?.current?.close();
      }
    } catch (e) {
      console.error(e);
    }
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

      calculateTotalAmount({...bill, products: [product, ...bill.products]});
    }
  };

  const handleToggleSelect = item => {
    let i = JSON.stringify(
      bill?.products?.find(e => e?.item === 'Burger')?.quantity,
    );

    const productList = bill?.products?.filter(
      product => product.productId === item.productId,
    );

    if (productList.length == 1) {
      const updatedList = bill.products.filter(
        product => product.productId !== item.productId,
      );

      calculateTotalAmount({...bill, products: updatedList});
    } else {
      const tempItemQty = pdfDataMap.get(item.productId) ?? 0;

      let avlStock =
        (item?.isQuantityManaged
          ? item?.receiptQuantity - item?.issuedQuantity + tempItemQty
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
    onChangeDiscount(val);
  };

  const generateBill = () => {
    if (Platform.OS !== 'windows' && !(isTablet() && isLandscape)) {
      confirmBillRbRef?.current?.close();
    }

    let temp = [
      // normal products
      ...(bill?.products?.map(e => ({
        productId: e?.productId,
        quantity: e?.quantity,
        retailRate: e?.retailRate,
        productNote: e?.productNote,
        hasMadeDiscard: false,
      })) || []),

      // removed (discarded) products
      ...(bill?.removedProducts?.map(e => ({
        productId: e?.productId,
        quantity: e?.quantity,
        retailRate: e?.retailRate,
        productNote: e?.productNote,
        hasMadeDiscard: true,
      })) || []),
    ];

    const form = {
      customerId: bill?.customerId,
      customerName: bill?.customerName,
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
      tableId: bill?.tableId,
      masterPassword: password,
    };

    dispatch(addOrderQuickMenu(form)).then(res => {
      if (res?.payload === 'Rejected') {
        setShowModal(true);
      } else if (res?.error?.message !== 'Rejected') {
        deAuthorize();
        removeBill(false);
        navigationRef.navigate('OrderComplete', {
          data: {
            ...res?.payload?.body,
            collectedAmount: convertToNumberForm(paidAmount),
            balAddCheck: toggleCheckBox,
          },
          from: 'QuickMenu',
        });
      }
    });
  };

  const saveTableOrder = flag => {
    let temp = [
      // normal products
      ...(bill?.products?.map(e => ({
        productId: e?.productId,
        quantity: e?.quantity,
        retailRate: e?.retailRate,
        productNote: e?.productNote,
        hasMadeDiscard: false,
      })) || []),

      // removed (discarded) products
      ...(bill?.removedProducts?.map(e => ({
        productId: e?.productId,
        quantity: e?.quantity,
        retailRate: e?.retailRate,
        productNote: e?.productNote,
        hasMadeDiscard: true,
      })) || []),
    ];

    let form = {
      tableId: bill?.tableId,
      products: temp,
      masterPassword: password,
    };

    dispatch(saveOrder(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        if (flag == 'send') {
          if (type === 'goBack') {
            navigationRef?.navigate('HomeScreen');
          } else {
            sendNewBill();
          }
        }
        deAuthorize();
        setPrint(true);

        const tempBill = res?.payload?.body;

        setPdfData(tempBill);

        const tempMap = new Map();

        tempBill.orderDetails
          .filter(od => od.hasMadeDiscard === false)
          .forEach(orderDetail => {
            tempMap.set(orderDetail.productId, orderDetail.quantity);
          });

        setPdfDataMap(tempMap);

        printPDF({
          invoiceData: tempBill,
          currency,
          invoiceSetup,
          printers,
          userData,
          t,
          pdfType: 'menu',
          printerType,
          dispatch,
        });
      }
    });
  };

  const checkMasterPassword = () => {
    let form = {masterPassword: password};

    dispatch(verifyMasterPassword(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setIsAuthorized(true);
      }
    });
  };

  const style6TabletLandScape = {
    cardContainer: {
      maxWidth: '15%',
      minWidth: '15%',
    },
    imageView: {
      paddingHorizontal: 0,
      height: moderateScale(75),
      width: Platform.OS === 'windows' ? moderateScale(115) : moderateScale(95),
    },
    iconSize: moderateScale(16),
    checkOutline: {
      bottom:
        Platform.OS === 'windows' ? moderateScale(110) : moderateScale(115),
      right:
        Platform.OS === 'windows' ? -moderateScale(18) : -moderateScale(20),
    },
    displayNameLength: Platform.OS === 'windows' ? 50 : 14,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {
      width: Platform.OS == 'windows' ? moderateScale(40) : moderateScale(25),
    },
  };

  const style5TabletLandScape = {
    cardContainer: {
      maxWidth: '18%',
      minWidth: '18%',
    },
    imageView: {
      paddingHorizontal: 0,
      height: moderateScale(70),
      width: Platform.OS == 'windows' ? moderateScale(105) : moderateScale(90),
    },
    checkOutline: {
      bottom:
        Platform.OS == 'windows' ? moderateScale(108) : moderateScale(110),
      right: Platform.OS == 'windows' ? -moderateScale(10) : -moderateScale(15),
    },
    iconSize: moderateScale(12),
    displayNameLength: Platform.OS === 'windows' ? 50 : 11,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {
      width: Platform.OS == 'windows' ? moderateScale(40) : moderateScale(25),
    },
  };

  const style4TabletLandScape = {
    cardContainer: {
      maxWidth: '21%',
      minWidth: '21%',
    },
    imageView: {
      paddingHorizontal: 0,
      height: moderateScale(70),
      width: Platform.OS === 'windows' ? moderateScale(100) : moderateScale(90),
    },
    iconSize: moderateScale(10),
    checkOutline: {bottom: moderateScale(110), right: -moderateScale(15)},
    displayNameLength: Platform.OS === 'windows' ? 50 : 10,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {
      width: Platform.OS == 'windows' ? moderateScale(40) : moderateScale(25),
    },
  };

  const style3TabletLandScape = {
    cardContainer: {
      maxWidth: '29.5%',
      minWidth: '29.5%',
    },
    imageView: {
      paddingHorizontal: 0,
      height: moderateScale(70),
      width: Platform.OS === 'windows' ? moderateScale(100) : moderateScale(90),
    },
    iconSize: moderateScale(10),
    checkOutline: {bottom: moderateScale(100), right: -moderateScale(15)},
    displayNameLength: Platform.OS === 'windows' ? 50 : 10,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {
      width: Platform.OS == 'windows' ? moderateScale(40) : moderateScale(25),
    },
  };

  const style4Tablet = {
    cardContainer: {maxWidth: '22%', minWidth: '22%'},
    imageView: {
      paddingHorizontal: 0,
      height: moderateScale(60),
      width: moderateScale(80),
    },
    checkOutline: {bottom: moderateScale(105), right: -moderateScale(20)},
    displayNameLength: 8,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {width: moderateScale(25)},
  };

  const style3Tablet = {
    cardContainer: null,
    imageView: {
      width: moderateScale(125),
      height: moderateScale(100),
      marginTop: moderateScale(5),
      marginHorizontal: moderateScale(5),
    },
    checkOutline: {bottom: moderateScale(145), right: -moderateScale(40)},
    displayNameLength: 16,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {width: moderateScale(25)},
  };

  const style2Tablet = {
    cardContainer: {maxWidth: '100%'},
    imageView: {
      centerAlign: 'center',
      marginTop: moderateScale(5),
      marginHorizontal: moderateScale(5),
      width: moderateScale(210),
      height: moderateScale(120),
    },
    iconSize: moderateScale(12),
    checkOutline: {bottom: moderateScale(185), right: -moderateScale(75)},
    displayNameLength: 23,
    displayNameStyle: styless.marginVXS,
    counterButton: {width: moderateScale(30), height: moderateScale(30)},
    qtyInput: {width: moderateScale(30)},
  };

  const style2Mobile = {
    cardContainer: {maxWidth: '47%', minWidth: '47%'},
    imageView: {
      centerAlign: 'center',
      marginTop: moderateScale(5),
      marginHorizontal: moderateScale(10),
      height: moderateScale(80),
      width: moderateScale(145),
    },
    iconSize: moderateScale(20),
    checkOutline: {bottom: moderateScale(130), right: moderateScale(0)},
    displayNameLength: 100,
    displayNameStyle: styless.marginVXS,
    counterButton: [
      {width: moderateScale(30), height: moderateScale(30)},
      styless.marginHS,
    ],
    qtyInput: {width: moderateScale(50), height: moderateScale(35)},
  };

  const style3Mobile = {
    cardContainer: null,
    imageView: {
      width: moderateScale(90),
      height: moderateScale(80),
      marginTop: moderateScale(5),
      marginHorizontal: moderateScale(10),
    },
    iconSize: moderateScale(12),
    checkOutline: {bottom: moderateScale(125), right: -moderateScale(10)},
    displayNameLength: 100,
    displayNameStyle: null,
    counterButton: null,
    qtyInput: {width: moderateScale(30), height: moderateScale(25)},
  };

  const getStyle = type => {
    let style = null;
    if (
      (isTablet() || Platform.OS === 'windows') &&
      !isLandscape &&
      size == 4
    ) {
      style = style4Tablet;
    } else if (
      (isTablet() || Platform.OS === 'windows') &&
      !isLandscape &&
      size == 3
    ) {
      style = style3Tablet;
    } else if (
      (isTablet() || Platform.OS === 'windows') &&
      !isLandscape &&
      size == 2
    ) {
      style = style2Tablet;
    } else if (
      (isTablet() || Platform.OS === 'windows') &&
      isLandscape &&
      size == 6
    ) {
      style = style6TabletLandScape;
    } else if (
      (isTablet() || Platform.OS === 'windows') &&
      isLandscape &&
      size == 5
    ) {
      style = style5TabletLandScape;
    } else if (
      (isTablet() || Platform.OS === 'windows') &&
      isLandscape &&
      size == 4
    ) {
      style = style4TabletLandScape;
    } else if (
      (isTablet() || Platform.OS === 'windows') &&
      isLandscape &&
      size == 3
    ) {
      style = style3TabletLandScape;
    } else if (size == 2) {
      style = style2Mobile;
    } else if (size == 3) {
      style = style3Mobile;
    }

    return style ? style[type] : null;
  };

  const updateQuantityInput = (val, id) => {
    if (val === '0' || val === '-') return;

    const newQuantity = val === '' ? '' : parseInt(val);

    let temp = bill?.products?.map(product => {
      if (product.productId === id) {
        const oldQuantity = product?.quantity || 0;

        // If val is '', we treat it as no quantity yet
        const qtyToUse = val === '' ? 0 : newQuantity;

        const updatedStock = product?.availableStock + oldQuantity - qtyToUse;

        return {
          ...product,
          quantity: newQuantity,
          availableStock: updatedStock < 0 ? 0 : updatedStock,
        };
      } else return product;
    });

    calculateTotalAmount({...bill, products: temp});
  };

  const longPressTimeoutRef = useRef(null);

  const startIncrement = (item, avlStockItem, qty) => {
    setProdID(item?.productId);
    // Clear any existing interval

    if (avlStockItem > 0) {
      updateQty(avlStockItem, qty); // Immediate increment
      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }
      longPressTimeoutRef.current = setTimeout(() => {
        console.log('long press detected');

        intervalRef.current = setInterval(() => {
          updateQty();
        }, 150);
      }, 400); // Long press threshold
    }
  };

  const updateQty = (avlStockItem, qty) => {
    setAvlStock(prev => {
      let stock = prev ? prev : avlStockItem;

      if (stock > 0) {
        setCount(prevCt => {
          let countt = prevCt ? prevCt : qty;

          return countt + 1;
        });

        return stock - 1;
      }

      return avlStock;
    });
  };

  // Store intervals separately for each product
  const intervalRefs = useRef({});

  // ✅ Function to update qty + bill + total with stock check
  const updateQtya = (id, change) => {
    setBill(prevBill => {
      const updatedProducts = prevBill.products.map(item => {
        if (item.productId === id) {
          const newQty = Math.max(
            1,
            Math.min(item.availableStock, item.quantity + change),
          );
          const newBill = newQty * item.retailRate;
          return {...item, quantity: newQty, bill: newBill};
        }
        return item;
      });

      const updatedTotal = updatedProducts.reduce((sum, p) => sum + p.bill, 0);

      return {...prevBill, products: updatedProducts, total: updatedTotal};
    });
  };

  // ✅ Start long press change
  const startContinuousChange = (id, type) => {
    stopContinuousChange(id);
    intervalRefs.current[id] = setInterval(() => {
      updateQty(id, type === 'increase' ? 1 : -1);
    }, 120);
  };

  // ✅ Stop long press change
  const stopContinuousChange = id => {
    if (intervalRefs.current[id]) {
      clearInterval(intervalRefs.current[id]);
      delete intervalRefs.current[id];
    }
  };

  const startDecrement = (item, availableStock, qty) => {
    setProdID(item?.productId);
    if (qty === 1) {
      handleToggleSelect(item);
    } else {
      updateDec(item, availableStock, qty); // Immediate decrement
      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }

      longPressTimeoutRef.current = setTimeout(() => {
        console.log('long press detected');

        intervalRef.current = setInterval(() => {
          updateDec(item, availableStock, qty); // Continuous decrement
        }, 150);
      }, 400); // Long press threshold
    }
  };

  const updateQtyItem = (product, qty, bill) => {
    if (qty === 0) {
      handleToggleSelect(product);
    } else {
      const updatedCart = bill?.products?.map(item => {
        if (item?.productId === product?.productId) {
          const difference = qty - item?.quantity;
          return {
            ...item,
            quantity: qty,
            availableStock: item?.availableStock - difference,
          };
        }
        return item;
      });

      calculateTotalAmount({...bill, products: updatedCart});
    }
  };

  const updateDec = (item, availableStock, qty) => {
    setCount(prevCt => {
      const tempItemQty = pdfDataMap.get(item?.productId);

      let countt = prevCt ? prevCt : qty;

      if (tempItemQty != undefined && tempItemQty == countt) {
        stopIncDec();
        return countt;
      }

      if (countt <= 1) {
        handleToggleSelect(item);
        stopIncDec();
        return 0;
      } else {
        setAvlStock(prev => {
          let stock = prev ? prev : availableStock;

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

    if (prodID != null) {
      const updatedCart = bill?.products?.map(item => {
        if (item?.productId === prodID) {
          return {
            ...item,
            quantity: count,
            availableStock: avlStock,
          };
        }
        return item;
      });

      calculateTotalAmount({...bill, products: updatedCart});
      setAvlStock(null);
      setCount(0);
      setProdID(null);
    }
  };

  const calculateSize = (left, right) => {
    if (left && right) return 3;
    if (left || right) return 4;
    return 5;
  };

  const toggleLeftSidebar = () => {
    const newLeft = !leftSidebarVisible;
    const newSize = calculateSize(newLeft, rightSidebarVisible);

    dispatch(setSize(newSize));
    dispatch(setLeftSidebarVisible(newLeft));
  };

  const toggleRightSidebar = () => {
    setRightSidebarVisible(prev => {
      const newRight = !prev;
      const newSize = calculateSize(leftSidebarVisible, newRight);

      dispatch(setSize(newSize));

      return newRight;
    });
    setSelectedItems(true);
  };

  const handleDeleteItem = productId => {
    const tempItemQty = pdfDataMap.get(productId);

    const billProduct = bill.products.find(
      product => product.productId === productId,
    );

    const productItem = products.find(
      product => product.productId === productId,
    );

    if (billProduct && productItem) {
      if (tempItemQty == undefined) {
        updateQtyItem(productItem, 0, bill);
      } else {
        setProductId(productId);
        setIsDeleteItem(true);
        removeItemRbRef.current.open();

        if (!isAuthorized) {
          setPassword('');
        }
      }
    }
  };

  useEffect(() => {
    if (
      bill?.products?.length > 0 &&
      (isTablet() || Platform.OS === 'windows') &&
      isLandscape
    ) {
      if (!rightSidebarVisible) toggleRightSidebar();
    }
  }, [bill]);

  const ItemRow = ({item, onDelete}) => (
    <View style={styles.rowFront}>
      <Text style={[styles.itemCell, styles.fontstyle2]}>
        {item?.item}{' '}
        <Text style={styles.fontstyle}>X{formatNumber(item?.quantity)}</Text>
      </Text>
      <Text style={[styles.cell, styles.fontstyle2]}>
        {formatNumber(item?.retailRate)}
      </Text>

      <Text style={[styles.amountCell, styles.fontstyle2]}>
        {formatNumber(item?.retailRate * item?.quantity)}
      </Text>

      <TouchableOpacity onPress={() => onDelete(item.productId)}>
        <AntDesign name="delete" size={18} color="red" />
      </TouchableOpacity>
    </View>
  );

  const RenderItem = ({item}) => {
    const displayName =
      item.productName.length > getStyle('displayNameLength')
        ? item.productName.slice(0, getStyle('displayNameLength') ?? 9) + '...'
        : item.productName;

    const isSelected = bill?.products?.some(
      product => product.productId === item.productId,
    );
    let itemQty = bill?.products?.find(
      product => product.productId === item.productId,
    )?.quantity;

    let avlStockItem = bill?.products?.find(
      product => product.productId === item.productId,
    )?.availableStock;

    const disableDecrease = itemQty <= 1;
    const disableIncrease = avlStockItem == 0;

    let remaining = item?.receiptQuantity - item?.issuedQuantity;
    let stock = avlStock ? avlStock : avlStockItem;

    const savedBillQty = pdfDataMap.get(item.productId);

    return (
      <View
        style={[
          styles.cardContainer,
          item?.isQuantityManaged && remaining === 0 && itemQty == 0
            ? {opacity: 0.5}
            : null,
          getStyle('cardContainer'),
        ]}>
        <View
          style={[
            styles.card,
            {width: '100%'},
            isSelected && styles.cardSelected,
          ]}>
          {(Platform.OS === 'android' || Platform.OS === 'ios') &&
          !isTablet() &&
          isSelected ? (
            <TouchableOpacity
              onPress={() => {
                setNote(
                  bill?.products?.find(e => item?.productId === e?.productId)
                    ?.productNote,
                );
                setProductId(item?.productId);
                addNoteRBRef.current.open();
              }}
              style={[styles.checkView]}>
              <Icon
                name="clipboard-text-outline"
                color={theme.colors.surface}
                size={getStyle('iconSize')}
                type="MaterialCommunityIcons"
              />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            disabled={
              (savedBillQty !== undefined && itemQty > 0) ||
              (item?.isQuantityManaged && remaining === 0 && itemQty == 0)
            }
            onPress={() => handleToggleSelect(item)}
            style={[styles.imageView, getStyle('imageView')]}>
            {/* <Image source={{uri: item?.image}} style={styles.image} /> */}
            {item?.image ? (
              <Image
                source={{uri: item?.image}}
                style={[styless.fullWidthHeight]}
                resizeMode="stretch"
              />
            ) : (
              <View
                style={[
                  styless.centerAlign,
                  styles.image,
                  styless.fullWidthHeight,
                ]}>
                <ImgBack width={moderateScale(50)} height={moderateScale(50)} />
              </View>
            )}
          </TouchableOpacity>
          <Text
            disabled={
              (savedBillQty !== undefined && itemQty > 0) ||
              (item?.isQuantityManaged && remaining === 0 && itemQty == 0)
            }
            onPress={() => handleToggleSelect(item)}
            style={[
              styles.name,
              {width: '100%'},
              getStyle('displayNameStyle'),
            ]}>
            {displayName}
          </Text>
          {isSelected && (
            <View>
              {Platform.OS === 'windows' || isTablet() ? (
                <TouchableOpacity
                  onPress={() => {
                    setNote(
                      bill?.products?.find(
                        e => item?.productId === e?.productId,
                      )?.productNote,
                    );
                    setProductId(item?.productId);
                    addNoteRBRef.current.open();
                  }}
                  style={[
                    styles.checkView,
                    isTablet() || Platform.OS === 'windows'
                      ? {
                          bottom: moderateScale(95),
                        }
                      : null,
                    getStyle('checkOutline'),
                  ]}>
                  <Icon
                    name="clipboard-text-outline"
                    color={theme.colors.surface}
                    size={getStyle('iconSize')}
                    type="MaterialCommunityIcons"
                  />
                </TouchableOpacity>
              ) : null}

              {Platform.OS === 'windows' ? (
                <View style={[styles.counterContainer, styless.marginBXS]}>
                  {/* Decrease Button */}
                  <TouchableOpacity
                    style={[styles.counterButton, getStyle('counterButton')]}
                    onPress={() => {
                      const tempItemQty = pdfDataMap.get(item?.productId);
                      const billProduct = bill.products.find(
                        product => product.productId === item?.productId,
                      );
                      const productItem = products.find(
                        product => product.productId === item?.productId,
                      );

                      if (billProduct && productItem) {
                        if (tempItemQty == undefined || itemQty > tempItemQty) {
                          updateQtyItem(
                            productItem,
                            billProduct?.quantity - 1,
                            bill,
                          );
                        } else {
                          setProductId(item?.productId);
                          removeItemRbRef.current.open();
                          setIsDeleteItem(false);
                          if (!isAuthorized) {
                            setPassword('');
                          }
                        }
                      }
                    }}>
                    {itemQty === 1 ? (
                      <Icon
                        name="trash-can-outline"
                        type="MaterialCommunityIcons"
                        color={theme.colors.danger}
                        size={moderateScale(12)}
                      />
                    ) : (
                      <Icon
                        name="minus"
                        size={moderateScale(10)}
                        color={theme.colors.darkText}
                        type="MaterialCommunityIcons"
                      />
                    )}
                  </TouchableOpacity>

                  <TextInput
                    value={itemQty?.toString()}
                    onChangeText={val => {
                      // Allow only numbers greater than 0 and not more than stock
                      if (
                        /^\d+$/.test(val) &&
                        Number(val) <= avlStockItem + itemQty &&
                        (savedBillQty == undefined ||
                          Number(val) >= savedBillQty)
                      ) {
                        updateQuantityInput(val, item?.productId);
                      } else if (val === '') {
                        updateQuantityInput('', item?.productId); // allow clearing for now
                      }
                    }}
                    style={[
                      styles.qtyInput,
                      {color: theme.colors.darkText},
                      styless.normalSmall,
                      getStyle('qtyInput'),
                    ]}
                    keyboardType="numeric"
                    onBlur={() => {
                      if (itemQty === '' || itemQty === 0) {
                        updateQuantityInput(
                          savedBillQty?.toString() ?? '1',
                          item?.productId,
                        );
                      }
                    }}
                  />

                  {/* Increase Button */}
                  <TouchableOpacity
                    style={[
                      styles.counterButton,
                      getStyle('counterButton'),
                      disableIncrease && styles.disabledButton,
                    ]}
                    disabled={disableIncrease}
                    onPress={() => {
                      const billProduct = bill.products.find(
                        product => product.productId === item?.productId,
                      );

                      const productItem = products.find(
                        product => product.productId === item?.productId,
                      );

                      if (billProduct && productItem) {
                        updateQtyItem(
                          productItem,
                          billProduct?.quantity + 1,
                          bill,
                        );
                      }
                    }}
                    onLongPress={() =>
                      startContinuousChange(item.productId, 'increase')
                    }
                    onPressOut={() => stopContinuousChange(item.productId)}
                    delayLongPress={250}>
                    <Icon
                      name="plus"
                      size={moderateScale(10)}
                      color={
                        disableIncrease
                          ? theme.colors.placeholder
                          : theme.colors.darkText
                      }
                      type="FontAwesome6"
                    />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={[styles.counterContainer, styless.marginBXS]}>
                  <Pressable
                    style={[styles.counterButton, getStyle('counterButton')]}
                    onPressIn={() => {
                      const tempItemQty = pdfDataMap.get(item?.productId);
                      if (tempItemQty == undefined || itemQty > tempItemQty) {
                        startDecrement(item, avlStockItem, itemQty);
                      } else {
                        setProductId(item?.productId);
                        removeItemRbRef.current.open();
                        setIsDeleteItem(false);

                        if (!isAuthorized) {
                          setPassword('');
                        }
                      }
                    }}
                    onPressOut={() => stopIncDec(item)} // Ensure interval stops when released
                    onPressLeave={() => stopIncDec(item)}>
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
                        size={moderateScale(10)}
                        color={theme.colors.darkText}
                        type={'MaterialCommunityIcons'}
                      />
                    )}
                  </Pressable>

                  <TextInput
                    value={
                      count && prodID === item?.productId
                        ? count?.toString()
                        : itemQty?.toString()
                    }
                    onChangeText={val => {
                      // Allow only numbers greater than 0 and not more than stock
                      if (
                        /^\d+$/.test(val) &&
                        Number(val) <= avlStockItem + itemQty &&
                        (savedBillQty == undefined ||
                          Number(val) >= savedBillQty)
                      ) {
                        updateQuantityInput(val, item?.productId);
                      } else if (val === '') {
                        updateQuantityInput('', item?.productId); // allow clearing for now
                      }
                    }}
                    style={[
                      styles.qtyInput,
                      {color: theme.colors.darkText},
                      styless.normalSmall,
                      getStyle('qtyInput'),
                    ]}
                    keyboardType="numeric"
                    onBlur={() => {
                      if (itemQty === '' || itemQty === 0) {
                        updateQuantityInput(
                          savedBillQty?.toString() ?? '1',
                          item?.productId,
                        );
                      }
                    }}
                  />

                  <Pressable
                    style={[styles.counterButton, getStyle('counterButton')]}
                    onPressIn={() => {
                      if (!stock) {
                      } else {
                        startIncrement(item, avlStockItem, itemQty);
                      }
                    }}
                    onPressOut={() => stopIncDec(item)} // Ensure interval stops when released
                    onPressLeave={() => stopIncDec(item)} // Additional safeguard for accidental releases
                  >
                    <Icon
                      name={'plus'}
                      size={moderateScale(10)}
                      color={
                        avlStockItem <= 0
                          ? theme.colors.placeholder
                          : theme.colors.darkText
                      }
                      type={'FontAwesome6'}
                    />
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  const removeBill = save => {
    let updatedBills = customerBills?.filter(e => e?.tableId !== bill?.tableId);

    dispatch(setCustomerBill(updatedBills));
    const paramBill = {
      ...newItemTemplate,
      tableId: bill.tableId,
      tableName: bill.tableName,
    };

    setBill(paramBill);
    setCardOptn(PaymentMethodEnum.Cash);

    deletePopUp?.current?.close();
  };

  const sendNewBill = () => {
    // new bill

    navigationRef.navigate('ResTables', {
      bill: {...newItemTemplate, tableId: bill?.tableId},
    });
  };

  const onPressNavigate = prop => {
    if (prop === 'back') {
      setType('goBack');
    }

    if (bill?.products?.length) {
      const check = checkAreProductsMatching(bill);

      if (!check) {
        savePopUp.current.open();
        return;
      }
    }

    if (prop === 'back') {
      navigationRef?.navigate('HomeScreen');
    } else {
      sendNewBill();
    }
  };

  const saveNote = () => {
    addNoteRBRef?.current?.close();
    setBill(prevBill => ({
      ...prevBill,
      products: prevBill.products.map(p =>
        p.productId === productId
          ? {...p, productNote: note} // update note for matching product
          : p,
      ),
    }));
  };

  const saveBill = (paramBill = null, flag) => {
    const tempBill = paramBill ? paramBill : bill;

    let temp = customerBills?.length ? customerBills?.map(e => e) : [];

    //old found index in redux
    let oldBillIndex = customerBills?.findIndex(
      e => tempBill?.tableId === e?.tableId,
    );

    // old bill save

    if (oldBillIndex != -1) {
      //if found
      temp[oldBillIndex] = {...tempBill};
      dispatch(setCustomerBill(temp));
    } else {
      //if not found
      dispatch(setCustomerBill([...customerBills, tempBill]));
    }

    saveTableOrder(flag);
  };

  const openConfirmSheet = () => {
    setPaidAmount(formatNumber(netAmount));
    setDiscountInput(
      discountUnit == currency
        ? formatNumber(bill?.discount)
        : formatNumber(
            Number((grossAmount ? bill?.discount / grossAmount : 0) * 100),
          ),
    );

    setToggleCheckBox(false);
    confirmBillRbRef?.current?.open();
  };
  const handleAddCustomer = () => {
    // confirmBillRbRef.current.close();
    navigationRef.navigate('Customers', {
      bill: bill,
      pdfData: pdfData,
      from: 'QuickMenu',
      du: discountUnit,
    });
  };

  return (
    <View style={[styles.container]}>
      <BackButton
        title={t('QUICK_MENU')}
        onPress={() => onPressNavigate('back')}
        rightBtn={
          (isTablet() || Platform.OS === 'windows') && isLandscape
            ? null
            : 'view-grid-outline'
        }
        rightButtonPress={() => {
          sizeBottomSheet.current.open();
        }}
        extraBtn={
          checkAreProductsMatching(bill) ? 'trash-can-outline' : 'undo-variant'
        }
        extraBtnDisable={!bill?.products?.length > 0}
        onPressExtra={() => deletePopUp.current.open()}
        style={[
          styles.headerStyle,
          (isTablet() || Platform.OS === 'windows') && {
            maxHeight: height * 0.9,
          },
        ]}
        extraButtonStyle={{
          justifyContent:
            (isTablet() || Platform.OS === 'windows') && isLandscape
              ? 'flex-end'
              : 'space-between',
        }}
      />

      {(isTablet() || Platform.OS === 'windows') && isLandscape ? null : (
        <DropDown
          overFlow
          placeholder={
            selectedCategory ? selectedCategory?.name : t('CATEGORY')
          }
          customStyle={{width: '45%', marginBottom: moderateScale(0)}}
          onSelect={() => listRef.current.open()}
          rightIcon={true}
          iconColor={theme.colors.darkText}
          inputStyle={[
            styless.regularBold,
            {backgroundColor: theme.colors.surface},
          ]}
          inputViewStyle={[
            {
              marginTop: allProducts.length
                ? -moderateScale(10)
                : -moderateScale(20),
              marginBottom: moderateScale(0),
              backgroundColor: theme.colors.surface,
            },
          ]}
        />
      )}

      {/* LANDSCAPE MODE */}
      {(isTablet() || Platform.OS === 'windows') && isLandscape ? (
        <View
          style={{
            flexDirection: 'row',
            height: '100%',
            justifyContent: 'space-between',
          }}>
          {/* LEFT SIDEBAR */}
          <View
            style={{
              width: leftSidebarVisible ? '18%' : '2.5%',
              borderRightWidth: leftSidebarVisible ? moderateScale(1) : 0,
              borderColor: theme.colors.disable,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            {leftSidebarVisible && (
              <ScrollView
                style={{
                  marginTop: moderateScale(10),
                  paddingHorizontal: moderateScale(5),
                  marginBottom: moderateScale(70),
                }}
                showsVerticalScrollIndicator={true}>
                <List
                  categoryStyle={{
                    paddingBottom: moderateScale(3),
                    paddingTop: moderateScale(0),
                    paddingLeft: moderateScale(8),
                    paddingRight: moderateScale(0),
                    borderWidth: 0,
                    borderTopWidth: moderateScale(0),
                    borderRightWidth: moderateScale(0),
                    borderLeftWidth: moderateScale(0),
                    borderBottomWidth: moderateScale(0),
                  }}
                  data={[
                    ...(Platform.OS !== 'windows'
                      ? [{name: t('ALL_PRODUCTS')}]
                      : []),
                    ...(categories
                      ?.filter(e => e?.sellableProductCount > 0)
                      ?.map(e => ({
                        name: e?.categoryName,
                        id: e?.categoryId,
                      })) ?? []),
                  ]}
                  selected={selectedCategory}
                  onSelect={option => {
                    setSelectedCategory(option);
                  }}
                  onSearchChange={text => console.log('Searching for:', text)}
                />
              </ScrollView>
            )}

            <View>
              <TouchableOpacity
                onPress={toggleLeftSidebar}
                style={[styles.barStyle]}>
                <Octicons
                  size={moderateScale(13)}
                  name={leftSidebarVisible ? 'x' : 'three-bars'}
                  color={theme.colors.surface}
                />
              </TouchableOpacity>
            </View>
          </View>
          {isFocus && allProducts?.length ? (
            <FlatList
              data={allProducts}
              numColumns={size ? size : 3}
              key={size}
              renderItem={RenderItem}
              keyExtractor={(item, index) => index.toString()}
              style={[
                styles.list,
                {
                  paddingHorizontal: moderateScale(0),
                },
              ]}
              contentContainerStyle={{paddingBottom: moderateScale(100)}}
            />
          ) : null}

          {/* RIGHT SIDEBAR */}

          <View
            style={{
              width: rightSidebarVisible ? '28%' : '2.5%',
              borderLeftWidth: rightSidebarVisible ? moderateScale(1) : 0,
              borderColor: theme.colors.disable,
            }}>
            <View
              style={{
                alignItems: rightSidebarVisible ? 'flex-start' : 'flex-end',
              }}>
              <TouchableOpacity
                onPress={toggleRightSidebar}
                style={[styles.barStyle]}>
                <Octicons
                  size={moderateScale(13)}
                  name={rightSidebarVisible ? 'x' : 'three-bars'}
                  color={theme.colors.surface}
                />
              </TouchableOpacity>
            </View>

            {rightSidebarVisible && (
              <>
                {/* 1st Step */}
                {selectedItems ? (
                  <View
                    style={{
                      width: rightSidebarVisible && '90%',
                      marginTop: moderateScale(5),
                      alignSelf: 'center',
                      marginBottom: moderateScale(45),
                      flex: 1,
                      justifyContent: 'space-between',
                    }}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                      <View style={[styless.row, {height: moderateScale(45)}]}>
                        <Button
                          title={bill?.tableName}
                          style={[
                            styles.whiteBtn,
                            {
                              width: '45%',
                              height: '100%',
                              marginTop: moderateScale(0),
                              marginRight: moderateScale(5),
                              paddingHorizontal: moderateScale(10),
                              paddingVertical: 0,
                            },
                            userData.role === UserRoles.Waiter
                              ? {
                                  justifyContent: 'center',
                                }
                              : null,
                          ]}
                          textStyle={styles.btnText}
                          onPress={onPressNavigate}
                        />

                        {userData.role !== UserRoles.Waiter && print ? (
                          <View
                            style={[
                              styless.centerAlign,
                              {
                                flexDirection: 'row',
                                width: '50%',
                                height: '100%',
                              },
                            ]}>
                            <View
                              style={{
                                flex: 2,
                                height: '100%',
                                marginRight: moderateScale(2),
                                height: '100%',
                              }}>
                              <Button
                                iconColor={theme.colors.primary}
                                leftIcon={'takeoutdining'}
                                style={[
                                  styles.btnPrint2,
                                  {
                                    height: '100%',
                                  },
                                ]}
                                textStyle={[
                                  styless.btntxt,
                                  {
                                    fontFamily: theme.fonts.semiBold,
                                  },
                                ]}
                                onPress={() => {
                                  printPDF({
                                    invoiceData: pdfData,
                                    currency,
                                    invoiceSetup,
                                    printers,
                                    userData,
                                    t,
                                    pdfType: 'menu',
                                    reprint: true,
                                    printerType,
                                    dispatch,
                                  });
                                }}
                              />
                            </View>
                            <View
                              style={{
                                flex: 4,
                                height: '100%',
                                marginLeft: moderateScale(2),
                              }}>
                              <Button
                                iconColor={theme.colors.surface}
                                leftIcon={print ? 'printer-outline' : null}
                                style={[
                                  styles.btnPrint2,
                                  {
                                    backgroundColor: theme.colors.primary,
                                    height: '100%',
                                  },
                                ]}
                                textStyle={[
                                  styless.btntxt,
                                  {fontFamily: theme.fonts.semiBold},
                                ]}
                                onPress={() => {
                                  if (
                                    taxSettings?.taxEnabled &&
                                    taxSettings?.cardTaxEnabled
                                  ) {
                                    cardRbRef.current?.open();
                                  } else {
                                    printPDF({
                                      invoiceData: pdfData,
                                      currency,
                                      invoiceSetup,
                                      printers,
                                      userData,
                                      t,
                                      pdfType: 'customerReceipt',
                                      printerType,
                                      dispatch,
                                    });
                                  }
                                }}
                              />
                            </View>
                          </View>
                        ) : (
                          <Button
                            title={t('SAVE')}
                            style={[
                              styles.btnSave,
                              {
                                width: '50%',
                                marginTop: moderateScale(0),
                                marginBottom: moderateScale(0),
                                paddingVertical: moderateScale(5),
                              },
                            ]}
                            onPress={() => {
                              saveBill(bill);
                            }}
                            textStyle={[
                              styless.btntxt,
                              {fontFamily: theme.fonts.semiBold},
                            ]}
                          />
                        )}
                      </View>

                      <View style={styles.containers}>
                        {bill?.products?.length > 0 ? (
                          <View style={[styles.tableHeader]}>
                            <Text
                              style={[styles.itemHeaderCell, styles.fontstyle]}>
                              {t('ITEM')}
                            </Text>
                            <Text style={[styles.headerCell, styles.fontstyle]}>
                              {t('PRICE')}
                            </Text>
                            <Text
                              style={[
                                styles.amountHeaderCell,
                                styles.fontstyle,
                              ]}>
                              Amount
                            </Text>
                            <Text style={{width: 22}}></Text>
                          </View>
                        ) : null}
                        {isFocus && bill?.products?.length ? (
                          <FlatList
                            data={bill?.products}
                            scrollEnabled={false}
                            keyExtractor={item => item?.productId}
                            renderItem={({item}) => (
                              <ItemRow
                                item={item}
                                onDelete={handleDeleteItem}
                              />
                            )}
                            ItemSeparatorComponent={() => (
                              <View style={styles.separator} />
                            )}
                            ListFooterComponent={() => (
                              <View style={styles.separator} />
                            )}
                            ListEmptyComponent={
                              <View
                                style={{
                                  flex: 1,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  alignSelf: 'center',
                                  marginTop: moderateScale(80),
                                }}>
                                <Ionicons
                                  color={'#A2A5AF'}
                                  size={moderateScale(30)}
                                  name={'cart-outline'}
                                />
                                <Text style={styles.emptyStyle}>
                                  No Items Added Yet
                                </Text>
                              </View>
                            }
                          />
                        ) : null}
                      </View>
                    </ScrollView>

                    {userData.role !== UserRoles.Waiter &&
                    bill?.products?.length > 0 ? (
                      <View>
                        <Button
                          title={t('GENERATE_BILL')}
                          onPress={() => setSelectedItems(false)}
                        />
                      </View>
                    ) : null}
                  </View>
                ) : (
                  // 2nd Step

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={{
                      width: rightSidebarVisible && '90%',
                      marginTop: moderateScale(5),
                      marginBottom: moderateScale(40),
                      alignSelf: 'center',
                    }}>
                    <ProductInputs
                      type="bill"
                      customer={
                        bill?.customerName
                          ? bill?.customerName
                          : t('WALK_IN_CUSTOMER')
                      }
                      addCustomer={handleAddCustomer}
                      emptyCutomerTitle={true}
                      addCustomerButtonStyle={{
                        height: moderateScale(40),
                        paddingVertical: moderateScale(0),
                        width: '22%',
                      }}
                      customerButtonStyle={{
                        width: '75%',
                        height: moderateScale(40),
                        paddingVertical: moderateScale(0),
                      }}
                      tax={`${t('TAX')} ${currency} ${formatNumber(
                        taxAmount,
                      )} ${
                        bill?.taxRate
                          ? `(${
                              cardOptn === PaymentMethodEnum.Card
                                ? taxSettings?.cardTaxRate
                                : bill?.taxRate
                            }%)`
                          : ''
                      }`}
                      setValue3={item => {
                        setCardOptn(item.id);
                      }}
                      value3={selectedPaymentOption}
                      value={discountInput}
                      setValue={onChangeBillDiscount}
                      error={discountError}
                      value2={paidAmount}
                      setValue2={val => {
                        if (val === '' && Platform.OS !== 'windows') {
                          setPaidAmount('0');
                        } else if (
                          val?.substring(0, 1) === '0' &&
                          Platform.OS !== 'windows'
                        ) {
                          setPaidAmount(val?.substring(1, 2));
                        } else {
                          setPaidAmount(val);
                        }
                      }}
                      title={`${t('TOTAL')} ${currency} ${formatNumber(
                        netAmount,
                      )}`}
                      reference={confirmBillRbRef}
                      onSubmit={generateBill}
                      total={netAmount}
                      bottomText={
                        bill?.walkIn == true &&
                        netAmount >
                          convertToNumberForm(paidAmount ? paidAmount : 0)
                          ? ``
                          : `${t('DIFFERENCE_DUE')}:`
                      }
                      disableSubmitBtn={
                        (bill?.walkIn == true &&
                          netAmount >
                            convertToNumberForm(paidAmount ? paidAmount : 0)) ||
                        bill?.products?.length === 0
                      }
                      highlightColor={
                        netAmount <=
                        convertToNumberForm(paidAmount ? paidAmount : 0)
                          ? theme.colors.success
                          : theme.colors.danger
                      }
                      bottomHighlightTxt={
                        bill?.walkIn == true &&
                        netAmount >
                          convertToNumberForm(paidAmount ? paidAmount : 0)
                          ? t('PLEASE_ADD_CUSTOMER')
                          : `${currency} ${formatNumber(
                              netAmount -
                                convertToNumberForm(
                                  paidAmount ? paidAmount : 0,
                                ),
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
                        netAmount <
                          convertToNumberForm(paidAmount ? paidAmount : 0)
                          ? true
                          : false
                      }
                      bill={bill}
                      setValue4={text => {
                        setBill({...bill, customerName: text});
                      }}
                      value4={bill?.customerName}
                      unit={discountUnit}
                      onPressUnit={onPressDiscountUnit}
                      onBtn1Press={() => setSelectedItems(true)}
                      totalStyle={{
                        marginTop: moderateScale(0),
                        paddingVertical: moderateScale(5),
                      }}
                      btnStyle1={{width: '40%'}}
                      btnStyle={{width: '56%'}}
                      labelMargin={{marginBottom: moderateScale(0)}}
                    />
                  </ScrollView>
                )}
              </>
            )}
          </View>
        </View>
      ) : (
        // PORTRAIT MODE
        <>
          {allProducts?.length ? (
            <FlatList
              data={allProducts}
              numColumns={size ? size : 3}
              key={size}
              renderItem={RenderItem}
              keyExtractor={(item, index) => index.toString()}
              style={styles.list}
            />
          ) : (
            <View
              style={{
                height: height * 0.6,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {searchLoader ? (
                <ActivityIndicator
                  size={'small'}
                  color={theme.colors.primary}
                />
              ) : (
                <View style={{marginTop: -moderateScale(30)}}>
                  <NoDataComp />
                </View>
              )}
            </View>
          )}
        </>
      )}

      {(isTablet() || Platform.OS === 'windows') && isLandscape ? null : (
        <View style={[styles.footerView]}>
          <View
            style={[
              styless.centerAlign,
              {width: userData.role === UserRoles.Waiter ? '100%' : '45%'},
            ]}>
            <Button
              title={bill?.tableName}
              style={[
                styles.whiteBtn,
                styless.paddingLS,
                {paddingVertical: moderateScale(5)},
                userData.role === UserRoles.Waiter && {
                  justifyContent: 'center',
                },
              ]}
              textStyle={styles.btnText}
              onPress={onPressNavigate}
            />

            {userData.role !== UserRoles.Waiter && print ? (
              <View
                style={[
                  styless.centerAlign,
                  {flexDirection: 'row', width: '85%'},
                ]}>
                <View style={{flex: 2, marginRight: moderateScale(2)}}>
                  <Button
                    iconColor={theme.colors.primary}
                    leftIcon={'takeoutdining'}
                    style={[styles.btnPrint]}
                    textStyle={[
                      styless.btntxt,
                      {fontFamily: theme.fonts.semiBold},
                    ]}
                    onPress={() => {
                      printPDF({
                        invoiceData: pdfData,
                        currency,
                        invoiceSetup,
                        printers,
                        userData,
                        t,
                        pdfType: 'menu',
                        reprint: true,
                        printerType,
                        dispatch,
                      });
                    }}
                  />
                </View>
                <View style={{flex: 4, marginLeft: moderateScale(2)}}>
                  <Button
                    iconColor={theme.colors.surface}
                    leftIcon={'printer-outline'}
                    style={[
                      styles.btnPrint,
                      {
                        backgroundColor: theme.colors.primary,
                      },
                    ]}
                    textStyle={[
                      styless.btntxt,
                      {fontFamily: theme.fonts.semiBold},
                    ]}
                    onPress={() => {
                      if (
                        taxSettings?.taxEnabled &&
                        taxSettings?.cardTaxEnabled
                      ) {
                        cardRbRef.current?.open();
                      } else {
                        printPDF({
                          invoiceData: pdfData,
                          currency,
                          invoiceSetup,
                          printers,
                          userData,
                          t,
                          pdfType: 'customerReceipt',
                          printerType,
                          dispatch,
                        });
                      }
                    }}
                  />
                </View>
              </View>
            ) : (
              <Button
                title={t('SAVE')}
                disable={
                  bill?.products?.length === 0 ||
                  (print && userData.role === UserRoles.Waiter)
                }
                iconColor={theme.colors.surface}
                style={[styles.btnSave, {paddingVertical: moderateScale(5)}]}
                textStyle={[styless.btntxt, {fontFamily: theme.fonts.semiBold}]}
                onPress={() => {
                  saveBill(bill);
                }}
              />
            )}
          </View>

          {userData.role !== UserRoles.Waiter ? (
            <View
              style={{
                width: langDir === 'rtl' ? '50%' : '55%',
                marginLeft: -moderateScale(10),
                marginRight: moderateScale(10),
              }}>
              <TouchableOpacity
                disabled={!bill?.products?.length}
                style={[
                  styles.billView,
                  !bill?.products?.length && {
                    backgroundColor: theme.colors.inputBack,
                  },
                ]}
                onPress={openConfirmSheet}>
                <View style={styles.createView}>
                  <Text style={[styless.normalBold]}>
                    {t('TOTAL')} {currency} {formatNumber(netAmount)}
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
          ) : null}
        </View>
      )}
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />

      <CustomRBSheet
        rbsheetRef={listRef}
        onClose={() => {}}
        height={moderateScale(450)}>
        <List
          search
          title={`${t('SELECT')} ${t('CATEGORY')}`}
          data={[
            {name: t('ALL_PRODUCTS')},
            ...categories
              ?.filter(e => e?.sellableProductCount > 0)
              ?.map(e => ({
                name: e?.categoryName,
                id: e?.categoryId,
              })),
          ]}
          selected={selectedCategory}
          onSelect={option => {
            listRef?.current?.close();
            setSelectedCategory(option);
          }}
          onSearchChange={text => console.log('Searching for:', text)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={sizeBottomSheet}
        height={
          (isTablet() || Platform.OS === 'windows') && !isLandscape
            ? moderateScale(230)
            : moderateScale(200)
        }>
        <List
          data={sizeOptions}
          selected={selectedOption}
          onSelect={option => {
            setSelectedOption(option);
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={() => {
          if (Platform.OS !== 'windows' && !(isTablet() && isLandscape)) {
            setDiscountInput('0');
            setDiscountError('');
            setPaidAmount('');
            setBill({
              ...bill,
              discount: bill?.discount,
              netAmount: bill?.total,
            });
          }
        }}
        closeOnDrag={false}
        rbsheetRef={confirmBillRbRef}
        height={moderateScale(550)}>
        <ProductInputs
          type="bill"
          customer={
            bill?.customerName
              ? bill?.customerName?.length > 13
                ? `${bill.customerName?.substring(0, 14)}...`
                : bill.customerName
              : t('WALK_IN_CUSTOMER')
          }
          addCustomer={handleAddCustomer}
          tax={`${t('TAX')} ${currency} ${formatNumber(taxAmount)} ${
            bill?.taxRate
              ? `(${
                  cardOptn === PaymentMethodEnum.Card
                    ? taxSettings?.cardTaxRate
                    : bill?.taxRate
                }%)`
              : ''
          }`}
          setValue3={item => {
            setCardOptn(item.id);
          }}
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
              : `${currency} ${formatNumber(
                  netAmount - convertToNumberForm(paidAmount ? paidAmount : 0),
                )
                  ?.toString()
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
          bill={bill}
          setValue4={text => {
            setBill({...bill, customerName: text});
          }}
          value4={bill?.customerName}
          unit={discountUnit}
          onPressUnit={onPressDiscountUnit}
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
            savePopUp?.current.close();

            saveBill(bill, 'send');
          }}
          btns={true}
          greyBorder={true}
          onBtn1Press={() => {
            savePopUp?.current.close();
            if (type === 'goBack') {
              navigationRef?.navigate('HomeScreen');
            } else {
              sendNewBill();
            }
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
          title={t('PRODUCT_NOTE')}
          input={t('NOTE')}
          onPress={() => {
            saveNote();
            addNoteRBRef?.current?.close();
          }}
          value={note}
          setValue={setNote}
          btnTitle1={t('SAVE')}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={() => {
          setMade(false);
          setMadeReason('');
        }}
        scroll={false}
        rbsheetRef={deletePopUp}
        height={
          !isAuthorized
            ? moderateScale(400)
            : !made
            ? moderateScale(250)
            : moderateScale(300)
        }>
        {checkAreProductsMatching(bill) ? (
          !isAuthorized ? (
            <PopUp
              onBtn1Press={() => deletePopUp.current.close()}
              onBtn2Press={() => checkMasterPassword()}
              btnTitle2={t('VERIFY')}
              title={t('DELETE_BILL')}
              btns={true}
              input={t('MASTER_PASSWORD')}
              text={t('QUICK_MENU_DELETE_BILL_CONFIRM')}
              value={password}
              setValue={setPassword}
              disable={password == '' || password == null}
            />
          ) : !made ? (
            <PopUp
              onBtn1Press={() => setMade(true)}
              onBtn2Press={() => discardBill()}
              btnTitle1={t('MADE')}
              btnTitle2={t('UNMADE')}
              title={t('DELETE_BILL')}
              btns={true}
              text={t('REMOVE_ITEM_STATUS')}
            />
          ) : (
            <ProductInputs
              type="quickmenuremove"
              reference={deletePopUp}
              onSubmit={() => discardBill()}
              value={madeReason}
              setValue={setMadeReason}
            />
          )
        ) : (
          <PopUp
            title={t('REVERT_CHANGES')}
            text={t('REVERT_BILL_CONFIRM')}
            btns={true}
            onBtn2Press={discardBill}
            btnTitle2={t('REVERT')}
            onBtn1Press={() => deletePopUp?.current.close()}
            greyBorder={true}
          />
        )}
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={removeItemRbRef}
        scroll={false}
        onClose={() => {
          setMade(false);
          setProductId(null);
          setMadeReason('');
          setIsDeleteItem(false);
        }}
        height={made ? moderateScale(500) : moderateScale(250)}>
        {!isAuthorized ? (
          <PopUp
            onBtn1Press={() => removeItemRbRef.current.close()}
            onBtn2Press={() => {
              checkMasterPassword();
            }}
            btnTitle2={t('VERIFY')}
            title={t('REMOVE_ITEM')}
            btns={true}
            input={t('MASTER_PASSWORD')}
            text=""
            value={password}
            setValue={setPassword}
            disable={password == '' || password == null}
          />
        ) : !made ? (
          <PopUp
            onBtn1Press={() => {
              setMade(true);
            }}
            onBtn2Press={() => {
              if (productId) {
                const billProduct = bill?.products?.find(
                  product => product.productId === productId,
                );

                const productItem = products.find(
                  product => product.productId === productId,
                );

                if (billProduct && productItem) {
                  updateQtyItem(
                    productItem,
                    isDeleteItem ? 0 : billProduct?.quantity - 1,
                    bill,
                  );

                  removeItemRbRef.current.close();
                }
              }
            }}
            btnTitle1={t('MADE')}
            btnTitle2={t('UNMADE')}
            title={t('REMOVE_ITEM')}
            btns={true}
            text={t('REMOVE_ITEM_STATUS')}
          />
        ) : (
          <ProductInputs
            type="quickmenuremove"
            reference={removeItemRbRef}
            onSubmit={() => {
              discardMadeItem();
            }}
            value={madeReason}
            setValue={setMadeReason}
          />
        )}
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={cardRbRef}
        height={
          Math.min(CardOptions.length * heightPerOption, moderateScale(450)) +
          100
        }>
        <List
          data={CardOptions}
          title={t('PAYMENT_MODE')}
          selected={cardOptn}
          onSelect={val => {
            const cardTaxAmount =
              (taxSettings.cardTaxRate * pdfData?.grossAmount) / 100;
            const roundedCardTaxAmount = taxSettings?.roundTaxAmount
              ? roundToWholeNumber(cardTaxAmount)
              : cardTaxAmount;
            printPDF({
              invoiceData: {
                ...pdfData,
                taxAppliedRate:
                  val?.id === PaymentMethodEnum.Card
                    ? taxSettings.cardTaxRate
                    : pdfData?.taxAppliedRate,
                taxAmount:
                  val?.id === PaymentMethodEnum.Card
                    ? roundedCardTaxAmount
                    : pdfData?.taxAmount,
                netAmount:
                  val?.id === PaymentMethodEnum.Card
                    ? pdfData.grossAmount + roundedCardTaxAmount
                    : pdfData?.netAmount,
                paymentMethodId: val?.id,
              },
              currency,
              invoiceSetup,
              printers,
              userData,
              t,
              pdfType: 'customerReceipt',
              printerType,
              dispatch,
            });

            setCardOptn(val);
            cardRbRef.current.close();
          }}
        />
      </CustomRBSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    justifyContent: 'space-between',
    height: height,
  },

  btnSave: {
    marginTop: verticalScale(5),
    paddingVertical: verticalScale(5),
    width: '85%',
    marginBottom: moderateScale(10),
  },

  btnPrint: {
    marginTop: verticalScale(5),
    paddingVertical: verticalScale(9),
    width: '100%',
    marginBottom: moderateScale(10),
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  btnPrint2: {
    marginTop: verticalScale(0),
    paddingVertical: verticalScale(5),
    width: '100%',
    marginBottom: moderateScale(10),
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  qtyInput: {
    textAlign: 'center',
    borderRadius: moderateScale(5),
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 0,
    marginHorizontal: moderateScale(5),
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
    paddingHorizontal: moderateScale(5),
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
    backgroundColor: theme.colors.surface,
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: moderateScale(60),
    height: moderateScale(60),
    paddingHorizontal: 0,
    overflow: 'hidden',
    alignItems: 'center',
  },
  checkView: {
    backgroundColor: theme.colors.primary,
    padding: moderateScale(5),
    borderRadius: moderateScale(100),
    alignSelf: 'flex-end',
    position: 'absolute',
    zIndex: 1000,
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

  barStyle: {
    backgroundColor: '#A68AE4',
    padding: moderateScale(3),
  },
  emptyStyle: {
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.medium,
    color: theme.colors.darkGrey,
  },

  containers: {
    // margin: 10,
    marginVertical: moderateScale(10),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(5),
  },
  header: {
    borderBottomWidth: 1,
    borderTopWidth: 1,
    borderBottomColor: '#DDE1E6',
    borderTopColor: '#DDE1E6',
    backgroundColor: '#ECEDF1',
  },

  separator: {
    height: 1,
    backgroundColor: theme.colors.border,
    width: '100%',
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#ECEDF1',
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(5),
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    borderTopWidth: 0.8,
    borderTopColor: '#ccc',
  },
  itemHeaderCell: {
    flex: 2.4,
    textAlign: 'left',
    // backgroundColor:'red'
    // paddingLeft: 5,
  },
  headerCell: {
    flex: 1.9,
    textAlign: 'center',
    // backgroundColor:'blue'
  },
  amountHeaderCell: {
    flex: 1.9,
    textAlign: 'center',
    // backgroundColor:'pink'
  },
  fontstyle: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.darkText,
    fontSize: theme.fontSizes.small,
  },
  fontstyle2: {
    fontFamily: theme.fonts.regular,
    color: theme.colors.darkText,
    fontSize: theme.fontSizes.small,
  },

  cell: {
    flex: 1.9,
    textAlign: 'center',
  },

  amountCell: {
    flex: 1.9,
    textAlign: 'center',
  },
  itemCell: {
    flex: 2.4,
  },

  rowFront: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    // borderBottomColor: theme.colors.border,
    // borderBottomWidth: 1,
    paddingVertical: moderateScale(5),
    alignItems: 'center',
    paddingHorizontal: moderateScale(5),
  },
});

export default QuickMenu;
