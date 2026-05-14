import moment from 'moment-timezone';
import i18n from 'i18next';
import {Linking, PermissionsAndroid, Platform} from 'react-native';
import FileViewer from 'react-native-file-viewer';
import RNFS from '../components/CrossPlatformWrappers/RNFSWrapper';
// import * as RNFSWin from '@dr.pogodin/react-native-fs';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import {Localize} from '../components/CrossPlatformWrappers/LocalizeWrapper';
import {PERMISSIONS, request, RESULTS} from 'react-native-permissions';
import RNPrint from 'react-native-print';
import Share from '../components/CrossPlatformWrappers/RNShare';
import Toast from 'react-native-toast-message';
import API from '../api/apiList';
import InventoryTemplate from '../components/Reports/InventoryTemplate';
import InvoiceTemplate from '../components/Reports/InvoiceTemplate';
import OrderTemplate from '../components/Reports/OrderTemplate';
import SalesSummaryTemp from '../components/Reports/SalesSummaryTemp';
import PendingPaymentTemplate from '../components/Reports/pendingPayTemp';
import ProfitLossTemplate from '../components/Reports/profitnLossReport';
import CusSalesTemp from '../components/Reports/CusSalesTemp';
import {convertToNumberForm, environment} from '../config/constants';
import {getPDFLink} from '../store/Customers';
import {setRestrictedFeat} from '../store/onBoarding';
import {
  DevicesEnum,
  EnvironmentEnum,
  PaymentMethodEnum,
  PaymentTypeEnum,
  PrinterList,
} from './enums';
import CustomerReceiptTemplate from '../components/Reports/CustomerReceiptTemplate';
import {getInvoiceTest} from '../store/Orders';
import SalesTransReport from '../components/Reports/SalesTransReport';
import TableSalesTemp from '../components/Reports/TableSalesTemp';
import PaymentSalesTemp from '../components/Reports/PaymentSalesTemp';
import StockSalesReport from '../components/Reports/StockSalesReport';
import ProductReport from '../components/Reports/ProductReport';
import PhyStockSummary from '../components/Reports/PhyStockSummary';
import Biometrics from '../components/CrossPlatformWrappers/BiometricWrapper';
import PhyStockReport from '../components/Reports/PhyStockReport';
import PhyStockItem from '../components/Reports/PhyStockItem';

/**
 * Check if biometric sensor exists on device
 */

export const checkBiometricAvailability = async () => {
  const {available, type} = await Biometrics.isAvailable();

  if (!available) {
    Toast.show({
      text1: `${type} disabled`,
      text2: `Enable ${type} fronom the settings.`,
    });
    return {
      isAvailable: false,
      type: null,
      message: 'Biometrics not supported',
    };
  }

  return {
    isAvailable: true,
    type,
    message: `${type} is supported`,
  };
};

export const authenticateWithBiometrics = async () => {
  try {
    const success = await Biometrics.authenticate();
    return success;
  } catch {
    return false;
  }
};

// Only import the package if it's not iOS
let ThermalPrinter;
ThermalPrinter = require('react-native-thermal-receipt-printer-image-qr');

const {COMMANDS, PrinterWidth} = ThermalPrinter;

const PoweredByPOSpeyBlack =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIgAAAA/CAMAAAAMq3CtAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAIdQTFRF////5OXm5OTlrq+yycrMREVMREZN8fLyvL2/19fZKSszQ0VNUVNZ8vLylJWZr7CyNjhAeXuAa21zhoiMbG1zXmBmrq+zeXqA5OTmoaKmysrMX2BmenuAREZMh4iMQ0VMr7CzeXp/5OXl1tfZr6+yk5WZbG5zeXt/5eXmrrCzhoeMeHp/oaOmbXun5AAABmpJREFUeJztmG1z2kYQgPdOhyQESCLYTmzHYSBJp532//+VdqbTJm2MMcYYsAyShUDdvTshgQ1xsJNmMr4PoHvR3rN7e6vbY/CdFPZ/A2TlGWS9PIOsl2eQ9fKjgzBIv/iNjYVTH0t2AimxmP6sRD6HjwMRphyweIiYDSDcljXOgseBiOsammX+eSmbQawhlMuRuH4sCEAjTEMw6iwdJdwLI7AcGAIYbhKImgB2gQ3RzGdRgGM4O8fJPcHZoAACZWaF5SikLrv7CBD/rBHWGRt4V4ZzCTaHOIH9cWxz/mI69brcFsnsoNMIndgLbkPuQjVKvG4B5HB8cGru/Yv41sHHXUH4STcWJonbn83t2Qha8WRxbRnWsNm1Amqc2IDi5Zj2lbhs9WQt0SDMBDFbXNPAAKpxvHG2rSDMcfpmFJFRpF634zRsplPWt/mCMWeE9grSW7veAXATrw9w3I2rApvBn2oQswLjRY2dH47jRNlnFxDuw/wmgFYvTKWBpqY3Yn46NvZ6RmiqUf65FN/qyVoS+xXEWnFWeNut9K1yqX+IeuwGop29ERKIzb2uL2I+4vbBpdcpM92rJlNjlggrIFCqjKAxn7/obl6ZB4HYnB5avTRsdbz0Ekqve+KaVCyAvDvTg/cnRoBtSQFE1lBastlVHwYCJ4F51erglnl3ZvofUXtAp3GT2gBSd6gmsw6Ccl/Uh5E345EQiwyEc/BZnwTtO/1wS9x/EEhbnKJdZgFYBqAwYZrkkK43AHAutfnbpU8A6NkICOai0SlE1vqCosfhGDXZCaRYasede+Lrz1BsrR3DH5vHbg0iDwd5gtLc5qrfDEQ41mSrQb4ViC280laOH/6E9uXlGWS9PIOsFwnCG5P7O9/8/m1BqotN3cYOB+dHgDgbu7dHw68KspdMXn1aAbHLujKf5tlWrTqrwDTlYW4ycXTVGOB3//xpQOjTLz/pSxA3n57dqueamZ35mKsThJqt/YxVLp4EhI79+eRrIACLCH/4ST9vcW6lUZp5U3MXF78Dog/aL6IVEAdPOFEZD0ImZgWKo26MTGqBCtUMC0/OjWFd6DGPBTHdC0XQvoqLIPKQ177A3eV1JWSyd0b90lrYJDceDbJKi6KLs+oK05ZLghUQOpBm5afTOyAyLbeG9JvMtESyBFmgVAJ5fgTx0jB7mHk5kJ76ixhY80p7r6ijF5kWpaXlAxSpXKlRhWl/DURKfwOxfPHd2V0QOoLWO5TC5DrvT6RJEASOg3zDYL0yU0cyVpPNv37QXcd/glWO1YpK35LeUAAxx6kUrC4i1KXEKgipbw39WCsPuZW0R1fEKFyC5FbnASU++DSrEBtyI77yJHqd8sgiiDqz700V6z0g4hg7DroGmWU5Cx7sgd9gOjHQs1ZkIJEg4qjD3YGUTDrweQhHxoAQyN4xsSOf0qoAorQmw6vErgiyj89j0iaJ1frk+jrUWIw9cikIhJxYej1OhSZILDJB+5zACF8GClwZlWXkIFo4TUspqkpm1+MIupE2QdEi6tV2yIfLpUAQlWPJNQlTnIKr1UpjmhrBSAhppfwtB9EB5HCsJKgAtQpislGqlM0/hspvdKU2a36CzHl1K62CPzCgUHACnIaE0J9aiRxEhVR6j2Z/r+yTgXgVrHREkKmY30URsAy3UFv2IgKC6MSO5loDQQtqU6Bh9ErcsYh4maIKv/wDKyDFrFW6cazNRMCoIH89TVypSZllIDrA0v42AtrOhe8CKJPRunrdNZDClpRabARRO/H4HKfhfqQGkUTzNtRkOq5I1aiOSpMQ+Q3iJ9FguV1oXfWdSWHXaCVrN6+C5UHpXhAZxjFoQCj/5TKR3uDEfjhRAUluX9YYWdSOS0chDGpjOOnHavuQXWN/mrl0EUSbToXUbSBguYWjpXKX9myw8lIxoMkRbwdZ6ms2/qI/jIteGGeuuRLiMfZCFsm2gqDxXT1vPdXcyziiWsgFuDS6WVZOkKHWbclB8cGMdVhdA1Ek+rY4B3mLY3p3PuxHNy6e2UaFS7H2wFvAdVUJlr7YvnTlJVzhFZ5kBm9zOF/knrl6DKD4fAdkp5LHkS0l++DdBcFiesVd9lVBaKerEJSB+BuvUPyzTT1PAKKjawHkt783DH35YUPHk4DkYTUDgfbZ6/tGTne1B2o7gTj6zBj09jxB+b5y3++hPIOsl/8AnoLbXttJIHgAAAAASUVORK5CYII=';

export const addUniqueProducts = (firstArray, secondArray, availableStock) => {
  secondArray = secondArray || [];
  firstArray?.forEach(product1 => {
    const existingProductIndex = secondArray?.findIndex(
      product2 => product2?.productId === product1?.productId,
    );

    if (existingProductIndex !== -1) {
      secondArray = secondArray?.map((product2, i) =>
        i === existingProductIndex
          ? {
              ...product2,
              availableStock:
                availableStock > 0
                  ? availableStock - 1
                  : availableStock == undefined
                  ? product2?.availableStock - 1
                  : 0,
              quantity:
                availableStock > 0 || availableStock == undefined
                  ? product2.quantity + product1.quantity
                  : product2.quantity,
            }
          : product2,
      );
    } else {
      secondArray?.push(product1);
    }
  });

  return secondArray;
};

export const formatNumber = value => {
  if (typeof value === 'string') {
    // Remove commas and spaces before converting
    value = value.replace(/,/g, '').trim();
  }

  const num = Number(value);
  if (isNaN(num)) return '0';

  // Detect Windows platform
  const isWindows = Platform.OS === 'windows';
  if (isWindows) {
    // Force 2 decimal places
    const rounded = Math.round(num * 100) / 100;
    const [integerPart, decimalPart] = rounded.toString().split('.');
    const formattedInt = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decimalPart ? `${formattedInt}.${decimalPart}` : formattedInt;
  } else {
    // Other platforms - use native locale formatting
    let userLocale = getUserLocale();
    return num.toLocaleString(userLocale, {maximumFractionDigits: 2});
  }
};

export const areProductsMatching = (products1, products2) => {
  // Check if lengths of both arrays are the same
  if (products1.length !== products2.length) {
    return false;
  }

  // Create a map for quick lookup of productId and quantity from one array
  const productMap1 = new Map();
  products1.forEach(product => {
    productMap1.set(product.productId, product.quantity);
  });

  // Compare the productId and quantity for each product in the second array
  for (const product of products2) {
    const quantityInProducts1 = productMap1.get(product.productId);

    // Check if the productId exists and the quantities match
    if (
      quantityInProducts1 === undefined ||
      quantityInProducts1 !== product.quantity
    ) {
      return false;
    }
  }

  return true; // All productId and quantity pairs match
};

