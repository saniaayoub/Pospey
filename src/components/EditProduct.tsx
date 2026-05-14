import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Formik} from 'formik';
import {View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {copyToClipboard, generateEAN13Barcode} from '../config/constants';
import {ProductEditSchema} from '../config/forms';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {setEditedValues, setIsEditing} from '../store/Products';
import Btns from './Btns';
import styles from '../GlobalStyles';
import Button from './Button';
import CalculatorScreen from './CalcultorBtns';
import Input from './Input';
import List from './list';

const EditProductComp = ({
  onScanPress,
  onCancel,
  handleUpdate,
  reference,
  isQCEnable,
  setHeight,
}: any) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();

  const editedValues = useAppSelector(state => state?.Products.editedValues);
  const [selectedOption, setSelectedOption] = useState({});
  const [disableBarcode, setDisableBarcode] = useState(false);
  const [quickCodeEnable, setQuickCodeEnable] = useState(isQCEnable);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const btnStyle = [
    styles.whiteBtn,
    styles.paddingVXS,
    styles.marginBS,
    {marginVertical: 0, width: '48%'},
  ];

  const barcodeOpt = [
    {name: t('DELETE'), icon: 'trash-o', type: 'FontAwesome'},
    {name: t('COPY'), icon: 'content-copy', type: 'MaterialCommunityIcons'},
  ];

  const onSelectBarCodeOption = (
    option: any,
    values: any,
    setFieldValue: any,
  ) => {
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
    setHeight(moderateScale(500));
    setShowOptions(false);
  };

  const saveDetails = (values: any) => {
    dispatch(setIsEditing(true));
    dispatch(setEditedValues({...values}));
    reference?.current?.close();
  };

  return (
    <View>
      <Formik
        initialValues={editedValues}
        isInitialValid={false}
        enableReinitialize={true}
        validationSchema={ProductEditSchema}
        onSubmit={(values, {resetForm, setFieldValue}) => {
          handleUpdate(values, resetForm, setFieldValue);
        }}>
        {({
          handleChange,
          handleSubmit,
          values,
          errors,
          isValid,
          resetForm,
          setFieldValue,
          setFieldError,
        }) => (
          <View>
            {showCalculator ? (
              <CalculatorScreen
                onBackPress={() => {
                  setShowCalculator(false);
                }}
                onEnter={(code: any) => {
                  setShowCalculator(false);
                  if (code) {
                    setQuickCodeEnable(true);
                    setFieldValue('quickCode', code);
                    setFieldValue('productBarcode', '');
                    setDisableBarcode(true);
                  }
                }}
              />
            ) : showOptions ? (
              <List
                data={barcodeOpt}
                selected={selectedOption}
                onSelect={option =>
                  onSelectBarCodeOption(option, values, setFieldValue)
                }
              />
            ) : (
              <>
                <Input
                  required={true}
                  label={t('ITEM_NAME')}
                  placeholder={t('EXAMPLES')}
                  onChangeText={handleChange('productName')}
                  labelValue={values?.productName}
                  error={errors?.productName}
                />

                <Input
                  label={t('SKU')}
                  placeholder={t('ENTER_SKU')}
                  onChangeText={handleChange('sku')}
                  labelValue={values?.sku}
                  error={errors?.sku}
                />

                <View style={[styles.greyBorder]}>
                  {quickCodeEnable ? (
                    <Input
                      editable={!disableBarcode && !quickCodeEnable}
                      leftIcon={'qr-code-scanner'}
                      onPressLeft={() => {
                        saveDetails(values);
                        onScanPress(values, setFieldValue);
                      }}
                      label={t('ENTER_BARCODE')}
                      placeholder={t('ENTER_BARCODE')}
                      rightIcon={'dots-vertical'}
                      onPressRight={() => {
                        setHeight(moderateScale(200));
                        setShowOptions(true);
                      }}
                      labelValue={values?.quickCode}
                      // onChangeText={handleChange('productBarcode')}
                    />
                  ) : (
                    <Input
                      editable={!disableBarcode}
                      leftIcon={'qr-code-scanner'}
                      label={t('ENTER_BARCODE')}
                      onPressLeft={() => {
                        saveDetails(values);
                        onScanPress(values, setFieldValue);
                      }}
                      placeholder={t('ENTER_BARCODE')}
                      rightIcon={'dots-vertical'}
                      onPressRight={() => {
                        setHeight(moderateScale(200));
                        setShowOptions(true);
                      }}
                      onChangeText={handleChange('productBarcode')}
                      labelValue={values?.productBarcode}
                      error={errors?.productBarcode}
                    />
                  )}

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
                      onPress={() => setShowCalculator(true)}
                      title={t('ADD_QUICK_CODE')}
                      style={btnStyle}
                      textStyle={[styles.normalSmall, styles.purpleBold]}
                    />
                  </View>
                </View>
                <Btns
                  reference={reference}
                  btnText2={t('UPDATE')}
                  onBtn2Press={handleSubmit}
                  // onBtn2Press={() => {
                  //   console.log(errors, isValid);
                  // }}
                  btn2disable={!isValid}
                  onBtn1Press={onCancel}
                />
              </>
            )}
          </View>
        )}
      </Formik>
    </View>
  );
};

export default EditProductComp;
