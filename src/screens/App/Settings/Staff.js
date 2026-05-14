import {useIsFocused} from '@react-navigation/native';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {FlatList, Keyboard, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Icon from '../../../components/Icon';
import List from '../../../components/list';
import NoDataComp from '../../../components/NoDataComp';
import PopUp from '../../../components/PopUp';
import ProductInputs from '../../../components/ProductInputs';
import CustomRBSheet from '../../../components/RBSheet';
import SubsErrorModal from '../../../components/SubsErrorModal';
import Wrapper from '../../../components/wrapper';
import {height, navigate} from '../../../config/constants';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {UserRoles} from '../../../helper/enums';
import {checkRestrictedFeatures} from '../../../helper/functions';
import {
  addStaff,
  deleteStaff,
  getAllStaff,
  getUserRoles,
  updateStaff,
} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {emailRegex} from '../../../config/forms';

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

  const [save, setSave] = useState(null);
  const [selectedDate, setSelectedDate] = useState('Today');
  const [email, setEmail] = useState(null);
  const [valueDropdown, setValueDropDown] = useState(null);
  const [name, setName] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const {userData, subscriptions, restrictedFeatures} = useAppSelector(
    state => state.onBoarding,
  );

  const isFocus = useIsFocused();

  useEffect(() => {
    if (isFocus) {
      checkRestrictedFeatures(subscriptions, dispatch);
      fetchUserRoles();
    }
  }, [isFocus]);

  const fetchStaff = async () => {
    const form = {
      search: '',
      pageNumber: 1,
      pageSize: 100,
    };
    await dispatch(getAllStaff(form)).then(res => {
      if (res?.payload == 'Rejected') {
        setShowModal(true);
      }
    });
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

    const form = {
      email: email,
      userFullName: name,
      userRoleId: valueDropdown,
    };

    await dispatch(addStaff(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        fetchStaff();
      }
      setEmail('');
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
        setEmail('');

        setName('');
        setValueDropDown('');
        // setSave(null);
      } else {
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
              setValueDropDown(item?.role?.userRoleId);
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
            {item?.userName ? (
              <Text
                style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
                {emailRegex.test(item?.userName) ? t('EMAIL') : t('MOBILE_NO')}:{' '}
                {item?.userName}
              </Text>
            ) : null}

            <View
              style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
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
              {!item?.isSignup ? (
                <Text
                  style={[
                    styles.normalSmall,
                    {
                      color: theme.colors.yellow,
                    },
                  ]}>
                  {t('PENDING_SIGNUP')}
                </Text>
              ) : null}
            </View>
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
        rightButtonPress={() => {
          if (
            !restrictedFeatures?.some(e => e?.name === 'Multi-User Staff') ||
            (restrictedFeatures?.some(
              e =>
                e?.name === 'Multi-User Staff' &&
                getStaff?.userProfiles?.length < e?.limit,
            ) &&
              getStaff?.userProfiles?.length < 1)
          ) {
            staffRbRef.current.open();
          } else {
            setShowModal(true);
          }
        }}
        onPress={() => navigate({navigation, back: true})}
      />
      <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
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
          setEmail('');
        }}
        height={save?.staffId ? moderateScale(400) : height * 0.75}>
        <ProductInputs
          value={name ? name : save?.name}
          setValue={setName}
          value2={email}
          setValue2={setEmail}
          valueDropdown={valueDropdown ? valueDropdown : save?.role?.userRoleId}
          onChangeDropdown={item => {
            Keyboard.dismiss();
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
            !name || (!save?.staffId && !email) || !valueDropdown ? true : false
          }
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

      <CustomRBSheet rbsheetRef={deleteRbRef} height={moderateScale(280)}>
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
