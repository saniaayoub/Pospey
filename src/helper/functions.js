import {Linking, PermissionsAndroid, Platform} from 'react-native';
import RNFS from 'react-native-fs';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import {getCountry, getLocales} from 'react-native-localize';
import {PERMISSIONS, request, RESULTS} from 'react-native-permissions';
import Toast from 'react-native-toast-message';
import InvoiceTemplate from '../components/InvoiceTemplate';
import {environment, fbrCharges} from '../config/constants';
import {
  DevicesEnum,
  EnvironmentEnum,
  PaymentMethodEnum,
  PaymentTypeEnum,
  PrinterList,
} from './enums';
import moment from 'moment-timezone';
import RNPrint from 'react-native-print';
import Share from 'react-native-share';

// Only import the package if it's not iOS
let ThermalPrinter;

ThermalPrinter = require('react-native-thermal-receipt-printer-image-qr');

const {COMMANDS, PrinterWidth} = ThermalPrinter;

const PoweredByPOSpeyBlack =
  'data:image/png;base64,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';

export const addUniqueProducts = (firstArray, secondArray) => {
  secondArray = secondArray || [];
  firstArray?.forEach(product1 => {
    const existingProductIndex = secondArray?.findIndex(
      product2 => product2?.productId === product1?.productId,
    );

    if (existingProductIndex !== -1) {
      secondArray = secondArray?.map((product2, i) =>
        i === existingProductIndex
          ? {...product2, quantity: product2.quantity + product1.quantity}
          : product2,
      );
    } else {
      secondArray?.push(product1);
    }
  });

  return secondArray;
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
    console.log(result);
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

export const generateInvoicePDF = async ({data, t}) => {
  try {
    const htmlContent = InvoiceTemplate(data);

    const cacheDir = Platform.select({
      android: RNFS.CachesDirectoryPath,
      ios: RNFS.CachesDirectoryPath,
    });

    const filePath = `${cacheDir}/POSPey-Invoice.pdf`;

    let fileExists = await RNFS.exists(filePath);

    if (fileExists) {
      const unlink = await RNFS.unlink(filePath);
    }

    const htmlOptions = {
      html: htmlContent,
      fileName: `POSPey-Invoice`,
      directory: 'Documents',
    };

    const file = await RNHTMLtoPDF.convert(htmlOptions);
    await RNFS.moveFile(file.filePath, filePath);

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
export const getLocal = () => {
  const locales = getLocales();
  const l = getCountry();

  return locales[0]?.countryCode;
};

export const getUserLocale = () => {
  if (environment === EnvironmentEnum.Production) {
    const locales = getLocales();

    if (Array.isArray(locales) && locales.length > 0) {
      return locales[0].languageTag; // e.g., "en-US"
    }
  }

  return 'en-US'; // Fallback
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
}) => {
  let filePath = null;
  const storeDataDesktop = invoiceSetup?.find(
    e => e?.invoicePrintType === 'Desktop',
  );
  let userLocale = getUserLocale();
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

    let data = customer ? invoiceData?.orderMaster : invoiceData;
    if (data?.orderDetails?.length) {
      console.log(data, 'data');
      items = data?.orderDetails?.map(detail => {
        return {
          name: detail?.productName,
          quantity: detail?.quantity?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          }),
          price: (detail?.grossAmount / detail?.quantity).toLocaleString(
            userLocale,
            {maximumFractionDigits: 2},
          ),
          discount: detail?.discountAmount.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          }),
          amount: detail?.netAmount?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          }),
          taxRate: detail?.taxAppliedRate?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          }),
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

    const totalQuantity = data?.orderDetails
      ?.reduce((total, item) => total + item?.quantity, 0)
      ?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      });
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
        billedTo: invoiceData?.customer?.walkIn
          ? t('WALK_IN_CUSTOMER')
          : invoiceData?.customer?.name,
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
      grossAmount: grossAmount?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      }),
      discountAmount: discountAmount?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      }),
      netAmount: netAmount?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      }),
      printDate: moment().format('ddd, DD-MMM-YYYY hh:mm A'),
      totalItem: data?.orderDetails?.length?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      }),
      cashPaid: data?.collectedAmount?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      }),
      balanceTitle:
        data?.netAmount >= data?.collectedAmount ? 'Balance' : 'Cash Back',
      cashBack: Math.abs(
        invoiceData?.collectedAmount - invoiceData?.netAmount,
      )?.toLocaleString(userLocale, {
        maximumFractionDigits: 2,
      }),
      totalQty: totalQuantity,
      storeName:
        storeDataDesktop?.bussinessName ?? userData?.profileSettings?.shopName,
      termsAndConditions: storeDataDesktop?.termsAndConditions,
      storeAddress: storeDataDesktop?.address,
      storeContact: storeDataDesktop?.contactNumber,
      storeLogo: storeDataDesktop?.invoiceLogo,
      currency,
      fbrChargesAmount: invoiceData?.fbrChargesAmount?.toLocaleString(
        userLocale,
        {maximumFractionDigits: 2},
      ),
      taxAmount: invoiceData?.taxAmount,
      taxRate: invoiceData?.taxAppliedRate,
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
      filePath = await generateInvoicePDF({data: pdfData, t});
      const fileUri = `file://${filePath}`;

      shareOptions = {
        ...shareOptions,
        url: fileUri,
        type: 'application/pdf',
      };
    } else {
      // iOS logic: use existing URL or generate via API
      if (
        invoiceData?.paymentReceipts &&
        invoiceData?.paymentReceipts?.length > 0
      ) {
        const paymentReceipt =
          invoiceData?.paymentReceipts[
            invoiceData?.paymentReceipts?.length - 1
          ];

        let url = paymentReceipt?.invoiceURL;
        if (!url) {
          const form = {
            paymentReceiptId: paymentReceipt?.paymentReceiptId,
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
        throw new Error('invoiceData?.paymentReceipts is null or empty');
      }
    }

    console.log('Sharing options:', shareOptions);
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

export const connectThermalPrinter = async ({printerType, data}) => {
  try {
    const Printer = PrinterList[printerType];

    if (printerType == DevicesEnum.net) {
      const netPrinter = await Printer.connectPrinter(
        data?.printerHost ?? data?.host,
        data?.printerPort ?? data?.port,
        data?.timeout || null,
      );
      if (!netPrinter?.host) {
        return {
          status: false,
          message: `Connect to host ${data?.printerHost ?? data?.host} failed.`,
        };
      }
    } else if (printerType == DevicesEnum.ble) {
      const blePrinter = await Printer.connectPrinter(
        data?.printerMacAddress ?? data?.inner_mac_address,
      );

      if (!blePrinter?.inner_mac_address) {
        return {status: false, message: 'Connect to bluetooth failed.'};
      }
    } else if (printerType == DevicesEnum.usb) {
      const usbPrinter = await Printer.connectPrinter(
        data?.printerVendor ?? data?.vendor_id,
        data?.printerProductId ?? data?.product_id,
      );

      if (!usbPrinter?.vendor_id) {
        return {status: false, message: 'Connect to usb failed.'};
      }
    } else {
      return {status: false, message: 'Invalid Printer Type'};
    }

    return {status: true, message: ''};
  } catch (err) {
    return {status: false, message: err ?? 'Unable to connect.'};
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
}) => {
  console.log('error', 'nnn');
  let filePath = null;
  let storeDataDesktop = invoiceSetup?.find(
    e => e?.invoicePrintType === 'Desktop',
  );
  let storeDataThermal = invoiceSetup?.find(
    e => e?.invoicePrintType !== 'Desktop',
  );

  let userLocale = getUserLocale();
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

      let data = customer ? invoiceData?.orderMaster : invoiceData;
      if (data?.orderDetails?.length) {
        console.log(data, 'data');
        items = data?.orderDetails?.map(detail => {
          return {
            name: detail?.productName,
            quantity: detail?.quantity?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            }),
            price: (detail?.grossAmount / detail?.quantity).toLocaleString(
              userLocale,
              {maximumFractionDigits: 2},
            ),
            discount: detail?.discountAmount.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            }),
            amount: detail?.netAmount?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            }),
            taxRate: detail?.taxAppliedRate?.toLocaleString(userLocale, {
              maximumFractionDigits: 2,
            }),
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
      const totalQuantity = data?.orderDetails
        ?.reduce((total, item) => total + item?.quantity, 0)
        ?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        });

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
          billedTo: invoiceData?.customer?.walkIn
            ? t('WALK_IN_CUSTOMER')
            : invoiceData?.customer?.name,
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
        grossAmount: `${grossAmount?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}`,
        discountAmount: `${discountAmount?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}`,
        netAmount: `${netAmount?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}`,
        printDate: moment().format('ddd, DD-MMM-YYYY hh:mm A'),
        totalItem: data?.orderDetails?.length?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        }),
        cashPaid: `${data?.collectedAmount?.toLocaleString(userLocale, {
          maximumFractionDigits: 2,
        })}`,
        balanceTitle:
          data?.netAmount >= data?.collectedAmount ? 'Balance' : 'Cash Back',
        cashBack: `${Math.abs(
          data?.collectedAmount - data?.netAmount,
        )?.toLocaleString(userLocale, {maximumFractionDigits: 2})}`,
        totalQty: totalQuantity,
        storeName:
          storeDataDesktop?.bussinessName ??
          userData?.profileSettings?.shopName,
        termsAndConditions: storeDataDesktop?.termsAndConditions,
        storeAddress: storeDataDesktop?.address,
        storeContact: storeDataDesktop?.contactNumber,
        storeLogo: storeDataDesktop?.invoiceLogo,
        currency: currency,
        fbrChargesAmount: invoiceData?.fbrChargesAmount?.toLocaleString(
          userLocale,
          {maximumFractionDigits: 2},
        ),
        taxAmount: invoiceData?.taxAmount,
        taxRate: invoiceData?.taxAppliedRate,
      };

      let thermalPrinterList = printers.filter(
        p => p?.printerType != DevicesEnum.dsk && p?.isPrimary == true,
      );

      if (thermalPrinterList?.length > 0) {
        thermalPrinterList?.forEach(async e => {
          try {
            const Printer = PrinterList[e?.printerType];
            await Printer.closeConn();

            await Printer.init();

            const status = await connectThermalPrinter({
              printerType: e?.printerType,
              data: e,
            });

            if (!status.status) {
              Toast.show({
                type: 'error',
                text1: status?.message,
              });
              return;
            }
            console.log('printer list ', thermalPrinterList);

            await printThermalReceipt({
              printerType: e?.printerType,
              invoiceData: {
                ...pdfData,
                storeName:
                  storeDataThermal.bussinessName ??
                  userData?.profileSettings?.shopName,
                termsAndConditions: storeDataThermal?.termsAndConditions,
                storeAddress: storeDataThermal?.address,
                storeContact: storeDataThermal?.contactNumber,
                storeLogo: storeDataThermal?.invoiceLogo,
                payMode:
                  invoiceData?.paymentMethodId === PaymentMethodEnum.Card
                    ? 'Card'
                    : 'Cash',
              },
              printerWidth: e?.printerWidth,
              t,
            });
          } catch (error) {}
        });
      } else {
        filePath = await generateInvoicePDF({data: pdfData, t: t});
        await RNPrint.print({filePath: filePath});
      }
    }
  } catch (error) {
    Toast.show({
      type: 'error',
      text1: t('ERROR_PRINTING_PDF'),
    });
  }
};

