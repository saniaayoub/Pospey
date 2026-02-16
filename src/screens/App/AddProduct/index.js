import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import {Formik} from 'formik';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Platform, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import CalculatorScreen from '../../../components/CalcultorBtns';
import Icon from '../../../components/Icon';
import ImgUpload from '../../../components/ImgUpload';
import Input from '../../../components/Input';
import InputDropDown from '../../../components/InputDropdown';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import SubsErrorModal from '../../../components/SubsErrorModal';
import TextAreaInput from '../../../components/TextArea';
import DropDown from '../../../components/dropdown';
import List from '../../../components/list';
import Wrapper from '../../../components/wrapper';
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
import {ProductSchema} from '../../../config/forms';
import theme from '../../../config/theme';
import {UserRoles} from '../../../helper/enums';
import {formatNumber} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {
  addProduct,
  getAllCategories,
  getBasicQtyTypes,
  setCategories,
} from '../../../store/Products';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';

const AddProduct = ({navigation, route}) => {
  const dispatch = useAppDispatch();

  const {t} = useTranslation();
  const {taxSettings} = useAppSelector(state => state.Customers);
  const [activeHeading, setActiveHeading] = useState(1);
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {qtyTypes, categories} = useAppSelector(state => state.Products);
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
  const [showModal, setShowModal] = useState(false);

  const [initialValues, setInitialValues] = useState({
    productId: 0,
    productName: '',
    quantityTypeId: 1,
    productBarcode: fromScan && barcode ? barcode : '',
    image: '',
    receiptQuantity: 0,
    purchaseRate: 0,
    retailRate: 0,
    quickCode: '',
    sku: '',
    taxRate: taxSettings?.taxRate?.toString() ?? '',
    categoryName: '',
    productDescription: '',
  });

  const isFocus = useIsFocused();
  useEffect(() => {
    if (isFocus) {
      getForm();
    }
  }, []);

  const getForm = async () => {
    if (Platform.OS == 'windows') {
      let form = await AsyncStorage.getItem('form');
      if (form) {
        form = JSON.parse(form);
        setInitialValues({...form});
        await AsyncStorage.removeItem('form');
      }
    }
  };

  useEffect(() => {
    if (!route?.params?.access) {
      setShowModal(true);
    } else {
      dispatch(getBasicQtyTypes());
      dispatch(getAllCategories());
    }
  }, []);

  useEffect(() => {
    if (barcode) {
      setDisableBarcode(true);
      setInitialValues(prev => ({...prev, productBarcode: barcode}));
      navigation.setParams({barcode: null, from: null});
    } else {
      setDisableBarcode(false);
    }
  }, [barcode]);

  useEffect(() => {
    if (qtyTypes?.length) {
      setInitialValues(prev => ({
        ...prev,
        quantityTypeId: qtyTypes[0]?.quantityTypeId,
      }));
      setSelectedUnit(qtyTypes[0]);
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

  // Function to add new category if not present
  function addCategoryIfNotExists(newCategoryName) {
    // check if it already exists

    let updated = [...categories];
    const exists = categories.some(
      c => c.categoryName.toLowerCase() === newCategoryName.toLowerCase(),
    );

    if (!exists) {
      const newCategory = {
        categoryId: Math.max(...categories.map(c => c.categoryId)) + 1, // auto increment id
        parentId: null,
        categoryName: newCategoryName,
        image: null,
      };
      updated.push(newCategory);
    }
    return updated;
  }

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
      receiptQuantity: values?.receiptQuantity
        ? convertToNumberForm(values?.receiptQuantity)
        : 0,
      purchaseRate: pR,
      retailRate: rR,
      taxRate: values?.taxRate ? convertToNumberForm(values.taxRate) : 0,
    };

    setProdName(values?.productName);
    dispatch(addProduct(form)).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        resetForm();
        setFieldValue('productBarcode', '');
        popUpRef.current.open();

        // Example usage
        let categories = addCategoryIfNotExists(values?.categoryName);
        dispatch(setCategories(categories));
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
        copyToClipboard(values?.quickCode, t);
      } else {
        copyToClipboard(values?.productBarcode, t);
      }
    }
    setSelectedOption(option);
    barCodeOptionRef.current.close();
  };

  const navigateToUpload = (setFieldValue, values) => {
    let data = {
      onSaveImage: (image, form) => {
        const uri = typeof image === 'string' ? image : image?.uri;

        setFieldValue('image', uri);
      },
      productImage: values?.image,
      prodName: values?.productName,
      data: {...values},
    };
    if (Platform.OS === 'windows') {
      AsyncStorage.setItem('form', JSON.stringify(values));
    }
    navigationRef.navigate('UploadImage', data);
  };

  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });

    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  console.log(isKeyboardVisible, 'check');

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

  const handlePress = heading => {
    setActiveHeading(heading);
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
        style={{
          paddingBottom: moderateScale(5),
          marginTop: moderateScale(10),
        }}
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
          setValues,
          resetForm,
        }) => (
          <View
            style={{
              marginBottom:
                (Platform.OS === 'windows' && activeHeading == 2) ||
                taxSettings?.taxEnabled
                  ? moderateScale(100)
                  : 0,
            }}>
            <View
              style={[
                styles.centerAlign,
                styles.justifyBetween,
                styles.marginBS,
                {
                  width: '100%',
                  flexDirection: 'row',
                  marginTop: -moderateScale(20),
                },
              ]}>
              <ImgUpload
                image={values?.image}
                onPress={() => navigateToUpload(setFieldValue, values)}
                smallSize={true}
              />

              <Input
                required={true}
                label={t('ITEM_NAME')}
                placeholder={t('EXAMPLES')}
                onChangeText={handleChange('productName')}
                labelValue={values.productName}
                error={errors.productName}
                customStyle={{width: '68%'}}
                max={100}
              />
            </View>

            <View
              style={[
                styles.row,
                styles.justifyEvenly,
                styles.marginBS,
                Platform.OS == 'android' && {marginTop: -moderateScale(5)},
              ]}>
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
                    styles.normalBold,
                    activeHeading === 1
                      ? styles.activeHeading
                      : {
                          color: theme?.colors.grey2,
                          fontFamily: theme.fonts.regular,
                        },
                    {textAlign: 'center'},
                  ]}>
                  {t('PROD_PRICING')}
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
                    styles.normalBold,
                    activeHeading === 2
                      ? styles.activeHeading
                      : {
                          color: theme?.colors.grey2,
                          fontFamily: theme.fonts.regular,
                        },
                    {textAlign: 'center'},
                  ]}>
                  {t('PROD_DETAILS')}
                </Text>
              </TouchableOpacity>
            </View>

            {activeHeading === 1 ? (
              <View style={{height: '58%'}}>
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
                        'price',
                        'receiptQuantity',
                      );
                    }}
                    labelValue={values.receiptQuantity}
                    error={errors.receiptQuantity}
                  />

                  <DropDown
                    onSelect={() => {
                      Keyboard.dismiss();
                      setTimeout(() => {
                        listRef.current.open();
                      }, 200);
                    }}
                    placeholder={
                      selectedUnit?.name?.includes('g')
                        ? t('Kg')
                        : selectedUnit?.name
                    }
                    overFlow
                    customStyle={{width: '37%'}}
                    rightIcon={true}
                    // zIndex={-1}
                  />
                </View>
                <View
                  style={[
                    styles.inputRow,
                    {
                      marginBottom: -moderateScale(10),
                      marginTop: moderateScale(-10),
                    },
                  ]}>
                  {userData?.role === UserRoles.Staff ? null : (
                    <Input
                      editable={
                        convertToNumberForm(values?.receiptQuantity) > 0
                          ? true
                          : false
                      }
                      label={t('BUY_PRICE')}
                      placeholder={'0'}
                      leftText={`${userData?.profileSettings?.currency?.currencySymbol?.trim()} `}
                      customStyle={{
                        width: '48%',
                        opacity:
                          convertToNumberForm(values?.receiptQuantity) > 0
                            ? 1
                            : 0.5,
                      }}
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

                <View
                  style={[
                    styles.row,
                    styles.marginRL,
                    styles.marginTS,
                    {alignItems: 'center'},
                  ]}>
                  <Icon
                    name={'information-outline'}
                    size={moderateScale(18)}
                    color={theme.colors.darkGrey}
                    style={styles.marginTXS}
                  />
                  <Text
                    style={[
                      styles.marginLXS,
                      styles.smallTabText,
                      {color: theme.colors.darkGrey, width: '95%'},
                      {flexWrap: 'wrap', paddingBottom: 0},
                      Platform.OS === 'windows' ? styles.marginTXS : null,
                    ]}>
                    {t('ADD_PROD_NOTE')}
                  </Text>
                </View>

                {taxSettings?.taxEnabled ? (
                  <View
                    style={[
                      styles.inputRow,
                      {marginBottom: -moderateScale(10)},
                    ]}>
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
                          ? formatNumber(
                              parseFloat(
                                convertToNumberForm(values.retailRate) +
                                  (convertToNumberForm(values.retailRate) *
                                    convertToNumberForm(values.taxRate)) /
                                    100,
                              )
                                .toFixed(2)
                                .replace(/\.00$/, ''),
                            ) // Remove .00 if it's a whole number
                          : formatNumber(
                              parseFloat(
                                convertToNumberForm(values.retailRate) || 0,
                              )
                                .toFixed(2)
                                .replace(/\.00$/, ''),
                            )
                      }
                      editable={false} // Read-only
                    />
                  </View>
                ) : null}
              </View>
            ) : (
              <View>
                <View
                  style={[
                    styles.justifyBetween,
                    {
                      flexDirection: 'row',
                      marginTop:
                        Platform.OS === 'android' ? -moderateScale(10) : 0,
                    },
                  ]}>
                  <InputDropDown
                    value={values?.categoryName}
                    label={t('CATEGORY')}
                    placeholder={t('ENTER_CATEGORY')}
                    customStyle={{
                      width: '48%',
                      marginTop: moderateScale(0),
                    }}
                    onSelect={(item: any) => {
                      setFieldValue('categoryName', item);
                    }}
                    listStyle={{
                      height: moderateScale(250),
                    }}
                    list={categories?.map(elem => {
                      return {value: elem?.categoryName, id: elem?.categoryId};
                    })}
                    onChangeText={text => {
                      setFieldValue('categoryName', text);
                    }}
                    input={true}
                    rightIcon={true}
                    bottomList={true}
                  />
                  <Input
                    label={t('SKU')}
                    placeholder={t('ENTER_SKU')}
                    onChangeText={handleChange('sku')}
                    labelValue={values.sku}
                    error={errors.sku}
                    customStyle={{marginTop: moderateScale(0), width: '48%'}}
                    max={50}
                  />
                </View>
                <View
                  style={[
                    styles.greyBorder,
                    {paddingTop: 0, marginBottom: moderateScale(5)},
                  ]}>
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
                      style={{marginTop: 0}}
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
                      max={50}
                      style={{marginTop: moderateScale(5)}}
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

                <TextAreaInput
                  label={t('PROD_DESC')}
                  onChangeText={handleChange('productDescription')}
                  placeholder={t('ENTER_PROD_DESC')}
                  labelValue={values?.productDescription}
                  maxLength={500}
                  customStyle={{marginTop: moderateScale(10)}}
                />
              </View>
            )}
            <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />

            <Button
              title={t('SAVE')}
              disable={!isValid}
              onPress={handleSubmit}
              style={{
                position: 'absolute',
                width: '100%',
                bottom:
                  (Platform.OS === 'windows' && activeHeading == 2) ||
                  taxSettings?.taxEnabled
                    ? isKeyboardVisible
                      ? -moderateScale(90)
                      : -moderateScale(70)
                    : Platform.OS === 'windows' && activeHeading == 1
                    ? moderateScale(3)
                    : -moderateScale(70),
              }}
            />

            <CustomRBSheet rbsheetRef={popUpRef} height={moderateScale(230)}>
              <PopUp
                btns={true}
                btnTitle1={t('GO_BACK')}
                btnTitle2={t('ADD_MORE')}
                onBtn1Press={() => {
                  popUpRef.current.close();
                  setValues({...initialValues});
                  resetForm();
                  navigationRef.navigate('HomeScreen');
                }}
                onBtn2Press={() => {
                  popUpRef.current.close();
                  setValues({...initialValues});
                  resetForm();
                  if (fromScan) {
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

            <CustomRBSheet rbsheetRef={qcRbRef} height={moderateScale(420)}>
              <CalculatorScreen
                onBackPress={() => {
                  qcRbRef?.current?.close();
                }}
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
