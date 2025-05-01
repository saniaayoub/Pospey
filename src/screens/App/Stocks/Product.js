import {useIsFocused} from '@react-navigation/native';
import moment from 'moment-timezone';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Alert, Text, TouchableOpacity, View} from 'react-native';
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
import {addUniqueProducts, getUserLocale} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setBillStore, setSelectedBill} from '../../../store/Orders';
import {
  addStock,
  deleteProduct,
  removeStock,
  setEditedValues,
  setIsEditing,
  updateProduct,
} from '../../../store/Products';
import {
  checkCameraPermission,
  convertToNumberForm,
  fbrCharges,
} from '../../../config/constants';

const Product = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const billStore = useAppSelector(state => state.Orders.billStore);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const isEditing = useAppSelector(state => state?.Products.isEditing);
  const {taxSettings} = useAppSelector(state => state.Customers);

  const isFocus = useIsFocused();
  const taxRbRef = useRef();
  const editRbRef = useRef();
  const popUpRbRef = useRef();
  const deleteRbRef = useRef();
  const editProdRef = useRef();
  const prodEditRef = useRef();
  const optionsRbRef = useRef();
  const addStockRbRef = useRef();
  const removeStockRbRef = useRef();

  const userLocale = getUserLocale();
  const heightPerOption = moderateScale(120);

  const notStaff = userData?.role !== UserRoles?.Staff;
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

  const [product, setProduct] = useState(productFromStock);
  const [selectedOption, setSelectedOption] = useState('');
  const [options, setOptions] = useState([]);
  const [updatedDate, setUpdatedDate] = useState(product?.lastStockUpdateDate);
  const [popUpType, setPopUpType] = useState(null);
  const [image, setImage] = useState(null);
  const [productQty, setProductQty] = useState(null);
  const [taxPercent, setTaxPercent] = useState(
    taxSettings?.perProductTaxEnabled
      ? product?.taxRate?.toString()
      : taxSettings?.taxRate?.toString(),
  );
  const [removeReason, setRemoveReason] = useState('');
  const [editType, setEditType] = useState(null);
  const [height, setHeight] = useState(moderateScale(500));
  const [availableStock, setAvailableStock] = useState(
    product?.receiptQuantity - product?.issuedQuantity,
  );
  const [salePrice, setSalePrice] = useState(+product?.retailRate);
  const [buyPrice, setBuyPrice] = useState(+product?.purchaseRate);

  useEffect(() => {
    setAvailableStock(product?.receiptQuantity - product?.issuedQuantity);
    setUpdatedProduct({...product});
  }, [product]);

  useEffect(() => {
    if (isFocus && isEditing) {
      editProdRef?.current?.open();
      dispatch(setIsEditing(false));
    }
  }, [isFocus]);

  const handleAddStock = () => {
    addStockRbRef.current.close();
    const form = {
      productId: product?.productId,
      receiptQuantity: Number(productQty),
      retailRate: salePrice ? convertToNumberForm(salePrice) : 0,
      purchaseRate: buyPrice ? convertToNumberForm(buyPrice) : 0,
    };
    dispatch(addStock(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setProduct({
          ...product,
          receiptQuantity: product?.receiptQuantity + Number(productQty),
          retailRate: salePrice ? convertToNumberForm(salePrice) : 0,
          purchaseRate: buyPrice ? convertToNumberForm(buyPrice) : 0,
        });
        setProductQty(null);
        setPopUpType('update');
        setUpdatedDate(new Date());
        popUpRbRef.current.open();
      }
    });
  };

  const handleRemoveStock = () => {
    if (productQty > availableStock) {
      Alert.alert("Product Quantity can't be greater than Available Stock");
      return;
    }
    removeStockRbRef.current.close();

    const form = {
      productId: product?.productId,
      issuedQuantity: Number(productQty),
      rate: salePrice ? convertToNumberForm(salePrice) : 0,
      remarks: removeReason,
    };

    dispatch(removeStock(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setProduct({
          ...product,
          issuedQuantity: product?.issuedQuantity + Number(productQty),
        });
        setProductQty(null);
        setPopUpType('updateR');
        setUpdatedDate(new Date());
        popUpRbRef.current.open();
      }
    });
  };

  const handleEditProduct = values => {
    editProdRef.current.close();

    let form = {
      productId: product?.productId,
      ...values,
    };

    dispatch(updateProduct(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setPopUpType('edit');
        setProduct(form);
        dispatch(setIsEditing(false));
        prodEditRef.current.open();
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
      let check = await checkCameraPermission(dispatch);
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
          const updatedArray = addUniqueProducts(tempProducts, [
            ...e?.products,
          ]);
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
    console.log(temp, 'kkkk');
    dispatch(setBillStore(temp));
    dispatch(setSelectedBill(tempBill));

    optionsRbRef.current.close();
    console.log('procust');
    navigationRef.navigate('BillGeneration', {from: 'Product'});
  };

  const IconButton = ({onPress, icon}) => {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.smallBtn, styles.centerAlign]}>
        <Icon
          name={icon}
          type="AntDesign"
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
      : 'Nil';
    return (
      <View style={[styles.paddingLL, styles.justifyBetween, {flex: 1}]}>
        <View style={styles.flexColumn}>
          <View style={[styles.row, styles.justifyBetween]}>
            <Text style={[styles.heading4, {width: '80%'}]}>
              {product?.productName}
            </Text>

            <IconButton
              icon={'edit'}
              onPress={() => {
                dispatch(
                  setEditedValues({
                    productName: product?.productName,
                    sku: product?.sku,
                    productBarcode: product?.productBarcode,
                    quickCode: product?.quickCode,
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
          <Text style={[styles.regularBold, {color: theme.colors.greyText}]}>
            {product?.quickCode ? t('QUICK_CODE') : t('BARCODE')}:
          </Text>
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
        ? `${currency} ${text?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}`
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
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          styles.marginTL,
        ]}>
        <IconButton
          icon={'plus'}
          onPress={() => {
            setBuyPrice(product?.purchaseRate?.toLocaleString());
            setSalePrice(product?.retailRate?.toLocaleString());
            addStockRbRef.current.open();
          }}
        />

        <Text style={[styles.heading2, {fontSize: theme.fontSizes.medium}]}>
          {t('UPDATE_STOCK')}
        </Text>

        {userData?.role === UserRoles.Staff ? (
          <View></View>
        ) : (
          <IconButton
            icon={'minus'}
            onPress={() => {
              setSalePrice(product?.retailRate?.toLocaleString());
              removeStockRbRef.current.open();
            }}
          />
        )}
      </View>
    );
  };

  const navigateToImgUpload = () =>
    navigationRef.navigate('UploadImage', {
      onSaveImage: image => setImage(image?.uri),
      productImage: product.image,
    });

  const onBuyPricePress = () => {
    setEditType('buy');
    setBuyPrice(product?.purchaseRate?.toLocaleString());
    editRbRef.current.open();
  };

  const onSalePricePress = () => {
    setEditType('sale');
    setSalePrice(product?.retailRate?.toLocaleString());
    editRbRef.current.open();
  };
  return (
    <Wrapper>
      <BackButton
        title={t('PRODUCT')}
        rightBtn={notStaff ? 'trash-can-outline' : null}
        rightButtonPress={() => notStaff && deleteRbRef.current.open()}
        onPress={() => navigation.goBack()}
      />

      {/*======== Product Details======== */}
      <View style={[styles.row, styles.paddingBL]}>
        <ImgUpload
          image={image ? image : product.image}
          onPress={navigateToImgUpload}
          hideUploadIcon={true}
        />
        <RenderData />
      </View>

      <View
        style={[styles.row, {flex: 1}, styles.justifyBetween, {width: '100%'}]}>
        {userData?.role === UserRoles.Staff ? null : (
          <RenderCard
            title={t('BUY_PRICE')}
            text={product?.purchaseRate}
            onPress={onBuyPricePress}
            edit={true}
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

          <RenderCard
            title={t('FINAL_PRICE')}
            text={
              product?.retailRate +
              ((taxSettings?.perProductTaxEnabled
                ? product?.taxRate
                : taxSettings?.taxRate ?? taxPercent) *
                product?.retailRate) /
                100
            }
            onPress={onSalePricePress}
            edit={true}
            width={'46%'}
          />
        </View>
      ) : null}

      <Text
        style={[
          styles.normalSmall,
          styles.marginVM,
          {color: theme.colors.darkGrey},
        ]}>
        {t('SALE_LAST_30_DAYS')}:{' '}
        {product?.lastMonthSale?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}{' '}
        {product?.quantityType}
      </Text>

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

      <View style={styles.horizontalLine} />

      {product?.receiptQuantity !== 0 ? (
        <RenderCard
          title={moment(updatedDate).format('DD-MMM-YYYY')}
          text={`${t('STOCK_AVAILABLE')}: ${availableStock?.toLocaleString(
            userLocale,
            {
              maximumFractionDigits: 2,
            },
          )} ${product?.quantityType}`}
          width={'100%'}
        />
      ) : null}
      <UpdateStock />

      <CustomRBSheet
        onClose={() => setProductQty(null)}
        rbsheetRef={addStockRbRef}
        height={moderateScale(380)}>
        <ProductInputs
          type="add"
          value={productQty}
          setValue={setProductQty}
          value2={buyPrice}
          setValue2={setBuyPrice}
          value3={salePrice}
          setValue3={setSalePrice}
          reference={addStockRbRef}
          onSubmit={handleAddStock}
          rightText={product?.quantityType}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={clearRemoveForm}
        rbsheetRef={removeStockRbRef}
        height={moderateScale(420)}>
        <ProductInputs
          type="remove"
          value={productQty}
          value2={salePrice}
          value3={removeReason}
          setValue={setProductQty}
          setValue2={setSalePrice}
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
        rbsheetRef={taxRbRef}
        height={moderateScale(270)}>
        <ProductInputs
          type="tax"
          value={taxPercent}
          setValue={setTaxPercent}
          value2={(
            product?.retailRate +
            (convertToNumberForm(taxPercent) * product?.retailRate) / 100
          )?.toLocaleString()}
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

      <CustomRBSheet rbsheetRef={editRbRef} height={moderateScale(250)}>
        {editType === 'sale' ? (
          <ProductInputs
            value={salePrice}
            setValue={setSalePrice}
            onSubmit={() => {
              editRbRef?.current?.close();
              handleEditProduct({
                ...product,
                retailRate: convertToNumberForm(salePrice),
              });
            }}
            type="edit"
            value2={
              taxSettings?.taxEnabled
                ? (
                    convertToNumberForm(salePrice) +
                    (convertToNumberForm(taxPercent) *
                      convertToNumberForm(salePrice)) /
                      100
                  )?.toLocaleString()
                : null
            }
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
                ...product,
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
              ? `${t('NEW_QUANTITY_STOCK')} ${availableStock?.toLocaleString(
                  userLocale,
                  {
                    maximumFractionDigits: 2,
                  },
                )} ${product?.quantityType}`
              : `${t('NEW_PRICE_STOCK')} ${currency} ${
                  editType === 'sale'
                    ? product?.retailRate?.toLocaleString(userLocale, {
                        maximumFractionDigits: 2,
                      })
                    : product?.purchaseRate?.toLocaleString(userLocale, {
                        maximumFractionDigits: 2,
                      })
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
          setHeight(moderateScale(500));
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
              dispatch(setIsEditing(false));
              dispatch(setEditedValues({}));
              editProdRef?.current?.close();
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
