import {Formik} from 'formik';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import PhoneNumInput from '../../../components/PhoneInput';
import PopUp from '../../../components/PopUp';
import ProfileImageUpload from '../../../components/ProfileImgUpload';
import CustomRBSheet from '../../../components/RBSheet';
import DropDown from '../../../components/dropdown';
import List from '../../../components/list';
import Wrapper from '../../../components/wrapper';
import {convertToBase64, navigate} from '../../../config/constants';
import {ProfileSchema} from '../../../config/forms';
import {UserRoles} from '../../../helper/enums';
import {navigationRef} from '../../../navigation';
import {getShopType, updateProfile} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setUserData} from '../../../store/onBoarding';

const Profile = ({navigation, route}) => {
  const {t} = useTranslation();

  const dispatch = useAppDispatch();
  const popUpRef = useRef();
  const listRef = useRef();

  const {userData} = useAppSelector(state => state.onBoarding);

  const [selectedType, setSelectedType] = useState(
    userData?.profileSettings?.shopType || 'Others',
  );

  const {shopType} = useAppSelector(state => state.Customers);
  const [error, setError] = useState('');
  const [initialValues, setInitialValues] = useState({
    userImage: '',
    userFullName: '',
    shopTypeId: '',
    shopType: '',
    shopTypeOtherName: '',
    shopName: '',
    // email: '',
  });

  const fetchShop = () => {
    dispatch(getShopType());
  };

  useEffect(() => {
    fetchShop();
  }, []);

  useEffect(() => {
    initializeValues();
  }, []);

  const initializeValues = () => {
    const data = userData?.profileSettings?.userDetail;

    setInitialValues({
      userImage: data?.userImage ?? '',
      userFullName: data?.userFullName ?? '',
      shopTypeId: userData?.profileSettings?.shopTypeId,
      shopType: userData?.profileSettings?.shopType,
      shopTypeOtherName: userData?.profileSettings?.shopTypeOtherName ?? '',
      shopName: userData?.profileSettings?.shopName ?? '',
      // email: userData?.userEmail,
    });
  };

  const handleUpdate = values => {
    dispatch(updateProfile(values)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        updateInRedux(values);
        popUpRef.current.open();
      }
    });
  };

  const updateInRedux = values => {
    const updatedUserData = {
      ...userData, // spreading the existing object
      profileSettings: {
        ...userData.profileSettings,
        shopTypeId: values?.shopTypeId,
        shopType: values?.shopType,
        shopTypeOtherName: values?.shopTypeOtherName,
        shopName: values?.shopName,
        userDetail: {
          ...userData.profileSettings.userDetail,
          userImage: values?.userImage,
          userFullName: values?.userFullName,
        },
      },
    };

    dispatch(setUserData(updatedUserData));
  };

  const heightPerOption = verticalScale(80);
  return (
    <Wrapper>
      <BackButton
        title={t('PROFILE_SETTINGS')}
        onPress={() => {
          navigationRef.goBack();
        }}
      />

      <Formik
        initialValues={initialValues}
        validationSchema={ProfileSchema}
        isInitialValid={false}
        enableReinitialize={true}
        onSubmit={(values, {resetForm}) => {
          handleUpdate(values);
        }}>
        {({
          handleChange,
          handleSubmit,
          values,
          errors,
          touched,
          isValid,
          setFieldValue,
        }) => (
          <>
            <ProfileImageUpload
              setImage={async val => {
                let checkkk = await convertToBase64(val?.uri);
                setFieldValue('userImage', checkkk);
              }}
              image={{uri: values?.userImage}}
              // image={image?.uri ? image : {uri: savedImage}}
            />

            <Input
              label={t('NAME')}
              placeholder={t('ENTER_NAME')}
              onChangeText={handleChange('userFullName')}
              labelValue={values.userFullName}
              error={touched.name && errors.userFullName}
              textContentType={'name'}
              autoComplete={'name'}
            />
            <Input
              label={t('BUSINESS_NAME')}
              placeholder={`${t('ENTER')} ${t('BUSINESS_NAME')}`}
              editable={userData?.role === UserRoles.SuperUser ? true : false}
              onChangeText={handleChange('shopName')}
              labelValue={values.shopName}
              error={touched.shopName && errors.shopName}
              textContentType={'organizationName'}
              autoComplete={'organization'}
            />
            {/* 
            <Input
              label={t('EMAIL')}
              placeholder={t('ENTER_EMAIL')}
              editable={false}
              onChangeText={handleChange('email')}
              labelValue={values.email}
            /> */}

            <DropDown
              disableType={
                userData?.role === UserRoles.SuperUser ? false : true
              }
              label={t('TYPE_OF_BUSINESS')}
              onSelect={() => listRef.current.open()}
              placeholder={selectedType}
              customStyle={{width: '100%'}}
              rightIcon={true}
              value={values.shopType}
            />

            {values?.shopType === 'Others' ? (
              <Input
                placeholder={t('ENTER_TYPE_OF_BUSINESS')}
                onChangeText={handleChange('shopTypeOtherName')}
                labelValue={values.shopTypeOtherName}
                error={touched.shopTypeOtherName && errors.shopTypeOtherName}
              />
            ) : null}

            {userData?.profileSettings?.userDetail?.cellNumber ? (
              <PhoneNumInput
                label={t('PH_NUM')}
                disableFlag={true}
                labelValue={userData?.userName}
                error={error}
                setError={setError}
                onChangeCode={() => {}}
                onChangeText={() => {}}
              />
            ) : (
              <Input
                label={t('EMAIL')}
                labelValue={userData?.userName}
                editable={false}
              />
            )}

            {/* <Input
              label={t('PASSWORD')}
              secureTextEntry={true}
              onChangeText={handleChange('password')}
              value={values.password}
              error={touched.password && errors.password}
            /> */}
            <Button
              disable={!isValid}
              onPress={handleSubmit}
              title={t('SAVE')}
            />

            <CustomRBSheet rbsheetRef={popUpRef} height={moderateScale(230)}>
              <PopUp
                title={t('PROFILE_UPDATED')}
                text={t('PROFILE_UPDATED_SUCCESS')}
                onPress={() => navigate({navigation, back: true})}
              />
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={listRef}
              height={Math.min(
                shopType.length * heightPerOption,
                moderateScale(400),
              )}>
              <List
                data={shopType}
                selected={selectedType}
                onSelect={type => {
                  setSelectedType(type);
                  setFieldValue('shopType', type?.shopType);
                  setFieldValue('shopTypeId', type?.shopTypeId);
                  listRef.current.close();
                }}
              />
            </CustomRBSheet>
          </>
        )}
      </Formik>
    </Wrapper>
  );
};

export default Profile;
