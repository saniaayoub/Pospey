import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {decode as atob} from 'base-64';
import {default as React, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
// import DocumentPicker from 'react-native-document-picker';
import RNFS from 'react-native-fs';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import API, {BASE_URL} from '../../../api/apiList';
import BackButton from '../../../components/BackButton';
import Card from '../../../components/Card';
import ErrorModal from '../../../components/ErrorModal';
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
  checkAccess,
  deleteUserAccount,
  getTaxSettings,
  saveTaxSettings,
  setTaxSettings,
  updateCurrency,
  updateLanguage,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {logOut, setUserData} from '../../../store/onBoarding';
import {downloadLink, setLoading1} from '../../../store/Products';

const Settings = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {userData, accessToken} = useAppSelector(state => state.onBoarding);
  const {languages, taxSettings, currencies} = useAppSelector(
    state => state.Customers,
  );
  const [showModal, setShowModal] = useState(false);
  const [printerAccess, setPrinterAccess] = useState(true);
  const [taxAccess, setTaxAccess] = useState(true);
  const [uploadAccess, setUploadAccess] = useState(true);
  const [staffAccess, setStaffAccess] = useState(true);

  useEffect(() => {
    getSettingsTax();
    // checkAccessAll('Printer', setPrinterAccess);
  }, []);

  const getSettingsTax = () => {
    dispatch(getTaxSettings());
  };

  const setSettingsTax = () => {
    enableTaxRB.current.close();
    let form = {...taxSettings, taxEnabled: true};
    dispatch(setTaxSettings(form))?.then(res => {
      if (res?.error?.message !== 'Rejected') {
        dispatch(saveTaxSettings(form));
        navigationRef?.navigate('TaxSettings');
      }
    });
  };

  const checkAccessAll = (type, setAccess) => {
    let form = {
      type: type,
    };
    setAccess(false);

    dispatch(checkAccess(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        setAccess(res?.payload?.body?.access);
      }
    });
  };

  let languageName =
    userData?.profileSettings?.userDetail?.language?.languageName;

  const langListRef = useRef();
  const deleteRbRef = useRef();
  const logoutRbRef = useRef();
  const uploadErrorRB = useRef();
  const enableTaxRB = useRef();

  const printerRbRef = useRef();
  const currencyListRef = useRef();
  const addFileRbSheet = useRef();

  const printerOptions = [
    {name: t('INTERNET'), icon: 'antenna', type: 'MaterialCommunityIcons'},
    {name: t('BLUETOOTH'), icon: 'bluetooth-searching', type: 'MaterialIcons'},
    {name: t('USB'), icon: 'usb', type: 'MaterialCommunityIcons'},
  ];

  const uploadOptions = [
    {
      name: t('UPLOAD_CSV'),
      icon: 'file-csv',
      type: 'FontAwesome6',
      optionType: 'upload',
    },
    {
      name: t('DOWNLOAD_TEMPLATE'),
      icon: 'download',
      type: 'Feather',
      optionType: 'download',
    },
  ];

  const [password, setPassword] = useState('');
  const [selectedPrinter, setSelectedPrinter] = useState('');
  const [selectedFileOption, setselectedFileOption] = useState('');
  const [file, setFile] = useState('');

  const heightPerOption = moderateScale(100);

  const settings = [
    {
      title: t('PROFILE_SETTINGS'),
      leftIcon: 'person-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialIcons',
      onPress: () => {
        navigationRef?.navigate('Profile');
      },
    },
    ...(userData.role === UserRoles.SuperUser ||
    userData.role === UserRoles.Manager
      ? [
          {
            title: t('STAFF'),
            leftIcon: 'users',
            rightIcon: 'arrow-right',
            iconType: 'Feather',

            onPress: () => {
              navigationRef?.navigate('Staff', {access: staffAccess});
            },
          },
        ]
      : []),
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
            } else {
              enableTaxRB?.current?.open();
            }
          } else {
            getSettingsTax();
          }
        }
      },
    },

    {
      title: t('ADD_PRODUCTS_VIA_FILE'),
      leftIcon: 'download',
      rightIcon: 'arrow-right',
      iconType: 'Feather',
      onPress: () => {
        if (!uploadAccess) {
          setShowModal(true);
        } else {
          addFileRbSheet?.current?.open();
        }
      },
    },
    {
      title: t('PRINTER'),
      leftIcon: 'printer-outline',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('Printer', {access: printerAccess});
      },
    },

    ...(userData.role === UserRoles.SuperUser
      ? [
          {
            title: t('INV_SETUP'),
            leftIcon: 'file-text',
            rightIcon: 'arrow-right',
            iconType: 'Feather',
            onPress: () => {
              navigationRef?.navigate('InvoiceSetup');
            },
          },
        ]
      : []),

    ...(userData.role === UserRoles.SuperUser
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
              currencyListRef.current.open();
            },
          },
        ]
      : []),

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
      title: t('HELP'),
      leftIcon: 'info',
      rightIcon: 'arrow-right',
      iconType: 'Feather',
      onPress: () => {
        navigationRef?.navigate('Help');
      },
    },
    {
      title: t('FAQS'),
      leftIcon: 'frequently-asked-questions',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigationRef?.navigate('FAQs');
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
      title: t('LOGOUT'),
      leftIcon: 'logout',
      rightIcon: 'arrow-right',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        logoutRbRef?.current.open();
      },
    },

    ...(userData.role === UserRoles.SuperUser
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
    fetchAll();
  }, []);

  const fetchAll = () => {
    dispatch(allCurrencies());
    dispatch(allLanguage());
  };

  const handleAddFile = option => {
    setselectedFileOption(option);
    addFileRbSheet?.current.close();

    if (option?.optionType === 'upload') {
      openFilePicker();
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

  // Open file picker and select file
  const openFilePicker = async () => {
    try {
      // const res = await DocumentPicker.pick({
      //   type: [DocumentPicker.types.allFiles], // You can specify file types if needed
      // });
      // setFile(res[0]); // Save the file URI
      // uploadFile(res[0], res[0]?.uri);
    } catch (err) {
      // if (DocumentPicker.isCancel(err)) {
      //   Toast.show({
      //     type: 'error',
      //     text1: 'User cancelled the picker',
      //   });
      // } else {
      //   Toast.show({
      //     type: 'error',
      //     text1: 'Unknown Error occcured.',
      //   });
      // }
    }
  };

  const uploadFile = async (res, filePath) => {
    addFileRbSheet.current.close();

    dispatch(setLoading1(true));
    try {
      const formData = new FormData();
      const correctedFilePath = filePath.startsWith('file://')
        ? filePath
        : `file://${filePath}`;

      const fileData = await RNFS.readFile(correctedFilePath, 'base64');

      // Create a Blob object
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
          text1: 'File Upload Error',
          text2: 'No Records found.',
        });
      } else {
        Toast.show({
          type: 'success',
          text1: 'File uploaded successfully',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'An error occurred while uploading.',
      });
    } finally {
      dispatch(setLoading1(false));
    }
  };

  const base64Download = async (filebase64, type, name) => {
    try {
      const path = `${RNFS.DownloadDirectoryPath}/${name}`;

      // Decode Base64 strings
      const decodedFile = atob(filebase64);

      // Write the file
      await RNFS.writeFile(path, decodedFile, 'ascii');
      Toast.show({
        type: 'success',
        text1: 'Download Complete',
        text2: `File saved at ${path}`,
      });

      uploadErrorRB?.current?.close();
    } catch (error) {
      console.error('Error downloading file:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to download file',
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
    currencyListRef?.current?.close();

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
    logoutRbRef.current.open();
    dispatch(logOut());
  };

  return (
    <Wrapper>
      <BackButton title={t('SETTINGS')} onPress={() => navigation.goBack()} />
      {settings.map(setting => {
        return (
          <Card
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

      <CustomRBSheet rbsheetRef={addFileRbSheet} height={moderateScale(250)}>
        <List
          title={t('UPLOAD_PRODUCTS')}
          data={uploadOptions}
          selected={selectedFileOption}
          onSelect={option => handleAddFile(option)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={printerRbRef}
        height={Math.min(
          printerOptions.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          title={t('SELECT_PRINTER')}
          data={printerOptions}
          selected={selectedPrinter}
          onSelect={option => setSelectedPrinter(option)}
        />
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

      <CustomRBSheet rbsheetRef={enableTaxRB} height={moderateScale(230)}>
        <PopUp
          onBtn1Press={() => enableTaxRB.current.close()}
          onBtn2Press={() => {
            setSettingsTax();
          }}
          style={styles.centerAlign}
          title={t('ENABLE_TAX_SETT')}
          text={t('ENABLE_CONFIRM_TXT')}
          btns={true}
          btnTitle2={t('ENABLE')}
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
      <ErrorModal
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
