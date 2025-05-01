import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Person from '../../../assets/images/person.svg';
import Walkinimg from '../../../assets/images/walkin.svg';
import NoDataComp from '../../../components/NoDataComp';
import SearchableFlatlist from '../../../components/SearchableFlatlist';
import {height} from '../../../config/constants';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {navigationRef} from '../../../navigation';
import {getAllCustomers, setTotalCustomers} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {setSelectedBill} from '../../../store/Orders';

const Customers = ({navigation, route}) => {
  const {t} = useTranslation();
  console.log(route?.params, 'jj');
  const fromBill = route?.params?.from === 'Bill';
  const fromQuickBill = route?.params?.from === 'QuickBill';
  const fromQuickMenu = route?.params?.from === 'QuickMenu';

  const bill = route?.params?.bill;

  const dispatch = useAppDispatch();

  const setCustomer = route?.params?.setCustomer;
  const {customers, totalCustomers, searchLoader} = useAppSelector(
    state => state.Customers,
  );

  const {selectedBill, customerBills} = useAppSelector(state => state.Orders);
  const [customerEdit, setCustomerEdit] = useState(null);
  const [customerItem, setCustomerItem] = useState(null);

  const renderItem = ({item, index}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          console.log(fromBill, fromQuickBill, fromQuickMenu);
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
            // present in redux
            let foundIndex = customerBills?.findIndex(
              e => e?.customerId === item?.customerId,
            );

            let temp = [...customerBills];

            if (foundIndex != -1) {
              //found existing
              navigationRef.navigate('QuickMenu', {
                data: temp[foundIndex],
              });
            } else {
              navigation.reset({
                index: 1,
                routes: [
                  {
                    name: 'HomeTabs',
                    state: {
                      routes: [
                        {
                          name: 'HomeStack', // or t('HOME') if you're using translations
                          state: {
                            routes: [{name: 'HomeScreen'}],
                          },
                        },
                      ],
                    },
                  },
                  {
                    name: 'QuickMenu',
                    params: {
                      data: {
                        ...bill,
                        customerName: item?.name,
                        walkIn: false,
                        customerId: item?.customerId,
                        balance: item?.balance,
                      },
                    },
                  },
                ],
              });
            }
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
            {item.image ? (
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
            {justifyContent: 'center'},
            item?.name === 'Walk In Customer' ? styles.marginTM : null,
          ]}>
          <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
            {item?.name}
          </Text>
          <Text style={[styles.normalSmall, {color: theme.colors.greyText}]}>
            {item?.mobileNo}
          </Text>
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
            // present in redux
            let foundIndex = customerBills?.findIndex(
              e => e?.customerId === customerItem?.customerId,
            );

            let temp = [...customerBills];

            if (foundIndex != -1) {
              //found existing
              navigationRef.navigate('QuickMenu', {
                data: temp[foundIndex],
              });
            } else {
              navigationRef.navigate('QuickMenu', {
                data: {
                  ...bill,
                  customerName: t('WALK_IN_CUSTOMER'),
                  walkIn: true,
                  customerId: null,
                  balance: 0,
                },
              });
            }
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
        <Walkinimg width={moderateScale(56)} height={moderateScale(56)} />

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
      totalTitle={fromQuickMenu ? t('TOT_TABLES') : t('TOTAL_CUSTOMERS')}
      loader={searchLoader}
      getAllItems={getAllCustomers}
      renderItem={renderItem}
      title={fromQuickMenu ? t('TABLES') : t('CUSTOMERS')}
      extraCard={fromBill || fromQuickBill || fromQuickMenu}
      Walkin={() => <Walkin />}
      updatedItem={customerEdit}
      idName={'customerId'}
      infoText={t('TO_OPEN_CUSTOMER_ACCOUNT')}
      infoHeight={0.88}
      NoDataComp={() => {
        return (
          <View style={[styles.centerAlign, {height: height / 3}]}>
            <NoDataComp type="user" text={t('NO_CUSTOMER_FOUND')} />
          </View>
        );
      }}
    />
  );
};

export default Customers;