export const checkFilePermissions = async ({t}) => {
  if (Platform.OS === 'android') {
    if (Platform.Version <= 28) {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ]);

      if (
        granted[PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE] !==
          PermissionsAndroid.RESULTS.GRANTED ||
        granted[PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE] !==
          PermissionsAndroid.RESULTS.GRANTED
      ) {
        Toast.show({
          type: 'error',
          text1: t('PLEASE_ALLOW_STORAGE_PERMISSIONS_TO_GENERATE_PDF'),
        });

        return false;
      }
    }
  } else if (Platform.OS === 'ios') {
    const result = await request(PERMISSIONS.IOS.MEDIA_LIBRARY);

    if (result !== RESULTS.GRANTED) {
      Toast.show({
        type: 'error',
        text1: t('PLEASE_ALLOW_STORAGE_PERMISSIONS_TO_GENERATE_PDF'),
      });
      return false;
    }
  }

  return true;
};

export const generatePDF = async ({data, t, type}) => {
  console.log(data, type, 'abc');
  try {
    const htmlContent =
      type == 'phystock'
        ? PhyStockSummary(data)
        : type == 'phystockrep'
        ? PhyStockReport(data)
        : type == 'itemstock'
        ? PhyStockItem(data)
        : type == 'paymentSales'
        ? PaymentSalesTemp(data)
        : type == 'salestransactions'
        ? SalesTransReport(data)
        : type == 'inventory'
        ? InventoryTemplate(data)
        : type == 'menu'
        ? OrderTemplate(data)
        : type == 'customerReceipt'
        ? CustomerReceiptTemplate(data)
        : type == 'pending'
        ? PendingPaymentTemplate(data)
        : type == 'sales'
        ? SalesSummaryTemp(data)
        : type == 'stocks'
        ? StockSalesReport(data)
        : type == 'product'
        ? ProductReport(data)
        : type == 'CustomerSales'
        ? CusSalesTemp(data)
        : type == 'TableSales'
        ? TableSalesTemp(data)
        : type == 'profit'
        ? ProfitLossTemplate(data)
        : InvoiceTemplate(data);

    const cacheDir = Platform.select({
      android: RNFS.CachesDirectoryPath,
      ios: RNFS.CachesDirectoryPath,
    });

    const filePath =
      type == 'phystock'
        ? `${cacheDir}/PhysicalStockSummary.pdf`
        : type == 'phystockrep'
        ? `${cacheDir}/PhysicalStockReport.pdf`
        : type == 'itemstock'
        ? `${cacheDir}/ItemStockReport.pdf`
        : type == 'paymentSales'
        ? `${cacheDir}/PaymentSalesReport.pdf`
        : type == 'salestransactions'
        ? `${cacheDir}/SalesTransactions.pdf`
        : type == 'inventory'
        ? `${cacheDir}/InvMovementReport.pdf`
        : type == 'menu'
        ? `${cacheDir}/OrderMenu.pdf`
        : type == 'pending'
        ? `${cacheDir}/PendingPaymentReport.pdf`
        : type == 'sales'
        ? `${cacheDir}/SalesSummaryReport.pdf`
        : type == 'stocks'
        ? `${cacheDir}/StockSalesReport.pdf`
        : type == 'product'
        ? `${cacheDir}/ProductReport.pdf`
        : type == 'CustomerSales'
        ? `${cacheDir}/CustomerSalesReport.pdf`
        : type == 'TableSales'
        ? `${cacheDir}/TableSalesReport.pdf`
        : type == 'profit'
        ? `${cacheDir}/ProfitLossReport.pdf`
        : `${cacheDir}/POSPey-Invoice.pdf`;

    let fileExists = await RNFS.exists(filePath);

    if (fileExists) {
      const unlink = await RNFS.unlink(filePath);
    }

    const htmlOptions = {
      html: htmlContent,
      fileName:
        type == 'phystock'
          ? 'PhysicalStockSummary'
          : type == 'phystockrep'
          ? 'PhysicalStockReport'
          : type == 'itemstock'
          ? `ItemStockReport`
          : type == 'paymentSales'
          ? 'PaymentSalesReport'
          : type == 'salestransactions'
          ? 'SalesTransactions'
          : type == 'inventory'
          ? `InvMovementReport`
          : type == 'menu'
          ? `OrderMenu`
          : type == 'pending'
          ? 'PendingPaymentReport'
          : type == 'sales'
          ? 'SalesSummaryReport'
          : type == 'stocks'
          ? 'StockSalesReport'
          : type == 'product'
          ? 'ProductReport'
          : type == 'CustomerSales'
          ? 'CustomerSalesReport'
          : type == 'TableSales'
          ? 'TableSalesReport'
          : type == 'profit'
          ? `ProfitLossReport`
          : `POSPey-Invoice`,
      directory: 'Documents',
    };

    console.log('hh');
    const file = await RNHTMLtoPDF.convert(htmlOptions);
    await RNFS.moveFile(file.filePath, filePath);
    if (
      type == 'phystock' ||
      type == 'phystockrep' ||
      type == 'itemstock' ||
      type == 'salestransactions' ||
      type == 'profit' ||
      type === 'sales' ||
      type === 'stocks' ||
      type === 'product' ||
      type == 'pending' ||
      type == 'inventory' ||
      type == 'CustomerSales' ||
      type == 'TableSales' ||
      type == 'paymentSales'
    ) {
      // Open the file
      await FileViewer.open(filePath, {
        showOpenWithDialog: true,
      });
    }
    return filePath;
  } catch (error) {
    console.error('Error generating PDF:', error);

    Toast.show({
      type: 'error',
      text1: t('ERROR_GENERATING_PDF'),
    });

    return null;
  }
};

// export const generateAndDownloadPDF = async (
//   htmlContent,
//   fileName ,
// ) => {
//   try {
//     const cacheDir = Platform.select({
//       android: RNFS.CachesDirectoryPath,
//       ios: RNFS.CachesDirectoryPath,
//     });

//     const filePath = `${cacheDir}/${fileName}.pdf`;

//     // Clean previous file if exists
//     if (await RNFS.exists(filePath)) {
//       await RNFS.unlink(filePath);
//     }

//     // Convert HTML to PDF
//     const pdfResult = await RNHTMLtoPDF.convert({
//       html: htmlContent,
//       fileName,
//       directory: 'Documents',
//     });

//     // Move file to target path
//     await RNFS.moveFile(pdfResult.filePath, filePath);

//     // Open the file
//     await FileViewer.open(filePath, {
//       showOpenWithDialog: true,
//     });

//     // Optional: Show success toast
//     // Toast.show({
//     //   type: 'success',
//     //   text1: 'Download complete',
//     //   text2: `File saved to ${filePath}`,
//     // });

//     return filePath;
//   } catch (error) {
//     console.error('Error generating/downloading PDF:', error);
//     Toast.show?.({
//       type: 'error',
//       text1: 'Failed to download PDF',
//     });
//     return null;
//   }
// };

export const getLocal = () => {
  const locales = Localize.getLocales();
  const l = Localize.getCountry();

  return locales[0]?.countryCode;
};

export const getUserLocale = () => {
  if (Platform.OS === 'windows') {
    return 'ur-PK';
  }
  if (environment === EnvironmentEnum.Production) {
    const locales = Localize.getLocales();

    if (Array.isArray(locales) && locales.length > 0) {
      return locales[0].languageTag; // e.g., "en-US"
    }
  }

  return 'en-US'; // Fallback
};

export const getDateFilterValue = rangeName => {
  if (!rangeName) return 0; // default AllTime

  const allTime = i18n.t('ALL_TIME');
  const today = i18n.t('TODAY');
  const last15 = i18n.t('LAST_15_DAYS');
  const thisMonth = i18n.t('THIS_MONTH');
  const thisYear = i18n.t('THIS_YEAR');
  const custom = i18n.t('CUSTOM');

  if (rangeName === 'Custom2' || rangeName === custom) return 5;
  if (rangeName === today) return 1;
  if (rangeName === last15) return 2;
  if (rangeName === thisMonth) return 3;
  if (rangeName === thisYear) return 4;
  if (rangeName === allTime) return 0;

  return 0;
};

export const linkTest = () => {
  const packageName = 'com.pospey.qp';
  const playStoreUrl = `https://play.google.com/store/apps/details?id=${packageName}`;
  const appId = '6736383778';
  const appStoreUrl = `https://apps.apple.com/app/id${appId}`;
  if (Platform.OS === 'ios') {
    Linking.openURL(appStoreUrl);
  } else {
    Linking.openURL(playStoreUrl);
  }
};

