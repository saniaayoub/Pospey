import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Icon from '../../../components/Icon';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import List from '../../../components/list';
import images from '../../../config/images';
import theme from '../../../config/theme';
import {DevicesEnum, PrinterList} from '../../../helper/enums';
import {
  checkBluetoothPermissions,
  connectThermalPrinter,
} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {
  addPrinter,
  deletePrinter,
  editPrinter,
  setPrinters,
} from '../../../store/Profile';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import SubsErrorModal from '../../../components/SubsErrorModal';

const Printer = ({navigation, route}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const printerTypeRbRef = useRef();
  const netRbRef = useRef();
  const bleUsbRbRef = useRef();

  const connectRef = useRef();

  const {printers} = useAppSelector(state => state.Profile);

  const [showPairNew, setShowPairNew] = useState(false);
  const [selectedPrinter, setSelectedPrinter] = useState('');
  const [selectedPrinterType, setSelectedPrinterType] = useState(null);
  const [type, setType] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [devices, setDevices] = useState([]);
  const [showModal, setShowModal] = useState(false);

  //Printer inputs
  const [printerName, setPrinterName] = useState('');
  const [printerWidth, setPrinterWidth] = useState(80);
  const [isInvoicePrinter, setIsInvoicePrinter] = useState(true);
  const [isTokenPrinter, setIsTokenPrinter] = useState(true);
  const [hostIP, setHostIP] = useState('');
  const [port, setPort] = useState('');
  const [enable, setEnable] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [printerObject, setPrinterObject] = useState('');
  const [showEditBtm, setShowEditBtm] = useState(false);

  const heightPerOption = moderateScale(100);

  const printerTypeOptions = [
    {
      name: t('INTERNET'),
      icon: 'antenna',
      type: 'MaterialCommunityIcons',
      optionName: DevicesEnum.net,
    },
    {
      name: t('BLUETOOTH'),
      icon: 'bluetooth-searching',
      type: 'MaterialIcons',
      optionName: DevicesEnum.ble,
    },
    {
      name: t('USB'),
      icon: 'usb',
      type: 'MaterialCommunityIcons',
      optionName: DevicesEnum.usb,
    },
  ];

  const requestPermissionsAndFetchDevices = async selectedValue => {
    try {
      setLoading(true);

      if (selectedValue == DevicesEnum.ble) {
        const checkBluPermissions = await checkBluetoothPermissions({t});

        if (!checkBluPermissions) return;
      } else if (selectedValue == DevicesEnum.usb && Platform.OS == 'ios') {
        Toast.show({
          type: 'error',
          text1: t('USB_NOT_SUPPORTED_IOS'),
        });

        return;
      }
      if (!showPairNew) {
        setShowPairNew(true);

        const Printer = PrinterList[selectedValue];
      }

      await getListDevices(selectedValue); // Await the promise directly
    } catch (err) {
      console.log(err, 'error');
    } finally {
      setLoading(false); // Set loading to false after the operation
    }
  };

  const getListDevices = async selectedValue => {
    const Printer = PrinterList[selectedValue];

    try {
      await Printer.init();
      const results = await Printer.getDeviceList();

      setDevices(
        results?.map(item => ({
          ...item,
          printerType: selectedValue,
        })),
      );
    } catch (err) {
      setDevices([]);
    } finally {
      await Printer.closeConn();
    }
  };

  const updatePrinter = async ({aliasPrinterName, isPrimary}) => {
    let Printer = null;
    if (isPrimary && printerObject?.printerType !== DevicesEnum.dsk)
      Printer = PrinterList[printerObject?.printerType];

    try {
      connectRef.current.close();

      if (isPrimary && printerObject?.printerType !== DevicesEnum.dsk) {
        let connect = await connectThermalPrinter({
          printerType: printerObject?.printerType,
          data: printerObject,
          t,
        });

        await Printer.closeConn();

        if (!connect?.status) {
          Toast.show({
            type: 'error',
            text1: connect?.message,
          });
          return;
        }
      }

      let body = {
        userPrinterId: printerObject?.userPrinterId,
        aliasPrinterName: aliasPrinterName ?? printerObject?.aliasPrinterName,
        isPrimary: isPrimary ?? printerObject?.isPrimary,
        printerWidth: printerWidth || 80,
        isInvoicePrinter: isInvoicePrinter,
        isTokenPrinter: isTokenPrinter,
      };

      dispatch(editPrinter(body)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          let temp = printers?.map(e => {
            if (e?.userPrinterId === body?.userPrinterId) {
              return {
                ...e,
                aliasPrinterName: body?.aliasPrinterName,
                isPrimary: body?.isPrimary,
                printerWidth: body?.printerWidth,
                isInvoicePrinter: body?.isInvoicePrinter,
                isTokenPrinter: body?.isTokenPrinter,
              };
            } else if (
              (e?.printerType == DevicesEnum.dsk &&
                printerObject?.printerType != DevicesEnum.dsk &&
                body?.isPrimary == true) ||
              (e?.printerType != DevicesEnum.dsk &&
                printerObject?.printerType == DevicesEnum.dsk &&
                body?.isPrimary == true)
            ) {
              return {
                ...e,
                isPrimary: false,
              };
            } else return e;
          });

          // if all false set desktop to checked
          const allFalse = temp?.every(item => !item.isPrimary);
          if (allFalse) {
            temp = temp.map(e => {
              if (e?.printerType == DevicesEnum.dsk) {
                return {
                  ...e,
                  isPrimary: true,
                };
              } else return e;
            });
          }

          dispatch(setPrinters(temp));
        }
      });
    } catch (error) {
      console.log(error, 'error');
    }
  };

  const saveBleUsb = async () => {
    if (printerObject) {
      try {
        const Printer = PrinterList[selectedPrinterType];
        let check = false;
        if (selectedPrinterType === DevicesEnum.ble) {
          printers?.forEach(e => {
            if (e?.printerMacAddress === printerObject?.inner_mac_address) {
              check = true;
            }
          });
        } else if (selectedPrinterType === DevicesEnum.usb) {
          printers?.forEach(e => {
            if (
              e?.printerVendor === printerObject?.vendorId &&
              e?.printerProductId === printerObject?.productId
            ) {
              check = true;
            }
          });
        } else {
          printers?.forEach(e => {
            if (e?.printerDeviceId === printerObject?.device_id) {
              check = true;
            }
          });
        }

        if (check) {
          setSearchError('Printer already saved.');
          return;
        }

        const res = await connectThermalPrinter({
          printerType: selectedPrinterType,
          data: printerObject,
          t,
        });

        console.log({printError: res});

        await Printer.closeConn();

        if (!res?.status) {
          setSearchError(res?.message);
          return;
        } else {
          setSearchError('');
        }

        let body = {
          aliasPrinterName: printerName,
          isPrimary: true,
          printerType: selectedPrinterType,
          printerMacAddress: printerObject?.inner_mac_address ?? null,
          printerHost: null,
          printerPort: null,
          printerVendor: printerObject?.vendor_id ?? null,
          printerProductId: printerObject?.product_id ?? null,
          printerDeviceId: printerObject?.device_id ?? null,
          printerWidth: printerWidth ? printerWidth : 80,
          isTokenPrinter: isTokenPrinter,
          isInvoicePrinter: isInvoicePrinter,
        };

        dispatch(addPrinter(body)).then(async res => {
          if (res?.error?.message !== 'Rejected') {
            let data = res?.payload?.body;
            let list = [...printers, data];
            dispatch(setPrinters([...printers, data]));

            let temp = list?.map(e => {
              if (
                (e?.printerType == DevicesEnum.dsk &&
                  printerObject?.printerType != DevicesEnum.dsk &&
                  body?.isPrimary == true) ||
                (e?.printerType != DevicesEnum.dsk &&
                  printerObject?.printerType == DevicesEnum.dsk &&
                  body?.isPrimary == true)
              ) {
                return {
                  ...e,
                  isPrimary: false,
                };
              } else return e;
            });

            dispatch(setPrinters(temp));

            const Printer = PrinterList[selectedPrinterType];
            await Printer.closeConn();

            setSelectedPrinterType(null);
            setShowPairNew(false);
            setDevices([]);

            bleUsbRbRef.current.close();
          }
        });
      } catch (error) {
        console.log(error, 'error');
        setSearchError(error);
      }
    }
  };
  const removePrinter = () => {
    dispatch(
      deletePrinter({
        userPrinterId: printerObject?.userPrinterId,
      }),
    ).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let tem = printers?.filter(
          e => e?.userPrinterId !== printerObject?.userPrinterId,
        );

        // if all false set desktop to checked
        const allFalse = tem?.every(item => !item.isPrimary);
        if (allFalse) {
          tem = tem.map(e => {
            if (e?.printerType == DevicesEnum.dsk) {
              return {
                ...e,
                isPrimary: true,
              };
            } else return e;
          });
        }
        dispatch(setPrinters(tem));

        connectRef?.current.close();
      }
    });
  };
  const searchNetPrinter = async () => {
    if (enable) {
      let body = {
        aliasPrinterName: printerName,
        isPrimary: false,
        printerType: DevicesEnum.net,
        printerMacAddress: null,
        printerHost: hostIP,
        printerPort: port,
        printerVendor: null,
        printerProductId: null,
        printerWidth: printerWidth || 80,
        isInvoicePrinter: isInvoicePrinter,
        isTokenPrinter: isTokenPrinter,
      };

      dispatch(addPrinter(body)).then(res => {
        if (res?.error?.message !== 'Rejected') {
          let data = res?.payload?.body;
          dispatch(setPrinters([...printers, data]));
          netRbRef.current.close();
        }
      });
    } else {
      const Printer = PrinterList[DevicesEnum.net];

      try {
        setLoading(true);

        let check = false;
        printers?.forEach(e => {
          if (e?.printerHost === hostIP && e?.printerPort === port) {
            check = true;
          }
        });

        if (check) {
          setSearchError('Printer already saved.');
          return;
        }

        const res = await connectThermalPrinter({
          printerType: DevicesEnum.net,
          data: {host: hostIP, port: port},
          t,
        });

        if (!res?.status) {
          setSearchError(res?.message);
          setEnable(false);
          return;
        } else {
          setSearchError('');
        }

        setEnable(true);
      } catch (err) {
        setSearchError(err);
        setEnable(false);
      } finally {
        Printer.closeConn();
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    // if (route?.params?.access) {

    if (selectedPrinterType && !loading) {
      if (selectedPrinterType == DevicesEnum.net) {
        setTimeout(() => {
          netRbRef.current.open();
        }, 200);
      } else {
        requestPermissionsAndFetchDevices(selectedPrinterType);
      }
    }
    // } else {
    //   setShowModal(true);
    // }
  }, [selectedPrinterType]);

  const renderPrinter = ({item, index}) => {
    let icon = '';
    let iconType = 'MaterialCommunityIcons';

    if (item?.printerType == DevicesEnum.ble) {
      icon = 'bluetooth-searching';
      iconType = 'MaterialIcons';
    } else if (item?.printerType == DevicesEnum.usb) {
      icon = 'usb';
      iconType = 'MaterialCommunityIcons';
    } else if (item?.printerType == DevicesEnum.net) {
      icon = 'antenna';
      iconType = 'MaterialCommunityIcons';
    } else {
      icon = 'printer-outline';
      iconType = 'MaterialDesignIcons';
    }

    const disabled =
      (Platform.OS == 'windows' && item?.printerType != DevicesEnum.win) ||
      (Platform.OS != 'windows' && item?.printerType == DevicesEnum.win);

    return (
      <TouchableOpacity
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          disabled && {opacity: 0.4},
        ]}
        disabled={disabled}
        onPress={() => {
          if (disabled) return;

          setTitle(item?.aliasPrinterName);
          setPrinterObject(item);
          // preserve stored printer settings when opening connect sheet
          setIsInvoicePrinter(item?.isInvoicePrinter ?? isInvoicePrinter);
          setIsTokenPrinter(item?.isTokenPrinter ?? isTokenPrinter);

          setType(item?.printerType);
          connectRef.current.open();
        }}>
        <View
          style={[
            styles.row,
            styles.justifyStart,
            {
              alignItems: 'center',
              marginVertical: verticalScale(10),
            },
          ]}>
          <View>
            <Icon
              name={icon}
              type={iconType}
              size={moderateScale(24)}
              color={theme.colors.primary}
            />
          </View>

          <Text
            style={[
              styles.normalSmall,
              {width: '80%'},
              {
                fontFamily: theme.fonts.regular,
                marginLeft: moderateScale(10),
                fontSize: theme.fontSizes.medium,
              },
            ]}>
            {item?.aliasPrinterName}
          </Text>
        </View>

        {item?.isPrimary === true && (
          <View>
            <FontAwesome
              name={'check'}
              color={theme.colors.green}
              size={moderateScale(20)}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const RenderPrintersView = () => {
    let desktopPrinter = printers?.filter(
      e => e.printerType === DevicesEnum.dsk,
    );
    return (
      <>
        <View style={{flex: 1}}>
          <BackButton
            title={t('PRINTER')}
            onPress={() => {
              navigationRef.goBack();
            }}
          />
          <TouchableOpacity
            onPress={() => {
              if (desktopPrinter[0]?.isPrimary === false) {
                setTitle(t('DESKTOP_PRINTER'));
                setPrinterObject(desktopPrinter[0]);
                // preserve stored invoice/token flags for desktop printer
                setIsInvoicePrinter(
                  desktopPrinter[0]?.isInvoicePrinter ?? isInvoicePrinter,
                );
                setIsTokenPrinter(
                  desktopPrinter[0]?.isTokenPrinter ?? isTokenPrinter,
                );
                setType(DevicesEnum.dsk);
                connectRef.current.open();
              }
            }}
            style={[
              styless.printer,
              styles.centerAlign,
              styles.justifyBetween,
            ]}>
            <View style={[styles.row, styles.centerAlign]}>
              <Image
                source={images.images.printer7}
                style={styles.desktopImg}
              />
              <Text style={[styles.regularBold]}>{t('DESKTOP_PRINTER')}</Text>
            </View>
            {desktopPrinter[0]?.isPrimary === true && (
              <View style={styles.marginRM}>
                <FontAwesome
                  name={'check'}
                  color={theme.colors.green}
                  size={moderateScale(20)}
                />
              </View>
            )}
          </TouchableOpacity>

          <Text style={[styles.regularBold, styles.marginTL]}>
            {t('THERMAL_PRINTERS')}
          </Text>

          <FlatList
            data={printers?.filter(e => e?.printerType !== DevicesEnum.dsk)}
            renderItem={renderPrinter}
            keyExtractor={(elem, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.marginTM}
            style={{flexGrow: 1}}
          />
        </View>
        <TouchableOpacity
          style={styless.printerStyle}
          onPress={() => {
            if (Platform.OS == 'windows') {
              setSelectedPrinterType(DevicesEnum.win);
            } else {
              printerTypeRbRef.current.open();
            }
          }}>
          <Icon
            name={'printer'}
            size={moderateScale(16)}
            color={theme.colors.primary}
            style={{paddingRight: scale(5)}}
            type="Feather"
          />
          <Text style={[styles.regularBold, {color: theme.colors.primary}]}>
            {t('ADD_PRINTER')}
          </Text>
        </TouchableOpacity>
      </>
    );
  };

  const renderAvailableDevices = ({item, index}) => {
    let icon = '';
    let iconType = 'MaterialCommunityIcons';

    if (item?.printerType == DevicesEnum.ble) {
      icon = 'bluetooth-searching';
      iconType = 'MaterialIcons';
    } else if (item?.printerType == DevicesEnum.usb) {
      icon = 'usb';
      iconType = 'MaterialCommunityIcons';
    } else if (item?.printerType == DevicesEnum.win) {
      icon = 'printer-outline';
      iconType = 'MaterialDesignIcons';
    }

    return (
      <TouchableOpacity
        style={[
          styles.row,
          styles.justifyBetween,
          {
            alignItems: 'center',
          },
        ]}
        onPress={() => {
          setPrinterName(item?.device_name);
          setPrinterObject(item);
          setPrinterWidth(80);
          setIsInvoicePrinter(true);
          setIsTokenPrinter(true);
          bleUsbRbRef.current.open();
        }}>
        <View
          style={[
            styles.row,
            styles.justifyStart,
            {
              alignItems: 'center',
              marginVertical: verticalScale(10),
            },
          ]}>
          <View>
            <Icon
              name={icon}
              type={iconType}
              size={moderateScale(24)}
              color={theme.colors.primary}
            />
          </View>

          <Text
            style={[
              styles.normalSmall,
              {width: '60%'},
              {
                fontFamily: theme.fonts.regular,
                marginLeft: moderateScale(10),
                fontSize: theme.fontSizes.medium,
              },
            ]}>
            {item?.device_name}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const RenderPairNewView = () => {
    return (
      <>
        <View style={{paddingBottom: moderateScale(100)}}>
          <BackButton
            title={t('PAIR_NEW_PRINTER')}
            onPress={async () => {
              try {
                const Printer = PrinterList[selectedPrinterType];
                await Printer.closeConn();
              } catch (error) {
              } finally {
                setSelectedPrinterType(null);
                setShowPairNew(false);
                setDevices([]);
                setLoading(false);
              }
            }}
          />
          <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
            <Text style={[styles.regularBold]}>
              {t('AVAILABLE_DEVICES')}
              {/* add refreash icon which spins when loading is true and clickable icon when false */}
            </Text>
            {loading ? (
              <ActivityIndicator size={'small'} color={theme.colors.primary} />
            ) : (
              <TouchableOpacity
                onPress={() =>
                  requestPermissionsAndFetchDevices(selectedPrinterType)
                }>
                <Icon
                  size={moderateScale(24)}
                  color={theme.colors.primary}
                  name={'refresh'}
                  type="MaterialCommunityIcons"
                />
              </TouchableOpacity>
            )}
          </View>

          {devices.length || loading ? (
            <FlatList
              data={devices}
              renderItem={renderAvailableDevices}
              keyExtractor={(elem, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.marginTM}
            />
          ) : (
            <Text style={[styles.text, styles.marginTXS]}>
              {t('NO_DEVICES_FOUND')}
            </Text>
          )}
        </View>
      </>
    );
  };

  return (
    <View style={[styles.main, {justifyContent: 'space-between', flex: 1}]}>
      {!showPairNew ? <RenderPrintersView /> : <RenderPairNewView />}
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
      <CustomRBSheet
        rbsheetRef={printerTypeRbRef}
        height={Math.min(
          printerTypeOptions.length * heightPerOption,
          moderateScale(400),
        )}>
        <List
          title={t('SELECT_PRINTER')}
          data={printerTypeOptions}
          selected={selectedPrinterType}
          onSelect={option => {
            setSelectedPrinterType(option.optionName);
            printerTypeRbRef.current.close();
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={() => {
          setSelectedPrinterType(null);
          setPort('');
          setHostIP('');
          setPrinterName('');
          setSearchError('');
          setPrinterWidth(80);
          setEnable(false);
          setIsInvoicePrinter(true);
          setIsTokenPrinter(true);
        }}
        rbsheetRef={netRbRef}
        height={moderateScale(425)}>
        <ProductInputs
          type="internet"
          title={t('INTERNET')}
          reference={netRbRef}
          value={hostIP}
          value2={port}
          value3={printerName}
          value4={printerWidth}
          value5={isInvoicePrinter}
          value6={isTokenPrinter}
          setValue={ip => {
            setHostIP(ip);
            setEnable(false);
          }}
          setValue2={port => {
            setPort(port);
            setEnable(false);
          }}
          setValue3={setPrinterName}
          setValue4={setPrinterWidth}
          setValue5={setIsInvoicePrinter}
          setValue6={setIsTokenPrinter}
          onSubmit={async () => {
            await searchNetPrinter();
          }}
          btnTitle={enable ? t('SAVE') : t('SEARCH')}
          searchError={searchError}
        />
      </CustomRBSheet>

      <CustomRBSheet
        onClose={() => {
          setPrinterName('');
          setSearchError('');
          setIsInvoicePrinter(true);
          setIsTokenPrinter(true);
        }}
        rbsheetRef={bleUsbRbRef}
        height={moderateScale(330)}>
        <ProductInputs
          type="bleUsb"
          title={
            Platform.OS === 'windows' ? t('WINDOWS_PRINTER') : t('BLUE_USB')
          }
          reference={bleUsbRbRef}
          value={printerName}
          setValue={setPrinterName}
          value2={printerWidth}
          setValue2={setPrinterWidth}
          value3={isInvoicePrinter}
          setValue3={setIsInvoicePrinter}
          value4={isTokenPrinter}
          setValue4={setIsTokenPrinter}
          onSubmit={async () => {
            await saveBleUsb();
          }}
          btnTitle={t('SAVE')}
          searchError={searchError}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={connectRef}
        onClose={() => {
          setPrinterObject(null);
          setShowEditBtm(false);
        }}
        height={
          showEditBtm
            ? moderateScale(350)
            : type === DevicesEnum.dsk
            ? moderateScale(200)
            : moderateScale(220)
        }>
        {!showEditBtm ? (
          <>
            <List
              title={title}
              data={
                printerObject?.isPrimary
                  ? [{name: t('DISCONNECT')}]
                  : [{name: t('CONNECT')}]
              }
              selected={selectedPrinter}
              onSelect={option => {
                updatePrinter({isPrimary: !printerObject?.isPrimary});
              }}
            />

            {type === DevicesEnum.dsk ? null : (
              <View
                style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <TouchableOpacity
                  onPress={() => {
                    setPrinterName(printerObject?.aliasPrinterName);
                    setPrinterWidth(printerObject?.printerWidth);
                    setIsInvoicePrinter(printerObject?.isInvoicePrinter);
                    setIsTokenPrinter(printerObject?.isTokenPrinter);

                    setShowEditBtm(true);
                  }}
                  style={styless.button}>
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    color={theme.colors.primary}
                    size={moderateScale(20)}
                  />
                  <Text style={styless.action}>{t('EDIT')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={removePrinter}
                  style={styless.button}>
                  <AntDesign
                    name="delete"
                    color={theme.colors.red}
                    size={moderateScale(20)}
                  />
                  <Text style={styless.action}>{t('DELETE')}</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <ProductInputs
            type="bleUsb"
            title={t('EDIT')}
            reference={bleUsbRbRef}
            value={printerName}
            setValue={setPrinterName}
            value2={printerWidth}
            setValue2={setPrinterWidth}
            value3={isInvoicePrinter}
            setValue3={setIsInvoicePrinter}
            value4={isTokenPrinter}
            setValue4={setIsTokenPrinter}
            onSubmit={async () => {
              await updatePrinter({aliasPrinterName: printerName});
            }}
            onBtn1Press={() => {
              setShowEditBtm(false);
            }}
            btnTitle={t('SAVE')}
            searchError={searchError}
          />
        )}
      </CustomRBSheet>
    </View>
  );
};

export default Printer;

const styless = StyleSheet.create({
  printer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: moderateScale(5),
    borderRadius: moderateScale(5),
  },
  printerStyle: {
    alignSelf: 'center',
    marginVertical: verticalScale(20),
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: verticalScale(5),
    borderRadius: moderateScale(5),
    width: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: '49%',
    padding: moderateScale(10),
    justifyContent: 'center',
    borderRadius: moderateScale(7),
    marginTop: verticalScale(5),
  },

  action: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.medium,
    paddingLeft: scale(10),
  },
});