export const printThermalReceipt = async ({
  printerType,
  printerWidth,
  invoiceData,
  t,
}) => {
  const charactersPerLine = printerWidth == PrinterWidth['58mm'] ? 30 : 42;
  console.log('printer ');
  let userLocale = getUserLocale();

  let taxValue = invoiceData?.taxAmount?.toLocaleString(userLocale, {
    maximumFractionDigits: 2,
  });
  const BOLD_ON = COMMANDS.TEXT_FORMAT.TXT_BOLD_ON;
  const BOLD_OFF = COMMANDS.TEXT_FORMAT.TXT_BOLD_OFF;
  const CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_CT;
  const RIGHT = COMMANDS.TEXT_FORMAT.TXT_ALIGN_RT;
  const FONT_A = COMMANDS.TEXT_FORMAT.TXT_FONT_A;
  const FONT_B = COMMANDS.TEXT_FORMAT.TXT_FONT_B;
  const FONT_C = COMMANDS.TEXT_FORMAT.TXT_FONT_C;
  const TXT_NORMAL = COMMANDS.TEXT_FORMAT.TXT_NORMAL;
  const HR = '='.repeat(charactersPerLine);
  const HR2 = '*'.repeat(charactersPerLine);
  const HR3 = '-'.repeat(charactersPerLine);

  let execCommands = '';

  try {
    const Printer = PrinterList[printerType];

    if (invoiceData?.storeLogo) {
      Printer.printImageBase64(
        invoiceData?.storeLogo
          .replace(/^data:image\/[a-zA-Z]+;base64,/, '')
          .replace(/(\r\n|\n|\r)/gm, ''),
        {
          imageWidth: 140,
          imageHeight: 140,
        },
      );
    }

    if (invoiceData?.storeName) {
      execCommands += `${CENTER}${BOLD_ON}${invoiceData?.storeName}${BOLD_OFF}\n`;
    }

    if (invoiceData?.storeAddress) {
      execCommands += `${CENTER}${invoiceData?.storeAddress}\n`;
    }

    if (invoiceData?.storeContact) {
      execCommands += `${CENTER}${BOLD_ON}Contact #: ${invoiceData?.storeContact}${BOLD_OFF}\n`;
    }

    if (
      invoiceData?.storeLogo ||
      invoiceData?.storeName ||
      invoiceData?.storeAddress ||
      invoiceData?.storeContact
    ) {
      execCommands += `\n${CENTER}${HR3}\n`;
    }

    execCommands += `${CENTER}${BOLD_ON}Sale Receipt${BOLD_OFF}\n`;

    execCommands += `${CENTER}${HR3}\n\n`;

    execCommands += `${BOLD_ON}${invoiceData?.invoiceNumber}${BOLD_OFF}\n`;

    execCommands += `${BOLD_ON}Billed To:${BOLD_OFF} ${invoiceData?.billedTo}\n`;

    execCommands += `${BOLD_ON}Invoice Date:${BOLD_OFF} ${invoiceData?.invoiceDate}\n`;

    execCommands += `\n${CENTER}${HR3}\n`;

    let startText = 'Description';
    let endText = `Total (${invoiceData?.currency})`;

    let startLength = startText.length;
    let endLength = endText.length;
    let spaceLength = charactersPerLine - (startLength + endLength);

    execCommands += `${BOLD_ON}${startText}${' '.repeat(
      spaceLength,
    )}${endText}${BOLD_OFF}\n`;

    execCommands += `${CENTER}${HR3}\n`;

    endLength = 7;
    let minSpace = 5;
    startLength = charactersPerLine - (endLength + minSpace);

    for (const item of invoiceData?.items) {
      startText = item?.name;
      endText = item?.amount;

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
      if (!invoiceData?.taxRate && invoiceData?.taxAmount > 0) {
        execCommands += `${FONT_B}${BOLD_ON}Qty:${BOLD_OFF} ${item?.quantity} / ${BOLD_ON}Price:${BOLD_OFF} ${item?.price} / ${BOLD_ON}Disc:${BOLD_OFF} ${item?.discount} / ${BOLD_ON}Tax:${BOLD_OFF} ${item?.taxRate}%${TXT_NORMAL}\n`;
      } else {
        execCommands += `${FONT_B}${BOLD_ON}Qty:${BOLD_OFF} ${item?.quantity} / ${BOLD_ON}Price:${BOLD_OFF} ${item?.price} / ${BOLD_ON}Disc:${BOLD_OFF} ${item?.discount}${TXT_NORMAL}\n`;
      }

      execCommands += `${CENTER}${HR3}\n`;
    }

    execCommands += `\n`;

    if (printerWidth == PrinterWidth['58mm']) {
      minSpace = 3;

      let tempData = [
        {start: 'Pay Mode:', end: invoiceData?.payMode},
        {start: 'Total Item:', end: invoiceData?.totalItem},
        {start: 'Total Qty:', end: invoiceData?.totalQty},
      ];
      if (invoiceData?.fbrChargesAmount) {
        tempData?.push({
          start: 'FBR Amount',
          end: invoiceData?.fbrChargesAmount,
        });
      }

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
      if (invoiceData?.taxRate) {
        tempData?.splice(2, 0, {
          start: `Tax (${invoiceData?.taxRate}%):`,
          end: taxValue,
        });
      } else if (!invoiceData?.taxRate && invoiceData?.taxAmount > 0) {
        tempData?.push({
          start: `Tax:`,
          end: taxValue,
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
        {start: 'Cash Paid:', end: invoiceData?.cashPaid},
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

      let startLength1 = 10 + minSpace;
      let startLength2 = 12 + minSpace;

      let endLength1 = 4;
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
          start2: invoiceData?.taxRate
            ? `Tax (${invoiceData?.taxRate}%)`
            : 'Grand Total',
          end2: invoiceData?.taxRate ? taxValue : invoiceData?.netAmount,
        },
      ];
      if (
        invoiceData?.fbrChargesAmount ||
        (!invoiceData?.taxRate && invoiceData?.taxAmount > 0)
      ) {
        tempData?.push({
          start1: 'FBR Amount',
          end1: invoiceData?.fbrChargesAmount,
          start2:
            !invoiceData?.taxRate && invoiceData?.taxAmount > 0
              ? 'Tax'
              : invoiceData?.taxRate
              ? 'Grand Total'
              : '',
          end2:
            !invoiceData?.taxRate && invoiceData?.taxAmount > 0
              ? taxValue
              : invoiceData?.taxRate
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
          printString += endText1.slice(0, endLength1);
          endText1 = endText1.slice(endLength1);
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
          printString += endText2.slice(0, endLength2);
          endText2 = endText2.slice(endLength2);
        } else {
          printString += ' '.repeat(endLength2 - endText2.length);
          printString += endText2;
          endText2 = '';
        }

        execCommands += `${printString}\n`;

        while (endText1.length > 0 || endText2.length > 0) {
          printString = '';

          printString += `${' '.repeat(startLength1)}`;

          if (endText1.length > endLength1) {
            printString += endText1.slice(0, endLength1);
            endText1 = endText1.slice(endLength1);
          } else {
            printString += ' '.repeat(endLength1 - endText1.length);
            printString += endText1;
            endText1 = '';
          }

          printString += `${' '.repeat(minSpace)}`;

          printString += `${' '.repeat(startLength2)}`;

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

      execCommands += `\n${CENTER}${HR3}\n\n`;

      tempData = [
        {
          start1: 'Cash Paid',
          end1: invoiceData?.cashPaid,
          start2: `${invoiceData?.balanceTitle}`,
          end2: invoiceData?.cashBack,
        },
      ];

      startLength1 = 9;
      startLength2 = 9;

      endLength1 = 8;
      endLength2 = 7;

      for (const item of tempData) {
        let printString = '';

        let endText1 = item?.end1;
        let endText2 = item?.end2;

        printString += `${BOLD_ON}${item?.start1}${BOLD_OFF}${' '.repeat(
          startLength1 - item?.start1?.length,
        )}`;

        if (endText1.length > endLength1) {
          printString += endText1.slice(0, endLength1);
          endText1 = endText1.slice(endLength1);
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
          printString += endText2.slice(0, endLength2);
          endText2 = endText2.slice(endLength2);
        } else {
          printString += ' '.repeat(endLength2 - endText2.length);
          printString += endText2;
          endText2 = '';
        }

        execCommands += `${printString}\n`;

        while (endText1.length > 0 || endText2.length > 0) {
          printString = '';

          printString += `${' '.repeat(startLength1)}`;

          if (endText1.length > endLength1) {
            printString += endText1.slice(0, endLength1);
            endText1 = endText1.slice(endLength1);
          } else {
            printString += ' '.repeat(endLength1 - endText1.length);
            printString += endText1;
            endText1 = '';
          }

          printString += `${' '.repeat(minSpace)}`;

          printString += `${' '.repeat(startLength2)}`;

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

    execCommands += `\n${CENTER}${HR3}\n`;

    Printer.printText(`${execCommands}`);

    execCommands = '';

    Printer.printImage(
      `https://api.qrserver.com/v1/create-qr-code/?data=${invoiceData?.invoiceNumber}&size=100x100&bgcolor=255-255-255`,
    );

    if (invoiceData?.termsAndConditions) {
      execCommands += `\n${CENTER}${HR3}\n`;

      execCommands += `${CENTER}${BOLD_ON}Terms And Conditions${BOLD_OFF}\n`;

      execCommands += `${CENTER}${HR3}\n`;

      execCommands += `${invoiceData?.termsAndConditions}\n`;
    }

    execCommands += `\n${CENTER}${HR3}\n`;

    execCommands += `${CENTER}${BOLD_ON}Print Date:${BOLD_OFF} ${invoiceData?.printDate}\n`;

    execCommands += `${CENTER}${HR3}\n`;

    Printer.printText(`${execCommands}`);

    Printer.printImageBase64(
      PoweredByPOSpeyBlack.replace(
        /^data:image\/[a-zA-Z]+;base64,/,
        '',
      ).replace(/(\r\n|\n|\r)/gm, ''),
    );

    Printer.printBill('');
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
