import {Formik} from 'formik';
import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Platform, ScrollView, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import CameraOpt from '../../../components/CamerOptions';
import Card from '../../../components/Card';
import DropDown from '../../../components/dropdown';
import Input from '../../../components/Input';
import List from '../../../components/list';
import PhoneNumInput from '../../../components/PhoneInput';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import TextAreaInput from '../../../components/TextArea';
import Wrapper from '../../../components/wrapper';
import {convertToBase64, navigate} from '../../../config/constants';
import {HelpSchema} from '../../../config/forms';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {helpEmail} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';

const Help = ({navigation}) => {
  const {t} = useTranslation();
  const {userData} = useAppSelector(state => state.onBoarding);

  const dispatch = useAppDispatch();
  const listRef = useRef();
  const userAddedRBRef = useRef();
  const userDeletedRBRef = useRef();
  const deleteRbRef = useRef();
  const staffRbRef = useRef();
  const successRBSheet = useRef();
  const [inError, setInError] = useState('');

  const [imagesList, setImagesList] = useState([]);
  const [selectedType, setSelectedType] = useState(t('OTHERS'));

  const [show, setShow] = useState(null);
  const subjectData = [
    {id: 1, subject: t('TECHNICAL_SUPPORT')},
    {id: 2, subject: t('BUG_FIX')},
    {id: 3, subject: t('SUGGESTION_FEEDBACK')},
    {id: 4, subject: t('OTHERS')},
  ];
  const initialValues = {
    email: userData?.profileSettings?.userDetail?.cellNumber
      ? ''
      : userData?.userName,
    subject: selectedType,
    message: '',
    attachments: imagesList,
  };

  const attachmentToggle = () => {
    setShow(!show);
  };

  const handleImageSelect = async newImage => {
    const base64String = await convertToBase64(newImage.uri);

    const imageName = newImage.name;

    let updatee = [...imagesList, {name: imageName, base64String}];
    setImagesList([...imagesList, {name: imageName, base64String}]);
    setShow(false);

    return updatee;
  };

  const handleImagePress = uri => {};

  const deleteImage = uri => {
    setImagesList(imagesList.filter(item => item.base64String !== uri));
  };

  const handleHelpSubmit = async (values, resetForm) => {
    Keyboard.dismiss();

    const formattedAttachments = imagesList.map(img => ({
      name: img.name,
      base64StringFile: img.base64String,
    }));

    const payload = {
      ...values,
      attachments: formattedAttachments,
    };

    dispatch(helpEmail(payload)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        successRBSheet?.current.open();
        resetForm();
      }
    });
  };

  const validateInput = value => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailRegex.test(value)) {
      return {type: 'email', isValid: true};
    }

    return {type: null, isValid: false};
  };

  return (
    <Wrapper>
      <BackButton
        title={t('HELP')}
        onPress={() => navigate({navigation, back: true})}
      />

      <Formik
        initialValues={initialValues}
        validationSchema={HelpSchema}
        isInitialValid={false}
        onSubmit={(values, {resetForm}) => handleHelpSubmit(values, resetForm)}>
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          setFieldValue,
          values,
          isValid,
        }) => (
          <View>
            {userData?.profileSettings?.userDetail?.cellNumber ? (
              <>
                <PhoneNumInput
                  label={t('PH_NUM')}
                  disableFlag={true}
                  labelValue={userData?.userName}
                  error={''}
                  setError={() => {}}
                  onChangeCode={() => {}}
                  onChangeText={() => {}}
                />

                <Input
                  label={t('EMAIL')}
                  required={true}
                  placeholder={t('ENTER_EMAIL')}
                  labelValue={values.email}
                  error={inError}
                  onChangeText={text => {
                    setFieldValue('email', text);
                    if (validateInput(text).isValid) {
                      setInError('');
                    } else {
                      setInError('Enter a valid email');
                    }
                  }}
                />
              </>
            ) : (
              <Input
                label={t('EMAIL')}
                required={true}
                editable={false}
                placeholder={t('ENTER_EMAIL')}
                labelValue={userData?.userName}
                onChangeText={handleChange('email')}
                style={{marginTop: moderateScale(-10)}}
              />
            )}

            <DropDown
              label={t('SUBJECT')}
              required={true}
              onSelect={() => listRef.current.open()}
              placeholder={t('OTHERS')}
              customStyle={{width: '100%'}}
              rightIcon={true}
              value={selectedType}
            />

            <TextAreaInput
              required={true}
              label={t('MESSAGE')}
              placeholder={t('ENTER_YOUR_QUERY')}
              onChangeText={handleChange('message')}
              onBlur={handleBlur('message')}
              labelValue={values.message}
            />
            {Platform.OS == 'windows' ? null : (
              <Button
                title={t('ADD_ATTACHMENT')}
                leftIcon="image-plus"
                iconColor={theme.colors.primary}
                onPress={attachmentToggle}
                style={[
                  styles.whiteBtn,
                  styles.smallHeightBtn,
                  styles.marginVS,
                ]}
                textStyle={[styles.normalSmall, {color: theme.colors.primary}]}
              />
            )}

            {show ? (
              <View
                style={{
                  alignItems: 'center',
                  alignSelf: 'center',
                  width: '65%',
                }}>
                <CameraOpt
                  setImage={async val => {
                    let a = await handleImageSelect(val);
                    setFieldValue('attachments', a);
                  }}
                  image={() => console.log('imageee')}
                />
              </View>
            ) : null}

            <ScrollView style={styles.marginTS}>
              {imagesList.map((img, index) => (
                <Card
                  key={index}
                  onPress={() => handleImagePress(img.base64String)}
                  rightIconTouch={true}
                  onPressRightIcon={() => deleteImage(img.base64String)}
                  title={`Image ${index + 1}`}
                  leftImage={{uri: img.base64String}}
                  iconColor={theme.colors.red}
                  iconSize={moderateScale(24)}
                  rightIcon={'x-circle'}
                  iconType={'Feather'}
                />
              ))}
            </ScrollView>

            <Button
              disable={!isValid}
              title={t('SUBMIT')}
              onPress={handleSubmit}
            />

            <CustomRBSheet rbsheetRef={listRef} height={moderateScale(320)}>
              <List
                data={subjectData}
                selected={selectedType}
                onSelect={val => {
                  setSelectedType(val.subject);
                  setFieldValue('subject', val.subject);
                  listRef.current.close();
                }}
              />
            </CustomRBSheet>

            <CustomRBSheet rbsheetRef={staffRbRef} height={moderateScale(450)}>
              <ProductInputs
                type="staff"
                onSubmit={() => {
                  staffRbRef?.current.close();
                  setTimeout(() => userAddedRBRef.current.open(), 100);
                }}
              />
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={userAddedRBRef}
              height={moderateScale(200)}>
              <PopUp
                onPress={() => userAddedRBRef.current.close()}
                style={styles.centerAlign}
                title={t('USER_ADDED')}
                text={t('USER_ADDED_SUCCESS')}
                btns={true}
                btnTitle1={t('ADD_USER')}
                btnTitle2={t('CLOSE')}
              />
            </CustomRBSheet>

            <CustomRBSheet rbsheetRef={deleteRbRef} height={moderateScale(260)}>
              <PopUp
                onPress={() => deleteRbRef.current.close()}
                title={t('DELETE_USER')}
                btns={true}
                text={t('DELETE_USER_WARNING')}
                onBtn2Press={() => {
                  deleteRbRef?.current.close();
                  setTimeout(() => userDeletedRBRef.current.open(), 100);
                }}
              />
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={userDeletedRBRef}
              height={moderateScale(200)}>
              <PopUp
                onPress={() => userDeletedRBRef.current.close()}
                style={styles.centerAlign}
                title={t('USER_DELETED')}
                text={t('USER_REMOVED')}
              />
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={successRBSheet}
              height={moderateScale(250)}>
              <PopUp
                onPress={() => successRBSheet.current.close()}
                style={styles.centerAlign}
                title={t('HELP_HEADING')}
                text={t('HELP_SUCCESS_TEXT_2')}
              />
            </CustomRBSheet>
          </View>
        )}
      </Formik>
    </Wrapper>
  );
};
export default Help;
