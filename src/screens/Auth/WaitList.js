import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import {useIsFocused} from '@react-navigation/native';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Share from 'react-native-share';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import Material from 'react-native-vector-icons/MaterialIcons';
import Button from '../../components/Button';
import OtpInput from '../../components/OtpInput';
import PopUp from '../../components/PopUp';
import CustomRBSheet from '../../components/RBSheet';
import {versionCode} from '../../config/constants';
import i18n from '../../config/i18n';
import images from '../../config/images';
import theme from '../../config/theme';
import {linkTest} from '../../helper/functions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {
  getProfile,
  login,
  logOut,
  setClearData,
  setUserCredentials,
  verifyWaitList,
} from '../../store/onBoarding';
const WaitList = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {error, status, userData, profileSettings} = useAppSelector(
    state => state.onBoarding,
  );

  const isFocus = useIsFocused();

  const sheetRef = useRef();
  const versionRBSheet = useRef();

  const [code, setCode] = useState('');
  const [errorotp, setErrorotp] = useState('');
  const sharing = () => {
    const options = {
      message: `Simplify your business with POSpey. Say goodbye to manual paperwork.\nDownload today and use my referral code: ${userData?.profileSettings?.waitListDetail?.forInvitationCode}\n\nAndroid: https://play.google.com/store/apps/details?id=com.pospey.qp\niOS: https://apps.apple.com/app/id6736383778`,
      subject: 'POSpey Invitation', // Subject for email sharing (optional)
      type: 'text/plain', // MIME type for the content
      failOnCancel: false, // Whether to trigger the catch block if the user cancels
    };

    Share.open(options)
      .then(res => {})
      .catch(err => {
        if (err) {
          console.log('Error:', err);
        }
      });
  };

  useEffect(() => {
    isFocus && dispatch(setClearData(''));
  }, [isFocus]);

  const getProfileData = async () => {
    dispatch(getProfile());
  };

  useEffect(() => {
    getProfileData();
  }, []);

  useEffect(() => {
    if (error) {
      setErrorotp(error);
    }
    if (code?.length < 6) {
      setErrorotp('');
    }
  }, [error, code]);

  const onSubmit = code => {
    dispatch(verifyWaitList({otpCode: code})).then(async res => {
      if (res?.error?.message !== 'Rejected') {
        console.log('verified', res);
      } else {
        console.log('DECLINEEEEEEEEE');
      }
    });
  };

  const handleLogin = async () => {
    const cellNumber = await AsyncStorage.getItem('cellNumber');
    const countryCode = await AsyncStorage.getItem('countryCode');
    const pass = await AsyncStorage.getItem('password');

    const fcmToken = await messaging().getToken();

    let form = {
      countryCode: countryCode,
      cellNumber: cellNumber,
      password: pass,
      deviceToken: fcmToken,
      version: versionCode,
    };

    dispatch(login(form))
      .then(async res => {
        if (res?.error?.message !== 'Rejected') {
          //version check
          let ver = await AsyncStorage.getItem('versionMatch');
          if (
            (ver === null && !res?.payload?.body?.versionMatch) ||
            (ver !== null &&
              ver !== res?.payload?.body?.versionMatch.toString() &&
              !res?.payload?.body?.versionMatch)
          ) {
            versionRBSheet?.current?.open();
          }
          await AsyncStorage.setItem(
            'versionMatch',
            res?.payload?.body?.versionMatch.toString(),
          );

          //save credentials
          dispatch(
            setUserCredentials({
              countryCode: countryCode,
              cellNumber: cellNumber,
            }),
          );

          //language set
          changeLanguage(
            res?.payload?.body?.profileSettings?.userDetail?.language,
          );
          await AsyncStorage.setItem(
            'language',
            res?.payload?.body?.profileSettings?.userDetail?.language?.languageSymbol?.trim(),
          );
        } else {
          console.log(res, 'errorr');
        }
      })
      .catch(error => {
        console.log(error, 'hhhee');
      });
  };

  const changeLanguage = item => {
    i18n.changeLanguage(item?.languageSymbol?.trim());
  };

  return (
    <View style={styles.mainview}>
      <StatusBar
        backgroundColor={theme.colors.primary}
        barStyle="light-content"
      />
      <LinearGradient
        colors={['#5422C6', '#1D0B46']}
        locations={[0.03, 0.97]}
        style={styles.firstview}>
        <TouchableOpacity
          onPress={() => {
            dispatch(logOut());
          }}
          style={[
            {
              position: 'absolute',
              top: verticalScale(15),
              right: verticalScale(15),
            },
          ]}>
          <Material name="logout" size={25} color="white" />
        </TouchableOpacity>
        <Image source={images.images.logo} style={styles.tutorLogo} />

        <View style={styles.textView}>
          <Text
            style={[
              styles.wait,
              {marginBottom: Platform.OS === 'ios' ? verticalScale(10) : 0},
            ]}>
            You are on the wait list!
          </Text>
          <Text style={styles.number}>
            {typeof profileSettings?.waitListDetail?.waitListPosition ===
            'number'
              ? profileSettings?.waitListDetail?.waitListPosition
              : 7}
          </Text>
          <Text
            style={[
              styles.wait,
              {fontSize: theme.fontSizes.medium, textAlign: 'center'},
            ]}>
            of {profileSettings?.waitListDetail?.totalWaitListUsers} on the
            waitlist
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.secondview}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View>
            <Text style={styles.invitedNumber}>
              {/* {profileSettings?.waitListDetail?.totalInvitedUsers} */}
              {profileSettings?.waitListDetail?.totalInvitedUsers > 9
                ? profileSettings?.waitListDetail?.totalInvitedUsers
                : `0${profileSettings?.waitListDetail?.totalInvitedUsers}`}
            </Text>

            <Text style={styles.people}>People invited</Text>
            <Text style={styles.sooner}>Get POSpey Sooner!</Text>
            <View style={styles.inviteView}>
              <Text style={styles.invite}>Invite your network to skip</Text>
              <Text style={[styles.invite, {marginTop: verticalScale(-3)}]}>
                the waitlist
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                sharing();
              }}
              style={[styles.button]}>
              <Text style={styles.link}>Share Invite Link</Text>
              <Image
                source={images.images.share}
                style={{
                  width: moderateScale(20),
                  height: moderateScale(20),
                  resizeMode: 'contain',
                }}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.buttonCode}
              onPress={() => sheetRef.current.open()}>
              <Text style={styles.code}>I have a code</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      <CustomRBSheet
        rbsheetRef={sheetRef}
        onClose={() => {
          setCode('');
          setErrorotp('');
        }}
        height={moderateScale(250)}>
        <View>
          <Text style={styles.codeText}>Enter Code</Text>

          <OtpInput
            onCodeChanged={code => setCode(code)}
            status={status}
            otp={code}
            errorText={errorotp}
            submit={onSubmit}
          />

          <View>
            <Button
              disable={code?.length !== 6 || status !== 'success'}
              onPress={() => {
                handleLogin();
                sheetRef.current.close();
              }}
              style={{marginTop: moderateScale(0)}}
              title={'Next'}
            />
          </View>
        </View>
      </CustomRBSheet>

      <CustomRBSheet rbsheetRef={versionRBSheet} height={moderateScale(250)}>
        <PopUp
          title={t('NEW_VERSION')}
          text={t('NEW_VERSION_TEXT')}
          btns={true}
          btnTitle1={t('CLOSE')}
          btnTitle2={t('UPDATE')}
          onBtn1Press={() => versionRBSheet.current.close()}
          onBtn2Press={() => {
            linkTest();
          }}
        />
      </CustomRBSheet>
    </View>
  );
};