export const sendPDFViaWhatsApp = async ({
  invoiceData,
  invoiceSetup,
  phoneNum,
  t,
  currency,
  userData,
  customer = null,
  dispatch,
}) => {
  let filePath = null;
  const storeDataDesktop = invoiceSetup?.find(
    e => e?.invoicePrintType === 'Desktop',
  );

  try {
    const permissionCheck = await checkFilePermissions({t});

    if (!permissionCheck) return;

    let status = 'Not Paid';

    if (customer && invoiceData?.orderMaster == null) {
      status = 'Paid';
    } else {
      if (invoiceData?.collectedAmount >= invoiceData?.netAmount) {
        status = 'Paid';
      } else if (invoiceData?.collectedAmount > 0) {
        status = 'Partial Paid';
      }
    }
    let items = [];
    let totalQuantity = '';

    let data = customer ? invoiceData?.orderMaster : invoiceData;
    if (data?.orderDetails?.length) {
      totalQuantity = 0;
      items = data?.orderDetails
        ?.filter(od => od.hasMadeDiscard === false)
        ?.map(detail => {
          totalQuantity += detail?.quantity;
          return {
            name: detail?.productName,
            quantity: formatNumber(detail?.quantity),
            price: formatNumber(detail?.grossAmount / detail?.quantity),
            discount: formatNumber(detail?.discountAmount),
            amount: formatNumber(detail?.netAmount),
            taxRate: formatNumber(detail?.taxAppliedRate),
          };
        });
    }

    let grossAmount;
    let discountAmount;
    let netAmount;

    if (customer) {
      grossAmount = invoiceData?.amount;
      discountAmount = 0;
      netAmount = invoiceData?.amount;
    }
    if (invoiceData?.orderMaster !== null || !customer) {
      grossAmount = data?.grossAmount;
      discountAmount = data?.discountAmount;
      netAmount = data?.netAmount;
    }

    let pdfData;
    if (customer) {
      pdfData = {
        invoiceNumber:
          invoiceData?.orderMaster?.orderNo ??
          (invoiceData.paymentTypeId === PaymentTypeEnum.Refund
            ? t('PAYMENT_REFUND')
            : t('BALANCE_PAID')),
        billedTo: customer?.name,
        status: status,
        invoiceDate: moment
          .utc(invoiceData?.payDate)
          .local()
          .format('ddd, DD-MMM-YYYY'), //change this.
      };
    } else {
      pdfData = {
        invoiceNumber: invoiceData?.orderNo,
        billedTo: invoiceData?.customer?.name,
        status: status,
        invoiceDate: moment
          .utc(invoiceData?.orderDate)
          .local()
          .format('ddd, DD-MMM-YYYY'), //change this.
      };
    }
    pdfData = {
      ...pdfData,
      items,
      grossAmount: formatNumber(grossAmount),
      discountAmount: formatNumber(discountAmount),
      netAmount: formatNumber(netAmount),
      printDate: moment().format('ddd, DD-MMM-YYYY hh:mm A'),
      totalItem: formatNumber(items.length),
      cashPaid: formatNumber(data?.collectedAmount),
      balanceTitle: data?.balAddCheck
        ? 'Credit Amount'
        : data?.netAmount > data?.collectedAmount
        ? 'Unpaid Amount'
        : 'Cash Back',
      cashBack:
        invoiceData?.collectedAmount - invoiceData?.netAmount
          ? formatNumber(
              Math.abs(invoiceData?.collectedAmount - invoiceData?.netAmount),
            )
          : 0,
      totalQty: totalQuantity,
      storeName:
        storeDataDesktop?.bussinessName ?? userData?.profileSettings?.shopName,
      termsAndConditions: storeDataDesktop?.termsAndConditions,
      storeAddress: storeDataDesktop?.address,
      storeContact: storeDataDesktop?.contactNumber,
      storeLogo: storeDataDesktop?.invoiceLogo,
      currency,
      fbrChargesAmount: formatNumber(data?.fbrChargesAmount),
      taxAmount: data?.taxAmount,
      taxRate: data?.taxAppliedRate,
      table: data?.table?.name,
      payMode:
        data?.paymentMethodId === PaymentMethodEnum.Card ? 'Card' : 'Cash',
      shippingAmount: data?.shippingAmount,
      onlineOrderRefNo: data?.onlineOrderRefNo,
    };

    const whatsAppNumber = (phoneNum ?? invoiceData?.customer?.mobileNo)
      ?.replace('+', '')
      ?.replace(/\s+/g, '');

    let shareOptions = {
      title: 'Share PDF',
      social: Share.Social.WHATSAPP,
      whatsAppNumber,
      failOnCancel: false,
    };

    if (Platform.OS === 'android') {
      // Determine whether to use WhatsApp Business or Personal
      const businessCheck = await Share.isPackageInstalled('com.whatsapp.w4b');
      const personalCheck = await Share.isPackageInstalled('com.whatsapp');

      if (businessCheck?.isInstalled) {
        shareOptions.social = Share.Social.WHATSAPPBUSINESS;
      } else if (personalCheck?.isInstalled) {
        shareOptions.social = Share.Social.WHATSAPP;
      } else {
        Toast.show({
          type: 'error',
          text1:
            'Neither WhatsApp Business nor WhatsApp is installed on this device.',
        });
        return;
      }

      // Generate PDF
      filePath = await generatePDF({data: pdfData, t});
      const fileUri = `file://${filePath}`;

      shareOptions = {
        ...shareOptions,
        url: fileUri,
        type: 'application/pdf',
      };
    } else {
      // iOS logic: use existing URL or generate via API
      if (
        (invoiceData?.paymentReceipts &&
          invoiceData?.paymentReceipts?.length > 0) ||
        invoiceData?.paymentReceiptId
      ) {
        const paymentReceipt = invoiceData?.paymentReceiptId
          ? {paymentReceiptId: invoiceData?.paymentReceiptId}
          : invoiceData?.paymentReceipts[
              invoiceData?.paymentReceipts?.length - 1
            ];

        let url = paymentReceipt?.invoiceURL;
        if (!url) {
          const form = {
            paymentReceiptId: paymentReceipt?.paymentReceiptId
              ? paymentReceipt?.paymentReceiptId
              : invoiceData?.paymentReceiptId,
            reportName: 'POSpey Customer invoice',
            data: JSON.stringify(pdfData),
          };

          const res = await dispatch(getPDFLink(form));
          url = res?.payload?.body;
        }

        shareOptions = {
          ...shareOptions,
          message: t('VIEW_INVOICE_HERE'),
          url,
        };
      } else {
        throw new Error('Payment Receipts is null or empty');
      }
    }

    await Share.shareSingle(shareOptions);
  } catch (error) {
    console.log('Error sending PDF via WhatsApp:', error);
    Toast.show({
      type: 'error',
      text1: t('ERROR_SENDING_PDF_ON_WHATSAPP'),
    });
  }
};

export const checkBluetoothPermissions = async ({t}) => {
  if (Platform.OS === 'android') {
    if (Platform.Version <= 30) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Bluetooth',
          message: 'Allow Access for Bluetooth',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Toast.show({
          type: 'error',
          text1: t('PLEASE_ALLOW_BLUETOOTH_PERMISSIONS_FOR_THERMAL'),
        });

        return false;
      }
    } else {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);

      if (
        granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] !==
          PermissionsAndroid.RESULTS.GRANTED ||
        granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] !==
          PermissionsAndroid.RESULTS.GRANTED
      ) {
        Toast.show({
          type: 'error',
          text1: t('PLEASE_ALLOW_BLUETOOTH_PERMISSIONS_FOR_THERMAL'),
        });

        return false;
      }
    }
  }

  return true;
};

export const connectThermalPrinter = async ({printerType, data, t}) => {
  try {
    const Printer = PrinterList[printerType];
    await Printer.init();

    if (printerType == DevicesEnum.net) {
      const netPrinter = await Printer.connectPrinter(
        data?.printerHost ?? data?.host,
        Number(data?.printerPort ?? data?.port),
        data?.timeout || undefined,
      );
    } else if (printerType == DevicesEnum.ble) {
      const checkBluPermissions = await checkBluetoothPermissions({t});

      if (!checkBluPermissions) return;

      if (Platform.OS === 'ios') {
        await Printer.getDeviceList();
      }

      const blePrinter = await Printer.connectPrinter(
        data?.printerMacAddress ?? data?.inner_mac_address,
      );
    } else if (printerType == DevicesEnum.usb) {
      if (Platform.OS === 'ios') {
        await Printer.getDeviceList();
      }

      const usbPrinter = await Printer.connectPrinter(
        data?.printerVendor ?? data?.vendor_id,
        data?.printerProductId ?? data?.product_id,
      );
    } else if (printerType == DevicesEnum.win) {
      if (Platform.OS !== 'windows') {
        return {status: false, message: 'Only available on Windows'};
      }

      const winPrinter = await Printer.connectPrinter(
        data?.printerDeviceId ?? data?.device_id,
      );
    } else {
      return {status: false, message: 'Invalid Printer Type'};
    }

    return {status: true, message: ''};
  } catch (err) {
    if (err == 'PingUtil_Message_HostErrorUnknown') {
      return {status: false, message: 'Unable to find printer.'};
    } else {
      return {status: false, message: err ?? 'Unable to connect.'};
    }
  }
};

