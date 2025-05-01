import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import {Image, Text, View} from 'react-native';
import Button from '../../components/Button';
import Wrapper from '../../components/wrapper';
import images from '../../config/images';
import styles from '../../GlobalStyles';
import {useAppDispatch} from '../../store/hooks';
import {setStartedAlready} from '../../store/onBoarding';

const GetStarted = ({navigation}) => {
  const dispatch = useAppDispatch();
  const handlePress = async () => {
    await AsyncStorage.setItem('opened', 'true');
    dispatch(setStartedAlready(true));
    navigation.navigate('SignIn');
  };

  return (
    <Wrapper style={{height: '100%'}}>
      <View style={[styles.fullWidthHeight, {justifyContent: 'center'}]}>
        <View style={[styles.imgView, styles.marginVM, styles.centerAlign]}>
          <Image
            source={images?.images?.getstarted}
            style={styles.img}
            resizeMode="contain"
          />
        </View>
        <View style={styles.justifyStart}>
          <Text style={styles.heading3}>
            Maximize Efficiency and Drive Business Growth
          </Text>

          <Text style={[styles.text, styles.marginVS]}>
            Our POS Application offers a comprehensive suite of features that
            streamline your operations and empower you to take controls
          </Text>
        </View>

        <Button
          title="Get Started"
          onPress={handlePress}
          style={styles.marginTXL}
        />
      </View>
    </Wrapper>
  );
};

export default GetStarted;
