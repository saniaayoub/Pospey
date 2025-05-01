import React, {useEffect, useRef, useState} from 'react';
import {FlatList, Keyboard, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {height, navigate} from '../../../config/constants';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import List from '../../../components/list';
import CustomRBSheet from '../../../components/RBSheet';
import SearchComp from '../../../components/Search';
import Wrapper from '../../../components/wrapper';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import Icon from '../../../components/Icon';
import ProductInputs from '../../../components/ProductInputs';
import PopUp from '../../../components/PopUp';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  addStaff,
  deleteStaff,
  getAllStaff,
  getUserRoles,
  updateStaff,
} from '../../../store/Customers';
import {useTranslation} from 'react-i18next';
import NoDataComp from '../../../components/NoDataComp';
import {UserRoles} from '../../../helper/enums';
import ErrorModal from '../../../components/ErrorModal';

const CustomDates = [
  {text: 'Today'},
  {text: 'Last 15 Days'},
  {text: 'This Month'},
  {text: 'All Time'},
  {text: 'Custom'},
];

const Staff = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {userRoles, getStaff} = useAppSelector(state => state.Customers);
  const listRef = useRef();
  const userAddedRBRef = useRef();
  const userDeletedRBRef = useRef();
  const deleteRbRef = useRef();
  const staffRbRef = useRef();
  const staffRbRefEdit = useRef();
  const [save, setSave] = useState(null);
  const [selectedDate, setSelectedDate] = useState('Today');
  const [mobileNumber, setMobileNumber] = useState(null);
  const [valueDropdown, setValueDropDown] = useState(null);
  const [name, setName] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const {userData} = useAppSelector(state => state.onBoarding);

  useEffect(() => {
    if (route?.params?.access) {
      fetchUserRoles();
    } else {
      setShowModal(true);
    }
  }, []);

  const fetchStaff = async () => {
    const form = {
      search: '',
      pageNumber: 1,
      pageSize: 100,
    };
    await dispatch(getAllStaff(form));
  };

  const fetchUserRoles = () => {
    dispatch(getUserRoles());
    fetchStaff();
  };

  const deleteToggle = async staffId => {
    deleteRbRef.current.close();
    const form = {
      staffId: staffId,
    };
    await dispatch(deleteStaff(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        fetchStaff();
        userDeletedRBRef.current.open();
      }
    });
  };

  const addStaffToggle = async () => {
    Keyboard.dismiss();
    staffRbRef.current.close();
    let num = mobileNumber.replace(/\s+/g, '');
    const form = {
      cellNumber: num,
      userFullName: name,
      userRoleId: valueDropdown,
      password: 'hello123',
    };

    await dispatch(addStaff(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        fetchStaff();
      }
      setMobileNumber('');
      setName('');
      setValueDropDown('');
    });
  };

  const editStaffToggle = async () => {
    staffRbRef.current.close();
    const form = {
      staffId: save?.staffId,
      userFullName: name,
      userRoleId: valueDropdown ? valueDropdown : save?.role?.userRoleId,
    };

    await dispatch(updateStaff(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        fetchStaff();
        setMobileNumber('');
        setName('');
        setValueDropDown('');
        // setSave(null);
      } else {
        console.log('ERRORRRRRRRRRRRRRRRRRR');
      }
    });
  };

  useEffect(() => {
    setName(save?.userFullName);
  }, [save]);

  const RenderItem = ({item}) => {
    return (
      <>
        {item?.role?.userRoleName === 'SuperUser' ? null : (
          <TouchableOpacity
            disabled={
              userData?.role === UserRoles.Manager &&
              item?.role?.userRoleName === UserRoles?.Manager
                ? true
                : false
            }
            onPress={() => {
              staffRbRef?.current?.open();
              setSave(item);
            }}
            style={[styles.greyBorder, styles.paddingS, styles.marginBS]}>
            <View
              style={[
                styles.row,
                styles.centerAlign,
                styles.justifyBetween,
                styles.fullWidth,
              ]}>
              <Text
                style={[styles.regularBold, {color: theme.colors.darkText}]}>
                {item?.userFullName}
              </Text>
              <View style={[styles.row]}>
                {/* <TouchableOpacity>
                  <Icon
                    name={'logout'}
                    size={moderateScale(24)}
                    color={theme.colors.primary}
                  />
                </TouchableOpacity> */}

                {userData?.role === UserRoles.Manager &&
                item?.role?.userRoleName === UserRoles?.Manager ? null : (
                  <TouchableOpacity
                    onPress={() => {
                      setSave(item);
                      deleteRbRef.current.open();
                    }}>
                    <Icon
                      name={'trash-can-outline'}
                      size={moderateScale(24)}
                      color={theme.colors.red}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <Text style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
              {t('MOBILE_NO')}: {item?.cellNumber}
            </Text>

            <Text
              style={[
                styles.normalSmall,
                {
                  color:
                    item?.role?.userRoleName === 'Staff'
                      ? theme.colors.green
                      : theme.colors.primary,
                },
              ]}>
              {item?.role?.userRoleName}
            </Text>
          </TouchableOpacity>
        )}
      </>
    );
  };

  return (
    <Wrapper>
      <BackButton
        title={t('STAFF')}
        rightBtn={'plus'}
        type=""
        rightButtonPress={() => {
          staffRbRef.current.open();
        }}
        onPress={() => navigate({navigation, back: true})}
      />
      <ErrorModal isVisible={showModal} setIsVisible={setShowModal} />
      {getStaff?.userProfiles?.length > 0 ? (
        <FlatList
          data={getStaff?.userProfiles}
          renderItem={RenderItem}
          keyboardShouldPersistTaps={'handled'}
          keyExtractor={(elem, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.marginTM}
          onEndReachedThreshold={0.5}
        />
      ) : (
        <View style={{justifyContent: 'center', marginTop: height / 4}}>
          <NoDataComp type="user" text={t('NO_STAFF_FOUND')} />
        </View>
      )}

      <CustomRBSheet rbsheetRef={listRef} height={moderateScale(380)}>
        <List
          data={CustomDates}
          selected={selectedDate}
          onSelect={day => setSelectedDate(day)}
        />
      </CustomRBSheet>

      <CustomRBSheet
        rbsheetRef={staffRbRef}
        onClose={() => {
          setSave(null);
          setName('');
          setValueDropDown('');
        }}
        height={save?.staffId ? moderateScale(400) : height * 0.65}>
        <ProductInputs
          value={name ? name : save?.name}
          setValue={setName}
          value2={mobileNumber}
          setValue2={setMobileNumber}
          valueDropdown={valueDropdown ? valueDropdown : save?.role?.userRoleId}
          onChangeDropdown={item => {
            setValueDropDown(item.value);
          }}
          datadropDown={
            userData?.role === UserRoles?.SuperUser
              ? userRoles?.map((a, i) => {
                  return {
                    value: a?.userRoleId,
                    label: a?.userRoleName,
                  };
                })
              : [
                  {
                    value: userRoles[1]?.userRoleId,
                    label: userRoles[1]?.userRoleName,
                  },
                ]
          }
          type="staff"
          update={save?.staffId ? true : false}
          onSubmit={() => {
            save?.staffId ? editStaffToggle() : addStaffToggle();
          }}
          onCancelButton={() => staffRbRef?.current.close()}
          btn2disable={
            !name || (!save?.staffId && !mobileNumber) || !valueDropdown
              ? true
              : false
          }
          // btn2disable={!name && !valueDropdown ? true : false}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={userAddedRBRef} height={moderateScale(200)}>
        <PopUp
          onPress={() => {
            userAddedRBRef.current.close();
          }}
          style={styles.centerAlign}
          title={t('STAFF_ADDED')}
          text={t('USER_ADDED_SUCCESS')}
          btns={true}
          onBtn2Press={() => userAddedRBRef.current.close()}
          btnTitle1={t('ADD_USER')}
          btnTitle2={t('CLOSE')}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={deleteRbRef} height={moderateScale(260)}>
        <PopUp
          onPress={() => deleteRbRef.current.close()}
          title={t('DELETE_STAFF')}
          btns={true}
          text={t('DELETE_USER_WARNING')}
          onBtn2Press={() => {
            deleteToggle(save?.staffId);
            deleteRbRef?.current.close();
          }}
        />
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={userDeletedRBRef} height={moderateScale(220)}>
        <PopUp
          onPress={() => userDeletedRBRef.current.close()}
          style={styles.centerAlign}
          title={t('STAFF_DELETED')}
          text={`${save?.userFullName}${t('USER_REMOVED')}`}
        />
      </CustomRBSheet>
    </Wrapper>
  );
};

export default Staff;
