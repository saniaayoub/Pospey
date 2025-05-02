import {useIsFocused} from '@react-navigation/native';
import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {RNCamera} from 'react-native-camera';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import Sound from 'react-native-sound';
import ImgBack from '../assets/images/ImgBack.svg';
import {
  checkCameraPermission,
  fbrCharges,
  height,
  width,
} from '../config/constants';
import theme from '../config/theme';
import styless from '../GlobalStyles';
import {addUniqueProducts, getUserLocale} from '../helper/functions';
import {navigationRef} from '../navigation';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {setBillStore, setSelectedBill, setTempBill} from '../store/Orders';
import {getAllProductsByCode, setProducts} from '../store/Products';
import Button from './Button';
import PopUp from './PopUp';
import Btns from './Btns';
import CustomRBSheet from './RBSheet';
import beepSound from '../assets/sound/sound.mp3';
import {useTranslation} from 'react-i18next';
import LottieView from 'lottie-react-native';
import {
  Camera,
  getCameraDevice,
  useCameraDevice,
  useCameraDevices,
  useCodeScanner,
} from 'react-native-vision-camera';

const BillBarcodeScanner = ({route, navigation}) => {
  const dispatch = useAppDispatch();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );
  const {taxSettings} = useAppSelector(state => state.Customers);

  const {products, searchLoader} = useAppSelector(state => state.Products);
  const {billStore, tempBill, selectedBill} = useAppSelector(
    state => state.Orders,
  );
  const [focusPoint, setFocusPoint] = useState({x: 0.5, y: 0.5});

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: handleBarCodeRead,
  });

  const handleTapToFocus = event => {
    const {locationX, locationY} = event.nativeEvent;
    const focusX = locationX / width;
    const focusY = locationY / height;
    setFocusPoint({x: focusX, y: focusY});
  };
  const billID = route?.params?.billID;
  const isFocus = useIsFocused();
  const backPopUp = useRef();
  const listRef = useRef();
  const {t} = useTranslation();

  const newItemTemplate = {
    id: 1,
    billNo: '01',
    selected: true,
    customerId: null,
    customerName: t('WALK_IN_CUSTOMER'),
    walkIn: true,
    cashCollected: 0,
    total: 0,
    netAmount: 0,
    discount: 0,
    balance: 0,
    products: [],
    paymentReceiptId: null,
    fbrAmount:
      taxSettings?.taxEnabled && taxSettings?.fbrchargesEnabled
        ? fbrCharges
        : 0,
    taxRate:
      taxSettings?.taxEnabled && !taxSettings?.perProductTaxEnabled
        ? taxSettings?.taxRate
        : null,
  };

  const [barcode, setBarcode] = useState('');
  const [product, setProduct] = useState(null);
  const [show, setShow] = useState(false);
  const [productList, setProductList] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [outOfStock, setOutOfStock] = useState(false);

  const [scanAllow, setScanAllow] = useState(true);
  const [allowCamera, setAllowCamera] = useState(false);

  const beep = new Sound(beepSound, error => {
    if (error) {
      console.log('Failed to load the sound', error);
      return;
    }
  });
  const onScanSuccess = () => {
    // Play beep sound
    beep.play(success => {
      if (success) {
        console.log('Beep sound played successfully');
      } else {
        console.log('Playback failed');
      }
    });

    console.log('Object scanned!');
  };
  const checkPermission = async () => {
    if (
      hasCameraPermission === 'denied' ||
      hasCameraPermission === 'unavailable'
    ) {
      const status = await Camera.requestCameraPermission();
      console.log(hasCameraPermission, status, 'status');
      setAllowCamera(status === 'granted');
      if (!check) {
        // Only navigate if permission is still denied or unavailable
        addManually();
      }
    } else {
      console.log(hasCameraPermission, 'statuss');

      setAllowCamera(true);
    }

    // if (
    //   hasCameraPermission === 'denied' ||
    //   hasCameraPermission === 'unavailable'
    // ) {
    //   let check = await checkCameraPermission(dispatch);
    //   setAllowCamera(check);
    //   if (!check) {
    //     // Only navigate if permission is still denied or unavailable
    //     addManually();
    //   }
    // } else {
    //   setAllowCamera(true);
    // }
  };

  useEffect(() => {
    isFocus && dispatch(setProducts([]));
    isFocus && checkPermission();
    if (isFocus && tempBill?.id) {
      setProductList([...tempBill?.products]);
    }
  }, [isFocus]);

  const device = useCameraDevice('back');
  // const device = devices.back;

  useEffect(() => {
    let timeout;
    if (!searchLoader) {
      setBarcode('');
      timeout = setTimeout(() => {
        setShow(false);
        setProduct(null);
      }, 10000);
    } else {
      clearTimeout(timeout);
    }
  }, [searchLoader]);

  useEffect(() => {
    barcode && fetchList(barcode);
  }, [barcode]);

  const fetchList = searchValue => {
    let form = {
      productBarcode: searchValue,
      quickCode: '',
    };

    dispatch(getAllProductsByCode(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        if (res?.payload?.body?.products?.length) {
          addItem([...res?.payload?.body?.products]);
        } else {
          setProduct(null);
          setNotFound(true);
          setScanAllow(false);
          setTimeout(() => {
            setNotFound(false);
            setScanAllow(true);
          }, 2500);
        }
        setBarcode('');
      }
    });
  };
  const handleBarCodeRead = codes => {
    console.log(codes, 'check');
    if (!searchLoader && (!products || products?.length <= 1) && scanAllow) {
      setBarcode(codes[0]?.value);
      onScanSuccess();
    }
  };

  const addItem = products => {
    if (products?.length === 1) {
      const existingProductIndex = productList?.findIndex(
        product2 => product2?.productId === products[0]?.productId,
      );
      const billProduct = selectedBill?.products?.find(
        e => e?.productId === products[0]?.productId,
      );
      let billQuantity = billProduct?.quantity ?? 0;

      if (
        products[0]?.isQuantityManaged &&
        products[0]?.receiptQuantity -
          products[0]?.issuedQuantity -
          billQuantity ===
          0
      ) {
        setOutOfStock(true);
        setScanAllow(false);
        setTimeout(() => {
          setOutOfStock(false);
          setScanAllow(true);
        }, 2500);
      } else {
        if (existingProductIndex !== -1) {
          let plist = productList?.map((e, i) => {
            if (i === existingProductIndex) {
              return {
                ...e,
                availableStock: e?.availableStock - 1,
                quantity: e?.quantity + 1,
              };
            } else return e;
          });
          setProductList(plist);
        } else {
          let item = {
            productId: products[0]?.productId,
            quantity: 1,
            retailRate: products[0]?.retailRate,
            originalPrice: products[0]?.retailRate,
            image: products[0]?.image,
            name: products[0]?.productName,
            availableStock:
              (products[0]?.isQuantityManaged
                ? products[0]?.receiptQuantity -
                  products[0]?.issuedQuantity -
                  billQuantity
                : Number.MAX_SAFE_INTEGER) - 1,
            quantityType: products[0]?.quantityType?.includes('Kg')
              ? '1 Kg'
              : products[0]?.quantityType === 'Litre'
              ? '1 Ltr'
              : products[0]?.quantityType,
            taxRate: null,
          };

          if (taxSettings?.taxEnabled && taxSettings?.perProductTaxEnabled) {
            item = {
              ...item,
              retailRate: item?.retailRate,
              originalPrice: item?.originalPrice,
              taxRate: products[0]?.taxRate,
            };
          }

          if (productList?.length) {
            setProductList(prev => [...prev, item]);
          } else {
            setProductList([item]);
          }
        }
        setProduct(products[0]);
        setScanAllow(false);

        setTimeout(() => {
          setScanAllow(true);
        }, 2500);
        setShow(true);
        dispatch(setProducts([]));
      }
    } else {
      listRef.current.open();
    }
  };

  const navigate = () => {
    if (productList?.length) {
      const maxId = billStore
        ? Math.max(...billStore?.map(item => item?.id), 0)
        : 0;
      const newId = maxId + 1;
      const formattedBillNo = newId < 10 ? `0${newId}` : `${newId}`;

      const tempObject = tempBill?.id
        ? tempBill
        : {
            ...newItemTemplate,
            id: maxId + 1,
            billNo: formattedBillNo,
            total: 0,
            selected: true,
          };

      let temp = [...billStore];

      let check = false;

      temp = temp?.map(e => {
        if (e?.id === billID) {
          const updatedArray = addUniqueProducts(productList, [...e?.products]);
          let total = updatedArray.reduce((total, item) => {
            return total + item?.quantity * item?.retailRate;
          }, 0);
          let netAmount = total - e?.discount;

          let sb = {
            ...e,
            products: updatedArray,
            total: total,
            netAmount: netAmount,
          };

          dispatch(setSelectedBill(sb));
          check = true;
          return sb;
        } else return e;
      });

      if (!check) {
        let total = productList?.reduce((total, item) => {
          return total + item?.quantity * item?.retailRate;
        }, 0);
        let netAmount = total - tempObject?.discount;

        let sb = {
          ...tempObject,
          products: productList,
          total: total,
          netAmount: netAmount,
        };

        temp.push(sb);
        dispatch(setSelectedBill(sb));
      }
      dispatch(setBillStore(temp));
      dispatch(setTempBill({}));
      setBarcode('');
      setProductList([]);

      navigation.navigate('HomeTabs', {
        screen: 'Home',
        params: {
          screen: 'BillGeneration',
        },
      });

      // if (!billID) {
      //   //new bill add and products add
      //   console.log('new');
      //   addToNewBill();
      // } else {
      //   console.log('old');
      //   //products add to the already existing bill and increase qty if already there product
      //   addToExistingBill();
      // }
    } else {
      //Add Manual

      addManually();
    }

    backPopUp?.current.close();
  };

  const addManually = () => {
    if (!billID) {
      const maxId = billStore
        ? Math.max(...billStore?.map(item => item?.id), 0)
        : 0;
      const newId = maxId + 1;

      const formattedBillNo = newId < 10 ? `0${newId}` : `${newId}`;

      const newItem = {
        ...newItemTemplate,
        id: maxId + 1,
        billNo: formattedBillNo,
        products: productList,
        total: 0,
        selected: true,
      };

      dispatch(setTempBill(newItem));
      navigation.navigate('HomeTabs', {
        screen: 'Home',
        params: {
          screen: 'SearchProduct',
          params: {from: 'Scan', billID: newItem?.id},
        },
      });
    } else {
      let tempObject = tempBill?.id
        ? {...tempBill}
        : {...newItemTemplate, id: billID};
      const updatedArray = addUniqueProducts(productList, [
        ...tempObject?.products,
      ]);
      tempObject = {...tempObject, products: updatedArray};
      dispatch(setTempBill(tempObject));
      navigation.navigate('HomeTabs', {
        screen: 'Home',
        params: {
          screen: 'SearchProduct',
          params: {from: 'Scan', billID: billID},
        },
      });
    }
    setBarcode('');
    setProductList([]);
  };

  const userLocale = getUserLocale();

  const RenderItem = ({item}) => {
    return (
      <TouchableOpacity
        disabled={products?.length ? false : true}
        onPress={() => {
          listRef.current.close();
          addItem([item]);
        }}
        style={[
          styless.greyBorder,
          styless.row,
          styless.paddingS,
          styless.marginBM,
          styless.centerAlign,
          styless.justifyEvenly,
          {
            borderWidth: 1,
            borderColor:
              products?.length > 1
                ? theme.colors.border
                : theme.colors.lightGreen,
            backgroundColor:
              products?.length > 1
                ? theme.colors.surface
                : 'rgba(230, 255, 243, 0.9)',
          },
        ]}>
        <View
          style={[
            styless.productImg3,
            styless.marginRM,
            {alignItems: 'center'},
          ]}>
          {item?.image ? (
            <Image
              source={{uri: item?.image}}
              style={styless.fullWidthHeight}
              resizeMode="cover"
            />
          ) : (
            <ImgBack width={moderateScale(40)} height={moderateScale(40)} />
          )}
          <Image
            source={item?.image}
            style={styless.fullWidthHeight}
            resizeMode="cover"
          />
        </View>
        <View style={[styless.flexColumn, styless.centerText]}>
          <Text style={[styless.normalSmall]}>
            {item?.productName?.length >= 27
              ? `${item?.productName?.substring(0, 27)}...`
              : item?.productName}
          </Text>
          {item?.quantityType !== 'Piece' ? (
            <Text style={[styless.normalSmall]}>{item?.quantityType}</Text>
          ) : null}
        </View>

        <View style={[styless.flexColumn, styless.centerAlign, {width: '30%'}]}>
          <Text style={[styless.heading3, {fontSize: theme.fontSizes.medium}]}>
            {`${userData?.profileSettings?.currency?.currencySymbol?.trim()} `}
            {item?.retailRate?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const NotFoundComp = ({item}) => {
    return (
      <View
        style={[
          styless.row,
          styless.marginBM,
          styless.paddingHM,
          styless.centerAlign,
          productList?.length > 0 && styless.justifyEvenly,
          styless.notfoundComp,
          productList?.length === 0 && styless.paddingM,
        ]}>
        <View
          style={[
            styless.flexColumn,
            productList?.length > 0
              ? styless.centerText
              : {textAlign: 'center'},
          ]}>
          <Text style={[styless.normalSmall]}>{t('NO_PRODUCT_FOUND')}</Text>
        </View>
        {productList?.length > 0 ? (
          <Button
            onPress={() => {
              addManually();
            }}
            style={[styless.whiteBtn, styless.marginVS, styless.paddingHS]}
            title={t('ADD_MANUALLY')}
            textStyle={[styless.regularBold, styless.purpleBold]}
          />
        ) : null}
      </View>
    );
  };

  const OutOfStock = () => {
    return (
      <View
        style={[
          styless.row,
          styless.marginBM,
          styless.paddingHM,
          styless.centerAlign,
          styless.notfoundComp,
          styless.paddingM,
        ]}>
        <View style={[styless.flexColumn, {textAlign: 'center'}]}>
          <Text style={[styless.normalSmall]}>{t('OUT_OF_STOCK')}</Text>
        </View>
      </View>
    );
  };

  const Loading = ({type}) => {
    return (
      <View
        style={[
          styles.buttonContainer,
          styless.centerAlign,
          {bottom: moderateScale(105)},
        ]}>
        {type === 'scan' ? (
          <View
            style={{
              width: moderateScale(70),
              height: moderateScale(70),
            }}>
            <LottieView
              style={{
                flex: 1,
              }}
              resizeMode="contain"
              source={require('../assets/json/scanner.json')}
              autoPlay
              loop={true}
            />
          </View>
        ) : (
          <ActivityIndicator
            color={theme.colors.surface}
            size={'large'}
            style={{marginRight: moderateScale(15)}}
          />
        )}

        <Text style={[styless.regularBold, {color: theme.colors.surface}]}>
          {type === 'scan' ? t('SCANNING') : t('SEARCHING')}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Camera for Barcode Scanning */}
      {/* {allowCamera && (
        <TouchableOpacity style={styles.container} onPress={handleTapToFocus}>
          <RNCamera
            onTap={() => {}}
            style={styles.camera}
            onBarCodeRead={handleBarCodeRead}
            captureAudio={false}
            type={RNCamera.Constants.Type.back}
            autoFocusPointOfInterest={focusPoint}
            autoFocus={RNCamera.Constants.AutoFocus.on}
          />
        </TouchableOpacity>
      )} */}

      {!device ? (
        <Text>No camera permission</Text>
      ) : allowCamera && device ? (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={true}
          codeScanner={codeScanner}
          focusable={true}
        />
      ) : null}

      <View style={styles.overlayTop} />
      <View style={styles.overlayBottom} />
      <View style={styles.overlayLeft} />
      <View style={styles.overlayRight} />

      {/* <View
        style={[
          styles.edgeOverlay,
          {borderColor: barcode ? theme.colors.success : theme.colors.danger},
        ]}>
    
        <View
          style={[
            styles.edgeTopLeft,
            {borderColor: barcode ? theme.colors.success : theme.colors.danger},
          ]}
        />
       
        <View
          style={[
            styles.edgeTopRight,
            {borderColor: barcode ? theme.colors.success : theme.colors.danger},
          ]}
        />
    
        <View
          style={[
            styles.edgeBottomLeft,
            {borderColor: barcode ? theme.colors.success : theme.colors.danger},
          ]}
        />
      
        <View
          style={[
            styles.edgeBottomRight,
            {borderColor: barcode ? theme.colors.success : theme.colors.danger},
          ]}
        />
      </View> */}

      {searchLoader ? (
        <Loading type={'search'} />
      ) : show ? (
        <View style={[styles.buttonContainer, {bottom: moderateScale(80)}]}>
          <RenderItem item={product} />
        </View>
      ) : !notFound && !outOfStock ? (
        <Loading type={'scan'} />
      ) : null}

      {!searchLoader ? (
        <View style={styles.buttonContainer}>
          <Btns
            btnText1={t('BACK')}
            btnText2={
              productList?.length ? t('CREATE_BILL') : t('ADD_MANUALLY')
            }
            btnStyle1={{width: '35%'}}
            btnStyle={[
              productList?.length < 1 && styless.whiteBtn,
              {width: '60%', borderColor: theme.colors.border},
            ]}
            textStyle={[
              styless.regularBold,
              {
                color:
                  productList?.length < 1
                    ? theme.colors.primary
                    : theme.colors.surface,
              },
            ]}
            onBtn1Press={() => {
              if (productList?.length) {
                backPopUp?.current.open();
              } else {
                navigationRef.goBack();
              }
            }}
            onBtn2Press={navigate}
          />
        </View>
      ) : null}

      {notFound && (
        <View
          style={[
            styles.buttonContainer,
            {
              bottom:
                productList?.length > 0 ? moderateScale(80) : moderateScale(90),
            },
          ]}>
          <NotFoundComp />
        </View>
      )}

      {outOfStock && (
        <View style={[styles.buttonContainer, {bottom: moderateScale(90)}]}>
          <OutOfStock />
        </View>
      )}

      <CustomRBSheet
        onClose={() => {
          dispatch(setProducts([]));
        }}
        rbsheetRef={backPopUp}
        height={moderateScale(270)}>
        <PopUp
          title={`${t('GO_BACK')}`}
          text={t('CLOSE_BILL_CONFIRM')}
          btnTitle1={`${t('GO_BACK')}`}
          btnTitle2={`${t('STAY')}`}
          onBtn2Press={() => {
            backPopUp.current.close();
          }}
          btns={true}
          greyBorder={true}
          onBtn1Press={() => {
            navigationRef.goBack();
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={listRef} height={moderateScale(250)}>
        {products?.map(e => {
          return <RenderItem item={e} />;
        })}
      </CustomRBSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  camera: {
    width: width,
    height: height, // Adjust camera height
  },
  overlayTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '13.5%', // Height based on where you want the clear area to start
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '28%', // Adjust to match the height of the bottom clear area
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayLeft: {
    position: 'absolute',
    top: '13.5%',
    bottom: '28%',
    left: 0,
    width: '10%', // Adjust to match the left clear area width
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayRight: {
    position: 'absolute',
    top: '13.5%',
    bottom: '28%',
    right: 0,
    // height: '15%',
    width: '10%', // Adjust to match the right clear area width
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  edgeOverlay: {
    position: 'absolute',
    width: width,
    height: Platform.OS === 'ios' ? height * 0.67 : height * 0.7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Top left corner border (horizontal and vertical parts)
  edgeTopLeft: {
    position: 'absolute',
    top: '0%',
    left: '10%',
    width: 50,
    height: 50,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  // Top right corner border (horizontal and vertical parts)
  edgeTopRight: {
    position: 'absolute',
    top: '0%',
    right: '10%',
    width: 50,
    height: 50,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  // Bottom left corner border (horizontal and vertical parts)
  edgeBottomLeft: {
    position: 'absolute',
    bottom: '20%',
    left: '10%',
    width: 50,
    height: 50,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  // Bottom right corner border (horizontal and vertical parts)
  edgeBottomRight: {
    position: 'absolute',
    bottom: '20%',
    right: '10%',
    width: 50,
    height: 50,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  barcodeText: {
    fontSize: 18,
    color: '#000',
    marginTop: 20,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: moderateScale(20),
    position: 'absolute',
    bottom: 10,
  },
  button: {
    backgroundColor: '#6200EE',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default BillBarcodeScanner;