export default WaitList;

const styles = StyleSheet.create({
  mainview: {
    flex: 1,
    backgroundColor: '#1D0B46',
  },
  firstview: {
    flex: 44,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  secondview: {
    flex: 56,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    backgroundColor: 'white',
    paddingHorizontal: scale(20),
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  tutorLogo: {
    width: moderateScale(250),
    height: moderateScale(250),
    marginTop: verticalScale(-40),
    resizeMode: 'contain',
  },

  textView: {
    marginTop: verticalScale(-45),
  },

  wait: {
    fontSize: theme.fontSizes.large,
    color: theme.colors.surface,
    fontFamily: theme.fonts.semiBold,
    // marginTop:verticalScale(-30)
  },

  number: {
    fontSize: moderateScale(70),
    color: theme.colors.surface,
    fontFamily: theme.fonts.bold,
    marginTop: verticalScale(-25),
    marginBottom: verticalScale(-10),
    textAlign: 'center',
  },

  invitedNumber: {
    color: theme.colors.darkText,
    fontSize: moderateScale(70),
    fontFamily: theme.fonts.bold,
    textAlign: 'center',
  },

  people: {
    fontSize: theme.fontSizes.regular,
    fontFamily: theme.fonts.regular,
    color: theme.colors.greyText,
    marginTop: verticalScale(-15),
    textAlign: 'center',
  },

  sooner: {
    textAlign: 'center',
    fontSize: moderateScale(30),
    color: theme.colors.darkText,
    fontFamily: theme.fonts.bold,
    marginTop: verticalScale(10),
  },

  inviteView: {
    marginVertical: verticalScale(10),
  },

  invite: {
    textAlign: 'center',
    color: theme.colors.greyText,
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.medium,
  },

  button: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(10),
    paddingBottom: verticalScale(11),
    paddingHorizontal: scale(15),
    borderRadius: moderateScale(5),
    marginTop: verticalScale(5),
  },
  link: {
    color: theme.colors.surface,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.medium,
  },

  buttonCode: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    padding: moderateScale(5),
    alignItems: 'center',
    paddingBottom: verticalScale(6),
    borderRadius: moderateScale(5),
    marginTop: verticalScale(20),
  },

  code: {
    color: theme.colors.primary,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.medium,
  },

  codeText: {
    textAlign: 'center',
    color: theme.colors.darkText,
    fontFamily: theme.fonts.bold,
    fontSize: theme.fontSizes.large,
  },
});
