import React from 'react';
import {Image, View} from 'react-native';
import images from '../config/images';
import styles from '../GlobalStyles';
import CameraOpt from './CamerOptions';
import {moderateScale} from 'react-native-size-matters';
import {ImgBack} from '../assets/svgs';
type Props = {
  setImage: (data: any) => void;
  image: any;
};

const ImgUploadOptions = ({setImage, image}: Props) => {
  return (
    <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
      <View style={[styles.productImg2, styles.centerAlign]}>
        {image?.uri ? (
          <Image
            source={{uri: image?.uri}}
            style={{
              width: '100%',
              height: '100%',
            }}
            resizeMode="stretch"
          />
        ) : (
          <ImgBack width={moderateScale(50)} height={moderateScale(50)} />
        )}
      </View>
      <CameraOpt setImage={setImage} />
    </View>
  );
};

export default ImgUploadOptions;
