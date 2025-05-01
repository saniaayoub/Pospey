import {Formik} from 'formik';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import CalculatorScreen from '../../../components/CalcultorBtns';
import ImgUpload from '../../../components/ImgUpload';
import Input from '../../../components/Input';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import DropDown from '../../../components/dropdown';
import List from '../../../components/list';
import Wrapper from '../../../components/wrapper';
import {ProductSchema} from '../../../config/forms';
import {UserRoles} from '../../../helper/enums';
import {getUserLocale} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {addProduct, getBasicQtyTypes} from '../../../store/Products';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  checkCameraPermission,
  convertToBase64,
  convertToNumberForm,
  copyToClipboard,
  generateEAN13Barcode,
  height,
  maxDecInputVal,
  nonNegDecValRegex,
} from '../../../config/constants';

const AddProduct = ({navigation, route}) => {
  const dispatch = useAppDispatch();

  const {t} = useTranslation();
  const {taxSettings} = useAppSelector(state => state.Customers);

  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {qtyTypes} = useAppSelector(state => state.Products);
  const userLocale = getUserLocale();
  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );
  const fromScan = route?.params?.from === 'Scan';
  const barcode = route?.params?.barcode;
  const heightPerOption = moderateScale(80);
  const barcodeOpt = [
    {name: t('DELETE'), icon: 'trash-o', type: 'FontAwesome'},
    {name: t('COPY'), icon: 'content-copy', type: 'MaterialCommunityIcons'},
  ];

  const listRef = useRef();
  const qcRbRef = useRef();
  const popUpRef = useRef();
  const infoRBSheet = useRef();
  const barCodeOptionRef = useRef();

  const [prodName, setProdName] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [selectedOption, setSelectedOption] = useState({});
  const [disableBarcode, setDisableBarcode] = useState(false);
  const [quickCodeEnable, setQuickCodeEnable] = useState(false);
  const [taxPercent, setTaxPercent] = useState('');

  const [initialValues, setInitialValues] = useState({
    productId: 0,
    productName: '',
    quantityTypeId: 1,
    productBarcode: fromScan && barcode ? barcode : '',
    image: '',
    receiptQuantity: '',
    purchaseRate: 0,
    retailRate: 0,
    quickCode: '',
    sku: '',
    taxRate: taxSettings?.taxRate?.toString() ?? '',
  });

  useEffect(() => {
    dispatch(getBasicQtyTypes());
  }, []);

  useEffect(() => {
    if (barcode) {
      setDisableBarcode(true);
      setInitialValues({...initialValues, productBarcode: barcode});
      navigation.setParams({barcode: null, from: null});
    } else {
      setDisableBarcode(false);
    }
  }, [barcode]);

  useEffect(() => {
    if (qtyTypes?.length) {
      qtyTypes?.length &&
        setInitialValues({
          ...initialValues,
          quantityTypeId: qtyTypes[0]?.quantityTypeId,
        });
      qtyTypes?.length && setSelectedUnit(qtyTypes[0]);
    }
  }, [qtyTypes]);

  const formatWithCommas = num => {
    // Remove any existing commas and format the number with commas
    const parts = num?.split('.');
    parts[0] = parts[0]?.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  const onChangeNumber = (value, setFieldValue, setFieldError, type, field) => {
    const sanitizedInput = value?.replace(/[^0-9.]/g, '');

    if (nonNegDecValRegex.test(sanitizedInput) || sanitizedInput === '') {
      if (Number(sanitizedInput) > maxDecInputVal) {
        setFieldError(field, t('DECIMAL_LIMIT_EXCEED'));
      } else {
        let formattedValue = sanitizedInput;
        if (type == 'price') {
          formattedValue = formatWithCommas(sanitizedInput);
        }
        setFieldValue(field, formattedValue);
        setFieldError(field, '');
      }
    }
  };

  const handleAddProduct = async (values, resetForm, setFieldValue) => {
    Keyboard.dismiss();
    let image;

    if (values?.image?.startsWith('file:')) {
      image = values?.image && (await convertToBase64(values?.image));
    } else {
      image = values?.image ?? '';
    }

    let pR = values?.purchaseRate && convertToNumberForm(values?.purchaseRate);
    let rR = values?.retailRate && convertToNumberForm(values?.retailRate);

    const form = {
      ...values,
      image: image,
      receiptQuantity: Number(values?.receiptQuantity),
      purchaseRate: pR,
      retailRate: rR,
      taxRate: values?.taxRate ? convertToNumberForm(values.taxRate) : 0,
    };
    console.log(form, 'form');
    setProdName(values?.productName);
    dispatch(addProduct(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        resetForm();
        setFieldValue('productBarcode', '');

        popUpRef.current.open();
      }
    });
  };

  const onSelectQtyType = (unit, setFieldValue) => {
    setFieldValue('quantityTypeId', unit?.quantityTypeId);
    setSelectedUnit(unit);
    listRef.current.close();
  };

  const onSelectBarCodeOption = (option, values, setFieldValue) => {
    if (option?.name === 'Delete') {
      setFieldValue('productBarcode', '');
      setFieldValue('quickCode', '');

      setDisableBarcode(false);
      setQuickCodeEnable(false);
    } else {
      if (values?.quickCode) {
        copyToClipboard(values?.quickCode);
      } else {
        copyToClipboard(values?.productBarcode);
      }
    }
    setSelectedOption(option);
    barCodeOptionRef.current.close();
  };

  const navigateToUpload = (setFieldValue, image) => {
    let data = {
      onSaveImage: image => setFieldValue('image', image?.uri),
      productImage: image,
    };

    navigationRef.navigate('UploadImage', data);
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

  const btnStyle = [
    styles.whiteBtn,
    styles.paddingVXS,
    styles.marginBS,
    {marginVertical: 0, width: '48%'},
  ];

  return (
    <Wrapper>
      <BackButton
        title={t('ADD_PRODUCT')}
        onPress={() => navigation.goBack()}
      />
      <Formik
        initialValues={initialValues}
        isInitialValid={false}
        enableReinitialize={true}
        validationSchema={ProductSchema}
        onSubmit={(values, {resetForm, setFieldValue}) => {
          handleAddProduct(values, resetForm, setFieldValue);
        }}>
        {({
          handleChange,
          handleSubmit,
          values,
          errors,
          isValid,
          setFieldValue,
          setFieldError,
        }) => (
          <View>
            <ImgUpload
              image={values?.image}
              onPress={() => navigateToUpload(setFieldValue, values?.image)}
            />

            <Input
              required={true}
              label={t('ITEM_NAME')}
              placeholder={t('EXAMPLES')}
              onChangeText={handleChange('productName')}
              labelValue={values.productName}
              error={errors.productName}
            />

            <Input
              label={t('SKU')}
              placeholder={t('ENTER_SKU')}
              onChangeText={handleChange('sku')}
              labelValue={values.sku}
              error={errors.sku}
              customStyle={{marginTop: moderateScale(0)}}
            />

            <View
              style={[
                styles.inputRow,
                {alignItems: 'flex-end', marginTop: -moderateScale(15)},
              ]}>
              <Input
                editable={true}
                keyboardType={'numeric'}
                label={t('QUANTITY')}
                placeholder={t('ENTER_QUANTITY')}
                customStyle={{width: '60%'}}
                onChangeText={val => {
                  onChangeNumber(
                    val,
                    setFieldValue,
                    setFieldError,
                    'quantity',
                    'receiptQuantity',
                  );
                }}
                labelValue={values.receiptQuantity?.toString()}
                error={errors.receiptQuantity}
              />

              <DropDown
                onSelect={() => listRef.current.open()}
                placeholder={
                  selectedUnit?.name?.includes('g')
                    ? t('Kg')
                    : selectedUnit?.name
                }
                overFlow
                customStyle={{width: '37%'}}
                rightIcon={true}
              />
            </View>

            <View style={[styles.greyBorder]}>
              {quickCodeEnable ? (
                <Input
                  editable={!disableBarcode}
                  leftIcon={'qr-code-scanner'}
                  onPressLeft={() => navigateToScan(values, setFieldValue)}
                  label={t('ENTER_BARCODE')}
                  placeholder={t('ENTER_BARCODE')}
                  rightIcon={'dots-vertical'}
                  onPressRight={() => {
                    barCodeOptionRef.current.open();
                  }}
                  labelValue={values?.quickCode}
                />
              ) : (
                <Input
                  editable={!disableBarcode}
                  leftIcon={'qr-code-scanner'}
                  label={t('ENTER_BARCODE')}
                  onPressLeft={() => navigateToScan(values, setFieldValue)}
                  placeholder={t('ENTER_BARCODE')}
                  rightIcon={'dots-vertical'}
                  onPressRight={() => {
                    barCodeOptionRef.current.open();
                  }}
                  onChangeText={handleChange('productBarcode')}
                  labelValue={values.productBarcode}
                  error={errors.productBarcode}
                />
              )}

              {/* {!disableBarcode ? ( */}
              <View style={[styles.row, styles.justifyBetween]}>
                <Button
                  onPress={() => {
                    setDisableBarcode(true);
                    setQuickCodeEnable(false);
                    setFieldValue('quickCode', '');
                    generateEAN13Barcode(13, setFieldValue);
                  }}
                  title={t('AUTO_GENERATE')}
                  style={btnStyle}
                  textStyle={[styles.normalSmall, styles.purpleBold]}
                />
                <Button
                  onPress={() => qcRbRef.current.open()}
                  title={t('ADD_QUICK_CODE')}
                  style={btnStyle}
                  textStyle={[styles.normalSmall, styles.purpleBold]}
                />
              </View>
              {/* ) : null} */}
            </View>

            <View style={[styles.inputRow, {marginBottom: -moderateScale(10)}]}>
              {userData?.role === UserRoles.Staff ? null : (
                <Input
                  label={t('BUY_PRICE')}
                  placeholder={'0'}
                  leftText={`${userData?.profileSettings?.currency?.currencySymbol?.trim()} `}
                  customStyle={{width: '48%'}}
                  onChangeText={price => {
                    onChangeNumber(
                      price,
                      setFieldValue,
                      setFieldError,
                      'price',
                      'purchaseRate',
                    );
                  }}
                  keyboardType={'numeric'}
                  labelValue={values.purchaseRate}
                  error={errors.purchaseRate}
                />
              )}

              <Input
                label={t('SELL_PRICE')}
                placeholder={'0'}
                leftText={`${userData?.profileSettings?.currency?.currencySymbol?.trim()} `}
                customStyle={{width: '48%'}}
                onChangeText={price => {
                  onChangeNumber(
                    price,
                    setFieldValue,
                    setFieldError,
                    'price',
                    'retailRate',
                  );
                }}
                keyboardType={'numeric'}
                labelValue={values.retailRate}
                error={errors.retailRate}
              />
            </View>

            {taxSettings?.taxEnabled ? (
              <View
                style={[styles.inputRow, {marginBottom: -moderateScale(10)}]}>
                {userData?.role === UserRoles.Staff ? null : (
                  <Input
                    editable={
                      !(
                        taxSettings?.taxRate !== '' &&
                        !taxSettings?.perProductTaxEnabled
                      )
                    }
                    label={t('TAX_PERCENTAGE')}
                    rightIcon="percent"
                    placeholder={'0'}
                    customStyle={{width: '48%'}}
                    onChangeText={val => {
                      const regex = /^(100(\.00?)?|[0-9]?\d(\.\d{0,2})?)$/;
                      if (val === '' || regex.test(val)) {
                        setFieldValue('taxRate', val);
                      }
                    }}
                    keyboardType={'numeric'}
                    labelValue={values.taxRate}
                    error={errors.taxRate}
                  />
                )}

                <Input
                  label={t('FINAL_PRICE')}
                  leftText={`${userData?.profileSettings?.currency?.currencySymbol?.trim()} `}
                  customStyle={{width: '48%'}}
                  labelValue={
                    values.retailRate && values.taxRate
                      ? parseFloat(
                          convertToNumberForm(values.retailRate) +
                            (convertToNumberForm(values.retailRate) *
                              convertToNumberForm(values.taxRate)) /
                              100,
                        )
                          .toFixed(2)
                          .replace(/\.00$/, '')
                          .toLocaleString() // Remove .00 if it's a whole number
                      : parseFloat(convertToNumberForm(values.retailRate) || 0)
                          .toFixed(2)
                          .replace(/\.00$/, '')
                  }
                  editable={false} // Read-only
                />
              </View>
            ) : null}

            <Button
              title={t('SAVE')}
              disable={!isValid}
              onPress={handleSubmit}
              // onPress={() => console.log(errors)}
            />

            <CustomRBSheet
              // onClose={() => navigationRef.goBack()}
              rbsheetRef={popUpRef}
              height={moderateScale(230)}>
              <PopUp
                btns={true}
                btnTitle1={t('GO_BACK')}
                btnTitle2={t('ADD_MORE')}
                onBtn1Press={() => {
                  popUpRef.current.close();
                  navigationRef.navigate('HomeScreen');
                }}
                onBtn2Press={() => {
                  popUpRef.current.close();
                  console.log('tekl1');
                  if (fromScan) {
                    console.log('tekl');
                    navigationRef.navigate('ScanScreen');
                  }
                }}
                title={t('ADD_PRODUCT')}
                startText={`${t('THE_DETAILS_FOR')} `}
                name={prodName}
                endText={` ${t('HAS_BEEN_SUCCESSFULLY_STOCK')}`}
              />
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={listRef}
              height={Math.min(
                qtyTypes.length * heightPerOption,
                moderateScale(400),
              )}>
              <List
                data={qtyTypes}
                selected={selectedUnit}
                onSelect={unit => onSelectQtyType(unit, setFieldValue)}
              />
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={barCodeOptionRef}
              height={moderateScale(200)}>
              <List
                data={barcodeOpt}
                selected={selectedOption}
                onSelect={option =>
                  onSelectBarCodeOption(option, values, setFieldValue)
                }
              />
            </CustomRBSheet>

            <CustomRBSheet rbsheetRef={qcRbRef} height={moderateScale(400)}>
              <CalculatorScreen
                onEnter={code => {
                  qcRbRef.current.close();
                  if (code) {
                    setQuickCodeEnable(true);
                    setFieldValue('quickCode', code);
                    setFieldValue('productBarcode', '');
                    setDisableBarcode(true);
                  }
                }}
              />
            </CustomRBSheet>

            <CustomRBSheet rbsheetRef={infoRBSheet} height={height * 0.77}>
              <PopUp
                title={t('ADD_PRODUCT')}
                text={`${t('IN_THE_POS_SYSTEM')}\n\n${t('QUICK_CODE_4_DIGIT')}`}
                onPress={() => {
                  infoRBSheet.current.close();
                }}
              />
            </CustomRBSheet>
          </View>
        )}
      </Formik>
    </Wrapper>
  );
};

export default AddProduct;
