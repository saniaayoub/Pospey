import LottieView from 'lottie-react-native';
import React, {useEffect, useState} from 'react';
import {View} from 'react-native';
import theme from '../../config/theme';
import {useAppSelector} from '../../store/hooks';

export default function Animation() {
  const accessToken = useAppSelector(state => state.onBoarding.accessToken);

  const [leftColor, setLeftColor] = useState(theme.colors.surface);
  const [rightColor, setRightColor] = useState(theme.colors.surface);

  useEffect(() => {
    setTimeout(() => {
      // if(accessToken){
      //   navigationRef.navigate('HomeTabs');
      // }
      // else{
      //   navigationRef.navigate('AuthStack');
      // }
    }, 2000);

    setTimeout(() => {
      setRightColor(theme.colors.surface);
    }, 600);

    setTimeout(() => {
      setRightColor(theme.colors.surface);
    }, 1000);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        backgroundColor: theme.colors.surface,
      }}>
      <LottieView
        style={{
          width: '100%',
          flex: 1,
          zIndex: 1000,
          position: 'absolute',
          height: '100%',
        }}
        resizeMode="cover"
        source={require('../../assets/json/animation.json')}
        autoPlay
        loop={false}
      />
      <View
        style={{
          width: '50%',
          height: '100%',
          backgroundColor: leftColor,
        }}></View>
      <View
        style={{
          width: '50%',
          height: '100%',
          backgroundColor: rightColor,
        }}></View>
    </View>
  );
}
