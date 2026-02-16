import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {decode as atob} from 'base-64';
import {default as React, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  pick,
  isErrorWithCode,
  errorCodes,
  types,
} from '@react-native-documents/picker';
import RNFS from '../../../components/CrossPlatformWrappers/RNFSWrapper';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import API, {BASE_URL} from '../../../api/apiList';
import BackButton from '../../../components/BackButton';
import Card from '../../../components/Card';
import SubsErrorModal from '../../../components/SubsErrorModal';
import List from '../../../components/list';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import Wrapper from '../../../components/wrapper';
import i18n from '../../../config/i18n';
import images from '../../../config/images';
import styles from '../../../GlobalStyles';
import {UserRoles} from '../../../helper/enums';
import {navigationRef} from '../../../navigation';
import {
  allCurrencies,
  allLanguage,
  deleteUserAccount,
  getTaxSettings,
  saveTaxSettings,
  setTaxSettings,
  updateCurrency,
  updateLanguage,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  changePass,
  logOut,
  resetPass,
  setUserData,
} from '../../../store/onBoarding';
import {downloadLink, setLoading1} from '../../../store/Products';
import FileViewer from 'react-native-file-viewer';
import {Alert, Platform} from 'react-native';
// import RNFS from '@react-native-windows/fs';
// import { writeFile,downloadFile, DocumentDirectoryPath } from '@react-native-windows/fs';
import Input from '../../../components/Input';
import {Formik} from 'formik';
``;
import {changePassSchema, ResetPassSchema} from '../../../config/forms';
import {Keyboard, Text, View} from 'react-native';
import Button from '../../../components/Button';
import ProductInputs from '../../../components/ProductInputs';
import {
  changeShopTime,
  deleteShopTime,
  getShopTime,
  updateMasterPassword,
} from '../../../store/Profile';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';
import moment from 'moment-timezone';
import {useIsFocused} from '@react-navigation/native';
import {formattedTimezones} from '../../../components/timezone';

