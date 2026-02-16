import React, {useEffect, useState} from 'react';
import BackButton from '../../../components/BackButton';
import ImgUploadOptions from '../../../components/ImgUploadOptions';
import Input from '../../../components/Input';
import Wrapper from '../../../components/wrapper';
import {API_KEY, navigate} from '../../../config/constants';

import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import theme from '../../../config/theme';
import {useTranslation} from 'react-i18next';
import {navigationRef} from '../../../navigation';
import styles from '../../../GlobalStyles';

const cx = 'f02650e2403914171';

const UploadImage = ({navigation, route}) => {
  const [image, setImage] = useState({uri: ''});
  const [imageData, setImageData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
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

  const saveImage = () => {
    route?.params?.onSaveImage(image);
    navigationRef.goBack();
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

      <Input
        zIndex={10}
        label={t('SEARCH_INTERNET')}
        placeholder={t('SEARCH')}
        leftIcon="search"
        onChangeText={text => setQuery(text)}
        onSubmitEditing={fetchImages}
        labelValue={query}
      />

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
