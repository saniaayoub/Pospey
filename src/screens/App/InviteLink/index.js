import React, {useEffect} from 'react';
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
import {moderateScale} from 'react-native-size-matters';
import {useTranslation} from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import Share from '../../../components/CrossPlatformWrappers/RNShare';
import Icon from '../../../components/Icon';
import images from '../../../config/images';
import theme from '../../../config/theme';
import styless from '../../../GlobalStyles';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {getProfile} from '../../../store/onBoarding';
import {copyToClipboard} from '../../../config/constants';

const InviteLink = ({navigation}) => {
  const {t} = useTranslation();
  const {userData, profileSettings} = useAppSelector(state => state.onBoarding);
  const dispatch = useAppDispatch();

  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();

  const getData = () => {
    dispatch(getProfile());
  };

  useEffect(() => {
    getData();
  }, []);

  const IconButton = ({onPress, icon, type}) => {
    return (
      <TouchableOpacity onPress={onPress}>
        <Icon
          name={icon}
          type={type ? type : 'AntDesign'}
          size={moderateScale(16)}
          color={theme.colors.surface}
        />
      </TouchableOpacity>
    );
  };

  const sharing = () => {
    const options = {
      // https://apps.apple.com/app/id6736383778
      //   https://play.google.com/store/apps/details?id=com.pospey.qp
      //   title: 'Share This Content', // Title for the share action
      message: `I've been using POSpey and It's made my business so much easier. You should try it too!\nSay goodbye to manual paperwork. Download today and use my referral code: ${profileSettings?.waitListDetail?.forInvitationCode}\n\nAndroid: https://play.google.com/store/apps/details?id=com.pospey.qp\niOS: https://apps.apple.com/app/id6736383778`,
      subject: 'POSpey Invitation', // Subject for email sharing (optional)
      type: 'text/plain', // MIME type for the content
      failOnCancel: false, // Whether to trigger the catch block if the user cancels
    };
    Share.open(options)
      .then(res => {
        console.log('Share Response:', res);
      })
      .catch(err => {
        if (err) {
          console.log('Error:', err);
        }
      });
  };

  const data = [
    {
      id: 1,
      name: 'Referral Tier 1',
      invite: '50 Invites',
      count: 50,
      maxCount: Number.MAX_SAFE_INTEGER, // count - 1 of the next tier
    },
    {
      id: 2,
      name: 'Referral Tier 2',
      invite: '30 Invites',
      count: 30,
      maxCount: 49, // count - 1 of the next tier
    },
    {
      id: 3,
      name: 'Referral Tier 3',
      invite: '20 Invites',
      count: 20,
      maxCount: 29, // count - 1 of the next tier
    },
    {
      id: 4,
      name: 'Referral Tier 4',
      invite: '10 Invites',
      count: 10,
      maxCount: 19, // No next tier
    },
  ];

  return (
    <View style={styles.mainview}>
      <StatusBar
        backgroundColor={theme.colors.primary}
        barStyle="light-content"
      />
      <LinearGradient
        colors={['#5422C6', '#1D0B46']}
        locations={[0.1, 0.9]}
        style={styles.firstview}>
        <TouchableOpacity
          onPress={() => navigationRef?.goBack()}
          style={styles.arrow}>
          <Icon
            name={'arrow-left'}
            size={moderateScale(20)}
            color={'white'}
            type="Feather"
          />
        </TouchableOpacity>

        <Image source={images.images.logo} style={styles.tutorLogo} />

        <View style={styles.textView}>
          <Text style={[styles.wait, styless.marginBS]}>
            {t('INVITE_YOUR_NETWORK')}
          </Text>
          <Text
            style={[
              styless.regularBold,
              styless.selfAlign,
              {color: theme.colors.surface},
            ]}>
            {t('EARN_CREDITS')}
          </Text>
          {profileSettings?.waitListDetail?.forInvitationCode ? (
            <View style={styless?.marginTL}>
              <Text
                style={[
                  styless.regularBold,
                  styless.selfAlign,
                  styless.marginVXS,
                  {color: theme.colors.surface},
                ]}>
                {t('Referral Code')}
              </Text>

              <TouchableOpacity
                style={[styless.row, styless.centerAlign]}
                onPress={() => {
                  copyToClipboard(
                    profileSettings?.waitListDetail?.forInvitationCode,
                    t,
                  );
                }}>
                <Text style={[styless.heading3, {color: theme.colors.surface}]}>
                  {profileSettings?.waitListDetail?.forInvitationCode}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={[styless.marginVL, styless.centerAlign]}>
            <Text
              style={[
                styles.wait,
                {
                  fontSize: theme.fontSizes.medium,
                  textAlign: 'center',
                },
              ]}>
              {t('PEOPLE_INVITED')}
            </Text>
            {profileSettings?.waitListDetail?.totalInvitedUsers > 0 ? (
              <Text style={[styles.number, {marginTop: -moderateScale(10)}]}>
                {profileSettings?.waitListDetail?.totalInvitedUsers.length > 9
                  ? profileSettings?.waitListDetail?.totalInvitedUsers
                  : `0${profileSettings?.waitListDetail?.totalInvitedUsers}`}
              </Text>
            ) : (
              <Text style={[styles.number, {marginTop: -moderateScale(10)}]}>
                00
              </Text>
            )}
          </View>
        </View>
        {profileSettings?.waitListDetail?.assignedInvitedByBenefitAmount > 0 ? (
          <>
            <Text
              style={[
                styless.regularBold,
                styless.selfAlign,
                {color: theme.colors.surface, marginTop: -moderateScale(20)},
              ]}>
              {t('YOU_HV_EARNED')} {currency}{' '}
              {profileSettings?.waitListDetail?.assignedInvitedByBenefitAmount}{' '}
              {t('THROUGH_REF')}
            </Text>
            <Text
              style={[
                styless.smallTabText,
                {color: theme.colors.surface, textAlign: 'center'},
              ]}>
              ({t('EACH_SUCCESS_GIVE')} {currency} 100 {t('TO_BOTH_USER')})
            </Text>

            <Text
              style={[
                styless.smallTabText,
                {color: theme.colors.surface, textAlign: 'center'},
              ]}>
              {t('REMAINING_BALANCE')} {currency}{' '}
              {profileSettings?.waitListDetail?.remainingInvitedByBenefitAmount}
            </Text>
          </>
        ) : null}

        {/*   
        <View>
          {data.map(item => (
            <View
              key={item?.id}
              style={[
                styles.box,
                {
                  backgroundColor:
                    profileSettings?.waitListDetail?.totalInvitedUsers >=
                      item?.count &&
                    profileSettings?.waitListDetail?.totalInvitedUsers <=
                      item?.maxCount
                      ? '#ECE5FC'
                      : theme.colors.surface,
                },
              ]}>
              <Text
                style={[
                  styles.name,
                  {
                    fontFamily:
                      profileSettings?.waitListDetail?.totalInvitedUsers >=
                        item?.count &&
                      profileSettings?.waitListDetail?.totalInvitedUsers <=
                        item?.maxCount
                        ? theme.fonts.semiBold
                        : theme.fonts.regular,
                    color:
                      profileSettings?.waitListDetail?.totalInvitedUsers >=
                        item?.count &&
                      profileSettings?.waitListDetail?.totalInvitedUsers <=
                        item?.maxCount
                        ? '#4513BB'
                        : theme.colors.darkText,
                    paddingHorizontal: moderateScale(15),
                  },
                ]}>
                {item.name}
              </Text>
              <Text
                style={[
                  styles.invite,
                  {
                    color:
                      profileSettings?.waitListDetail?.totalInvitedUsers >=
                        item?.count &&
                      profileSettings?.waitListDetail?.totalInvitedUsers <=
                        item?.maxCount
                        ? '#4513BB'
                        : '#6B6F80',
                    fontFamily:
                      profileSettings?.waitListDetail?.totalInvitedUsers >=
                        item?.count &&
                      profileSettings?.waitListDetail?.totalInvitedUsers <=
                        item?.maxCount
                        ? theme.fonts.semiBold
                        : theme.fonts.regular,
                  },
                ]}>
                {item?.invite}
              </Text>
            </View>
          ))}
        </View> */}
      </LinearGradient>
      {Platform.OS === 'windows' ? null : (
        <View style={styles.secondview}>
          <TouchableOpacity
            onPress={() => {
              sharing();
              // Alert.alert('aa');
            }}
            style={styles.button}>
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
        </View>
      )}
    </View>
  );
};

export default InviteLink;

const styles = StyleSheet.create({
  mainview: {
    flex: 1,
    backgroundColor: '#1D0B46',
  },
  firstview: {
    flex: 85,
    // backgroundColor: theme.colors.primary,
    // alignItems: 'center',
  },
  secondview: {
    flex: 15,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    backgroundColor: 'white',
    paddingHorizontal: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },

  arrow: {
    margin: moderateScale(20),
  },

  tutorLogo: {
    width: moderateScale(250),
    height: moderateScale(250),
    marginTop:
      Platform.OS == 'windows' ? moderateScale(-130) : moderateScale(-85),
    resizeMode: 'contain',
    alignSelf: 'center',
  },

  textView: {
    marginTop: moderateScale(-55),
  },

  wait: {
    fontSize: theme.fontSizes.large,
    color: theme.colors.surface,
    fontFamily: theme.fonts.semiBold,
    textAlign: 'center',
  },

  number: {
    fontSize: moderateScale(70),
    color: theme.colors.surface,
    fontFamily: theme.fonts.bold,
  },

  invitedNumber: {
    color: theme.colors.darkText,
    fontSize: moderateScale(50),
    fontFamily: theme.fonts.bold,
    textAlign: 'center',
  },

  people: {
    fontSize: theme.fontSizes.regular,
    fontFamily: theme.fonts.regular,
    color: theme.colors.greyText,
    marginTop: moderateScale(-15),
    textAlign: 'center',
  },

  sooner: {
    textAlign: 'center',
    fontSize: moderateScale(30),
    color: theme.colors.darkText,
    fontFamily: theme.fonts.bold,
    marginTop: moderateScale(10),
  },

  inviteView: {
    marginVertical: moderateScale(10),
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
    paddingBottom: moderateScale(11),
    paddingHorizontal: moderateScale(15),
    borderRadius: moderateScale(5),
    marginTop: moderateScale(5),
    width: '90%',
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
    paddingBottom: moderateScale(6),
    borderRadius: moderateScale(5),
    marginTop: moderateScale(20),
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

  box: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'white',
    marginTop: moderateScale(10),
    marginHorizontal: moderateScale(20),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(10),
    borderRadius: moderateScale(7),
  },
  name: {
    textAlign: 'center',
    color: '#191919',
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.medium,
  },
});
