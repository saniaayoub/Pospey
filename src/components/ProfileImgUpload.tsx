import React, {useState} from 'react';
import {Image, Platform, TouchableOpacity, View} from 'react-native';
import images from '../config/images';
import styles from '../GlobalStyles';
import CameraOpt from './CamerOptions';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import {ImgBack} from '../assets/svgs';
import Icon from './Icon';
import theme from '../config/theme';

type Props = {
  setImage: (data: any) => void;
  image: any;
};

const ProfileImageUpload = ({setImage, image}: Props) => {
  const [show, setShow] = useState(false);

  const toggle = () => {
    setShow(!show);
  };

  return (
    <View style={[styles.centerAlign]}>
      <TouchableOpacity
        onPress={toggle}
        style={[
          styles.productImg,
          Platform.OS === 'windows' && {borderRadius: 0},
          styles.selfAlign,
          styles.centerAlign,
        ]}>
        {image?.uri ? (
          <Image
            source={image?.uri ? {uri: image?.uri} : images.images.kurleez}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: moderateScale(10),
            }}
            resizeMode="cover"
          />
        ) : (
          <ImgBack width={moderateScale(50)} height={moderateScale(50)} />
        )}

        {/* {image?.uri ? null : ( */}
        <View style={[styles.roundBtn, styles.absBtn, styles.centerAlign]}>
          <Icon
            name={'upload'}
            type="AntDesign"
            color={theme.colors.surface}
            size={moderateScale(18)}
          />
        </View>
        {/* )} */}
      </TouchableOpacity>

      {show ? (
        <View style={{marginTop: verticalScale(20)}}>
          <CameraOpt
            setImage={img => {
              setImage(img);
              setShow(false);
            }}
          />
        </View>
      ) : null}
    </View>
  );
};

export default ProfileImageUpload;
