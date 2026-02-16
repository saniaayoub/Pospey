import React, {useEffect, useRef, useState} from 'react';
import {
  FlatList,
  Image,
  Keyboard,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import Wrapper from '../../../components/wrapper';
import {navigate, width} from '../../../config/constants';
import images from '../../../config/images';
import styles from '../../../GlobalStyles';
import {moderateScale} from 'react-native-size-matters';
import Icon from '../../../components/Icon';
import theme from '../../../config/theme';
import CustomRBSheet from '../../../components/RBSheet';
import PopUp from '../../../components/PopUp';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {addCustomer, updateCustomer} from '../../../store/Customers';
import {Formik} from 'formik';
import {CustomerSchema} from '../../../config/forms';
import {useTranslation} from 'react-i18next';
import PhoneNumInput from '../../../components/PhoneInput';
import {navigationRef} from '../../../navigation';
import {setSelectedBill} from '../../../store/Orders';
import TextAreaInput from '../../../components/TextArea';
import {Person} from '../../../assets/svgs';

const Users = [
  {
    image: null,
    name: `Hannan Bhai 5star wale`,
    number: '033351234567',
    id: 1,
    gender: '',
  },

  {
    image: images.images.girl,
    name: `Sana Baji Plat 303/2`,
    number: '033351234567',
    id: 2,
    gender: 'Female',
  },
  {
    image: images.images.user,
    name: `Muhammad Umair Khalid`,
    number: '033351234567',
    id: 3,
    gender: 'Male',
  },
];

const AddCustomers = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {customer, setCustomer, from} = route.params;

  const {t} = useTranslation();
  const {selectedBill} = useAppSelector(state => state.Orders);

  const popUpRbRef = useRef();
  const routeCheck = from === 'details';
  const fromQuickBill = from === 'QuickBill';
  const fromBill = from === 'Bill';
  const fromQuickMenu = from === 'QuickMenu';
  const bill = route?.params?.bill;

  const [selectedGender, setSelectedGender] = useState(customer?.gender || '');
  const [customerName, setCustomerName] = useState('');
  const [phError, setPhError] = useState('');
  const [customerId, setCustomerId] = useState('');

  const [initialValues, setInitialValues] = useState({
    name: customer?.name || '',
    mobileNo: customer?.mobileNo || '',
    notes: customer?.notes || '',
    image: customer?.image || '',
    address: customer?.address || '',
    gender: customer?.gender || '',
  });

  const handleAddCustomer = async (values, resetForm) => {
    Keyboard.dismiss();

    let num = values?.mobileNo.replace(/\s+/g, '');
    const form = {
      ...values,
      mobileNo: num,
    };

    if (routeCheck) {
      dispatch(
        updateCustomer({customerId: customer?.customerId, ...form}),
      ).then(res => {
        if (res?.error?.message !== 'Rejected') {
          setCustomerName(form?.name);
          setCustomer({...customer, ...form});
          popUpRbRef.current.open();
        }
      });
    } else {
      dispatch(addCustomer(form)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          setCustomerName(form?.name);
          setCustomerId(res?.payload?.body?.customerId);
          resetForm();
          setCustomer({
            ...form,
            customerId: res?.payload?.body?.customerId,
            totalBill: 0,
            amountPaid: 0,
            balance: 0,
            paymentReceipts: [],
          });
          popUpRbRef.current.open();
        }
      });
    }
  };

  const handleGenderSelect = gender => {
    setSelectedGender(gender);
  };

  const renderItem = ({item}) => {
    return (
      <TouchableOpacity
        onPress={() => handleGenderSelect(item.gender)}
        // onPress={() => navigate({ navigation, to: 'Product' })}
        style={[
          styles.imgBorder,
          selectedGender === item.gender && {borderColor: theme.colors.primary},
        ]}>
        <View style={[styles.userImg2, styles.centerAlign]}>
          {item?.image ? (
            <Image
              source={item?.image}
              style={styles.fullWidthHeight}
              resizeMode="cover"
            />
          ) : (
            <Person width={moderateScale(34)} height={moderateScale(34)} />
          )}

          {selectedGender === item.gender && (
            <View style={[styles.check]}>
              <Icon
                name={'checkcircleo'}
                type="AntDesign"
                size={moderateScale(18)}
                color={theme.colors.primary}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const addToBill = () => {
    if (fromBill) {
      dispatch(
        setSelectedBill({
          ...selectedBill,
          customerName: customerName,
          walkIn: false,
          customerId: customerId,
          balance: 0,
        }),
      );
      navigationRef.navigate('BillGeneration');
    } else if (fromQuickMenu) {
      navigationRef.navigate('QuickMenu', {
        data: {
          ...bill,
          customerName: customerName,
          walkIn: false,
          customerId: customerId,
          balance: 0,
        },
      });
    } else {
      navigationRef.navigate('QuickBill', {
        data: {
          ...bill,
          customerName: customerName,
          walkIn: false,
          customerId: customerId,
          balance: 0,
        },
      });
    }
  };

  return (
    <Wrapper>
      <BackButton
        title={routeCheck ? t('EDIT_CUSTOMER') : t('ADD_CUSTOMER')}
        onPress={() => navigate({navigation, back: true})}
      />

      <Formik
        initialValues={initialValues}
        isInitialValid={false}
        validationSchema={CustomerSchema}
        onSubmit={(values, {resetForm, setFieldValue}) =>
          handleAddCustomer(values, resetForm, setFieldValue)
        }>
        {({
          handleChange,
          handleSubmit,
          values,
          errors,
          isValid,
          setFieldValue,
        }) => {
          useEffect(() => {
            setFieldValue('gender', selectedGender);
          }, [selectedGender]);

          return (
            <View
              style={
                Platform.OS == 'windows'
                  ? [styles.centerAlign, {alignSelf: 'center', width: '60%'}]
                  : []
              }>
              <FlatList
                horizontal
                data={Users}
                renderItem={renderItem}
                keyExtractor={(elem, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                  // styles.marginTM,
                  styles.fullWidth,
                  styles.justifyBetween,
                ]}
              />
              <Input
                label={t('NAME')}
                placeholder={customer?.name ? customer?.name : t('ENTER_NAME')}
                onChangeText={handleChange('name')}
                labelValue={values.name}
                error={errors.name}
                required
              />

              <PhoneNumInput
                label={t('MOBILE_NUMBER')}
                keyboardType={'numeric'}
                placeholder={
                  customer?.mobileNo
                    ? customer?.mobileNo
                    : t('ENTER_MOBILE_NUMBER')
                }
                required={true}
                onChangeText={handleChange('mobileNo')}
                onChangeCode={code => {}}
                labelValue={values.mobileNo}
                error={phError}
                setError={setPhError}
              />
              <Input
                label={t('ADDRESS')}
                placeholder={
                  customer?.address ? customer?.address : t('ENTER_ADDRESS')
                }
                onChangeText={handleChange('address')}
                labelValue={values.address}
                error={errors.address}
              />
              <TextAreaInput
                label={t('NOTES')}
                placeholder={
                  customer?.notes ? customer?.notes : t('ENTER_NOTES')
                }
                onChangeText={handleChange('notes')}
                labelValue={values.notes}
                error={errors.notes}
                customStyle={styles.marginTXS}
              />

              <Button
                disable={!isValid || phError !== ''}
                title={routeCheck ? t('UPDATE') : t('SAVE')}
                style={[
                  {
                    marginTop: moderateScale(0),
                    marginBottom: moderateScale(50),
                    width: '100%',
                  },
                ]}
                onPress={handleSubmit}
              />

              <CustomRBSheet
                rbsheetRef={popUpRbRef}
                height={moderateScale(230)}>
                <PopUp
                  title={
                    routeCheck ? t('CUSTOMER_UPDATED') : t('CUSTOMER_ADDED')
                  }
                  onPress={() => {
                    navigation.goBack();
                    popUpRbRef.current.close();
                  }}
                  btns={routeCheck ? false : true}
                  btnTitle1={routeCheck ? t('CLOSE') : t('ADD_ANOTHER')}
                  onBtn1Press={() => {
                    popUpRbRef.current.close();
                  }}
                  onBtn2Press={() => {
                    routeCheck
                      ? navigation.goBack()
                      : fromBill || fromQuickBill || fromQuickMenu
                      ? addToBill()
                      : navigation.navigate('Customers');
                  }}
                  btnTitle2={t('CLOSE')}
                  name={customerName}
                  startText={`${t('CUSTOMER')} `}
                  endText={
                    routeCheck
                      ? ` ${t('UPDATED_SUCCESSFULLY')}`
                      : ` ${t('CUSTOMER_ADDED_SUCCESS')}`
                  }
                />
              </CustomRBSheet>
            </View>
          );
        }}
      </Formik>
    </Wrapper>
  );
};

export default AddCustomers;
