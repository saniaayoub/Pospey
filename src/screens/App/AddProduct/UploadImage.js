import React, {useEffect, useState} from 'react';
import BackButton from '../../../components/BackButton';
import ImgUploadOtions from '../../../components/ImgUploadOtions';
import Input from '../../../components/Input';
import Wrapper from '../../../components/wrapper';
import {navigate} from '../../../config/constants';
import {API_KEY} from '@env';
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

const Units = ['Piece', 'Kg (Kilogram)', 'Litre'];

const cx = 'f02650e2403914171';

const imageData = [
  {
    id: 1,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 2,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 3,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 4,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 5,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 6,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 7,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 8,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 9,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 10,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 11,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 12,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 13,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 14,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 15,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 16,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 17,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 18,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 19,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 20,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 21,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 22,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 23,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
  {
    id: 24,
    title: 'Karleez',
    image: require('../../../assets/images/Kurleez.png'),
  },
];

const UploadImage = ({navigation, route}) => {
  const [image, setImage] = useState({uri: ''});
  const [imageData, setImageData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  const {productImage} = route.params;

  console.log('My Imageeeeeeeee', productImage);

  const {t} = useTranslation();

  useEffect(() => {
    console.log('ggg', image);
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
      )}&searchType=image&key=${API_KEY}&cx=${cx}`,
    );
    const data = await response.json();

    console.log(data, data?.items, 'testimg faf');
    const dataArr = data?.items
      ? data?.items.map((item, index) => {
          const imageSrc = item?.image ? item?.image?.thumbnailLink : null;

          return {
            id: index + 1,
            title: item.title,
            image: imageSrc,
          };
        })
      : [];

    console.log(dataArr);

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
      />

      <ImgUploadOtions
        setImage={setImage}
        image={image.uri ? image : {uri: productImage}}
      />

      <Input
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
