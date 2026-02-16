import React, {useEffect, useState} from 'react';
import BackButton from '../../../components/BackButton';
import Input from '../../../components/Input';
import {API_KEY} from '../../../config/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useTranslation} from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import Button from '../../../components/Button';
import ImgUploadOptions from '../../../components/ImgUploadOptions';
import theme from '../../../config/theme';
import {navigationRef} from '../../../navigation';

const cx = 'f02650e2403914171';

const UploadImage = ({navigation, route}) => {
  const [image, setImage] = useState({uri: ''});
  const [imageData, setImageData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const {productImage, prodName} = route.params;

  const {t} = useTranslation();

  useEffect(() => {
    image?.uri && saveImage();
  }, [image]);

  const renderItem = ({item}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setImage({uri: item?.image});
        }}
        style={{
          padding: moderateScale(5),
          borderRadius: moderateScale(5),
          borderWidth: 1,
          borderColor: theme.colors.border,
          width: '30%',
          alignItems: 'center',
          marginRight: scale(10),
          marginBottom: verticalScale(10),
        }}>
        <Image
          source={{uri: item?.image}}
          style={{height: moderateScale(65), width: moderateScale(70)}}
          resizeMode="stretch"
        />
        {/* <Text
          style={{
            color: '#3E414C',
            fontSize: moderateScale(12),
            fontFamily: theme.fonts.medium,
          }}>
          {item?.title}
        </Text> */}
      </TouchableOpacity>
    );
  };

  const fetchImages = async () => {
    const response = await fetch(
      `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(
        query,
      )}&searchType=image&imgSize=large&filter=1&key=${API_KEY}&cx=${cx}`,
    );
    const data = await response.json();

    const dataArr = data?.items
      ? data?.items.map((item, index) => {
          const imageSrc = item?.link
            ? item?.link
            : item?.image
            ? item?.image?.thumbnailLink
            : null;

          return {
            id: index + 1,
            title: item.title,
            image: imageSrc,
          };
        })
      : [];

    setImageData(dataArr ?? []);
  };

  const saveImage = async () => {
    route?.params?.onSaveImage(image, route?.params?.data);
    if (Platform.OS == 'windows') {
      await AsyncStorage.setItem(
        'form',
        JSON.stringify({...route?.params?.data, image: image?.uri}),
      );
    }

    navigation.goBack();
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.surface,
        paddingHorizontal: moderateScale(20),
      }}>
      <BackButton
        title={t('UPLOAD_IMAGE')}
        onPress={() => {
          navigationRef.goBack();
        }}
        style={styles.marginBS}
      />
      {prodName ? (
        <Text style={[styles.heading2, styles.marginBS]}>{prodName}</Text>
      ) : null}

      <ImgUploadOptions
        setImage={setImage}
        image={image.uri ? image : {uri: productImage}}
      />
      {showSearch ? (
        <Input
          zIndex={10}
          label={t('SEARCH_INTERNET')}
          placeholder={t('SEARCH')}
          leftIcon="search"
          onChangeText={text => setQuery(text)}
          onSubmitEditing={fetchImages}
          labelValue={query}
          setFocus={true}
        />
      ) : (
        <Button
          title={t('SEARCH_ON_INTERNET')}
          leftIcon="search"
          iconColor={theme.colors.primary}
          onPress={() => {
            setShowSearch(true);
          }}
          style={[styles.whiteBtn]}
          textStyle={styles.normalSmall}
        />
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#0000ff"
          style={{marginTop: verticalScale(20)}}
        />
      ) : (
        <FlatList
          data={imageData}
          renderItem={renderItem}
          keyboardShouldPersistTaps={'handled'}
          keyExtractor={(elem, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          numColumns={3}
          style={{marginTop: verticalScale(10)}}
        />
      )}
    </View>
  );
};

export default UploadImage;
