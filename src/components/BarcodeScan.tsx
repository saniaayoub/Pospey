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
import {moderateScale} from 'react-native-size-matters';
import Sound from './CrossPlatformWrappers/SoundWrapper';
import beepSound from '../assets/sound/sound.mp3';
import {height, width} from '../config/constants';
import theme from '../config/theme';
import styless from '../GlobalStyles';
import {navigationRef} from '../navigation';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {getAllProducts, setEditedValues, setIsEditing} from '../store/Products';
import Btns from './Btns';
import Button from './Button';
import {Camera} from 'react-native-camera-kit';

const BarcodeScanner = ({route}: any) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {searchLoader, products, isEditing, editedValues} = useAppSelector(
    state => state.Products,
  );
  const {restrictedFeatures} = useAppSelector(state => state.onBoarding);
  const isFocus = useIsFocused();
  const fromStocks = route?.params?.from === 'Stocks';
  const fromOrders = route?.params?.from === 'orders';
  const fromEdit = route?.params?.from === 'Edit';
  const setUpdatedProduct = route?.params?.setUpdatedProduct;
  const [barcode, setBarcode] = useState(null);

  const handleBarCodeRead = ({data}: any) => {
    if (!searchLoader) {
      setBarcode(data);
      onScanSuccess();
    }
  };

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
        navigationRef.goBack();
      } else {
        if (isEditing) {
          dispatch(
            setEditedValues({
              ...editedValues,
              productBarcode: barcode,
              quickCode: '',
            }),
          );

          // dispatch(setIsEditing(true));
          navigationRef.goBack();
        } else {
          const restriction = restrictedFeatures?.find(
            e => e?.name === 'Add Products',
          );
          const access = !restriction || products?.length < restriction?.limit;
          navigationRef.navigate('AddProduct', {
            from: 'Scan',
            barcode: barcode,
            product: route?.params?.product,
            access: access,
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
      isSellable: null,
    };
    dispatch(getAllProducts(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let pro = res?.payload?.body?.products;
        if (pro?.length === 1) {
          navigationRef.navigate('Product', {
            productFromStock: pro[0],
            setUpdatedProduct: setUpdatedProduct,
          });
        } else {
          navigationRef.goBack();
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
            {Platform.OS !== 'windows' ? (
              <LottieView
                style={{
                  flex: 1,
                }}
                resizeMode="contain"
                source={require('../assets/json/scanner.json')}
                autoPlay
                loop={true}
              />
            ) : null}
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
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.container}>
      {/* Camera for Barcode Scanning */}
      {isReady ? (
        <Camera
          style={styles.camera}
          scanBarcode={true}
          cameraType="back"
          onReadCode={event =>
            handleBarCodeRead({data: event?.nativeEvent?.codeStringValue})
          } // optional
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
        {fromOrders || fromStocks ? (
          <Button
            title={t('BACK')}
            onPress={() => navigationRef.goBack()}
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
            onBtn1Press={() => navigationRef.goBack()}
            onBtn2Press={() => {
              if (fromEdit) {
                navigationRef.goBack();
              } else {
                const restriction = restrictedFeatures?.find(
                  e => e?.name === 'Add Products',
                );
                const access =
                  !restriction || products?.length < restriction?.limit;

                navigationRef?.navigate('AddProduct', {access: access});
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
    // ...StyleSheet.absoluteFillObject,// ios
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
