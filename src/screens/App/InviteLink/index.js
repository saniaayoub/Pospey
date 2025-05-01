import React, {useEffect} from 'react';
import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';

import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Share from 'react-native-share';
import Icon from '../../../components/Icon';
import images from '../../../config/images';
import theme from '../../../config/theme';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {getProfile} from '../../../store/onBoarding';
const InviteLink = () => {
  const navigation = useNavigation();

  const {userData, profileSettings} = useAppSelector(state => state.onBoarding);
  const dispatch = useAppDispatch();
  console.log('User Dataaa==>>>', userData);
  const getData = () => {
    dispatch(getProfile());
  };
  useEffect(() => {
    getData();
  }, []);
  const sharing = () => {
    console.log('first');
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
          <Text style={styles.wait}>Invite your network today!</Text>
          <Text
            style={[
              styles.wait,
              {
                fontSize: theme.fontSizes.medium,
                textAlign: 'center',
                marginTop: verticalScale(5),
              },
            ]}>
            people invited
          </Text>
          <Text style={styles.number}>
            {' '}
            {profileSettings?.waitListDetail?.totalInvitedUsers.length > 9
              ? profileSettings?.waitListDetail?.totalInvitedUsers
              : `0${profileSettings?.waitListDetail?.totalInvitedUsers}`}
          </Text>
        </View>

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
        </View>
      </LinearGradient>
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
    paddingHorizontal: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },

  arrow: {
    margin: moderateScale(20),
  },

  tutorLogo: {
    width: moderateScale(250),
    height: moderateScale(250),
    marginTop: verticalScale(-85),
    resizeMode: 'contain',
    alignSelf: 'center',
  },

  textView: {
    marginTop: verticalScale(-45),
  },

  wait: {
    fontSize: theme.fontSizes.large,
    color: theme.colors.surface,
    fontFamily: theme.fonts.semiBold,
    textAlign: 'center',
    // marginTop:verticalScale(-30)
  },

  number: {
    fontSize: moderateScale(70),
    color: theme.colors.surface,
    fontFamily: theme.fonts.bold,
    marginTop: verticalScale(-20),
    textAlign: 'center',
    // marginBottom: verticalScale(-10)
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

  box: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'white',
    marginTop: verticalScale(10),
    marginHorizontal: scale(20),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(7),
  },
  name: {
    textAlign: 'center',
    color: '#191919',
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.medium,
  },
});