export const printPDF = async ({
  invoiceData,
  currency,
  invoiceSetup,
  printers,
  userData,
  customer = null,
  t,
  pdfType = 'invoiceReceipt',
  reprint = false,
  printerType,
  dispatch,
}) => {
  let filePath = null;
  let storeDataDesktop = invoiceSetup?.find(
    e => e?.invoicePrintType === 'Desktop',
  );
  let storeDataThermal2 = invoiceSetup?.find(
    e => e?.invoicePrintType === 'Thermal_2',
  );
  let storeDataThermal3 = invoiceSetup?.find(
    e => e?.invoicePrintType === 'Thermal_3',
  );

  try {
    const permissionCheck = await checkFilePermissions({t: t});

    if (permissionCheck) {
      let status = 'Not Paid';

      if (customer && invoiceData?.orderMaster == null) {
        status = 'Paid';
      } else {
        if (invoiceData?.collectedAmount >= invoiceData?.netAmount) {
          status = 'Paid';
        } else if (invoiceData?.collectedAmount > 0) {
          status = 'Partial Paid';
        }
      }
      let items = [];
      let totalQuantity = 0;

      let data = customer ? invoiceData?.orderMaster : invoiceData;

      if (data?.orderDetails?.length) {
        totalQuantity = 0;
        items = data?.orderDetails
          ?.filter(od => od.hasMadeDiscard === false)
          ?.map(detail => {
            totalQuantity += detail?.quantity;
            return {
              productId: detail?.productId,
              name: detail?.productName,
              quantity: formatNumber(detail?.quantity),
              price: formatNumber(detail?.grossAmount / detail?.quantity),
              discount: formatNumber(detail?.discountAmount),
              amount: formatNumber(detail?.netAmount),
              taxRate: formatNumber(detail?.taxAppliedRate),
              productNote: detail?.productNote,
            };
          });
      }

      let grossAmount;
      let discountAmount;
      let netAmount;

      if (customer) {
        grossAmount = invoiceData?.amount;
        discountAmount = 0;
        netAmount = invoiceData?.amount;
      }

      if (invoiceData?.orderMaster !== null || !customer) {
        grossAmount = data?.grossAmount;
        discountAmount = data?.discountAmount;
        netAmount = data?.netAmount;
      }

      let pdfData;
      if (customer) {
        pdfData = {
          invoiceNumber:
            invoiceData?.orderMaster?.orderNo ??
            (invoiceData.paymentTypeId === PaymentTypeEnum.Refund
              ? t('PAYMENT_REFUND')
              : t('BALANCE_PAID')),
          billedTo: customer?.name,
          status: status,
          invoiceDate: moment
            .utc(invoiceData?.payDate)
            .local()
            .format('ddd, DD-MMM-YYYY'), //change this.
        };
      } else {
        pdfData = {
          invoiceNumber: invoiceData?.orderNo,
          billedTo: invoiceData?.customer?.name,
          status: status,
          invoiceDate: moment
            .utc(invoiceData?.orderDate)
            .local()
            .format('ddd, DD-MMM-YYYY'), //change this.
        };
      }

      pdfData = {
        ...pdfData,
        items: items,
        grossAmount: formatNumber(grossAmount),
        discountAmount: formatNumber(discountAmount),
        netAmount: formatNumber(netAmount),
        printDate: moment().format('ddd, DD-MMM-YYYY hh:mm A'),
        totalItem: formatNumber(items.length),
        totalQty: formatNumber(totalQuantity),
        cashPaid: data?.collectedAmount
          ? formatNumber(data?.collectedAmount)
          : '0',
        balanceTitle: data?.balAddCheck
          ? 'Credit Amount'
          : data?.netAmount > data?.collectedAmount
          ? 'Unpaid Amount'
          : 'Cash Back',
        cashBack:
          data?.collectedAmount - data?.netAmount
            ? formatNumber(Math.abs(data?.collectedAmount - data?.netAmount))
            : '0',
        storeName:
          storeDataDesktop?.bussinessName ??
          userData?.profileSettings?.shopName,
        termsAndConditions: storeDataDesktop?.termsAndConditions,
        storeAddress: storeDataDesktop?.address,
        storeContact: storeDataDesktop?.contactNumber,
        storeLogo: storeDataDesktop?.invoiceLogo,
        currency: currency,
        fbrChargesAmount: formatNumber(data?.fbrChargesAmount),
        taxAmount: data?.taxAmount,
        taxRate: data?.taxAppliedRate,
        table: data?.table?.name,
        payMode:
          data?.paymentMethodId === 2
            ? 'Card'
            : data?.paymentMethodId === 3
            ? 'Online'
            : data?.paymentMethodId === 4
            ? 'Foodpanda'
            : 'Cash',
        shippingAmount: data?.shippingAmount,
        onlineOrderRefNo: data?.onlineOrderRefNo,
        orderHistory: data?.orderHistory,
      };

      if (false) {
        const isTableOrder = pdfType == 'menu' || pdfType == 'customerReceipt';

        let form = {
          orderNo: !isTableOrder ? pdfData.invoiceNumber : null,
          tableId: isTableOrder ? data?.table?.customerId : null,
          invoicePrintType: printerType,
          tokenInvoiceWithPrice: pdfType == 'customerReceipt',
          isReprint: reprint,
          balanceTitle: pdfData.balanceTitle,
          cashBack: convertToNumberForm(pdfData.cashBack),
          timeZone: Localize.getTimeZone(),
        };

        dispatch(getInvoiceTest(form)).then(async response => {
          if (response?.error?.message !== 'Rejected') {
            Linking.openURL(response?.payload?.body);
          } else {
            throw Error(t('ERROR_PRINTING_RECEIPT'));
          }
        });
      } else {
        let thermalPrinterList = printers.filter(p => {
          const isPrimary = p?.isPrimary === true;
          const notDesk = p?.printerType !== DevicesEnum.dsk;

          const platformMatch =
            Platform.OS === 'windows'
              ? p?.printerType === DevicesEnum.win
              : p?.printerType !== DevicesEnum.win;

          return isPrimary && notDesk && platformMatch;
        });

        if (pdfType == 'menu') {
          thermalPrinterList = thermalPrinterList.filter(
            p => p.isTokenPrinter === true,
          );
        } else {
          thermalPrinterList = thermalPrinterList.filter(
            p => p.isInvoicePrinter === true,
          );
        }

        if (thermalPrinterList?.length > 0) {
          for (const e of thermalPrinterList) {
            const Printer = PrinterList[e?.printerType];

            try {
              await Printer.closeConn();
              const status = await connectThermalPrinter({
                printerType: e?.printerType,
                data: e,
                t,
              });

              if (!status.status) {
                Toast.show({
                  type: 'error',
                  text1: status?.message,
                });
                continue;
              }

              if (Platform.OS == 'ios') {
                await new Promise(resolve => setTimeout(resolve, 2000));
              }

              let storeData;
              if (e?.printerWidth === 80) {
                storeData = storeDataThermal3;
              } else {
                storeData = storeDataThermal2;
              }

              if (pdfType == 'menu') {
                await printThermalOrder({
                  printerType: e?.printerType,
                  invoiceData: {
                    ...pdfData,
                    storeName:
                      storeData?.bussinessName ??
                      userData?.profileSettings?.shopName,
                    termsAndConditions: storeData?.termsAndConditions,
                    storeAddress: storeData?.address,
                    storeContact: storeData?.contactNumber,
                    storeLogo: storeData?.invoiceLogo,
                  },
                  printerWidth: e?.printerWidth,
                  reprint,
                  t,
                });
              } else if (pdfType == 'customerReceipt') {
                await printThermalCustomerReceipt({
                  printerType: e?.printerType,
                  invoiceData: {
                    ...pdfData,
                    storeName:
                      storeData?.bussinessName ??
                      userData?.profileSettings?.shopName,
                    termsAndConditions: storeData?.termsAndConditions,
                    storeAddress: storeData?.address,
                    storeContact: storeData?.contactNumber,
                    storeLogo: storeData?.invoiceLogo,
                  },
                  printerWidth: e?.printerWidth,
                  reprint,
                  t,
                });
              } else {
                await printThermalReceipt({
                  printerType: e?.printerType,
                  invoiceData: {
                    ...pdfData,
                    storeName:
                      storeData?.bussinessName ??
                      userData?.profileSettings?.shopName,
                    termsAndConditions: storeData?.termsAndConditions,
                    storeAddress: storeData?.address,
                    storeContact: storeData?.contactNumber,
                    storeLogo: storeData?.invoiceLogo,
                  },
                  printerWidth: e?.printerWidth,
                  t,
                });
              }

              await new Promise(resolve => setTimeout(resolve, 3000));
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: error,
              });
            } finally {
              try {
                await Printer.closeConn();
              } catch (e) {}
            }
          }
        } else {
          filePath = await generatePDF({data: pdfData, t: t, type: pdfType});
          await RNPrint.print({filePath: filePath});
        }
      }
    }
  } catch (error) {
    Toast.show({
      type: 'error',
      text1: error,
    });
  }
};

export const checkRestrictedFeatures = async (subscriptions, dispatch) => {
  const features = [
    {name: 'Billings'},
    {name: 'Upload Via File'},
    {name: 'Manage Stock'},
    {name: 'Thermal Printer'},
    {name: 'Manage Customers'},
    {name: 'Taxation Setting'},
    {name: 'Low Stock Alerts'},
    {name: 'Basic Reports'},
    {name: 'Add Products'},
    {name: 'Multi-User Staff'},
    {name: 'Order History'},
    {name: 'Advanced Reports'},
    {name: ''},
    {name: 'Woo-commerce Integration (1 Site)'},
  ];

  const allowedFeaturesMap = new Map();

  await subscriptions?.forEach(pkg => {
    if (pkg.subscriptionStatus === 'Current') {
      pkg.subscriptionDetails?.forEach(detail => {
        if (!allowedFeaturesMap.has(detail.name)) {
          allowedFeaturesMap.set(detail.name, {
            name: detail.name,
            limitType: detail.limitType || '',
            limit: detail.limit !== null ? detail.limit : 'Unlimited',
          });
        } else if (
          allowedFeaturesMap.has(detail.name) &&
          allowedFeaturesMap.get(detail?.name)?.limitType !== 'Unlimited'
        ) {
          allowedFeaturesMap.set(detail.name, {
            name: detail.name,
            limitType: detail.limitType || '',
            limit: detail.limit !== null ? detail.limit : 'Unlimited',
          });
        }
      });
    }
  });

  const notAllowedFeatures = [];

  features.forEach(f => {
    const name = f.name;
    if (!name) return;

    const feature = allowedFeaturesMap.get(name);

    if (!feature) {
      notAllowedFeatures.push(f);
    } else {
      if (name === 'Add Products' && feature.limitType !== 'Unlimited') {
        notAllowedFeatures.push(feature);
      } else if (name === 'Billings' && feature.limitType === 'Per Day') {
        notAllowedFeatures.push(feature);
      } else if (
        name === 'Multi-User Staff' &&
        feature.limitType !== 'Unlimited' &&
        feature.limitType !== ''
      ) {
        notAllowedFeatures.push(feature);
      }
    }
  });

  dispatch(setRestrictedFeat(notAllowedFeatures));

  const allowedFeatures = features
    .map(f => f.name)
    .filter(name => !notAllowedFeatures.some(e => e?.name == name));

  console.log('✅ Allowed Features:', allowedFeatures);
  console.log('❌ Not Allowed Features:', notAllowedFeatures);
};

export const checkPathConditions = path => {
  return (
    path !== API.GET_ALL_STAFF &&
    path !== API.GET_SALES_SUMMARY &&
    path !== API.GET_STOCK_SUMMARY &&
    path !== API.GET_PSC_LINE_CHART &&
    path !== API.TOP_SELLING_PRODUCT &&
    path !== API.GET_PNL_REPORT &&
    path !== API.ADD_ORDER &&
    path !== API.ADD_ORDER_QM &&
    path !== API.GET_ORDERS &&
    path !== API.GET_TAX_SETTINGS
  );
};

const openSMSFallback = (number, msg) => {
  const smsURL = `sms:+${number}?body=${encodeURIComponent(msg)}`;
  Linking.openURL(smsURL).catch(err => {
    console.warn('Failed to open SMS app:', err);
  });
};

export const sendReminder = async (msg, phoneNum) => {
  try {
    if (!msg || !phoneNum) {
      console.warn('Message or phone number is missing');
      return;
    }

    const cleanedNumber = phoneNum.replace('+', '').replace(/\s+/g, '');
    const encodedMsg = encodeURIComponent(msg);

    if (Platform.OS === 'ios') {
      const url = `whatsapp://send?phone=${cleanedNumber}&text=${encodedMsg}`;
      const canOpen = await Linking.canOpenURL(url);

      if (canOpen) {
        await Linking.openURL(url);
      } else {
        openSMSFallback(cleanedNumber, msg);
      }
    } else {
      const businessCheck = await Share.isPackageInstalled('com.whatsapp.w4b');
      const personalCheck = await Share.isPackageInstalled('com.whatsapp');

      if (!businessCheck?.isInstalled && !personalCheck?.isInstalled) {
        // Neither WhatsApp nor WhatsApp Business is installed → fallback to SMS
        openSMSFallback(cleanedNumber, msg);
        return;
      }

      const shareOptions = {
        title: 'Reminder',
        social: businessCheck?.isInstalled
          ? Share.Social.WHATSAPPBUSINESS
          : Share.Social.WHATSAPP,
        whatsAppNumber: cleanedNumber,
        failOnCancel: false,
        message: msg,
      };

      await Share.shareSingle(shareOptions);
    }
  } catch (error) {
    console.log('Error sending reminder:', error);
  }
};

