import React from 'react';
import {Alert, Image, Platform, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import {ImgBack} from '../assets/svgs';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';
import {height, width} from '../config/constants';

type Props = {
  onPress: () => void;
  image: string;
  style?: object;
  hideUploadIcon?: boolean;
  smallSize?: boolean;
};

const ImgUpload = ({
  onPress,
  smallSize,
  image,
  style,
  hideUploadIcon = false,
}: Props) => {
  return (
    <TouchableOpacity
      disabled={hideUploadIcon}
      onPress={onPress}
      style={[
        styles.productImg,
        styles.selfAlign,
        styles.centerAlign,
        Platform.OS == 'windows' && {overflow: 'visible', borderRadius: 0},
        smallSize && {width: moderateScale(86), height: moderateScale(86)},
      ]}>
      {image ? (
        <View
          style={[
            styles.productImg,
            styles.selfAlign,
            styles.centerAlign,
            smallSize && {width: moderateScale(86), height: moderateScale(86)},
          ]}>
          <Image
            source={{uri: image}}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: moderateScale(20),
            }}
            resizeMode="stretch"
          />
        </View>
      ) : (
        <ImgBack width={moderateScale(40)} height={moderateScale(38)} />
      )}
      {hideUploadIcon ? null : (
        <View
          style={[
            styles.roundBtn,
            styles.absBtn,
            styles.centerAlign,
            smallSize && styles.roundBtn2,
          ]}>
          <Icon
            name={'upload'}
            type="AntDesign"
            color={theme.colors.surface}
            size={smallSize ? moderateScale(14) : moderateScale(18)}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ImgUpload;
