import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Platform, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {Person} from '../../../assets/svgs';
import Button from '../../../components/Button';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import {height} from '../../../config/constants';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {formatNumber, sendReminder} from '../../../helper/functions';
import {navigationRef} from '../../../navigation';
import {getAllCustomers, setTotalCustomers} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setSelectedBill} from '../../../store/Orders';

const Customers = ({route}) => {
  const {t} = useTranslation();

  const userData = useAppSelector(state => state?.onBoarding.userData);
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const fromBill = route?.params?.from === 'Bill';
  const fromQuickBill = route?.params?.from === 'QuickBill';
  const fromQuickMenu = route?.params?.from === 'QuickMenu';

  const bill = route?.params?.bill;
  const pdfData = route?.params?.pdfData;

  const dispatch = useAppDispatch();

  const {customers, totalCustomers, searchLoader} = useAppSelector(
    state => state.Customers,
  );
  let shopName = userData?.profileSettings?.shopName;
  const {selectedBill, customerBills} = useAppSelector(state => state.Orders);
  const [customerEdit, setCustomerEdit] = useState(null);

  const renderItem = ({item, index}) => {
    if (!item) return null;

    let name =
      !fromBill &&
      !fromQuickBill &&
      !fromQuickMenu &&
      item?.balance > 0 &&
      item?.name?.length > 13
        ? `${item?.name?.substring(0, 13)}...`
        : item?.name;

    return (
      <TouchableOpacity
        onPress={() => {
          if (fromBill) {
            dispatch(
              setSelectedBill({
                ...selectedBill,
                customerName: item?.name,
                walkIn: false,
                customerId: item?.customerId,
                balance: item?.balance,
              }),
            );
            navigationRef.goBack();
          } else if (fromQuickBill) {
            navigationRef.navigate('QuickBill', {
              data: {
                ...bill,
                customerName: item?.name,
                walkIn: false,
                customerId: item?.customerId,
                balance: item?.balance,
              },
            });
          } else if (fromQuickMenu) {
            navigationRef.navigate('QuickMenu', {
              data: {
                ...bill,
                customerName: item?.name,
                walkIn: false,
                customerId: item?.customerId,
                balance: item?.balance,
              },
              pdfData,
              from: 'Customers',
              du: route?.params?.du,
            });
          } else {
            navigationRef.navigate('CustomerDetails', {
              customerEdit: item,
              setCustomerEdit: setCustomerEdit,
            });
          }
        }}
        style={[
          styles.greyBorder,
          styles.row,
          styles.paddingS,
          styles.marginBS,
        ]}>
        <View
          style={[
            styles.userImg,
            styles.centerAlign,
            styles.marginRM,
            {backgroundColor: theme.colors.inputBack},
          ]}>
          <View>
            {item?.image ? (
              <Image
                source={{uri: item?.image}}
                style={styles.fullWidthHeight}
                resizeMode="cover"
              />
            ) : (
              <View>
                {item.gender === '' || fromQuickMenu ? (
                  <Person
                    width={moderateScale(28)}
                    height={moderateScale(28)}
                  />
                ) : (
                  <Image
                    source={
                      item.gender === 'Female'
                        ? images.images.girl
                        : images.images.user
                    }
                    style={{
                      width: moderateScale(56),
                      height: moderateScale(56),
                    }}
                  />
                )}
              </View>
            )}
          </View>
        </View>
        <View
          style={[
            styles.flexColumn,
            {
              justifyContent: 'center',
              width: Platform.OS == 'windows' ? '92%' : '80%',
            },
            item?.name === 'Walk In Customer' ? styles.marginTM : null,
          ]}>
          <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
            <Text
              style={[
                styles.regularBold,
                // styles.marginBS,
                {color: theme.colors.darkText},
              ]}>
              {name}
            </Text>
            {!fromBill &&
            !fromQuickBill &&
            !fromQuickMenu &&
            item?.balance > 0 &&
            Platform.OS !== 'windows' ? (
              <Button
                title={t('REMINDER')}
                leftIcon="bell-outline"
                iconSize={moderateScale(14)}
                iconColor={theme.colors.primary}
                onPress={() => {
                  let msg = `Dear ${
                    item?.name
                  }, your balance of ${currency} ${formatNumber(
                    Math.abs(item?.balance),
                  )} is pending${
                    shopName ? ` at ${shopName}` : ''
                  }. Kindly clear it at your earliest convenience.`;

                  sendReminder(msg, item?.mobileNo);
                }}
                style={[
                  styles.whiteBtn,
                  styles.paddingVXS,
                  styles.smallHeightBtn,
                  styles.reminder,
                  {width: '33%'},
                ]}
                textStyle={[styles.smallText, {color: theme.colors.primary}]}
              />
            ) : null}
          </View>

          <View
            style={[
              styles.row,
              {width: '100%'},
              styles.centerAlign,
              styles.justifyBetween,
            ]}>
            <Text style={[styles.normalSmall, {color: theme.colors.greyText}]}>
              {item?.mobileNo}
            </Text>
            {item?.balance > 0 ? (
              <Text style={[styles.normalBold, {color: theme.colors.red}]}>
                {t('BALANCE')}: {currency}{' '}
                {formatNumber(Math.abs(item?.balance))}
              </Text>
            ) : item?.balance < 0 ? (
              <Text style={[styles.normalBold, {color: theme.colors.green}]}>
                {t('BALANCE')}: {currency}{' '}
                {formatNumber(Math.abs(item?.balance))}
              </Text>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const Walkin = () => {
    return (
      <TouchableOpacity
        onPress={() => {
          if (fromBill) {
            dispatch(
              setSelectedBill({
                ...selectedBill,
                customerName: t('WALK_IN_CUSTOMER'),
                walkIn: true,
                customerId: null,
                balance: 0,
              }),
            );
            navigationRef.goBack();
          } else if (fromQuickMenu) {
            navigationRef.navigate('QuickMenu', {
              data: {
                ...bill,
                customerName: t('WALK_IN_CUSTOMER'),
                walkIn: true,
                customerId: null,
                balance: 0,
              },
              from: 'Customers',
            });
          } else if (fromQuickBill) {
            navigationRef.navigate('QuickBill', {
              data: {
                ...bill,
                customerName: t('WALK_IN_CUSTOMER'),
                walkIn: true,
                customerId: null,
                balance: 0,
              },
            });
          }
        }}
        style={[
          styles.greyBorder,
          styles.marginTM,
          styles.row,
          styles.marginBS,
        ]}>
        <Image
          source={images.images.WalkinImg}
          style={{width: moderateScale(56), height: moderateScale(56)}}
          resizeMode="contain"
        />

        <View style={[styles.flexColumn, {justifyContent: 'center'}]}>
          <Text
            style={[
              styles.regularBold,
              styles.marginLS,
              {color: theme.colors.darkText},
            ]}>
            {t('WALK_IN_CUSTOMER')}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const navigateToAdd = () => {
    navigationRef.navigate('AddCustomers', {
      customer: null,
      setCustomer: setCustomerEdit,
      from: route?.params?.from,
      bill: bill,
    });
  };

  const onPressBack = () => {
    if (fromQuickBill) {
      navigationRef.navigate('QuickBill', {
        data: bill,
      });
    } else if (fromQuickMenu) {
      navigationRef.navigate('QuickMenu', {
        data: bill,
        from: 'Customers',
      });
    } else {
      navigationRef.goBack();
    }
  };

  return (
    <SearchableFlatlist
      scanHide={true}
      onPressRight={navigateToAdd}
      onBackPress={onPressBack}
      newFetchedList={customers}
      total={totalCustomers}
      setTotal={setTotalCustomers}
      totalTitle={t('TOTAL_CUSTOMERS')}
      loader={searchLoader}
      getAllItems={getAllCustomers}
      renderItem={renderItem}
      title={t('CUSTOMERS')}
      extraCard={fromBill || fromQuickBill || fromQuickMenu}
      Walkin={() => <Walkin />}
      updatedItem={customerEdit}
      idName={'customerId'}
      infoText={t('TO_OPEN_CUSTOMER_ACCOUNT')}
      infoHeight={0.88}
      NoDataComp={() => {
        return (
          <View
            style={[
              styles.centerAlign,
              {height: Platform.OS === 'windows' ? 'auto' : height / 3},
            ]}>
            <NoDataComp type="user" text={t('NO_CUSTOMER_FOUND')} />
          </View>
        );
      }}
    />
  );
};

export default Customers;
