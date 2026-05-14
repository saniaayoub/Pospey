import Clipboard from '@react-native-community/clipboard';
import RNFS from '../components/CrossPlatformWrappers/RNFSWrapper';
import {check, PERMISSIONS, request, RESULTS} from 'react-native-permissions';
import {EnvironmentEnum} from '../helper/enums';
import {Dimensions, Platform} from 'react-native';
import {setCamPermission} from '../store/Products';
import Toast from 'react-native-toast-message';
import moment from 'moment-timezone';

export const height = Dimensions.get('window').height;
export const width = Dimensions.get('window').width;

export const versionCode = 'v1.3.0';
export const environment = EnvironmentEnum.Production;
export const dev = EnvironmentEnum.Production;

export const fbrCharges = 1;
export const API_KEY = 'AIzaSyCG-qOfFe8aIbhEwJBzzol-5FvyHtq2b-8';

export const navigate = ({navigation, back, to, data}: any) => {
  if (back) {
    navigation.goBack();
  } else if (data) {
    navigation.navigate(to, data);
  } else {
    navigation.navigate(to);
  }
};

export const maxDecInputVal = 922337203685477.5807;
export const nonNegDecValRegex = /^\d+(\.\d{0,2})?$/;

export const formatWithCommas = (num?: string) => {
  if (!num) return '';

  const parts = num.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return parts.join('.');
};

export const formatDate = (date: any) => {
  const d = moment.tz(date, 'UTC').local();

  return d.format('LL');
};

type ProcessedItem = {
  type: 'date' | 'item';
  date?: string;
  item?: any;
};

export const processData = (
  data: any[] | undefined,
  dateKey: string,
  t: any,
): ProcessedItem[] => {
  if (!data || data.length === 0) return [];

  const transformedData: ProcessedItem[] = [];
  let lastDate: string | null = null;
  const today = formatDate(new Date());

  data.forEach(item => {
    const itemDate = formatDate(item?.[dateKey]);

    if (itemDate !== lastDate) {
      transformedData.push({
        type: 'date',
        date: itemDate === today ? t('TODAY') : itemDate,
      });
      lastDate = itemDate;
    }

    transformedData.push({
      type: 'item',
      item,
    });
  });

  return transformedData;
};

export const onChangeNumber = (
  value: string,
  setValue: (arg: string) => void,
  setError: (arg: string) => void,
  type: string,
  t: (arg: string) => string,
) => {
  const sanitizedInput = value?.replace(/[^0-9.]/g, '');

  if (nonNegDecValRegex.test(sanitizedInput) || sanitizedInput === '') {
    if (Number(sanitizedInput) > maxDecInputVal) {
      setError(t('DECIMAL_LIMIT_EXCEED'));
    } else {
      let formattedValue = sanitizedInput;
      if (type == 'price') {
        formattedValue = formatWithCommas(sanitizedInput);
      }
      setValue(formattedValue);
      setError('');
    }
  }
};

export const commaSeparateRegex = (text: any) => {
  if (!text) {
    return;
  }

  // Allow digits and a single dot (for decimal values)
  let val = text.replace(/[^0-9.]/g, '');

  // Split the integer and decimal parts
  let [integerPart, decimalPart] = val.split('.');

  // Add commas to the integer part
  let formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  ``;

  // Return the formatted number with the decimal part (if present)
  return decimalPart !== undefined
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger;
};

export const convertToNumberForm = (text: any) => {
  if (!text) {
    return text;
  }
  let value = text?.replace(/[^0-9.]/g, '');
  return Number(value);
};

export const checkCameraPermission = async (dispatch: any, t: any) => {
  try {
    const result = await check(
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA,
    );

    const res = await handlePermissionResult(result, dispatch, t);

    // Ensure permission result is fully resolved

    return res; // Explicitly return a promise
  } catch (error) {
    console.error('Permission error:', error);
    return false; // Handle the error case appropriately
  }
};

const handlePermissionResult = async (result: any, dispatch: any, t: any) => {
  // const {t} = useTranslation();
  let check;
  switch (result) {
    case RESULTS.UNAVAILABLE:
      Toast.show({
        type: 'error',
        text1: t('CAM_NOT_AVAILABLE'),
        text2: t('ALLOW_CAM_FOR_BARCODE'),
      });
      check = false;
      break;
    case RESULTS.DENIED:
      dispatch(setCamPermission(result));

      const requestP = await request(
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.CAMERA
          : PERMISSIONS.ANDROID.CAMERA,
      );

      check = await handlePermissionResult(requestP, dispatch, t);
      break;
    case RESULTS.GRANTED:
      dispatch(setCamPermission(result));
      check = true;
      // navigationRef.navigate(screen, data);
      break;
    case RESULTS.BLOCKED:
      Toast.show({
        type: 'error',
        text1: t('CAM_BLOCKED'),
        text2: t('ENABLE_CAM_FROM_SETTINGS'),
      });
      check = false;
      break;
    default:
      Toast.show({
        type: 'error',
        text1: t('CAM_BLOCKED'),
        text2: t('ENABLE_CAM_FROM_SETTINGS'),
      });
      check = false;
      break;
  }
  return check;
};

export const generateEAN13Barcode = (length = 12, setFieldValue) => {
  // Generate a 12-digit random number
  let barcodeValue = Math.floor(
    100000000000 + Math.random() * 900000000000,
  ).toString();

  // Calculate the checksum using the EAN-13 algorithm
  let sum = 0;

  for (let i = 0; i < barcodeValue.length; i++) {
    let digit = parseInt(barcodeValue[i], 10);

    // Odd-positioned digits are multiplied by 1, even-positioned by 3
    sum += i % 2 === 0 ? digit : digit * 3;
  }

  let remainder = sum % 10;
  let checkDigit = remainder === 0 ? 0 : 10 - remainder;

  // Append the check digit to the barcode value
  let fullBarcodeValue = barcodeValue + checkDigit.toString();

  setFieldValue('productBarcode', fullBarcodeValue.toString());
};

export const convertToBase64 = async (image: string) => {
  let base64;
  if (image?.startsWith('http')) {
    // const downloadDest = `${RNFS.DocumentDirectoryPath}/.jpg`;
    // // Download the image from the URL
    // const downloadResult = await RNFS.downloadFile({
    //   fromUrl: image,
    //   toFile: downloadDest,
    // }).promise;
  } else {
    await RNFS.readFile(image, 'base64')
      .then(res => {
        const extension = image?.split('.').pop().toLowerCase();

        const mimeType = extension == 'png' ? 'image/png' : 'image/jpeg';

        base64 = `data:${mimeType};base64,${res}`;
        return base64;
      })
      .catch(err => {
        console.log(err, 'error o');
      });
  }
  return base64;
};

export const copyToClipboard = (text: string, t) => {
  Clipboard.setString(text);
  Toast.show({
    type: 'success',
    text1: t('COPIED'),
  });
};
