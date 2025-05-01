import * as React from 'react';
import {
  Alert,
  Dimensions,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {ScrollView} from 'react-native-gesture-handler';
import AntIcon from 'react-native-vector-icons/AntDesign';
import Button from '../../components/Button';

// Only import the package if it's not iOS
let ThermalPrinter;

ThermalPrinter = require('react-native-thermal-receipt-printer-image-qr');

const {
  BLEPrinter,
  NetPrinter,
  USBPrinter,
  IUSBPrinter,
  IBLEPrinter,
  INetPrinter,
  ColumnAlignment,
  COMMANDS,
  PrinterWidth,
} = ThermalPrinter;

interface DeviceType {
  host: string;
  port: string;
  device_name?: string;
  printerType?: string;
}

const printerList: Record<string, any> = {
  ble: BLEPrinter,
  usb: USBPrinter,
};

interface SelectedPrinter
  extends Partial<IUSBPrinter & IBLEPrinter & INetPrinter> {
  printerType?: keyof typeof printerList;
}

const PORT: string = '9100';

enum DevicesEnum {
  usb = 'usb',
  net = 'net',
  blu = 'ble',
}

const deviceWidth = Dimensions.get('window').width;

const Test = ({}) => {
  const [selectedValue, setSelectedValue] = React.useState<
    keyof typeof printerList
  >(DevicesEnum.usb);
  const [devices, setDevices] = React.useState([]);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [selectedPrinter, setSelectedPrinter] = React.useState<SelectedPrinter>(
    {},
  );
  const [selectedNetPrinter, setSelectedNetPrinter] =
    React.useState<DeviceType>({
      device_name: 'My Net Printer',
      host: '192.168.0.101', // your host
      port: PORT, // your port
      printerType: DevicesEnum.net,
    });

  const getListDevices = async () => {
    const Printer = printerList[selectedValue];
    // get list device for net printers is support scanning in local ip but not recommended
    if (selectedValue === DevicesEnum.net) {
      await Printer.init();
      setLoading(false);
      return;
    }
    requestAnimationFrame(async () => {
      try {
        await Printer.init();
        const results = await Printer.getDeviceList();
        setDevices(
          results?.map((item: any) => ({
            ...item,
            printerType: selectedValue,
          })),
        );
      } catch (err) {
        console.warn(err);
        Alert.alert(`Error: ${err}`);
      } finally {
        setLoading(false);
      }
    });
  };

  React.useEffect(() => {
    const requestPermissionsAndFetchDevices = async () => {
      try {
        if (selectedValue == DevicesEnum.blu) {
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

              console.log(granted, 'granted');

              if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                Alert.alert('Bluetooth permission denied');
                return false;
              }
            } else {
              const granted = await PermissionsAndroid.requestMultiple([
                PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
                PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
              ]);

              console.log(granted, 'granted');

              if (
                granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] !==
                  PermissionsAndroid.RESULTS.GRANTED ||
                granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] !==
                  PermissionsAndroid.RESULTS.GRANTED
              ) {
                Alert.alert('Bluetooth permission denied');
                return false;
              }
            }
          } else {
          }
        }

        setLoading(true);
        await getListDevices(); // Await the promise directly
      } catch (e) {
        console.log(e, 'error');
      } finally {
        setLoading(false); // Set loading to false after the operation
      }
    };

    requestPermissionsAndFetchDevices(); // Call the async function
  }, [selectedValue]);

  const handleConnectSelectedPrinter = async () => {
    setLoading(true);
    const connect = async () => {
      try {
        switch (
          selectedValue === DevicesEnum.net
            ? selectedNetPrinter.printerType
            : selectedPrinter.printerType
        ) {
          case 'ble':
            if (selectedPrinter?.inner_mac_address) {
              try {
                const status = await BLEPrinter.connectPrinter(
                  selectedPrinter?.inner_mac_address || '',
                );

                setLoading(false);
                console.log('connect -> status', status);
                Alert.alert(
                  'Connect successfully!',
                  `Connected to ${status.device_name ?? 'Printers'} !`,
                );
              } catch (err) {
                Alert.alert('Connect failed!', `${err} !`);
              }
            }
            break;
          case 'net':
            if (!selectedNetPrinter) {
              break;
            }
            try {
              // if (connected) {
              // await NetPrinter.closeConn();
              // setConnected(!connected);
              // }
              const status = await NetPrinter.connectPrinter(
                selectedNetPrinter?.host || '',
                9100,
              );
              setLoading(false);
              console.log('connect -> status', status);
              Alert.alert(
                'Connect successfully!',
                `Connected to ${status.host ?? 'Printers'} !`,
              );
              // setConnected(true);
            } catch (err) {
              Alert.alert('Connect failed!', `${err} !`);
            }
            break;
          case 'usb':
            if (selectedPrinter?.vendor_id) {
              try {
                const status = await USBPrinter.connectPrinter(
                  selectedPrinter?.vendor_id || '',
                  selectedPrinter?.product_id || '',
                );

                setLoading(false);
                console.log('connect -> status', status);
                Alert.alert(
                  'Connect successfully!',
                  `Connected to ${status.device_name ?? 'Printers'} !`,
                );
              } catch (err) {
                Alert.alert('Connect failed!', `${err} !`);
              }
            }
            break;
          default:
        }
      } catch (err) {
        console.warn(err);
        Alert.alert(`Error: ${err}`);
        setSelectedPrinter({});
      } finally {
        setLoading(false);
      }
    };
    await connect();
  };

  const handlePrintBill = async () => {
    let address = '2700 S123 Grand Ave, Los Angeles, CA 90007223, USA.';
    const BOLD_ON = COMMANDS.TEXT_FORMAT.TXT_BOLD_ON;
    const BOLD_OFF = COMMANDS.TEXT_FORMAT.TXT_BOLD_OFF;
    const CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_CT;
    const OFF_CENTER = COMMANDS.TEXT_FORMAT.TXT_ALIGN_LT;
    try {
      const callback = async () => {
        // Can print android and ios with the same type or with encoder for android

        const Printer = printerList[selectedValue];
        Printer.printImage(
          `https://quantumparadigm.io/assets/Images/Logo/QuantumParadigm.io.png`,
          {
            imageWidth: 300,
            imageHeight: 300,
          },
        );
        Printer.printText(`${CENTER}${BOLD_ON} BILLING ${BOLD_OFF}\n`);
        Printer.printText(`${CENTER}${address}${OFF_CENTER}`);
        Printer.printText('090 3399 031 555\n');
        Printer.printText(`Date : 15- 09 - 2021 /15 : 29 : 57 / Admin`);
        Printer.printText(`Product : Total - 4 / No. (1,2,3,4)\n`);
        Printer.printText(
          `${CENTER}${COMMANDS.HORIZONTAL_LINE.HR_80MM}${CENTER}`,
        );
        let orderList = [
          ['1. Skirt Palas Labuh Muslimah Fashion', 'x2', '500$'],
          ['2. BLOUSE ROPOL VIRAL MUSLIMAH FASHION', 'x4222', '500$'],
          [
            '3. Women Crew Neck Button Down Ruffle Collar Loose Blouse',
            'x1',
            '30000000000000$',
          ],
          ['4. Retro Buttons Up Full Sleeve Loose', 'x10', '200$'],
          ['5. Retro Buttons Up', 'x10', '200$'],
        ];
        let columnAlignment = [
          ColumnAlignment.LEFT,
          ColumnAlignment.CENTER,
          ColumnAlignment.RIGHT,
        ];
        // 58mm printer
        let columnWidth = [30 - (5 + 8), 5, 8];
        const header = ['Product list', 'Qty', 'Price'];
        Printer.printColumnsText(header, columnWidth, columnAlignment, [
          `${BOLD_ON}`,
          '',
          '',
        ]);
        Printer.printText(
          `${CENTER}${COMMANDS.HORIZONTAL_LINE.HR3_80MM}${CENTER}`,
        );
        for (let i in orderList) {
          Printer.printColumnsText(orderList[i], columnWidth, columnAlignment, [
            `${BOLD_OFF}`,
            '',
            '',
          ]);
        }
        Printer.printText(`\n`);
        Printer.printBill(`${CENTER}Thank you\n`, {beep: false});
      };
      callback();
    } catch (err) {
      console.warn(err);
      Alert.alert('Print failed!', `${err} !`);
    }
  };

  const handleChangePrinterType = async (type: keyof typeof printerList) => {
    setSelectedValue(prev => {
      printerList[prev].closeConn();
      return type;
    });
    setSelectedPrinter({});
    setDevices([]);
  };

  React.useEffect(() => {
    if (Object.keys(selectedPrinter).length > 0) {
      handleConnectSelectedPrinter();
    }
  }, [selectedPrinter]);

  const _renderOther = () => (
    <>
      <Text>Select printer:</Text>
      {devices && devices.length > 0 ? (
        devices.map((item, index) => (
          <Button
            style={styles.title}
            key={index} // Add a key prop for better performance
            title={item.device_name}
            onPress={() => setSelectedPrinter(item)}
          />
        ))
      ) : (
        <Text>No printers available</Text> // Provide feedback if no devices are found
      )}
    </>
  );

  return (
    <View style={styles.container}>
      {/* Printers option */}
      <View style={styles.section}>
        <Text style={styles.title}>Select printer type: </Text>
        {Object.keys(printerList).map((item, index) => (
          <Button
            key={index} // Add a key prop for better performance
            title={item.toUpperCase()}
            onPress={() => handleChangePrinterType(item)}
          />
        ))}
      </View>
      {/* Printers List */}
      <ScrollView style={styles.section}>
        {_renderOther()}
        {/* Buttons Connect
        <View
          style={[
            styles.buttonContainer,
            {
              marginTop: 50,
            },
          ]}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleConnectSelectedPrinter}>
            <AntIcon name={'disconnect'} color={'white'} size={18} />
            <Text style={styles.text}>Connect</Text>
          </TouchableOpacity>
        </View> */}
        {/* Button Print bill */}
        {Object.keys(selectedPrinter).length > 0 && !loading ? (
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, {backgroundColor: 'blue'}]}
              onPress={handlePrintBill}>
              <AntIcon name={'profile'} color={'white'} size={18} />
              <Text style={styles.text}>Print bill</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
      {loading && <Text>Loading....</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  section: {},
  rowDirection: {
    flexDirection: 'row',
  },
  buttonContainer: {
    marginTop: 10,
  },
  button: {
    flexDirection: 'row',
    height: 40,
    width: deviceWidth / 1.5,
    alignSelf: 'center',
    backgroundColor: 'green',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  text: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  title: {
    color: 'black',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  qr: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
});

export default Test;
