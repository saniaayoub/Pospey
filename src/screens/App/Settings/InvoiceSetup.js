import React, {useEffect, useRef, useState} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Octicons from 'react-native-vector-icons/Octicons';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import CameraOpt from '../../../components/CamerOptions';
import Input from '../../../components/Input';
import CustomRBSheet from '../../../components/RBSheet';
import TextAreaInput from '../../../components/TextArea';
import Wrapper from '../../../components/wrapper';
import {convertToBase64, navigate} from '../../../config/constants';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {getinvoiceSetup, setInvoiceSetup} from '../../../store/Profile';
import {useTranslation} from 'react-i18next';
import {isPng} from '../../../helper/functions';
import Toast from 'react-native-toast-message';

const InvoiceSetup = ({navigation}) => {
  const dispatch = useAppDispatch();
  const cameraRef = useRef();
  const logoRef = useRef();
  const [show, setShow] = useState(false);
  const [show1, setShow1] = useState(false);
  const [tab, setTab] = useState(2);
  const {t} = useTranslation();
  const fetchInvoiceData = async () => {
    await dispatch(getinvoiceSetup());
  };
  const {userData} = useAppSelector(state => state.onBoarding);
  const {invoiceSetup} = useAppSelector(state => state.Profile);
  const [edit, setEdit] = useState(false);
  const [isDesktopChanged, setIsDesktopChanged] = useState(false);
  const [isThermalChanged, setIsThermalChanged] = useState(false);
  const [option, setOption] = useState(null);

  let shopName = userData?.profileSettings?.shopName;
  // console.log(userData?.profileSettings?.shopName, 'datata§');
  const [desktopData, setDesktopData] = useState({
    invoicePrintType: 'Desktop',
    invoiceLogo: '',
    termsAndConditions: '',
    bussinessName: shopName,
    address: '',
    contactNumber: '',
  });

  const [thermalData, setThermalData] = useState({
    invoicePrintType: 'Thermal',
    invoiceLogo: '',
    termsAndConditions: '',
    bussinessName: shopName,
    address: '',
    contactNumber: '',
  });

  useEffect(() => {
    invoiceSetup.map(item => {
      if (item.invoicePrintType === 'Desktop') {
        setDesktopData({
          invoicePrintType: item.invoicePrintType,
          termsAndConditions: item.termsAndConditions,
          invoiceLogo: item.invoiceLogo,
          bussinessName: item.bussinessName || shopName,
          address: item.address,
          contactNumber: item.contactNumber,
        });
      } else if (item.invoicePrintType === 'Thermal') {
        setThermalData({
          invoicePrintType: item.invoicePrintType,
          invoiceLogo: item.invoiceLogo,
          termsAndConditions: item.termsAndConditions,
          bussinessName: item.bussinessName || shopName,
          address: item.address,
          contactNumber: item.contactNumber,
        });
      }
    });
  }, [invoiceSetup]);

  const setInvoice = async () => {
    let updatedData;
    if (tab === 1) {
      updatedData = {...desktopData, invoiceLogo: desktopData?.invoiceLogo};
    } else {
      updatedData = {...thermalData, invoiceLogo: thermalData?.invoiceLogo};
    }

    await dispatch(setInvoiceSetup(updatedData))
      .then(res => {
        if (res?.error?.message !== 'Rejected') {
          fetchInvoiceData();
          if (tab === 1) {
            setIsDesktopChanged(false);
          } else {
            setIsThermalChanged(false);
          }
        }
      })
      .catch(e => console.log(e, 'err'));
  };

  const toggle = () => {
    setShow(!show);
  };

  const toggle1 = () => {
    setShow1(!show1);
  };

  const switchToggle = id => {
    setTab(id);
  };

  const imageToggle = id => {
    setOption(id);

    if (tab === 1) {
      setDesktopData(prev => ({...prev, invoiceLogo: null}));
    } else {
      setThermalData(prev => ({...prev, invoiceLogo: null}));
    }

    logoRef.current.close();
  };

  const editToggle = id => {
    setOption(id);
    if (tab === 1) {
      setEdit(true);
    } else {
      setEdit(true);
    }
  };

  const logoToggle = () => {
    cameraRef.current.open();
  };

  const areFieldsFilled = () => {
    const data = tab === 1 ? desktopData : thermalData;
    return (
      data.bussinessName &&
      data.address &&
      data.contactNumber &&
      data.invoiceLogo &&
      data.termsAndConditions
    );
  };

  return (
    <Wrapper>
      <BackButton
        title={t('INV_SETUP')}
        onPress={() => navigate({navigation, back: true})}
      />

      <View>
        <View style={styless.tab}>
          <TouchableOpacity
            style={[
              styless.tabStyle,
              {
                backgroundColor:
                  tab === 1 ? theme.colors.secondary : theme.colors.surface,
                borderColor:
                  tab === 1 ? theme.colors.primary : theme.colors.border,
              },
            ]}
            onPress={() => switchToggle(1)}>
            <Text
              style={[
                styles.regularBold,
                {
                  fontFamily:
                    tab === 1 ? theme.fonts.semiBold : theme.fonts.regular,
                },
              ]}>
              {t('DESKTOP')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styless.tabStyle,
              {
                backgroundColor:
                  tab === 2 ? theme.colors.secondary : theme.colors.surface,
                borderColor:
                  tab === 2 ? theme.colors.primary : theme.colors.border,
              },
            ]}
            onPress={() => switchToggle(2)}>
            <Text
              style={[
                styles.regularBold,
                {
                  fontFamily:
                    tab === 2 ? theme.fonts.semiBold : theme.fonts.regular,
                },
              ]}>
              {t('THERMAL')}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.heading4, {fontSize: moderateScale(20)}]}>
          {t('HEAD_SECTION')}
        </Text>

        <View style={styless.imageSection}>
          {tab === 1 && desktopData?.invoiceLogo ? (
            <TouchableOpacity onPress={() => logoRef.current.open()}>
              <Image
                source={{uri: desktopData?.invoiceLogo}}
                style={styles.imgLogo}
              />
            </TouchableOpacity>
          ) : tab === 2 && thermalData?.invoiceLogo ? (
            <TouchableOpacity onPress={() => logoRef.current.open()}>
              <Image
                source={{uri: thermalData?.invoiceLogo}}
                style={styles.imgLogo}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styless.imageView} onPress={logoToggle}>
              <Octicons
                name={'image'}
                color={theme.colors.primary}
                size={moderateScale(20)}
              />
              <Text style={styless.text}>{t('ADD_LOGO')}</Text>
            </TouchableOpacity>
          )}

          <View>
            <Text style={styless.imageText}>
              {t('Dimensions: 50px by 50px')}
            </Text>
            <Text style={styless.imageText}>
              {tab == 1 ? t('ACCEPTED_FILES') : t('ACCEPTED_FILES_THERMAL')}
            </Text>
            <Text style={styless.imageText}>
              {tab === 2 ? t('LOGO_COLOR') : t('LOGO_BACK_COLOR')}
            </Text>
            <Text style={styless.imageText}>{t('MAX_FILE_SIZE')}</Text>
          </View>
        </View>

        <Input
          label={t('BUSINESS_NAME')}
          placeholder={`${t('ENTER')} ${t('BUSINESS_NAME')}`}
          labelValue={
            tab === 1 ? desktopData.bussinessName : thermalData.bussinessName
          }
          onChangeText={val => {
            tab === 1
              ? setDesktopData(prev => ({...prev, bussinessName: val}))
              : setThermalData(prev => ({...prev, bussinessName: val}));

            if (tab === 1) {
              setIsDesktopChanged(true);
            } else {
              setIsThermalChanged(true);
            }
          }}
        />

        {tab === 1 && (
          <View>
            <TouchableOpacity style={styless.footerSection} onPress={toggle}>
              <Text style={[styles.heading4, {fontSize: moderateScale(20)}]}>
                {t('ADD_FOOTER')}
              </Text>
              <FontAwesome6
                name={show ? 'minus' : 'plus'}
                size={moderateScale(20)}
                color={theme.colors.darkGrey}
              />
            </TouchableOpacity>

            {show ? (
              <TextAreaInput
                label={t('TERMSNCONDION')}
                placeholder={`${t('ENTER')} ${t('TERMSNCONDION')}`}
                labelValue={desktopData.termsAndConditions}
                onChangeText={val => {
                  setDesktopData(prev => ({...prev, termsAndConditions: val}));
                  setIsDesktopChanged(true);
                }}
              />
            ) : null}
          </View>
        )}

        <Input
          label={t('ADDRESS')}
          placeholder={t('ENTER_ADDRESS')}
          labelValue={tab === 1 ? desktopData.address : thermalData.address}
          onChangeText={val => {
            tab === 1
              ? setDesktopData(prev => ({...prev, address: val}))
              : setThermalData(prev => ({...prev, address: val}));

            if (tab === 1) {
              setIsDesktopChanged(true);
            } else {
              setIsThermalChanged(true);
            }
          }}
        />

        <Input
          label={t('CONTACT')}
          placeholder={`${t('ENTER')} ${t('CONTACT')}`}
          labelValue={
            tab === 1 ? desktopData.contactNumber : thermalData.contactNumber
          }
          onChangeText={val => {
            tab === 1
              ? setDesktopData(prev => ({...prev, contactNumber: val}))
              : setThermalData(prev => ({...prev, contactNumber: val}));

            if (tab === 1) {
              setIsDesktopChanged(true);
            } else {
              setIsThermalChanged(true);
            }
          }}
        />

        {tab === 2 && (
          <View>
            <TouchableOpacity style={styless.footerSection} onPress={toggle1}>
              <Text style={[styles.heading4, {fontSize: moderateScale(20)}]}>
                {t('ADD_FOOTER')}
              </Text>
              <FontAwesome6
                name={show1 ? 'minus' : 'plus'}
                size={moderateScale(20)}
                color={theme.colors.darkGrey}
              />
            </TouchableOpacity>

            {show1 ? (
              <TextAreaInput
                label={t('TERMSNCONDION')}
                placeholder={`${t('ENTER')} ${t('TERMSNCONDION')}`}
                labelValue={thermalData.termsAndConditions}
                onChangeText={val => {
                  setThermalData(prev => ({...prev, termsAndConditions: val}));

                  setIsThermalChanged(true);
                }}
              />
            ) : null}
          </View>
        )}

        <Button
          disable={tab === 1 ? !isDesktopChanged : !isThermalChanged} // Disable based on the active tab
          title={t('SUBMIT')}
          onPress={() => setInvoice()}
        />

        <CustomRBSheet
          rbsheetRef={cameraRef}
          onClose={() => {
            setOption(null);
          }}
          height={moderateScale(150)}>
          <CameraOpt
            setImage={async img => {
              if (tab === 1) {
                let convert = await convertToBase64(img?.uri);
                setDesktopData(prev => ({...prev, invoiceLogo: convert}));
                setIsDesktopChanged(true);
              } else {
                const check = isPng(img?.uri);

                if (!check) {
                  Toast.show({
                    type: 'error',
                    text1: t('ACCEPTED_FILES_THERMAL'),
                  });
                  return;
                }

                let convert = await convertToBase64(img?.uri);
                setThermalData(prev => ({...prev, invoiceLogo: convert}));
                setIsThermalChanged(true);
              }
              cameraRef.current.close();
            }}
          />
        </CustomRBSheet>

        <CustomRBSheet
          rbsheetRef={logoRef}
          onClose={() => {
            setOption(null);
            setEdit(false);
          }}
          height={edit ? moderateScale(150) : moderateScale(200)}>
          <View>
            {tab === 1 && edit ? (
              <View>
                <CameraOpt
                  setImage={async img => {
                    let convert = await convertToBase64(img?.uri);
                    setDesktopData(prev => ({...prev, invoiceLogo: convert}));
                    cameraRef.current.close();
                    setIsDesktopChanged(true);
                  }}
                />
              </View>
            ) : tab === 2 && edit ? (
              <View>
                <CameraOpt
                  setImage={async img => {
                    let convert = await convertToBase64(img?.uri);
                    setThermalData(prev => ({...prev, invoiceLogo: convert}));
                    cameraRef.current.close();
                    setIsThermalChanged(true);
                  }}
                />
              </View>
            ) : (
              <View>
                <Text style={[styles.heading2, {textAlign: 'center'}]}>
                  {t('LOGO')}
                </Text>

                <TouchableOpacity
                  style={[
                    styless.logoStyle,
                    {
                      backgroundColor:
                        option === 1
                          ? theme.colors.secondary
                          : theme.colors.surface,
                      borderColor:
                        option === 1
                          ? theme.colors.primary
                          : theme.colors.border,
                    },
                  ]}
                  onPress={() => {
                    editToggle(1);
                  }}>
                  <MaterialCommunityIcons
                    name={'pencil-outline'}
                    size={moderateScale(16)}
                    color={theme.colors.primary}
                    style={{marginRight: scale(10)}}
                  />
                  <Text style={styles.regularBold}>{t('EDIT')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styless.logoStyle,
                    {
                      backgroundColor:
                        option === 2
                          ? theme.colors.secondary
                          : theme.colors.surface,
                      borderColor:
                        option === 2
                          ? theme.colors.primary
                          : theme.colors.border,
                    },
                  ]}
                  onPress={() => {
                    imageToggle(2);
                  }}>
                  <AntDesign
                    name="delete"
                    size={moderateScale(16)}
                    color={theme.colors.primary}
                    style={{marginRight: scale(10)}}
                  />
                  <Text style={styles.regularBold}>{t('DELETE')}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </CustomRBSheet>
      </View>
    </Wrapper>
  );
};

export default InvoiceSetup;

const styless = StyleSheet.create({
  footerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(10),
  },
  tab: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  tabStyle: {
    borderWidth: 1,
    width: '49%',
    borderColor: '#DCDEE6',
    padding: moderateScale(12),
    alignItems: 'center',
    borderRadius: moderateScale(5),
  },

  imageSection: {
    marginVertical: verticalScale(15),
    flexDirection: 'row',
    alignItems: 'center',
  },

  imageView: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.primary,
    width: moderateScale(110),
    height: moderateScale(110),
    borderRadius: moderateScale(10),
    marginRight: scale(20),
  },
  text: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.small,
    marginLeft: scale(10),
  },
  imageText: {
    color: theme.colors.inputText,
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.small,
  },

  logoStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: verticalScale(10),
    padding: moderateScale(10),
    borderRadius: moderateScale(10),
  },
});