const Settings = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {userData, accessToken} = useAppSelector(state => state.onBoarding);
  const {languages, taxSettings, currencies} = useAppSelector(
    state => state.Customers,
  );
  const isFocus = useIsFocused();
  const [showModal, setShowModal] = useState(false);
  const [printerAccess, setPrinterAccess] = useState(true);
  const [taxAccess, setTaxAccess] = useState(true);
  const [uploadAccess, setUploadAccess] = useState(true);
  const [staffAccess, setStaffAccess] = useState(true);
  const [toggleCheckBox, setToggleCheckBox] = useState(false);
  const [productsViaFile, setProductsViaFile] = useState(false);
  const [showTax, setShowTax] = useState(false);
  const [showCurrency, setShowCurrency] = useState(false);
  const [showMasterPassword, setShowMasterPassword] = useState(false);
  const [error, setError] = useState('');
  const [actionType, setActionType] = useState('');
  const [shoptiming, setShopTiming] = useState(null);
  const [shopTimeError, setShopTimeError] = useState('');

  const getTimezoneLabel = apiValue => {
    const tz = formattedTimezones.find(item => item.id === apiValue);
    if (!tz) return apiValue; // fallback if not found
    return tz;
  };

  // NOTE: we validate shop times proactively so a disabled Save button can still
  // show the validation message without requiring the user to press Save.

  const [shoptimeZone, setShoptimeZone] = useState(null);

  useEffect(() => {
    const timez = getTimezoneLabel(Localize.getTimeZone());
    setShoptimeZone(timez);
  }, []);

  useEffect(() => {
    getSettingsTax();
  }, []);

  const getSettingsTax = () => {
    dispatch(getTaxSettings());
  };

  const setSettingsTax = () => {
    businessRbsheet.current.close();

    let form = {...taxSettings, taxEnabled: true};
    dispatch(setTaxSettings(form))?.then(res => {
      if (res?.error?.message !== 'Rejected') {
        dispatch(saveTaxSettings(form));
        navigationRef?.navigate('TaxSettings');
      }
    });
  };

  const masterPasswordUpdate = () => {
    let form = {profilePassword: password, newMasterPassword: masterPassword};
    dispatch(updateMasterPassword(form))?.then(res => {
      if (res?.error?.message !== 'Rejected') {
        businessRbsheet.current.close();
      } else {
        setError(res.payload);
      }
    });
  };

  let languageName =
    userData?.profileSettings?.userDetail?.language?.languageName;

  const langListRef = useRef();
  const deleteRbRef = useRef();
  const logoutRbRef = useRef();
  const uploadErrorRB = useRef();
  const aboutRbSheet = useRef();
  const profileRbsheet = useRef();
  const addFileRbSheet = useRef();
  const businessRbsheet = useRef();
  const currencyListRef = useRef();
  const shoptimeRbRef = useRef();
  const shopSuccessRbRef = useRef();
  const resetShopRbRef = useRef();
  const changePassRbSheet = useRef();
  const passwordSuccessRb = useRef();

  const uploadOptions = [
    {
      name: t('UPLOAD_CSV'),
      icon: Platform.OS === 'windows' ? 'file-upload' : 'file-csv',
      type: Platform.OS === 'windows' ? 'MaterialIcons' : 'FontAwesome6',
      optionType: 'upload',
    },
    {
      name: t('DOWNLOAD_TEMPLATE'),
      icon: 'download',
      type: 'Feather',
      optionType: 'download',
    },
  ];
  const profileOptions = [
    {
      name: t('EDIT_PROFILE'),
      icon: 'person-outline',
      type: 'MaterialIcons',
      optionType: 'edit',
    },
    {
      name: t('CHANGE_PASSWORD'),
      icon: 'lock-outline',
      type: 'MaterialCommunityIcons',
      optionType: 'change',
    },
  ];

  const buisnessArray = [
    ...(userData?.role === UserRoles.SuperUser ||
    userData?.role === UserRoles.Manager
      ? [
          {
            title: t('STAFF'),
            leftIcon: 'users',
            rightIcon: 'arrow-right',
            iconType: 'Feather',
            onPress: () => {
              navigationRef?.navigate('Staff', {access: staffAccess});
              businessRbsheet.current.close();
            },
          },
        ]
      : []),
    ...(Platform.OS !== 'windows' &&
    userData?.role !== UserRoles.Waiter &&
    userData?.role !== UserRoles.Cashier
      ? [
          {
            title: t('ADD_PRODUCTS_VIA_FILE'),
            leftIcon: 'download',
            rightIcon: 'arrow-right',
            iconType: 'Feather',
            onPress: () => {
              if (!uploadAccess) {
                setShowModal(true);
              } else {
                // addFileRbSheet?.current?.open();
                setProductsViaFile(true);
              }
            },
          },
        ]
      : []),

    {
      title: t('PRINTER'),
      leftIcon: 'printer-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('Printer', {access: printerAccess});
        businessRbsheet.current.close();
      },
    },

    ...(userData?.role === UserRoles.SuperUser
      ? [
          {
            title: t('INV_SETUP'),
            leftIcon: 'file-text',
            rightIcon: 'arrow-right',
            iconType: 'Feather',
            onPress: () => {
              navigationRef?.navigate('InvoiceSetup');
              businessRbsheet.current.close();
            },
          },
        ]
      : []),
    ...(userData?.role !== UserRoles.Waiter
      ? [
          {
            title: t('TAX_SETTINGS'),
            leftIcon: 'assured-workload',
            rightIcon: 'arrow-right',
            iconType: 'MaterialIcons',
            onPress: () => {
              if (!taxAccess) {
                setShowModal(true);
              } else {
                if (taxSettings) {
                  if (taxSettings?.taxEnabled) {
                    navigationRef.navigate('TaxSettings');
                    businessRbsheet.current.close();
                  } else {
                    // enableTaxRB?.current?.open();
                    setShowTax(true);
                  }
                } else {
                  getSettingsTax();
                }
              }
            },
          },
        ]
      : []),

    ,
    ...(userData?.role === UserRoles.SuperUser
      ? [
          {
            title: t('CURRENCY'),
            leftIcon: 'cash-multiple',
            iconType: 'MaterialCommunityIcons',
            rightText:
              userData?.profileSettings?.currency?.currencyShortName?.trim(),
            rightImage:
              userData?.profileSettings?.currency?.currencyShortName?.trim() ===
              'USD'
                ? images.images.usflag
                : images.images.pakflag,
            onPress: () => {
              // currencyListRef.current.open();
              setShowCurrency(true);
            },
          },
        ]
      : []),
    ...(userData?.role === UserRoles.SuperUser
      ? [
          {
            title: t('SHOP_TIMING'),
            leftIcon: 'access-alarm',
            iconType: 'MaterialIcons',
            rightIcon: 'arrow-right',
            onPress: () => {
              businessRbsheet.current.close();
              setTimeout(() => {
                shoptimeRbRef.current.open();
              }, 200);
            },
          },
        ]
      : []),

    ...(userData?.role === UserRoles.SuperUser
      ? [
          {
            title: t('MASTER_PASSWORD'),
            leftIcon: 'lock-outline',
            rightIcon: 'arrow-right',
            iconType: 'MaterialCommunityIcons',
            onPress: () => {
              setShowMasterPassword(true);
            },
          },
        ]
      : []),
  ];

  const aboutArray = [
    {
      title: t('HELP'),
      leftIcon: 'info',
      rightIcon: 'arrow-right',
      iconType: 'Feather',
      onPress: () => {
        navigationRef?.navigate('Help');
        aboutRbSheet.current.close();
      },
    },

    {
      title: t('FAQS'),
      leftIcon: 'frequently-asked-questions',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('FAQs');
        aboutRbSheet.current.close();
      },
    },

    {
      title: t('TERMSNCONDION'),
      leftIcon: 'file-document-edit-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('TermsnConditions');
        aboutRbSheet.current.close();
      },
    },

    {
      title: t('PRIVACY_POLICY'),
      leftIcon: 'shield-plus-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('PrivacyPolicy');
        aboutRbSheet.current.close();
      },
    },
  ];

  const [password, setPassword] = useState('');
  const [shopStartTime, setShopStartTime] = useState('');
  const [shopEndTime, setShopEndTime] = useState('');
  const [masterPassword, setMasterPassword] = useState('');
  const [selectedPrinter, setSelectedPrinter] = useState('');
  const [selectedFileOption, setselectedFileOption] = useState('');
  const [file, setFile] = useState('');

  const isEndBeforeStart = () => {
    try {
      const start =
        typeof shopStartTime === 'object'
          ? moment(shopStartTime)
          : moment(shopStartTime, 'HH:mm:ss');
      const end =
        typeof shopEndTime === 'object'
          ? moment(shopEndTime)
          : moment(shopEndTime, 'HH:mm:ss');
      return end.isBefore(start);
    } catch (e) {
      return false;
    }
  };

  const isValidTime = shopStartTime && shopEndTime && !isEndBeforeStart();

  useEffect(() => {
    // If both times are present and end is before start, show error immediately
    if (shopStartTime && shopEndTime) {
      if (isEndBeforeStart()) {
        setShopTimeError(
          t('END_LESS_THAN_START') ||
            'End time cannot be earlier than start time',
        );
      } else {
        // clear when valid
        setShopTimeError('');
      }
    } else {
      // clear when incomplete (avoid showing error while picking)
      setShopTimeError('');
    }
  }, [shopStartTime, shopEndTime]);

  const settings = [
    {
      title: t('PROFILE_SETTINGS'),
      leftIcon: 'person-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialIcons',
      onPress: () => {
        profileRbsheet.current.open();
      },
    },

    // ...(userData?.role === UserRoles.SuperUser ||
    // userData?.role === UserRoles.Manager
    //   ? [
    //       {
    //         title: t('SUBSCRIPTIONS'),
    //         leftIcon: 'subscription',
    //         rightIcon: 'arrow-right',
    //         iconType: 'Feather',
    //         onPress: () => {
    //           navigationRef?.navigate('SubsHistory');
    //         },
    //       },
    //     ]
    //   : []),

    {
      title: t('BUS_SET'),
      leftIcon: 'businessIcon',
      rightIcon: 'arrow-right',
      iconType: 'Feather',
      onPress: () => {
        businessRbsheet.current.open();
      },
    },

    {
      title: t('LANGUAGE'),
      leftIcon: 'language',
      rightText: languageName,
      iconType: 'FontAwesome',
      onPress: () => {
        langListRef.current.open();
      },
    },

    {
      title: t('INVITE_LINK'),
      leftIcon: 'share-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('invitelink');
      },
    },

    {
      title: t('ABOUT'),
      leftIcon: 'question',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        aboutRbSheet.current.open();
      },
    },

    {
      title: t('LOGOUT'),
      leftIcon: 'logout',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        logoutRbRef?.current.open();
      },
    },

    ...(userData?.role === UserRoles.SuperUser
      ? [
          {
            title: t('DELETE_ACCOUNT'),
            leftIcon: 'trash-can-outline',
            iconType: 'MaterialCommunityIcons',
            onPress: () => deleteRbRef.current.open(),
            centerAlign: true,
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (isFocus) {
      fetchAll();
    }
  }, [isFocus]);

  const fetchAll = () => {
    dispatch(allCurrencies());
    dispatch(allLanguage());
    dispatch(getShopTime()).then(res => {
      if (res?.error?.message !== 'Rejected') {
        if (res?.payload?.body) {
          let {timeFrom, timeTo, timezone} = res?.payload?.body;
          setShopStartTime(timeFrom);
          setShopEndTime(timeTo);
          let timez = getTimezoneLabel(timezone);
          setShoptimeZone(timez);
          setShopTiming(res?.payload?.body);
        }
      }
    });
  };

  const handleAddFile = option => {
    setselectedFileOption(option);
    businessRbsheet?.current.close();
    if (option?.optionType === 'upload') {
      handlePick();
    } else {
      dispatch(downloadLink()).then(async res => {
        if (res?.error?.message !== 'Rejected') {
          await base64Download(
            res?.payload?.body?.fileContents,
            res?.payload?.body?.contentType,
            res?.payload?.body?.fileDownloadName,
          );
        }
      });
    }
  };

  const handlePick = () => {
    setTimeout(() => {
      openFilePicker(); // your picker function
    }, 300); // wait for navigation or modal animation
  };

  const handleChangePass = async (values, resetForm) => {
    Keyboard.dismiss();
    changePassRbSheet.current.close();
    dispatch(changePass(values)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        resetForm();
        setTimeout(() => {
          passwordSuccessRb.current.open();
        }, 200);
      }
    });
  };

  const handleChangeShopTime = async () => {
    // validate start/end before saving
    if (!shopStartTime || !shopEndTime) {
      setShopTimeError(
        t('SELECT_START_END_TIME') || 'Please select start and end time',
      );
      return;
    }

    shoptimeRbRef.current.close();

    let form = {
      shopId: userData?.profileSettings?.shopId,
      timeFrom:
        typeof shopStartTime == 'object'
          ? moment(shopStartTime).format('HH:mm:ss')
          : shopStartTime,
      timeTo:
        typeof shopEndTime == 'object'
          ? moment(shopEndTime).format('HH:mm:ss')
          : shopEndTime,
      timezone: shoptimeZone?.id,
    };

    dispatch(changeShopTime(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setTimeout(() => {
          shopSuccessRbRef.current.open();
          fetchShopTime();
        }, 200);
      }
    });
  };

  const handleDeleteShopTime = async () => {
    resetShopRbRef.current.close();
    dispatch(deleteShopTime()).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setTimeout(() => {
          setActionType('reset');
          shopSuccessRbRef?.current?.open();
        }, 200);
        fetchShopTime();
      }
    });
  };

  const fetchShopTime = () => {
    dispatch(getShopTime());
  };

  const handleError = err => {
    if (isErrorWithCode(err)) {
      switch (err.code) {
        case errorCodes.IN_PROGRESS:
          // console.warn('user attempted to present a picker, but a previous one was already presented')
          Toast.show({
            type: 'error',
            text1: t('ATTEMPT_FAIL'),
          });
          break;
        case errorCodes.UNABLE_TO_OPEN_FILE_TYPE:
          Toast.show({
            type: 'error',
            text1: t('UNABLE_TO_OPEN'),
          });
          break;
        case errorCodes.OPERATION_CANCELED:
          // ignore
          Toast.show({
            type: 'error',
            text1: t('USER_CANCEL_PICKER'),
          });

          break;
        default:
          Toast.show({
            type: 'error',
            text1: t('UNKNOWN_ERROR'),
          });
      }
    } else {
      console.log(err, 'k');
    }
  };

  const openFilePicker = async () => {
    try {
      const [res] = await pick({
        mode: 'open',
        type: [types.allFiles],
      });

      setFile(res); // Save the file URI
      uploadFile(res, res?.uri);
    } catch (err) {
      handleError(err);
    }
  };

  const uploadFile = async (res, filePath) => {
    // addFileRbSheet.current.close();
    businessRbsheet?.current?.close();

    dispatch(setLoading1(true));
    try {
      const formData = new FormData();
      // // Create a Blob object
      const fileBlob = {
        uri: filePath,
        type: res?.type, // Change this based on file type
        name: res?.name,
      };

      // Append the file to FormData
      formData.append('file', fileBlob);

      // API endpoint
      const url = `${BASE_URL}${API.UPLOAD_FILE}`; // Replace with your API endpoint

      // Configure headers
      const headers = {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${accessToken}`, // Add authorization if required
      };

      const response = await axios.post(url, formData, {headers});

      if (response?.data?.headers?.error == 409) {
        setFile(response?.data?.body);

        setTimeout(() => {
          uploadErrorRB.current.open();
        }, 200);
      } else if (response?.data?.headers?.error == 404) {
        Toast.show({
          type: 'error',
          text1: t('FILE_UPLOAD_ERROR'),
          text2: t('NO_RECORDS'),
        });
      } else {
        Toast.show({
          type: 'success',
          text1: t('FILE_UPLOAD_SUCCESS'),
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: t('ERROR_UPLOADING'),
      });
    } finally {
      dispatch(setLoading1(false));
    }
  };

  const base64Download = async (filebase64, type, name) => {
    try {
      const path = `${RNFS.TemporaryDirectoryPath}/${name}`;

      // Decode Base64 strings
      const decodedFile = atob(filebase64);

      // Write the file
      await RNFS.writeFile(path, decodedFile, 'ascii');

      await FileViewer.open(path, {
        showOpenWithDialog: true,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: t('FAILED_TO_DOWNLOAD'),
      });
    }
  };

  const changeLanguage = item => {
    langListRef.current.close();
    const form = {
      languageId: item?.languageId,
    };
    dispatch(updateLanguage(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        i18n.changeLanguage(item?.languageSymbol?.trim());
        updateLanguageInRedux(item);
        navigationRef.navigate('HomeTabs', {screen: t('SETTINGS')});
      }
    });
  };

  const updateLanguageInRedux = async values => {
    const updatedUserData = {
      ...userData, // spreading the existing object
      profileSettings: {
        ...userData.profileSettings,
        userDetail: {
          ...userData.profileSettings.userDetail,
          language: values,
        },
      },
    };

    dispatch(setUserData(updatedUserData));
    await AsyncStorage.setItem('language', values?.languageSymbol?.trim());
  };

  const changeCurrency = currency => {
    // currencyListRef?.current?.close();
    businessRbsheet?.current?.close();

    const form = {
      currencyId: currency?.currencyId,
    };
    dispatch(updateCurrency(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        updateCurrencyInRedux(currency);
      }
    });
  };

  const updateCurrencyInRedux = async values => {
    const updatedUserData = {
      ...userData, // spreading the existing object
      profileSettings: {
        ...userData.profileSettings,
        currency: values,
      },
    };
    dispatch(setUserData(updatedUserData));
  };

  const handleDeleteUser = () => {
    deleteRbRef.current.close();
    dispatch(
      deleteUserAccount({
        password: password,
      }),
    ).then(res => {
      if (res?.error?.message !== 'Rejected') {
        dispatch(logOut());
      }
    });
  };

  const onLogoutPress = () => {
    logoutRbRef.current.close();
    dispatch(logOut());
  };

  const heightPerOption = moderateScale(85);
  const heightPerOption2 = moderateScale(85);
  const to12HourFormat = time => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const formatTime = d => {
    const hours = d.getHours();
    const minutes = d.getMinutes();

    const period = hours >= 12 ? 'PM' : 'AM';
    const hr12 = hours % 12 === 0 ? 12 : hours % 12;
    const mm = minutes.toString().padStart(2, '0');
    return `${hr12}:${mm} ${period}`;
  };

  return (
    <Wrapper>
      <BackButton
        title={t('SETTINGS')}
        onPress={() => navigation.goBack()}
        style={{marginTop: moderateScale(10)}}
      />

      {settings?.map((setting, index) => {
        return (
          <Card
            key={index}
            title={setting?.title}
            leftIcon={setting?.leftIcon ?? null}
            rightIcon={setting?.rightIcon}
            iconType={setting?.iconType}
            rightText={setting?.rightText}
            rightImage={setting?.rightImage}
            onPress={setting?.onPress}
            centerAlign={setting?.centerAlign}
          />
        );
      })}

      <CustomRBSheet
        rbsheetRef={langListRef}
        height={Math.min(
          languages.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          data={languages}
          selected={languageName}
          onSelect={lang => changeLanguage(lang)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={currencyListRef}
        height={Math.min(
          currencies.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          data={currencies}
          selected={userData?.profileSettings?.currency}
          onSelect={currency => changeCurrency(currency)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={profileRbsheet}
        height={Math.min(2 * heightPerOption, moderateScale(400))}>
        <List
          data={profileOptions}
          selected={''}
          onSelect={option => {
            if (option?.name === t('CHANGE_PASSWORD')) {
              profileRbsheet.current.close();
              setTimeout(() => {
                changePassRbSheet.current.open();
              }, 200);
            } else {
              navigation.navigate('Profile');
              profileRbsheet.current.close();
            }
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={changePassRbSheet} height={moderateScale(370)}>
        <Text style={[styles.heading2, {textAlign: 'center'}]}>
          {t('CHANGE_PASSWORD')}
        </Text>
        <Formik
          initialValues={{oldPassword: '', newPassword: ''}}
          isInitialValid={false}
          validationSchema={changePassSchema}
          onSubmit={(values, {resetForm}) =>
            handleChangePass(values, resetForm)
          }>
          {({handleChange, handleSubmit, values, errors, isValid}) => (
            <View>
              <Input
                label={t('OLD_PASS')}
                required={true}
                placeholder={`${t('ENTER')} ${t('OLD_PASS')}`}
                secureTextEntry={true}
                onChangeText={handleChange('oldPassword')}
                labelValue={values.oldPassword}
                error={errors.oldPassword}
                textContentType={'password'}
                autoComplete={'password'}
              />

              <Input
                label={t('NEW_PASS')}
                required={true}
                placeholder={`${t('ENTER')} ${t('NEW_PASS')}`}
                secureTextEntry={true}
                onChangeText={handleChange('newPassword')}
                labelValue={values.newPassword}
                error={errors.newPassword}
                textContentType={'password'}
                autoComplete={'password'}
              />

              <Button
                disable={!isValid}
                title={t('CONFIRM')}
                onPress={handleSubmit}
              />
            </View>
          )}
        </Formik>
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={passwordSuccessRb} height={moderateScale(230)}>
        <PopUp
          onPress={() => {
            passwordSuccessRb.current.close();
          }}
          title={t('CHANGE_PASSWORD')}
          text={t('PASSWORD_CHANGE_SUCCESS')}
          centered
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={addFileRbSheet} height={moderateScale(250)}>
        <List
          title={t('UPLOAD_PRODUCTS')}
          data={uploadOptions}
          selected={selectedFileOption}
          onSelect={option => handleAddFile(option)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={businessRbsheet}
        // height={Math.min(buisnessArray.length * heightPerOption2, moderateScale(510),)}
        // height={showTax ? moderateScale(280) : Math.min(buisnessArray.length * heightPerOption2, moderateScale(510),)}

        height={
          showCurrency
            ? Math.max(currencies.length * heightPerOption, moderateScale(85))
            : productsViaFile || userData?.role === UserRoles.Waiter
            ? moderateScale(250)
            : showTax
            ? moderateScale(280)
            : showMasterPassword
            ? moderateScale(420)
            : Math.max(
                buisnessArray.length * heightPerOption2,
                moderateScale(510),
              )
        }
        onClose={() => {
          setProductsViaFile(false);
          setShowTax(false);
          setShowCurrency(false);
          setShowMasterPassword(false);
          setPassword('');
          setMasterPassword('');
          setError('');
        }}>
        {productsViaFile ? (
          <List
            title={t('UPLOAD_PRODUCTS')}
            data={uploadOptions}
            selected={selectedFileOption}
            onSelect={option => handleAddFile(option)}
          />
        ) : showTax ? (
          <PopUp
            onBtn1Press={() => businessRbsheet.current.close()}
            onBtn2Press={() => {
              setSettingsTax();
            }}
            disable={!toggleCheckBox}
            toggleCheckBox={toggleCheckBox}
            setToggleCheckBox={setToggleCheckBox}
            checkbox={true}
            enableTaxText={true}
            style={styles.centerAlign}
            title={t('ENABLE_TAX_TEXT')}
            text={t('ENABLE_CONFIRM_TXT')}
            btns={true}
            btnTitle2={t('ENABLE')}
            centered={true}
          />
        ) : showMasterPassword ? (
          <ProductInputs
            type="setmasterpassword"
            value={password}
            setValue={setPassword}
            value2={masterPassword}
            setValue2={setMasterPassword}
            reference={businessRbsheet}
            onSubmit={masterPasswordUpdate}
            error={error}
          />
        ) : showCurrency ? (
          <List
            data={currencies}
            selected={userData?.profileSettings?.currency}
            onSelect={currency => changeCurrency(currency)}
          />
        ) : (
          buisnessArray.map((setting, index) => (
            <Card
              key={index}
              title={setting?.title}
              leftIcon={setting?.leftIcon}
              rightIcon={setting?.rightIcon}
              iconType={setting?.iconType}
              rightText={setting?.rightText}
              rightImage={setting?.rightImage}
              onPress={setting?.onPress}
              centerAlign={setting?.centerAlign}
            />
          ))
        )}
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={aboutRbSheet}
        height={Math.min(
          aboutArray.length * heightPerOption2,
          moderateScale(350),
        )}>
        {aboutArray.map((setting, index) => {
          return (
            <Card
              key={index}
              title={setting?.title}
              leftIcon={setting?.leftIcon}
              rightIcon={setting?.rightIcon}
              iconType={setting?.iconType}
              rightText={setting?.rightText}
              rightImage={setting?.rightImage}
              onPress={setting?.onPress}
              centerAlign={setting?.centerAlign}
            />
          );
        })}
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={deleteRbRef}
        onClose={() => setPassword('')}
        height={moderateScale(370)}>
        <PopUp
          onBtn1Press={() => deleteRbRef.current.close()}
          onBtn2Press={handleDeleteUser}
          title={t('DELETE_ACCOUNT')}
          btns={true}
          text={t('DELETING_ACCOUNT_WARNING')}
          input={true}
          value={password}
          setValue={setPassword}
          disable={password == '' || password == null}
        />
      </CustomRBSheet>
      <CustomRBSheet rbsheetRef={shoptimeRbRef} height={moderateScale(500)}>
        <PopUp
          onBtn1Press={() => {
            shoptimeRbRef.current.close();
            if (shoptiming) {
              //if shop time exist it will work as a delete butto
              setTimeout(() => {
                resetShopRbRef.current.open();
              }, 200);
            }
          }}
          onBtn2Press={handleChangeShopTime}
          title={t('SET_SHOP_TIME')}
          btns={true}
          text={t('SHOP_TIME_TEXT')}
          timeInput={true}
          value={shopStartTime}
          setValue={setShopStartTime}
          value2={shopEndTime}
          setValue2={setShopEndTime}
          value3={shoptimeZone}
          setValue3={setShoptimeZone}
          btnTitle1={shoptiming ? t('RESET') : t('CANCEL')}
          btnTitle2={shoptiming ? t('UPDATE') : t('SAVE')}
          disable={!shopStartTime || !shopEndTime}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={() => {
          if (actionType === 'reset') {
            setShopEndTime('');
            setShopStartTime('');
            setShopTiming(null);
            const timez = getTimezoneLabel(Localize.getTimeZone());
            setShoptimeZone(timez);
          } else {
            fetchAll();
          }
          setActionType('');
        }}
        rbsheetRef={shopSuccessRbRef}
        height={moderateScale(270)}>
        <PopUp
          onPress={() => shopSuccessRbRef.current.close()}
          title={t('SHOP_TIME')}
          text={
            actionType == 'reset'
              ? t('SHOP_RESET_SUCCESS')
              : `${t('SHOP_TIME_SUCCESS')} ${
                  typeof shopStartTime === 'object'
                    ? formatTime(shopStartTime)
                    : to12HourFormat(shopStartTime)
                } ${t('TO')} ${
                  typeof shopEndTime === 'object'
                    ? formatTime(shopEndTime)
                    : to12HourFormat(shopEndTime)
                }.`
          }
          centered={actionType == 'reset' ? true : false}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={resetShopRbRef} height={moderateScale(250)}>
        <PopUp
          onBtn1Press={() => resetShopRbRef.current.close()}
          onBtn2Press={handleDeleteShopTime}
          title={t('RESET_SHOP_TIME')}
          text={`${t('RESET_SHOP_TEXT')} ${
            typeof shopStartTime === 'object'
              ? formatTime(shopStartTime)
              : to12HourFormat(shopStartTime)
          } ${t('TO')} ${
            typeof shopEndTime === 'object'
              ? formatTime(shopEndTime)
              : to12HourFormat(shopEndTime)
          }${t('?')}`}
          btns
          btnTitle2={t('RESET')}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={logoutRbRef} height={moderateScale(200)}>
        <PopUp
          onBtn1Press={() => logoutRbRef.current.close()}
          onBtn2Press={onLogoutPress}
          style={styles.centerAlign}
          title={t('LOGOUT')}
          text={t('LOGOUT_CONFIRM')}
          btns={true}
          btnTitle2={t('LOGOUT')}
          centered={true}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={uploadErrorRB} height={moderateScale(230)}>
        <PopUp
          onBtn1Press={() => uploadErrorRB.current.close()}
          onBtn2Press={async () => {
            await base64Download(
              file?.fileContents,
              file?.contentType,
              file?.fileDownloadName,
            );
          }}
          style={styles.centerAlign}
          title={t('UPLOAD_ERROR')}
          text={t('UPLOAD_ERROR_STATUS')}
          btns={true}
          btnTitle2={t('DOWNLOAD')}
          centered={true}
        />
      </CustomRBSheet>
      <SubsErrorModal
        isVisible={showModal}
        setIsVisible={setShowModal}
        onClose={() => {
          setShowModal(false);
        }}
      />
    </Wrapper>
  );
};

export default Settings;
