import {useIsFocused} from '@react-navigation/native';
import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Alert,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import EditProductComp from '../../../components/EditProduct';
import Icon from '../../../components/Icon';
import ImgUpload from '../../../components/ImgUpload';
import List from '../../../components/list';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import Wrapper from '../../../components/wrapper';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {UserRoles} from '../../../helper/enums';
import {addUniqueProducts, formatNumber} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setBillStore, setSelectedBill} from '../../../store/Orders';
import {
  addStock,
  deleteProduct,
  getAllCategories,
  removeStock,
  setEditedValues,
  setIsEditing,
  setTotalProducts,
  updateProduct,
} from '../../../store/Products';
import {
  checkCameraPermission,
  convertToBase64,
  convertToNumberForm,
  copyToClipboard,
  fbrCharges,
} from '../../../config/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Product = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const billStore = useAppSelector(state => state.Orders.billStore);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const isEditing = useAppSelector(state => state?.Products.isEditing);
  const {taxSettings} = useAppSelector(state => state.Customers);
  const {categories, totalProducts} = useAppSelector(state => state.Products);

  const isFocus = useIsFocused();
  const taxRbRef = useRef();
  const editRbRef = useRef();
  const popUpRbRef = useRef();
  const deleteRbRef = useRef();
  const editProdRef = useRef();
  const prodEditRef = useRef();
  const optionsRbRef = useRef();
  const addStockRbRef = useRef();
  const prodDescRBRef = useRef();
  const prodCateRBRef = useRef();
  const removeStockRbRef = useRef();

  const heightPerOption = moderateScale(120);

  const notStaff =
    userData.role === UserRoles.SuperUser ||
    userData.role === UserRoles.Manager;
  const isCashier = userData.role === UserRoles.Cashier;
  const productFromStock = route?.params?.productFromStock;
  const setUpdatedProduct = route?.params?.setUpdatedProduct;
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

  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );
  const [error, setError] = useState('');
  const [product, setProduct] = useState(productFromStock);
  const [selectedOption, setSelectedOption] = useState('');
  const [options, setOptions] = useState([]);
  const [updatedDate, setUpdatedDate] = useState(product?.lastStockUpdateDate);
  const [popUpType, setPopUpType] = useState(null);
  const [image, setImage] = useState(null);
  const [productQty, setProductQty] = useState(null);
  const [prodCategory, setProdCategory] = useState('');
  const [categoryName, setcategoryName] = useState(
    categories?.find(elem => elem?.categoryId === product?.categoryId)
      ?.categoryName ?? null,
  );

  const [prodDesc, setProdDesc] = useState('');
  const [taxPercent, setTaxPercent] = useState(
    taxSettings?.perProductTaxEnabled
      ? product?.taxRate?.toString()
      : taxSettings?.taxRate?.toString(),
  );
  const [removeReason, setRemoveReason] = useState(t('DAMAGED'));
  const [editType, setEditType] = useState(null);
  const [height, setHeight] = useState(moderateScale(520));
  const [availableStock, setAvailableStock] = useState(
    product?.receiptQuantity - product?.issuedQuantity,
  );
  const [salePrice, setSalePrice] = useState(+product?.retailRate);
  const [buyPrice, setBuyPrice] = useState(+product?.purchaseRate);

  useEffect(() => {
    setAvailableStock(product?.receiptQuantity - product?.issuedQuantity);
    setUpdatedProduct({...product});
    if (Platform.OS === 'windows') {
      let cat = categories?.find(
        elem => elem?.categoryId === product?.categoryId,
      )?.categoryName;
      setcategoryName(cat);
      setAvailableStock(product?.receiptQuantity - product?.issuedQuantity);
    }
  }, [product]);

  useEffect(() => {
    if (isFocus && isEditing) {
      editProdRef?.current?.open();
      dispatch(setIsEditing(false));
    }
  }, [isFocus]);

  const handleAddStock = () => {
    if (convertToNumberForm(productQty) <= 0) return;

    addStockRbRef.current.close();

    const form = {
      productId: product?.productId,
      receiptQuantity: convertToNumberForm(productQty),
      retailRate: salePrice ? convertToNumberForm(salePrice) : null,
      purchaseRate: buyPrice
        ? convertToNumberForm(buyPrice) / convertToNumberForm(productQty)
        : null,
    };
    dispatch(addStock(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setProduct({
          ...product,
          receiptQuantity:
            product?.receiptQuantity + convertToNumberForm(productQty),
          retailRate: salePrice ? convertToNumberForm(salePrice) : 0,
          purchaseRate: buyPrice
            ? convertToNumberForm(buyPrice) / convertToNumberForm(productQty)
            : 0,
        });
        setProductQty(null);
        setPopUpType('update');
        setUpdatedDate(new Date());
        popUpRbRef.current.open();
      }
    });
  };

  const handleRemoveStock = () => {
    if (convertToNumberForm(productQty) > availableStock) {
      Alert.alert("Product Quantity can't be greater than Available Stock");
      return;
    }
    removeStockRbRef.current.close();

    const form = {
      productId: product?.productId,
      issuedQuantity: convertToNumberForm(productQty),
      rate: 0,
      remarks: removeReason,
    };

    dispatch(removeStock(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setProduct({
          ...product,
          issuedQuantity:
            product?.issuedQuantity + convertToNumberForm(productQty),
        });
        setProductQty(null);
        setPopUpType('updateR');
        setUpdatedDate(new Date());
        popUpRbRef.current.open();
      }
    });
  };
  const handleEditProduct = (values, isCategory) => {
    editProdRef?.current?.close();

    let form = {
      productId: product?.productId,
      categoryName: isCategory ? prodCategory : categoryName,
      ...values,
    };
    dispatch(updateProduct(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setPopUpType('edit');

        setProduct({...product, ...values});
        dispatch(setIsEditing(false));
        setTimeout(() => {
          prodEditRef?.current?.open();
        }, 300);
        if (isCategory) {
          dispatch(getAllCategories()).then(res => {
            if (res?.error?.message !== 'Rejected') {
              let arr = res?.payload?.body?.categories;
              let id = arr?.find(
                e =>
                  e?.categoryName?.toLowerCase() ===
                  prodCategory?.toLowerCase(),
              )?.categoryId;

              setProduct({...product, ...values, categoryId: id});
            }
          });
          setcategoryName(prodCategory);
        }
      }
    });
  };

  const handleDeleteProduct = async () => {
    deleteRbRef.current.close();

    const form = {
      productId: product?.productId,
    };

    dispatch(deleteProduct(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setUpdatedProduct({...product, deleteObject: true});

        dispatch(setTotalProducts(totalProducts - 1));
        Toast.show({
          type: 'success',
          text1: t('PRODUCT_DELETE_SUCCESS'),
        });

        navigation.goBack();
      }
    });
  };

  const navigateToScan = async (values, setFieldValue) => {
    if (hasCameraPermission === 'denied') {
      let check = await checkCameraPermission(dispatch, t);
      if (check) {
        navigationRef.navigate('ScanScreen', {
          from: 'Edit',
          setFieldValue: setFieldValue,
          product: values,
        });
      }
    } else {
      navigationRef.navigate('ScanScreen', {
        from: 'Edit',
        setFieldValue: setFieldValue,
        product: values,
      });
    }
  };

  const clearRemoveForm = () => {
    setSalePrice(product?.retailRate?.toString());
    setRemoveReason('');
    setProductQty(null);
  };

  const handleAddtoBill = () => {
    const temp = [];
    if (billStore?.length < 4) {
      temp.push({name: t('ADD_TO_NEW_BILL'), id: null});
    }
    billStore?.map(e => {
      temp.push({
        name: `Bill#${e?.billNo}`,
        rightText: ` ${e?.customerName}`,
        id: e?.id,
      });
    });

    setOptions(temp);
    optionsRbRef.current.open();
  };

  const onSelect = item => {
    let temp = [...billStore];

    let selectedBill = temp?.find(bill => bill?.id == item?.id);
    let qty = 0;
    if (selectedBill) {
      qty = selectedBill?.products?.find(
        prod => product?.productId === prod?.productId,
      )?.quantity;
    }

    let temProduct = {
      productId: product?.productId,
      quantity: 1,
      retailRate: product.retailRate,
      originalPrice: product.retailRate,
      image: product.image,
      name: product.productName,
      availableStock:
        (product?.isQuantityManaged
          ? product?.receiptQuantity - product?.issuedQuantity
          : Number.MAX_SAFE_INTEGER) - 1,
      quantityType: product?.quantityType?.includes('Kg')
        ? '1 Kg'
        : product?.quantityType === 'Litre'
        ? '1 Ltr'
        : product?.quantityType,
      taxRate: null,
    };

    if (taxSettings?.taxEnabled && taxSettings?.perProductTaxEnabled) {
      temProduct = {
        ...temProduct,
        taxRate: product?.taxRate,
      };
    }
    let tempProducts = [temProduct];
    let tempBill;

    if (item?.id) {
      temp = temp?.map(e => {
        if (e?.id === item?.id) {
          const updatedArray = addUniqueProducts(
            tempProducts,
            [...e?.products],
            availableStock - qty,
          );
          let total = updatedArray.reduce((total, item) => {
            return total + item?.quantity * item?.retailRate;
          }, 0);

          tempBill = {
            ...e,
            products: updatedArray,
            total: total,
            netAmount: total - e?.discount,
          };

          return tempBill;
        } else return e;
      });
    } else {
      const maxId = billStore
        ? Math.max(...billStore?.map(item => item?.id), 0)
        : 0;
      const newId = maxId + 1;
      const formattedBillNo = newId < 10 ? `0${newId}` : `${newId}`;
      let total = tempProducts?.reduce((total, item) => {
        return total + item?.quantity * item?.retailRate;
      }, 0);

      tempBill = {
        ...newItemTemplate,
        id: maxId + 1,
        billNo: formattedBillNo,
        products: tempProducts,
        total: total,
        netAmount: total,
      };
      temp.push(tempBill);
    }

    dispatch(setBillStore(temp));
    dispatch(setSelectedBill(tempBill));

    optionsRbRef.current.close();
    navigationRef.navigate('BillGeneration', {from: 'Product'});
  };

  const IconButton = ({onPress, icon, type}) => {
    if (isCashier) {
      return null;
    }
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.smallBtn, styles.centerAlign]}>
        <Icon
          name={icon}
          type={type ? type : 'AntDesign'}
          size={moderateScale(16)}
          color={theme.colors.darkText}
        />
      </TouchableOpacity>
    );
  };

  const RenderData = () => {
    let code = product?.quickCode
      ? product?.quickCode
      : product?.productBarcode
      ? product?.productBarcode
      : t('NIL');

    return (
      <View style={[styles.paddingLM, styles.justifyBetween, {flex: 1}]}>
        <View style={[styles.flexColumn]}>
          <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
            <Text
              style={[
                styles.heading4,
                {
                  width: '80%',
                  paddingBottom: moderateScale(5),
                  fontSize: theme.fontSizes.medium,
                },
              ]}>
              {truncateString(product?.productName, 40)}
            </Text>

            <IconButton
              icon={'edit'}
              onPress={() => {
                dispatch(
                  setEditedValues({
                    productName: product?.productName,
                    sku: product?.sku ?? '',
                    productBarcode: product?.productBarcode ?? '',
                    quickCode: product?.quickCode ?? '',
                  }),
                );
                editProdRef?.current?.open();
              }}
            />
          </View>

          <View style={[styles.row, styles.justifyBetween]}>
            <Text style={[styles.normalBold, {color: theme.colors.greyText}]}>
              {t('SKU')}:
              <Text
                style={[styles.normalSmall, {color: theme.colors.greyText}]}>
                {' '}
                {product?.sku ?? '-'}
                {/* AQ2344556 */}
              </Text>
            </Text>
          </View>
        </View>
        {/* ========== BarCode =========== */}
        <View style={[styles.flexColumn]}>
          <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
            <Text style={[styles.regularBold, {color: theme.colors.greyText}]}>
              {product?.quickCode ? t('QUICK_CODE') : t('BARCODE')}:
            </Text>
            {code !== t('NIL') ? (
              <IconButton
                icon={'copy-outline'}
                type={'Ionicons'}
                onPress={() => {
                  copyToClipboard(code, t);
                }}
              />
            ) : null}
          </View>

          <View
            style={[styles.row, styles.justifyBetween, {alignItems: 'center'}]}>
            <Text
              style={[
                styles.text,
                {
                  color:
                    code === t('NIL')
                      ? theme.colors.lightTextClr
                      : theme.colors.greyText,
                },
              ]}>
              {code}
            </Text>

            {/* <IconButton icon={'plus'} onPress={() => {}} /> */}
          </View>
        </View>
      </View>
    );
  };

  const RenderCard = ({title, text, edit, onPress, width}) => {
    let val =
      edit && title !== t('TAX_PERCENTAGE')
        ? `${currency} ${formatNumber(text)}`
        : text;
    return (
      <View style={[styles.flexColumn, {width: width}]}>
        <Text style={[styles.regularBold, {color: theme.colors.darkGrey}]}>
          {title}
        </Text>
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.marginVXS,
            {justifyContent: 'space-between'},
          ]}>
          <Text style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
            {val}
          </Text>
          {edit && title !== t('FINAL_PRICE') ? (
            <IconButton icon={'edit'} onPress={onPress} />
          ) : null}
        </View>
      </View>
    );
  };

  const UpdateStock = () => {
    if (isCashier) {
      return;
    }
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          styles.marginTL,
          styles.marginBS,
        ]}>
        {userData?.role === UserRoles.Cashier ? (
          <View></View>
        ) : (
          <IconButton
            icon={'plus'}
            onPress={() => {
              setBuyPrice(formatNumber(product?.purchaseRate));
              setSalePrice(formatNumber(product?.retailRate));
              addStockRbRef.current.open();
            }}
          />
        )}

        <Text style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
          {t('UPDATE_STOCK')}
        </Text>

        {userData?.role === UserRoles.Staff ? (
          <View></View>
        ) : (
          <IconButton
            icon={'minus'}
            onPress={() => {
              setSalePrice(formatNumber(product?.retailRate));
              removeStockRbRef.current.open();
            }}
          />
        )}
      </View>
    );
  };

  useEffect(() => {
    const getItem = async () => {
      let form = await AsyncStorage.getItem('form');

      if (form) {
        form = JSON.parse(form);
        setProduct({...form});
        setImage(form?.image);
        await AsyncStorage.removeItem('form');
      }
    };
    if (isFocus && Platform.OS == 'windows') {
      getItem();
    }
  }, [isFocus]);

  const navigateToImgUpload = async () => {
    await AsyncStorage.setItem('form', JSON.stringify({...product}));
    navigationRef.navigate('UploadImage', {
      onSaveImage: async (image, form) => {
        setImage(image?.uri);

        let img;
        if (image?.uri?.startsWith('file:')) {
          img = image?.uri && (await convertToBase64(image?.uri));
        } else {
          img = image?.uri;
        }
        handleEditProduct({image: img});
      },
      productImage: product?.image,
      prodName: product?.productName,
      data: product,
    });
  };

  const onBuyPricePress = () => {
    setEditType('buy');
    setBuyPrice(formatNumber(product?.purchaseRate));
    editRbRef.current.open();
  };

  const onSalePricePress = () => {
    setEditType('sale');
    setSalePrice(formatNumber(product?.retailRate));
    editRbRef.current.open();
  };

  const [activeHeading, setActiveHeading] = useState(1);

  const handlePress = heading => {
    setActiveHeading(heading);
  };
  function truncateString(str, num) {
    if (str?.length) {
      if (str?.length <= num) {
        return str;
      }
      return str?.slice(0, num) + '...';
    }
  }

  return (
    <Wrapper>
      <BackButton
        title={t('PRODUCT')}
        rightBtn={notStaff ? 'trash-can-outline' : null}
        rightButtonPress={() => notStaff && deleteRbRef.current.open()}
        onPress={() => navigation.goBack()}
        style={{marginTop: moderateScale(10), paddingBottom: moderateScale(5)}}
      />
      {/*======== Product Details======== */}
      <View
        style={[
          styles.row,
          styles.marginBS,
          styles.centerAlign,
          {
            height: moderateScale(140),
            marginTop: -moderateScale(10),
          },
        ]}>
        <ImgUpload
          image={image ? image : product?.image}
          onPress={navigateToImgUpload}
          // hideUploadIcon={true}
        />
        <RenderData />
      </View>
      <View style={[styles.row, styles.justifyEvenly]}>
        <TouchableOpacity
          onPress={() => handlePress(1)}
          style={[
            styles.borderBottomText,
            {
              borderBottomColor:
                activeHeading === 1
                  ? theme.colors.primary
                  : theme.colors.border,
              paddingBottom: moderateScale(5),
            },
            Platform.OS == 'windows' && activeHeading === 1
              ? {borderColor: theme.colors.primary}
              : null,
          ]}>
          <Text
            style={[
              styles.regularBold,
              activeHeading === 1
                ? styles.activeHeading
                : {
                    color: theme?.colors.grey2,
                    fontFamily: theme.fonts.regular,
                  },
              {textAlign: 'center'},
            ]}>
            {t('PROD_INFO')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.borderBottomText,
            {
              borderBottomColor:
                activeHeading === 2
                  ? theme.colors.primary
                  : theme.colors.border,
              paddingBottom: moderateScale(5),
            },
            Platform.OS == 'windows' && activeHeading === 2
              ? {borderColor: theme.colors.primary}
              : null,
          ]}
          onPress={() => handlePress(2)}>
          <Text
            style={[
              styles.regularBold,
              activeHeading === 2
                ? styles.activeHeading
                : {
                    color: theme?.colors.grey2,
                    fontFamily: theme.fonts.regular,
                  },
              {textAlign: 'center'},
            ]}>
            {t('PROD_PRICE')}
          </Text>
        </TouchableOpacity>
      </View>
      {activeHeading === 2 ? (
        <View>
          <View
            style={[
              styles.row,
              styles.justifyBetween,
              styles.marginVXS,
              styles.marginBL,
            ]}>
            {userData?.role === UserRoles.Staff ? null : (
              <RenderCard
                title={t('BUY_PRICE')}
                text={product?.purchaseRate}
                onPress={onBuyPricePress}
                edit={product?.isQuantityManaged ? true : false}
                width={'46%'}
              />
            )}

            <RenderCard
              title={t('SELL_PRICE')}
              text={product?.retailRate}
              onPress={onSalePricePress}
              edit={true}
              width={'46%'}
            />
          </View>
          {taxSettings?.taxEnabled ? (
            <View style={[styles.row, styles.justifyBetween, {width: '100%'}]}>
              {userData?.role === UserRoles.Staff ? null : (
                <RenderCard
                  title={t('TAX_PERCENTAGE')}
                  text={`${
                    taxSettings?.perProductTaxEnabled
                      ? product?.taxRate
                      : taxSettings?.taxRate
                  } %`}
                  onPress={() => {
                    setTaxPercent(
                      taxSettings?.perProductTaxEnabled
                        ? product?.taxRate?.toString()
                        : taxSettings?.taxRate?.toString(),
                    );
                    taxRbRef.current.open();
                  }}
                  width={'46%'}
                  edit={taxSettings?.perProductTaxEnabled ? true : false}
                />
              )}

              {(() => {
                const taxRateUsed = taxSettings?.perProductTaxEnabled
                  ? product?.taxRate
                  : taxSettings?.taxRate ?? taxPercent;
                const base = Number(product?.retailRate) || 0;
                let finalPrice = base + (Number(taxRateUsed) * base) / 100;
                if (taxSettings?.taxEnabled && taxSettings?.roundTaxAmount) {
                  finalPrice = Math.round(finalPrice);
                }

                return (
                  <RenderCard
                    title={t('FINAL_PRICE')}
                    text={finalPrice}
                    onPress={onSalePricePress}
                    edit={true}
                    width={'46%'}
                  />
                );
              })()}
            </View>
          ) : null}
        </View>
      ) : (
        <View>
          <View style={styles.flexColumn}>
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.marginTS,
                {justifyContent: 'space-between'},
              ]}>
              <Text
                style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
                {t('CATEGORY')}
              </Text>
              <IconButton
                icon={'edit'}
                onPress={() => {
                  setProdCategory(categoryName);
                  prodCateRBRef?.current.open();
                }}
              />
            </View>
            <Text
              style={[
                styles.normalSmall,
                {
                  color: categoryName
                    ? theme.colors.darkGrey
                    : theme.colors.lightTextClr,
                },
              ]}>
              {categoryName ? categoryName : t('NO_CATEGORY')}
            </Text>
          </View>

          <View style={styles.flexColumn}>
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.marginVXS,
                {justifyContent: 'space-between'},
              ]}>
              <Text
                style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
                {t('PROD_DESC')}
              </Text>
              <IconButton
                icon={'edit'}
                onPress={() => {
                  setProdDesc(product?.productDescription);
                  prodDescRBRef?.current.open();
                }}
              />
            </View>
            <View style={{height: moderateScale(70)}}>
              <ScrollView>
                <Text
                  style={[
                    styles.normalSmall,
                    {
                      color: product?.productDescription
                        ? theme.colors.darkGrey
                        : theme.colors.lightTextClr,
                    },
                  ]}>
                  {truncateString(product?.productDescription, 80) ??
                    t('NO_DESCRIPTION')}
                </Text>
              </ScrollView>
            </View>
          </View>
        </View>
      )}

      {/* 
      <View style={[styles.horizontalLine, {marginBottom: 0}]} /> */}
      <Text style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
        {t('SALE_LAST_30_DAYS')}: {formatNumber(product?.lastMonthSale)}{' '}
        {product?.quantityType}
      </Text>
      {updatedDate ? (
        <Text
          style={[
            styles.normalSmall,
            styles.marginVXS,
            {color: theme.colors.darkGrey},
          ]}>
          {t('UPDATED_ON')}: {moment(updatedDate).format('DD-MMM-YYYY')}
        </Text>
      ) : null}
      {product?.isQuantityManaged && availableStock > 0 ? (
        <Text
          style={[
            styles.heading4,
            {
              width: '80%',
              fontSize: theme.fontSizes.medium,
            },
          ]}>
          {t('STOCK_AVAILABLE')}: {formatNumber(availableStock)}{' '}
          {product?.quantityType}
        </Text>
      ) : null}
      {product?.isSellable !== false &&
      userData?.role !== UserRoles?.StockManager ? (
        <Button
          title={
            product?.isQuantityManaged &&
            product?.receiptQuantity - product?.issuedQuantity === 0
              ? t('OUT_OF_STOCK')
              : t('ADD_TO_BILL')
          }
          onPress={handleAddtoBill}
          disable={
            product?.isQuantityManaged &&
            product?.receiptQuantity - product?.issuedQuantity === 0
          }
        />
      ) : null}
      <UpdateStock />
      <CustomRBSheet
        onClose={() => {
          setError('');
          setProductQty(null);
        }}
        rbsheetRef={addStockRbRef}
        height={moderateScale(380)}>
        <ProductInputs
          type="add"
          value={productQty}
          setValue={setProductQty}
          value2={buyPrice}
          setValue2={setBuyPrice}
          value3={salePrice}
          setValue3={val => {
            const check =
              convertToNumberForm(val) < product?.purchaseRate ||
              convertToNumberForm(val) < convertToNumberForm(buyPrice);
            if (userData?.role !== UserRoles?.Staff) {
              if (check) {
                setError(`Sell price should not be less than buy price.`);
              } else {
                setError('');
              }
            }
            setSalePrice(val);
          }}
          reference={addStockRbRef}
          onSubmit={handleAddStock}
          error={error}
          rightText={product?.quantityType?.split(' ')[0]}
        />
      </CustomRBSheet>
      <CustomRBSheet
        onClose={clearRemoveForm}
        rbsheetRef={removeStockRbRef}
        height={moderateScale(420)}>
        <ProductInputs
          type="remove"
          value={productQty}
          value3={removeReason}
          setValue={setProductQty}
          setValue3={setRemoveReason}
          onSubmit={handleRemoveStock}
          reference={removeStockRbRef}
          rightText={
            product?.quantityType?.includes('g') ? 'Kg' : product?.quantityType
          }
        />
      </CustomRBSheet>
      <CustomRBSheet
        onClose={() => {}}
        rbsheetRef={prodDescRBRef}
        height={moderateScale(350)}>
        <ProductInputs
          type="prodDesc"
          value={prodDesc}
          setValue={setProdDesc}
          onSubmit={() => {
            prodDescRBRef?.current?.close();
            handleEditProduct({
              productDescription: prodDesc,
            });
          }}
          reference={prodDescRBRef}
        />
      </CustomRBSheet>
      <CustomRBSheet
        scroll={false}
        onClose={() => {}}
        rbsheetRef={prodCateRBRef}
        height={moderateScale(400)}>
        <ProductInputs
          type="prodCategory"
          value={prodCategory}
          setValue={setProdCategory}
          onSubmit={() => {
            prodCateRBRef?.current.close();
            handleEditProduct(
              {
                categoryName: prodCategory,
              },
              true,
            );
          }}
          reference={prodCateRBRef}
        />
      </CustomRBSheet>
      <CustomRBSheet
        onClose={() => {}}
        rbsheetRef={taxRbRef}
        height={moderateScale(270)}>
        <ProductInputs
          type="tax"
          value={taxPercent}
          setValue={setTaxPercent}
          value2={formatNumber(
            product?.retailRate +
              (convertToNumberForm(taxPercent) * product?.retailRate) / 100,
          )}
          // value2={product?.retailRate && taxPercent? }
          onSubmit={() => {
            taxRbRef?.current.close();
            handleEditProduct({
              ...product,
              taxRate: convertToNumberForm(taxPercent),
            });
          }}
          reference={taxRbRef}
          // onBtn1Press={}
          btn2disable={product?.taxRate == taxPercent || taxPercent === ''}
        />
      </CustomRBSheet>
      <CustomRBSheet
        onClose={() => {
          setError('');
        }}
        rbsheetRef={editRbRef}
        height={moderateScale(250)}>
        {editType === 'sale' ? (
          <ProductInputs
            value={salePrice}
            setValue={val => {
              const check = convertToNumberForm(val) < product?.purchaseRate;
              if (userData?.role !== UserRoles?.Staff) {
                if (check) {
                  setError(`Sell price should not be less than buy price.`);
                } else {
                  setError('');
                }
              }
              setSalePrice(val);
            }}
            onSubmit={() => {
              editRbRef?.current?.close();
              handleEditProduct({
                retailRate: convertToNumberForm(salePrice),
              });
            }}
            type="edit"
            value2={
              taxSettings?.taxEnabled
                ? formatNumber(
                    convertToNumberForm(salePrice) +
                      (convertToNumberForm(taxPercent) *
                        convertToNumberForm(salePrice)) /
                        100,
                  )
                : null
            }
            error={error}
            reference={editRbRef}
            title={t('SELL_PRICE')}
          />
        ) : (
          <ProductInputs
            value={buyPrice}
            setValue={setBuyPrice}
            onSubmit={() => {
              editRbRef?.current?.close();
              handleEditProduct({
                purchaseRate: convertToNumberForm(buyPrice),
              });
            }}
            type="edit"
            reference={editRbRef}
          />
        )}
      </CustomRBSheet>
      <CustomRBSheet rbsheetRef={popUpRbRef} height={moderateScale(260)}>
        <PopUp
          onPress={() => popUpRbRef.current.close()}
          title={
            popUpType === 'update'
              ? t('STOCK_UPDATED')
              : popUpType === 'updateR'
              ? t('STOCK_REMOVED')
              : t('PRICE_UPDATED')
          }
          startText={
            popUpType?.includes('update')
              ? `${t('STOCK_FOR_PRODUCT')} `
              : `${
                  editType === 'buy'
                    ? t('BUY_PRICE_UPDATED_START')
                    : t('SALE_PRICE_UPDATED_START')
                } `
          }
          name={product?.productName}
          endText={
            popUpType?.includes('update')
              ? ` ${t('STOCK_UPDATED_DETAIL_QTY')} `
              : ` ${t('PRICE_UPDATED_DETAIL')} `
          }
          qtyText={`[${
            popUpType?.includes('update')
              ? `${t('NEW_QUANTITY_STOCK')} ${formatNumber(availableStock)} ${
                  product?.quantityType
                }`
              : `${t('NEW_PRICE_STOCK')} ${currency} ${
                  editType === 'sale'
                    ? formatNumber(product?.retailRate)
                    : formatNumber(product?.purchaseRate)
                }`
          }]`}
          finalText={
            popUpType?.includes('update')
              ? ` ${t('STOCK_UPDATED_DETAIL_END')}`
              : ` ${t('PRICE_UPDATED_DETAIL_END')}`
          }
        />
      </CustomRBSheet>
      <CustomRBSheet
        onClose={() => {
          setHeight(moderateScale(550));
        }}
        rbsheetRef={editProdRef}
        height={height}>
        <View style={{paddingBottom: moderateScale(30)}}>
          <Text style={[styles.heading2, styles.selfAlign]}>{t('EDIT')}</Text>
          <EditProductComp
            reference={editProdRef}
            handleUpdate={values => {
              handleEditProduct(values);
            }}
            setHeight={setHeight}
            isQCEnable={product?.quickCode ? true : false}
            onScanPress={navigateToScan}
            onCancel={() => {
              editProdRef?.current?.close();
              setTimeout(() => {
                dispatch(setIsEditing(false));
                dispatch(setEditedValues({}));
              }, 200);
            }}
          />
        </View>
      </CustomRBSheet>
      <CustomRBSheet
        onClose={() => {
          dispatch(setIsEditing(false));
          dispatch(setEditedValues(false));
        }}
        rbsheetRef={prodEditRef}
        height={moderateScale(230)}>
        <PopUp
          btnTitle1={t('OKAY')}
          onPress={() => prodEditRef.current.close()}
          onBtn1Press={() => prodEditRef.current.close()}
          title={t('PRODUCT_UPDATED')}
          startText={`${t('THE_DETAILS_FOR')} `}
          endText={` ${t('UPDATED_AT_STOCK')}`}
          name={product?.productName}
        />
      </CustomRBSheet>
      <CustomRBSheet
        rbsheetRef={optionsRbRef}
        height={Math.min(options.length * heightPerOption, moderateScale(350))}>
        <List data={options} selected={selectedOption} onSelect={onSelect} />
      </CustomRBSheet>
      <CustomRBSheet rbsheetRef={deleteRbRef} height={moderateScale(250)}>
        <PopUp
          title={`${t('DELETE_PRODUCT')}`}
          startText={`${t('DELETE_PRODUCT_CONFIRM_START')} `}
          name={product?.productName}
          endText={` ${t('DELETE_PRODUCT_CONFIRM_END')}`}
          btns={true}
          greyBorder={true}
          onBtn1Press={() => deleteRbRef.current.close()}
          onBtn2Press={() => handleDeleteProduct()}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default Product;