export const printThermalReceipt = async ({
  printerType,
  printerWidth,
  invoiceData,
  t,
}) => {
  try {
    const charactersPerLine = printerWidth == PrinterWidth['58mm'] ? 30 : 42;

    let taxValue =
      invoiceData?.taxAmount > 0 ? formatNumber(invoiceData?.taxAmount) : '';
    let shippingValue =
      invoiceData?.shippingAmount > 0
        ? formatNumber(invoiceData?.shippingAmount)
        : '';
    const BOLD_ON = COMMANDS.TEXT_FORMAT.TXT_BOLD_ON;
    const BOLD_OFF = COMMANDS.TEXT_FORMAT.TXT_BOLD_OFF;
    const LEFT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_LT;
    const CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_CT;
    const RIGHT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_RT;
    const FONT_A = COMMANDS.TEXT_FORMAT.TXT_FONT_A;
    const FONT_B = COMMANDS.TEXT_FORMAT.TXT_FONT_B;
    const FONT_C = COMMANDS.TEXT_FORMAT.TXT_FONT_C;
    const TXT_NORMAL = COMMANDS.TEXT_FORMAT.TXT_NORMAL;
    const HR = '='.repeat(charactersPerLine);
    const HR2 = '*'.repeat(charactersPerLine);
    const HR3 = '-'.repeat(charactersPerLine);

    let execCommands = `${CENTER}`;

    const Printer = PrinterList[printerType];

    if (invoiceData?.storeLogo && printerWidth === PrinterWidth['80mm']) {
      await Printer.printImageBase64(
        invoiceData?.storeLogo
          .replace(/^data:image\/[a-zA-Z]+;base64,/, '')
          .replace(/(\r\n|\n|\r)/gm, ''),
        {
          imageWidth: 140,
          imageHeight: 140,
        },
      );

      if (Platform.OS == 'ios') {
        await new Promise(resolve => setTimeout(resolve, 20000));
      }
    }

    if (invoiceData?.storeName) {
      execCommands += `${CENTER}${BOLD_ON}${CENTER}${invoiceData?.storeName}${BOLD_OFF}\n`;
    }

    if (invoiceData?.storeAddress) {
      execCommands += `${CENTER}${invoiceData?.storeAddress}\n`;
    }

    if (invoiceData?.storeContact) {
      execCommands += `${CENTER}${BOLD_ON}Contact #: ${invoiceData?.storeContact}${BOLD_OFF}\n`;
    }

    if (
      (invoiceData?.storeLogo && printerWidth === PrinterWidth['80mm']) ||
      invoiceData?.storeName ||
      invoiceData?.storeAddress ||
      invoiceData?.storeContact
    ) {
      execCommands += `${LEFT}${HR3}\n`;
    }

    execCommands += `${CENTER}${BOLD_ON}Sale Receipt${BOLD_OFF}\n`;

    execCommands += `${LEFT}${HR3}\n`;

    execCommands += `${BOLD_ON}${invoiceData?.invoiceNumber}${BOLD_OFF}\n`;

    execCommands += `${BOLD_ON}Billed To:${BOLD_OFF} ${invoiceData?.billedTo}\n`;
    if (invoiceData?.table) {
      execCommands += `${BOLD_ON}Table:${BOLD_OFF} ${invoiceData?.table}\n`;
    }
    execCommands += `${BOLD_ON}Invoice Date:${BOLD_OFF} ${invoiceData?.invoiceDate}\n`;

    execCommands += `${LEFT}${HR3}\n`;

    let startText = 'Description';
    let endText = `Total (${invoiceData?.currency})`;

    let startLength = startText.length;
    let endLength = endText.length;
    let spaceLength = charactersPerLine - (startLength + endLength);

    execCommands += `${BOLD_ON}${startText}${' '.repeat(
      spaceLength,
    )}${endText}${BOLD_OFF}\n`;

    execCommands += `${HR3}\n`;

    endLength = 7;
    let minSpace = 3;
    startLength = charactersPerLine - (endLength + minSpace);

    for (const item of invoiceData?.items) {
      startText = item?.name;
      endText = item?.amount;

      if (printerWidth == PrinterWidth['58mm']) {
        startText += ` x${item.quantity}`;
      }

      while (startText.length > 0 || endText.length > 0) {
        let printString = '';

        if (startText.length > startLength) {
          printString += startText.slice(0, startLength);
          startText = startText.slice(startLength);
        } else {
          printString += startText;
          printString += ' '.repeat(startLength - startText.length);
          startText = '';
        }

        printString += ' '.repeat(minSpace);

        if (endText.length > endLength) {
          printString += endText.slice(0, endLength);
          endText = endText.slice(endLength);
        } else {
          printString += ' '.repeat(endLength - endText.length);
          printString += endText;
          endText = '';
        }

        execCommands += `${printString}\n`;
      }

      if (printerWidth == PrinterWidth['80mm']) {
        if (
          !invoiceData?.taxRate &&
          invoiceData?.taxAmount > 0 &&
          !invoiceData?.onlineOrderRefNo
        ) {
          execCommands += `${FONT_B}${BOLD_ON}Qty:${BOLD_OFF} ${item?.quantity} / ${BOLD_ON}Price:${BOLD_OFF} ${item?.price} / ${BOLD_ON}Disc:${BOLD_OFF} ${item?.discount} / ${BOLD_ON}Tax:${BOLD_OFF} ${item?.taxRate}%${TXT_NORMAL}\n`;
        } else {
          execCommands += `${FONT_B}${BOLD_ON}Qty:${BOLD_OFF} ${item?.quantity} / ${BOLD_ON}Price:${BOLD_OFF} ${item?.price} / ${BOLD_ON}Disc:${BOLD_OFF} ${item?.discount}${TXT_NORMAL}\n`;
        }
      }

      execCommands += `${HR3}\n`;
    }

    if (printerWidth == PrinterWidth['58mm']) {
      minSpace = 3;

      let tempData = [
        {start: 'Pay Mode:', end: invoiceData?.payMode},
        // {start: 'Total Item:', end: invoiceData?.totalItem},
        // {start: 'Total Qty:', end: invoiceData?.totalQty},
      ];
      // if (invoiceData?.fbrChargesAmount) {
      //   tempData?.push({
      //     start: 'FBR Amount',
      //     end: invoiceData?.fbrChargesAmount,
      //   });
      // }

      startLength = tempData[0].start.length + minSpace;
      endLength = charactersPerLine - startLength;

      for (const item of tempData) {
        startText = item?.start;
        endText = item?.end;

        let printString = '';

        printString += `${BOLD_ON}${startText}${BOLD_OFF}${' '.repeat(
          startLength - startText.length,
        )}`;

        while (endText.length > 0) {
          if (endText.length > endLength) {
            printString += endText.slice(0, endLength);
            endText = endText.slice(endLength);
          } else {
            printString += ' '.repeat(endLength - endText.length);
            printString += endText;
            endText = '';
          }

          execCommands += `${printString}\n`;
          printString = '';
        }
      }

      execCommands += `\n`;

      tempData = [
        {start: 'Sub Total:', end: invoiceData?.grossAmount},
        {start: 'Discount:', end: invoiceData?.discountAmount},
        {start: 'Grand Total:', end: invoiceData?.netAmount},
      ];

      if (invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo) {
        tempData?.splice(2, 0, {
          start: `Tax (${invoiceData?.taxRate}%):`,
          end: taxValue,
        });
      } else if (
        !invoiceData?.taxRate &&
        invoiceData?.taxAmount > 0 &&
        !invoiceData?.onlineOrderRefNo
      ) {
        tempData?.push({
          start: `Tax:`,
          end: taxValue,
        });
      }

      if (invoiceData?.shippingAmount > 0) {
        tempData?.splice(2, 0, {
          start: 'Shipping Amount:',
          end: shippingValue,
        });
      }

      startLength = tempData[2].start.length + minSpace;
      endLength = charactersPerLine - startLength;

      for (const item of tempData) {
        startText = item?.start;
        endText = item?.end;

        let printString = '';

        printString += `${BOLD_ON}${startText}${BOLD_OFF}${' '.repeat(
          startLength - startText.length,
        )}`;

        while (endText.length > 0) {
          if (endText.length > endLength) {
            printString += endText.slice(0, endLength);
            endText = endText.slice(endLength);
          } else {
            printString += ' '.repeat(endLength - endText.length);
            printString += endText;
            endText = '';
          }

          execCommands += `${printString}\n`;
          printString = '';
        }
      }

      execCommands += `\n`;

      tempData = [
        {start: 'Paid Amount:', end: invoiceData?.cashPaid},
        {start: `${invoiceData?.balanceTitle}:`, end: invoiceData?.cashBack},
      ];

      startLength = tempData[0].start.length + minSpace;
      endLength = charactersPerLine - startLength;

      for (const item of tempData) {
        startText = item?.start;
        endText = item?.end;

        let printString = '';

        printString += `${BOLD_ON}${startText}${BOLD_OFF}${' '.repeat(
          startLength - startText.length,
        )}`;

        while (endText.length > 0) {
          if (endText.length > endLength) {
            printString += endText.slice(0, endLength);
            endText = endText.slice(endLength);
          } else {
            printString += ' '.repeat(endLength - endText.length);
            printString += endText;
            endText = '';
          }

          execCommands += `${printString}\n`;
          printString = '';
        }
      }
    } else {
      minSpace = 3;

      let startLength1 = 10 + 2;
      let startLength2 = 12 + 2;

      let endLength1 = 6;
      let endLength2 = 7;

      let tempData = [
        {
          start1: 'Pay Mode',
          end1: invoiceData?.payMode,
          start2: 'Sub Total',
          end2: invoiceData?.grossAmount,
        },
        {
          start1: 'Total Item',
          end1: invoiceData?.totalItem,
          start2: 'Discount',
          end2: invoiceData?.discountAmount,
        },
        {
          start1: 'Total Qty',
          end1: invoiceData?.totalQty,
          start2:
            invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? `Tax (${invoiceData?.taxRate}%)`
              : 'Grand Total',
          end2:
            invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? taxValue
              : invoiceData?.netAmount,
        },
      ];
      if (
        (((!invoiceData?.taxRate && invoiceData?.taxAmount > 0) ||
          invoiceData?.taxRate) &&
          !invoiceData?.onlineOrderRefNo) ||
        invoiceData?.shippingAmount > 0
      ) {
        tempData?.push({
          start1: invoiceData?.shippingAmount > 0 ? 'Shipping' : '',
          end1: shippingValue,
          start2:
            !invoiceData?.taxRate &&
            invoiceData?.taxAmount > 0 &&
            !invoiceData?.onlineOrderRefNo
              ? 'Tax'
              : invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? 'Grand Total'
              : '',
          end2:
            !invoiceData?.taxRate &&
            invoiceData?.taxAmount > 0 &&
            !invoiceData?.onlineOrderRefNo
              ? taxValue
              : invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? invoiceData?.netAmount
              : '',
        });
      }

      for (const item of tempData) {
        let printString = '';

        let endText1 = item?.end1;
        let endText2 = item?.end2;

        printString += `${BOLD_ON}${item?.start1}${BOLD_OFF}${' '.repeat(
          startLength1 - item?.start1?.length,
        )}`;

        if (endText1.length > endLength1) {
          // printString += endText1.slice(0, endLength1);
          // endText1 = endText1.slice(endLength1);
        } else {
          printString += ' '.repeat(endLength1 - endText1.length);

          printString += endText1;
          endText1 = '';
        }

        printString += `${' '.repeat(minSpace)}`;

        printString += `${BOLD_ON}${item?.start2}${BOLD_OFF}${' '.repeat(
          startLength2 - item?.start2?.length,
        )}`;

        if (endText2.length > endLength2) {
          // printString += endText2.slice(0, endLength2);
          // endText2 = endText2.slice(endLength2);
        } else {
          printString += ' '.repeat(endLength2 - endText2.length);
          printString += endText2;
          endText2 = '';
        }

        execCommands += `${printString}\n`;

        while (endText1.length > 0 || endText2.length > 0) {
          printString = '';

          // printString += `${' '.repeat(startLength1)}`;
          endLength1 = endLength1 + startLength1;
          endLength2 = endLength2 + startLength2;

          if (endText1.length > endLength1) {
            printString += endText1.slice(0, endLength1);
            endText1 = endText1.slice(endLength1);
          } else {
            printString += ' '.repeat(endLength1 - endText1.length);
            printString += endText1;
            endText1 = '';
          }

          printString += `${' '.repeat(minSpace)}`;

          // printString += `${' '.repeat(startLength2)}`;

          if (endText2.length > endLength2) {
            printString += endText2.slice(0, endLength2);
            endText2 = endText2.slice(endLength2);
          } else {
            printString += ' '.repeat(endLength2 - endText2.length);
            printString += endText2;
            endText2 = '';
          }

          execCommands += `${printString}\n`;
        }
      }

      execCommands += `\n${HR3}\n\n`;

      tempData = [
        {
          start1: 'Paid Amount',
          end1: invoiceData?.cashPaid,
          start2: `${invoiceData?.balanceTitle}`,
          end2: invoiceData?.cashBack,
        },
      ];

      startLength1 = 11 + 2;
      startLength2 = 13 + 2;

      endLength1 = 7;
      endLength2 = 5;

      for (const item of tempData) {
        let printString = '';

        let endText1 = item?.end1.toString();
        let endText2 = item?.end2.toString();

        printString += `${BOLD_ON}${item?.start1}${BOLD_OFF}${' '.repeat(
          startLength1 - item?.start1?.length,
        )}`;

        if (endText1.length > endLength1) {
          // printString += endText1.slice(0, endLength1);
          // endText1 = endText1.slice(endLength1);
        } else {
          printString += ' '.repeat(endLength1 - endText1.length);
          printString += endText1;
          endText1 = '';
        }

        printString += `${' '.repeat(2)}`;

        printString += `${BOLD_ON}${item?.start2}${BOLD_OFF}${' '.repeat(
          startLength2 - item?.start2?.length,
        )}`;

        if (endText2.length > endLength2) {
          // printString += endText2.slice(0, endLength2);
          // endText2 = endText2.slice(endLength2);
        } else {
          printString += ' '.repeat(endLength2 - endText2.length);
          printString += endText2;
          endText2 = '';
        }

        execCommands += `${printString}\n`;

        while (endText1.length > 0 || endText2.length > 0) {
          printString = '';

          // printString += `${' '.repeat(startLength1)}`;
          endLength1 = endLength1 + startLength1;
          endLength2 = endLength2 + startLength2;

          if (endText1.length > endLength1) {
            printString += endText1.slice(0, endLength1);
            endText1 = endText1.slice(endLength1);
          } else {
            printString += ' '.repeat(endLength1 - endText1.length);
            printString += endText1;
            endText1 = '';
          }

          printString += `${' '.repeat(2)}`;

          // printString += `${' '.repeat(startLength2)}`;

          if (endText2.length > endLength2) {
            printString += endText2.slice(0, endLength2);
            endText2 = endText2.slice(endLength2);
          } else {
            printString += ' '.repeat(endLength2 - endText2.length);
            printString += endText2;
            endText2 = '';
          }

          execCommands += `${printString}\n`;
        }
      }
    }

    // return;

    if (printerWidth === PrinterWidth['80mm']) {
      execCommands += `\n${HR3}\n`;

      if (Platform.OS == 'ios') {
        execCommands = btoa(execCommands);

        await Printer.printText(execCommands, {encoding: 'utf-8'});
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        await Printer.printText(execCommands);
      }

      execCommands = '';

      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${invoiceData?.invoiceNumber}&size=100x100&bgcolor=255-255-255`;

      const response = await fetch(qrUrl);
      const blob = await response.blob();

      const base64Qr = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result); // This is the base64 string with "data:image/png;base64,..." prefix
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      await Printer.printImageBase64(
        base64Qr
          .replace(/^data:application\/[a-zA-Z0-9.+-]+;base64,/, '')
          .replace(/(\r\n|\n|\r)/gm, ''),
      );

      if (Platform.OS == 'ios') {
        await new Promise(resolve => setTimeout(resolve, 20000));
      }
    }

    if (invoiceData?.termsAndConditions) {
      execCommands += `${HR3}\n`;

      execCommands += `${CENTER}${BOLD_ON}Terms And Conditions${BOLD_OFF}\n`;

      execCommands += `${LEFT}${HR3}\n`;

      execCommands += `${invoiceData?.termsAndConditions}\n`;
    }

    execCommands += `${HR3}\n`;

    execCommands += `${CENTER}${BOLD_ON}Print Date:${BOLD_OFF} ${invoiceData?.printDate}\n${LEFT}`;

    if (
      !invoiceData?.taxRate &&
      invoiceData?.taxAmount <= 0 &&
      !invoiceData?.onlineOrderRefNo
    ) {
      execCommands += `${HR3}\n`;
      if (printerWidth === PrinterWidth['80mm']) {
        if (Platform.OS == 'ios') {
          execCommands = btoa(execCommands);

          await Printer.printText(execCommands, {encoding: 'utf-8'});
          await new Promise(resolve => setTimeout(resolve, 3000));
        } else {
          await Printer.printText(execCommands);
        }

        await Printer.printImageBase64(
          PoweredByPOSpeyBlack.replace(
            /^data:image\/[a-zA-Z]+;base64,/,
            '',
          ).replace(/(\r\n|\n|\r)/gm, ''),
        );

        if (Platform.OS == 'ios') {
          await new Promise(resolve => setTimeout(resolve, 20000));
        }

        if (Platform.OS == 'ios') {
          await Printer.printBill(btoa(''), {encoding: 'utf-8'});
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          await Printer.printBill('');
        }
      } else {
        execCommands += `${CENTER}Powered By ${BOLD_ON}POSpey${BOLD_OFF}\n${LEFT}`;
        if (Platform.OS == 'ios') {
          execCommands = btoa(execCommands);
          await Printer.printBill(execCommands, {encoding: 'utf-8'});
          await new Promise(resolve => setTimeout(resolve, 3000));
        } else {
          await Printer.printBill(execCommands);
        }
      }
    } else {
      if (Platform.OS == 'ios') {
        execCommands = btoa(execCommands);
        await Printer.printBill(execCommands, {encoding: 'utf-8'});
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        await Printer.printBill(execCommands);
      }
    }
  } catch (error) {
    console.error('Error printing thermal receipt:', error);

    Toast.show({
      type: 'error',
      text1: t('ERROR_PRINTING_THERMAL_RECEIPT'),
    });

    return null;
  }
};

export const printThermalOrder = async ({
  printerType,
  printerWidth,
  invoiceData,
  reprint,
  t,
}) => {
  const charactersPerLine = printerWidth == PrinterWidth['58mm'] ? 30 : 42;

  const BOLD_ON = COMMANDS.TEXT_FORMAT.TXT_BOLD_ON;
  const BOLD_OFF = COMMANDS.TEXT_FORMAT.TXT_BOLD_OFF;
  const LEFT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_LT;
  const CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_CT;
  const RIGHT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_RT;
  const FONT_A = COMMANDS.TEXT_FORMAT.TXT_FONT_A;
  const FONT_B = COMMANDS.TEXT_FORMAT.TXT_FONT_B;
  const FONT_C = COMMANDS.TEXT_FORMAT.TXT_FONT_C;
  const TXT_NORMAL = COMMANDS.TEXT_FORMAT.TXT_NORMAL;
  const HR = '='.repeat(charactersPerLine);
  const HR2 = '*'.repeat(charactersPerLine);
  const HR3 = '-'.repeat(charactersPerLine);

  let execCommands = `${CENTER}`;

  try {
    const Printer = PrinterList[printerType];

    if (Platform.OS == 'ios') {
      await new Promise(resolve => setTimeout(resolve, 20000));
    }

    execCommands += `${CENTER}${BOLD_ON}${reprint ? 'Duplicate ' : ''}Token${
      invoiceData?.orderHistory ? ' Update' : ''
    }${BOLD_OFF}\n`;

    execCommands += `${LEFT}${HR3}\n`;

    execCommands += `${BOLD_ON}${invoiceData?.invoiceNumber}${BOLD_OFF}\n`;

    if (invoiceData?.table) {
      execCommands += `${BOLD_ON}Table:${BOLD_OFF} ${invoiceData?.table}\n`;
    }

    execCommands += `${HR3}\n`;

    let startText = 'Description';
    let endText = `Qty`;

    let startLength = startText.length;
    let endLength = endText.length;
    let spaceLength = charactersPerLine - (startLength + endLength);

    execCommands += `${BOLD_ON}${startText}${' '.repeat(
      spaceLength,
    )}${endText}${BOLD_OFF}\n`;

    execCommands += `${HR3}\n`;

    endLength = 7;
    let minSpace = 3;
    startLength = charactersPerLine - (endLength + minSpace);

    const items = invoiceData?.items ?? [];
    let historyOrderDetails =
      invoiceData?.orderHistory?.orderDetails?.filter(
        od => od.hasMadeDiscard === false,
      ) ?? [];

    const itemProductIds = new Set();

    for (const item of items) {
      itemProductIds.add(item.productId);

      startText = item?.name;

      endText = item?.quantity;

      if (historyOrderDetails.length > 0) {
        const findItem = historyOrderDetails.find(
          od => od.productId == item.productId,
        );

        if (findItem) {
          const quantityChange = formatNumber(
            convertToNumberForm(item?.quantity) - findItem?.quantity,
          );

          if (Number(quantityChange) == 0) {
            continue;
          }

          endText = `${quantityChange > 0 ? '+' : ''}${quantityChange}`;
        } else {
          endText = `+${endText}`;
        }
      }

      while (startText.length > 0 || endText.length > 0) {
        let printString = '';

        if (startText.length > startLength) {
          printString += startText.slice(0, startLength);
          startText = startText.slice(startLength);
        } else {
          printString += startText;
          printString += ' '.repeat(startLength - startText.length);
          startText = '';
        }

        printString += ' '.repeat(minSpace);

        if (endText.length > endLength) {
          printString += endText.slice(0, endLength);
          endText = endText.slice(endLength);
        } else {
          printString += ' '.repeat(endLength - endText.length);
          printString += endText;
          endText = '';
        }

        execCommands += `${printString}\n`;
      }
      if (item?.productNote) {
        execCommands += `${FONT_B}${BOLD_ON}Note:${BOLD_OFF} ${item?.productNote}${TXT_NORMAL}\n`;
      }
      execCommands += `${HR3}\n`;
    }

    historyOrderDetails = historyOrderDetails.filter(
      od => !itemProductIds.has(od.productId),
    );

    for (const item of historyOrderDetails) {
      startText = item?.name;

      endText = `-${item?.quantity} (0)`;

      while (startText.length > 0 || endText.length > 0) {
        let printString = '';

        if (startText.length > startLength) {
          printString += startText.slice(0, startLength);
          startText = startText.slice(startLength);
        } else {
          printString += startText;
          printString += ' '.repeat(startLength - startText.length);
          startText = '';
        }

        printString += ' '.repeat(minSpace);

        if (endText.length > endLength) {
          printString += endText.slice(0, endLength);
          endText = endText.slice(endLength);
        } else {
          printString += ' '.repeat(endLength - endText.length);
          printString += endText;
          endText = '';
        }

        execCommands += `${printString}\n`;
      }
      if (item?.productNote) {
        execCommands += `${FONT_B}${BOLD_ON}Note:${BOLD_OFF} ${item?.productNote}${TXT_NORMAL}\n`;
      }
      execCommands += `${HR3}\n`;
    }

    if (printerWidth == PrinterWidth['58mm']) {
      minSpace = 3;

      let tempData = [
        {start: 'Total Item', end: invoiceData?.totalItem},
        {start: 'Total Qty', end: invoiceData?.totalQty},
      ];

      startLength = tempData[0].start.length + minSpace;
      endLength = charactersPerLine - startLength;

      for (const item of tempData) {
        startText = item?.start;
        endText = item?.end;

        let printString = '';

        printString += `${BOLD_ON}${startText}${BOLD_OFF}${' '.repeat(
          startLength - startText.length,
        )}`;

        while (endText.length > 0) {
          if (endText.length > endLength) {
            printString += endText.slice(0, endLength);
            endText = endText.slice(endLength);
          } else {
            printString += ' '.repeat(endLength - endText.length);
            printString += endText;
            endText = '';
          }

          execCommands += `${printString}\n`;
          printString = '';
        }
      }

      execCommands += `\n`;
    } else {
      minSpace = 3;

      let startLength1 = 10 + 2;
      let startLength2 = 12 + 2;

      let endLength1 = 6;
      let endLength2 = 7;

      let tempData = [
        {
          start1: 'Total Item',
          end1: invoiceData?.totalItem,
          start2: 'Total Qty',
          end2: invoiceData?.totalQty,
        },
      ];

      for (const item of tempData) {
        let printString = '';

        let endText1 = item?.end1;
        let endText2 = item?.end2;

        printString += `${BOLD_ON}${item?.start1}${BOLD_OFF}${' '.repeat(
          startLength1 - item?.start1?.length,
        )}`;

        if (endText1.length > endLength1) {
          // printString += endText1.slice(0, endLength1);
          // endText1 = endText1.slice(endLength1);
        } else {
          printString += ' '.repeat(endLength1 - endText1.length);
          printString += endText1;
          endText1 = '';
        }

        printString += `${' '.repeat(minSpace)}`;

        printString += `${BOLD_ON}${item?.start2}${BOLD_OFF}${' '.repeat(
          startLength2 - item?.start2?.length,
        )}`;

        if (endText2.length > endLength2) {
          // printString += endText2.slice(0, endLength2);
          // endText2 = endText2.slice(endLength2);
        } else {
          printString += ' '.repeat(endLength2 - endText2.length);
          printString += endText2;
          endText2 = '';
        }

        execCommands += `${printString}\n`;

        while (endText1.length > 0 || endText2.length > 0) {
          printString = '';

          // printString += `${' '.repeat(startLength1)}`;
          endLength1 = endLength1 + startLength1;
          endLength2 = endLength2 + startLength2;

          if (endText1.length > endLength1) {
            printString += endText1.slice(0, endLength1);
            endText1 = endText1.slice(endLength1);
          } else {
            printString += ' '.repeat(endLength1 - endText1.length);
            printString += endText1;
            endText1 = '';
          }

          printString += `${' '.repeat(minSpace)}`;

          // printString += `${' '.repeat(startLength2)}`;

          if (endText2.length > endLength2) {
            printString += endText2.slice(0, endLength2);
            endText2 = endText2.slice(endLength2);
          } else {
            printString += ' '.repeat(endLength2 - endText2.length);
            printString += endText2;
            endText2 = '';
          }

          execCommands += `${printString}\n`;
        }
      }
    }

    execCommands += `${HR3}\n`;

    execCommands += `${CENTER}${BOLD_ON}Print Date:${BOLD_OFF} ${invoiceData?.printDate}\n${LEFT}`;

    execCommands += `${HR3}`;
    if (printerWidth === PrinterWidth['80mm']) {
      if (Platform.OS == 'ios') {
        execCommands = btoa(execCommands);

        await Printer.printText(execCommands, {encoding: 'utf-8'});
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        await Printer.printText(execCommands);
      }

      await Printer.printImageBase64(
        PoweredByPOSpeyBlack.replace(
          /^data:image\/[a-zA-Z]+;base64,/,
          '',
        ).replace(/(\r\n|\n|\r)/gm, ''),
      );

      if (Platform.OS == 'ios') {
        await new Promise(resolve => setTimeout(resolve, 20000));
      }

      if (Platform.OS == 'ios') {
        await Printer.printBill(btoa(''), {encoding: 'utf-8'});
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        await Printer.printBill('');
      }
    } else {
      execCommands += `\n${CENTER}Powered By ${BOLD_ON}POSpey${BOLD_OFF}\n${LEFT}`;
      if (Platform.OS == 'ios') {
        execCommands = btoa(execCommands);
        await Printer.printBill(execCommands, {encoding: 'utf-8'});
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        await Printer.printBill(execCommands);
      }
    }
  } catch (error) {
    console.error('Error printing thermal receipt:', error);

    Toast.show({
      type: 'error',
      text1: t('ERROR_PRINTING_THERMAL_RECEIPT'),
    });

    return null;
  }
};

export const printThermalCustomerReceipt = async ({
  printerType,
  printerWidth,
  invoiceData,
  t,
}) => {
  const charactersPerLine = printerWidth == PrinterWidth['58mm'] ? 30 : 42;

  let taxValue =
    invoiceData?.taxAmount > 0 ? formatNumber(invoiceData?.taxAmount) : '';
  let shippingValue =
    invoiceData?.shippingAmount > 0
      ? formatNumber(invoiceData?.shippingAmount)
      : '';
  const BOLD_ON = COMMANDS.TEXT_FORMAT.TXT_BOLD_ON;
  const BOLD_OFF = COMMANDS.TEXT_FORMAT.TXT_BOLD_OFF;
  const LEFT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_LT;
  const CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_CT;
  const RIGHT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_RT;
  const FONT_A = COMMANDS.TEXT_FORMAT.TXT_FONT_A;
  const FONT_B = COMMANDS.TEXT_FORMAT.TXT_FONT_B;
  const FONT_C = COMMANDS.TEXT_FORMAT.TXT_FONT_C;
  const TXT_NORMAL = COMMANDS.TEXT_FORMAT.TXT_NORMAL;
  const HR = '='.repeat(charactersPerLine);
  const HR2 = '*'.repeat(charactersPerLine);
  const HR3 = '-'.repeat(charactersPerLine);

  let execCommands = `${CENTER}`;

  try {
    const Printer = PrinterList[printerType];

    if (invoiceData?.storeLogo && printerWidth === PrinterWidth['80mm']) {
      await Printer.printImageBase64(
        invoiceData?.storeLogo
          .replace(/^data:image\/[a-zA-Z]+;base64,/, '')
          .replace(/(\r\n|\n|\r)/gm, ''),
        {
          imageWidth: 140,
          imageHeight: 140,
        },
      );

      if (Platform.OS == 'ios') {
        await new Promise(resolve => setTimeout(resolve, 20000));
      }
    }

    if (invoiceData?.storeName) {
      execCommands += `${CENTER}${BOLD_ON}${CENTER}${invoiceData?.storeName}${BOLD_OFF}\n`;
    }

    if (invoiceData?.storeAddress) {
      execCommands += `${CENTER}${invoiceData?.storeAddress}\n`;
    }

    if (invoiceData?.storeContact) {
      execCommands += `${CENTER}${BOLD_ON}Contact #: ${invoiceData?.storeContact}${BOLD_OFF}\n`;
    }

    if (
      (invoiceData?.storeLogo && printerWidth === PrinterWidth['80mm']) ||
      invoiceData?.storeName ||
      invoiceData?.storeAddress ||
      invoiceData?.storeContact
    ) {
      execCommands += `${LEFT}${HR3}\n`;
    }

    execCommands += `${CENTER}${BOLD_ON}Customer Receipt${BOLD_OFF}\n`;

    execCommands += `${LEFT}${HR3}\n`;

    execCommands += `${BOLD_ON}${invoiceData?.invoiceNumber}${BOLD_OFF}\n`;

    if (invoiceData?.table) {
      execCommands += `${BOLD_ON}Table:${BOLD_OFF} ${invoiceData?.table}\n`;
    }

    execCommands += `${HR3}\n`;

    let startText = 'Description';
    let endText = `Total (${invoiceData?.currency})`;

    let startLength = startText.length;
    let endLength = endText.length;
    let spaceLength = charactersPerLine - (startLength + endLength);

    execCommands += `${BOLD_ON}${startText}${' '.repeat(
      spaceLength,
    )}${endText}${BOLD_OFF}\n`;

    execCommands += `${HR3}\n`;

    endLength = 7;
    let minSpace = 3;
    startLength = charactersPerLine - (endLength + minSpace);

    for (const item of invoiceData?.items) {
      startText = item?.name;
      endText = item?.amount;

      if (printerWidth == PrinterWidth['58mm']) {
        startText += ` x${item.quantity}`;
      }

      while (startText.length > 0 || endText.length > 0) {
        let printString = '';

        if (startText.length > startLength) {
          printString += startText.slice(0, startLength);
          startText = startText.slice(startLength);
        } else {
          printString += startText;
          printString += ' '.repeat(startLength - startText.length);
          startText = '';
        }

        printString += ' '.repeat(minSpace);

        if (endText.length > endLength) {
          printString += endText.slice(0, endLength);
          endText = endText.slice(endLength);
        } else {
          printString += ' '.repeat(endLength - endText.length);
          printString += endText;
          endText = '';
        }

        execCommands += `${printString}\n`;
      }

      if (printerWidth == PrinterWidth['80mm']) {
        if (
          !invoiceData?.taxRate &&
          invoiceData?.taxAmount > 0 &&
          !invoiceData?.onlineOrderRefNo
        ) {
          execCommands += `${FONT_B}${BOLD_ON}Qty:${BOLD_OFF} ${item?.quantity} / ${BOLD_ON}Price:${BOLD_OFF} ${item?.price} / ${BOLD_ON}Disc:${BOLD_OFF} ${item?.discount} / ${BOLD_ON}Tax:${BOLD_OFF} ${item?.taxRate}%${TXT_NORMAL}\n`;
        } else {
          execCommands += `${FONT_B}${BOLD_ON}Qty:${BOLD_OFF} ${item?.quantity} / ${BOLD_ON}Price:${BOLD_OFF} ${item?.price} / ${BOLD_ON}Disc:${BOLD_OFF} ${item?.discount}${TXT_NORMAL}\n`;
        }
      }

      execCommands += `${HR3}\n`;
    }

    if (printerWidth == PrinterWidth['58mm']) {
      minSpace = 3;

      let tempData = [
        {start: 'Pay Mode:', end: invoiceData?.payMode},
        // {start: 'Total Item:', end: invoiceData?.totalItem},
        // {start: 'Total Qty:', end: invoiceData?.totalQty},
      ];
      // if (invoiceData?.fbrChargesAmount) {
      //   tempData?.push({
      //     start: 'FBR Amount',
      //     end: invoiceData?.fbrChargesAmount,
      //   });
      // }

      startLength = tempData[0].start.length + minSpace;
      endLength = charactersPerLine - startLength;

      for (const item of tempData) {
        startText = item?.start;
        endText = item?.end;

        let printString = '';

        printString += `${BOLD_ON}${startText}${BOLD_OFF}${' '.repeat(
          startLength - startText.length,
        )}`;

        while (endText.length > 0) {
          if (endText.length > endLength) {
            printString += endText.slice(0, endLength);
            endText = endText.slice(endLength);
          } else {
            printString += ' '.repeat(endLength - endText.length);
            printString += endText;
            endText = '';
          }

          execCommands += `${printString}\n`;
          printString = '';
        }
      }

      execCommands += `\n`;

      tempData = [
        {start: 'Sub Total:', end: invoiceData?.grossAmount},
        {start: 'Discount:', end: invoiceData?.discountAmount},
        {start: 'Grand Total:', end: invoiceData?.netAmount},
      ];

      if (invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo) {
        tempData?.splice(2, 0, {
          start: `Tax (${invoiceData?.taxRate}%):`,
          end: taxValue,
        });
      } else if (
        !invoiceData?.taxRate &&
        invoiceData?.taxAmount > 0 &&
        !invoiceData?.onlineOrderRefNo
      ) {
        tempData?.push({
          start: `Tax:`,
          end: taxValue,
        });
      }

      if (invoiceData?.shippingAmount > 0) {
        tempData?.splice(2, 0, {
          start: 'Shipping Amount:',
          end: shippingValue,
        });
      }

      startLength = tempData[2].start.length + minSpace;
      endLength = charactersPerLine - startLength;

      for (const item of tempData) {
        startText = item?.start;
        endText = item?.end;

        let printString = '';

        printString += `${BOLD_ON}${startText}${BOLD_OFF}${' '.repeat(
          startLength - startText.length,
        )}`;

        while (endText.length > 0) {
          if (endText.length > endLength) {
            printString += endText.slice(0, endLength);
            endText = endText.slice(endLength);
          } else {
            printString += ' '.repeat(endLength - endText.length);
            printString += endText;
            endText = '';
          }

          execCommands += `${printString}\n`;
          printString = '';
        }
      }

      execCommands += `\n`;
    } else {
      minSpace = 3;

      let startLength1 = 10 + 2;
      let startLength2 = 12 + 2;

      let endLength1 = 6;
      let endLength2 = 7;

      let tempData = [
        {
          start1: 'Pay Mode',
          end1: invoiceData?.payMode,
          start2: 'Sub Total',
          end2: invoiceData?.grossAmount,
        },
        {
          start1: 'Total Item',
          end1: invoiceData?.totalItem,
          start2: 'Discount',
          end2: invoiceData?.discountAmount,
        },
        {
          start1: 'Total Qty',
          end1: invoiceData?.totalQty,
          start2:
            invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? `Tax (${invoiceData?.taxRate}%)`
              : 'Grand Total',
          end2:
            invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? taxValue
              : invoiceData?.netAmount,
        },
      ];

      if (
        (((!invoiceData?.taxRate && invoiceData?.taxAmount > 0) ||
          invoiceData?.taxRate) &&
          !invoiceData?.onlineOrderRefNo) ||
        invoiceData?.shippingAmount > 0
      ) {
        tempData?.push({
          start1: invoiceData?.shippingAmount > 0 ? 'Shipping' : '',
          end1: shippingValue,
          start2:
            !invoiceData?.taxRate &&
            invoiceData?.taxAmount > 0 &&
            !invoiceData?.onlineOrderRefNo
              ? 'Tax'
              : invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? 'Grand Total'
              : '',
          end2:
            !invoiceData?.taxRate &&
            invoiceData?.taxAmount > 0 &&
            !invoiceData?.onlineOrderRefNo
              ? taxValue
              : invoiceData?.taxRate && !invoiceData?.onlineOrderRefNo
              ? invoiceData?.netAmount
              : '',
        });
      }

      for (const item of tempData) {
        let printString = '';

        let endText1 = item?.end1;
        let endText2 = item?.end2;

        printString += `${BOLD_ON}${item?.start1}${BOLD_OFF}${' '.repeat(
          startLength1 - item?.start1?.length,
        )}`;

        if (endText1.length > endLength1) {
          // printString += endText1.slice(0, endLength1);
          // endText1 = endText1.slice(endLength1);
        } else {
          printString += ' '.repeat(endLength1 - endText1.length);

          printString += endText1;
          endText1 = '';
        }

        printString += `${' '.repeat(minSpace)}`;

        printString += `${BOLD_ON}${item?.start2}${BOLD_OFF}${' '.repeat(
          startLength2 - item?.start2?.length,
        )}`;

        if (endText2.length > endLength2) {
          // printString += endText2.slice(0, endLength2);
          // endText2 = endText2.slice(endLength2);
        } else {
          printString += ' '.repeat(endLength2 - endText2.length);
          printString += endText2;
          endText2 = '';
        }

        execCommands += `${printString}\n`;

        while (endText1.length > 0 || endText2.length > 0) {
          printString = '';

          // printString += `${' '.repeat(startLength1)}`;
          endLength1 = endLength1 + startLength1;
          endLength2 = endLength2 + startLength2;

          if (endText1.length > endLength1) {
            printString += endText1.slice(0, endLength1);
            endText1 = endText1.slice(endLength1);
          } else {
            printString += ' '.repeat(endLength1 - endText1.length);
            printString += endText1;
            endText1 = '';
          }

          printString += `${' '.repeat(minSpace)}`;

          // printString += `${' '.repeat(startLength2)}`;

          if (endText2.length > endLength2) {
            printString += endText2.slice(0, endLength2);
            endText2 = endText2.slice(endLength2);
          } else {
            printString += ' '.repeat(endLength2 - endText2.length);
            printString += endText2;
            endText2 = '';
          }

          execCommands += `${printString}\n`;
        }
      }

      execCommands += `\n`;
    }

    execCommands += `${HR3}\n`;

    execCommands += `${CENTER}${BOLD_ON}Print Date:${BOLD_OFF} ${invoiceData?.printDate}\n${LEFT}`;

    if (
      !invoiceData?.taxRate &&
      invoiceData?.taxAmount <= 0 &&
      !invoiceData?.onlineOrderRefNo
    ) {
      execCommands += `${HR3}\n`;
      if (printerWidth === PrinterWidth['80mm']) {
        if (Platform.OS == 'ios') {
          execCommands = btoa(execCommands);

          await Printer.printText(execCommands, {encoding: 'utf-8'});
          await new Promise(resolve => setTimeout(resolve, 3000));
        } else {
          await Printer.printText(execCommands);
        }

        await Printer.printImageBase64(
          PoweredByPOSpeyBlack.replace(
            /^data:image\/[a-zA-Z]+;base64,/,
            '',
          ).replace(/(\r\n|\n|\r)/gm, ''),
        );

        if (Platform.OS == 'ios') {
          await new Promise(resolve => setTimeout(resolve, 20000));
        }

        if (Platform.OS == 'ios') {
          await Printer.printBill(btoa(''), {encoding: 'utf-8'});
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          await Printer.printBill('');
        }
      } else {
        execCommands += `${CENTER}Powered By ${BOLD_ON}POSpey${BOLD_OFF}\n${LEFT}`;
        if (Platform.OS == 'ios') {
          execCommands = btoa(execCommands);
          await Printer.printBill(execCommands, {encoding: 'utf-8'});
          await new Promise(resolve => setTimeout(resolve, 3000));
        } else {
          await Printer.printBill(execCommands);
        }
      }
    } else {
      if (Platform.OS == 'ios') {
        execCommands = btoa(execCommands);
        await Printer.printBill(execCommands, {encoding: 'utf-8'});
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        await Printer.printBill(execCommands);
      }
    }
  } catch (error) {
    console.error('Error printing thermal receipt:', error);

    Toast.show({
      type: 'error',
      text1: t('ERROR_PRINTING_THERMAL_RECEIPT'),
    });

    return null;
  }
};

export const isPng = uri => {
  if (uri) {
    const fileExtension = uri.split('.').pop(); // Get the file extension
    return fileExtension.toLowerCase() === 'png';
  }
  return false;
};

export const formatMonthToShort = inputDateStr => {
  const [fullMonth, dayStr, yearStr] = inputDateStr.replace(',', '').split(' ');
  const day = parseInt(dayStr);
  const year = parseInt(yearStr);

  // Map full month name to short form
  const monthMap = {
    January: 'Jan',
    February: 'Feb',
    March: 'Mar',
    April: 'Apr',
    May: 'May',
    June: 'Jun',
    July: 'Jul',
    August: 'Aug',
    September: 'Sep',
    October: 'Oct',
    November: 'Nov',
    December: 'Dec',
  };

  const shortMonth = monthMap[fullMonth];

  return `${shortMonth} ${day}, ${year}`;
};

export const isNullOrWhiteSpace = input => {
  return !input || input.trim().length === 0;
};
