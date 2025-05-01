import {useIsFocused} from '@react-navigation/native';
import LottieView from 'lottie-react-native';
import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
// import {RNCamera} from 'react-native-camera';
import {moderateScale} from 'react-native-size-matters';
import Sound from 'react-native-sound';
import beepSound from '../assets/sound/sound.mp3';
import {height, width} from '../config/constants';
import theme from '../config/theme';
import styless from '../GlobalStyles';
import {navigationRef} from '../navigation';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {getAllProducts, setEditedValues, setIsEditing} from '../store/Products';
import Btns from './Btns';
import Button from './Button';
import {
  Camera,
  getCameraDevice,
  useCameraDevice,
  useCameraDevices,
  useCodeScanner,
} from 'react-native-vision-camera';

const BarcodeScanner = ({route, navigation}: any) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {searchLoader, isEditing, editedValues} = useAppSelector(
    state => state.Products,
  );
  const isFocus = useIsFocused();
  const fromStocks = route?.params?.from === 'Stocks';
  const fromOrders = route?.params?.from === 'orders';
  const hasCameraPermission = useAppSelector(
    state => state.Products.camPermission,
  );
  const [allowCamera, setAllowCamera] = useState(false);

  const fromEdit = route?.params?.from === 'Edit';
  const setFieldValue = route?.params?.setFieldValue;
  const setUpdatedProduct = route?.params?.setUpdatedProduct;
  const [barcode, setBarcode] = useState(null);
  const device = useCameraDevice('back');

  const handleBarCodeRead = ({data}: any) => {
    if (!searchLoader) {
      setBarcode(data);
      onScanSuccess();
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: handleBarCodeRead,
  });
  const beep = new Sound(beepSound, error => {
    if (error) {
      console.log('Failed to load the sound', error);
      return;
    }
  });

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
      console.log(hasCameraPermission, 'status');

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
    isFocus && checkPermission();
  }, [isFocus]);
  const onScanSuccess = () => {
    // Play beep sound
    beep.play(success => {
      if (success) {
        console.log('Beep sound played successfully');
      } else {
        console.log('Playback failed');
      }
    });

    // Handle the object scan logic here
    console.log('Object scanned!');
  };

  useEffect(() => {
    if (barcode) {
      if (fromStocks) {
        // navigationRef.goBack();
        fetchList(barcode, 1, 10);
      } else if (fromOrders) {
        route?.params?.setValue(barcode);
        navigation.goBack();
      } else {
        if (isEditing) {
          dispatch(
            setEditedValues({
              ...editedValues,
              productBarcode: barcode,
              quickCode: '',
            }),
          );
          console.log(isEditing, barcode);
          // dispatch(setIsEditing(true));
          navigation.goBack();
        } else {
          navigation.navigate('HomeTabs', {
            screen: t('HOME'),
            params: {
              screen: 'AddProduct',
              params: {
                from: 'Scan',
                barcode: barcode,
                product: route?.params?.product,
              },
            },
          });
        }
      }
    }
  }, [barcode]);

  const fetchList = (
    searchValue: string,
    pageNumber: number,
    pageSize: number,
  ) => {
    let form = {
      search: searchValue,
      pageNumber: pageNumber,
      pageSize: pageSize,
    };
    dispatch(getAllProducts(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let pro = res?.payload?.body?.products;
        if (pro?.length === 1) {
          navigation.navigate('HomeTabs', {
            screen: t('HOME'),
            params: {
              screen: 'Product',
              params: {
                productFromStock: pro[0],
                setUpdatedProduct: setUpdatedProduct,
              },
            },
          });
        } else {
          navigation.goBack();
        }
        route?.params?.setValue(barcode);
        route?.params?.setCurrentList([...pro]);
      }
    });
  };

  useEffect(() => {
    isFocus && setBarcode(null);
  }, [isFocus]);

  // useEffect(() => {
  //   console.log(
  //     fromStocks,
  //     barcode !== null,
  //     isFocus,
  //     products?.length === 1,
  //     products,
  //     barcode,
  //     fromStocks && barcode !== null && isFocus && products?.length === 1,
  //     'conditi',
  //   );
  //   if (fromStocks && barcode !== null && isFocus && products?.length === 1) {
  //     // navigationRef.goBack();
  //     Alert.alert('found');
  //     navigationRef.navigate('Product', {
  //       productFromStock: products[0],
  //       setUpdatedProduct: setUpdatedProduct,
  //     });
  //   } else if (
  //     fromStocks &&
  //     isFocus &&
  //     barcode !== null &&
  //     (products?.length > 1 || products?.length === 0)
  //   ) {
  //     console.log(barcode);
  //     navigationRef.goBack();
  //     console.log(products, 'more than 1 or not found go back');
  //   }
  //   // if (barcode !== null && isFocus && products?.length === 0) {
  //   //   console.log('not founf');
  //   //   navigationRef.goBack();
  //   // } else if (isFocus && barcode !== null) {
  //   //   console.log('found');
  //   // }
  // }, [products, barcode]);

  const Loading = ({type}) => {
    return (
      <View
        style={[
          styles.buttonContainer,
          styless.centerAlign,
          {bottom: moderateScale(115)},
          // {backgroundColor: 'red'},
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
          <ActivityIndicator color={theme.colors.surface} size={'large'} />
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
      {/* <RNCamera
        style={styles.camera}
        onBarCodeRead={handleBarCodeRead}
        captureAudio={false}
      /> */}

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
      <Loading type={'scan'} />

      {/* Barcode Text */}
      {barcode && <Text style={styles.barcodeText}>{barcode}</Text>}

      {/* Bottom Buttons */}
      <View style={styles.buttonContainer}>
        {fromOrders ? (
          <Button
            title={t('BACK')}
            onPress={() => navigation.goBack()}
            style={[
              styless.whiteBtn,
              {width: '90%', borderColor: theme.colors.border},
            ]}
            textStyle={[styless.regularBold, styless.purpleBold]}
          />
        ) : (
          <Btns
            btnText1={t('BACK')}
            btnText2={t('ADD_MANUALLY')}
            btnStyle1={{width: '35%'}}
            btnStyle={[
              styless.whiteBtn,
              {width: '60%', borderColor: theme.colors.border},
            ]}
            textStyle={[styless.regularBold, styless.purpleBold]}
            onBtn1Press={() => navigation.goBack()}
            onBtn2Press={() => {
              if (fromEdit) {
                navigation.goBack();
              } else {
                navigation?.navigate('HomeTabs', {
                  screen: t('HOME'),
                  params: {screen: 'AddProduct'},
                });
              }
            }}
          />
        )}
      </View>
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
    top: '10%',
    left: '10%',
    width: 50,
    height: 50,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  // Top right corner border (horizontal and vertical parts)
  edgeTopRight: {
    position: 'absolute',
    top: '10%',
    right: '10%',
    width: 50,
    height: 50,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  // Bottom left corner border (horizontal and vertical parts)
  edgeBottomLeft: {
    position: 'absolute',
    bottom: '10%',
    left: '10%',
    width: 50,
    height: 50,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  // Bottom right corner border (horizontal and vertical parts)
  edgeBottomRight: {
    position: 'absolute',
    bottom: '10%',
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
    bottom: 30,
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

export default BarcodeScanner;
