import React from 'react';
import {useTranslation} from 'react-i18next';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import images from '../../../config/images';
import theme from '../../../config/theme';
import {navigationRef} from '../../../navigation';
import {setPrinterType} from '../../../store/Orders';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import Wrapper from '../../../components/wrapper';

const Printer = ({navigation, route}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const printerType = useAppSelector(state => state.Orders.printerType);

  const handleSelectPrinter = type => {
    dispatch(setPrinterType(type));
  };

  const printerOptions = [
    {
      id: 'desktop',
      title: t('DESKTOP_PRINTER'),
      image: images.images.printer7,
    },
    {
      id: 'thermal_3',
      title: t('THERMAL_PRINTER'),
      image: images.images.printer5,
    },
  ];

  const renderPrinterItem = ({item}) => (
    <TouchableOpacity
      onPress={() => handleSelectPrinter(item.id)}
      style={[
        styless.printer,
        styles.centerAlign,
        styles.justifyBetween,
        printerType === item.id && {
          borderWidth: 1,
          borderColor: theme.colors.primary,
          backgroundColor: theme.colors.secondary,
        },
        item.id === 'thermal_3' && styles.marginTL,
      ]}>
      <View style={[styles.row, styles.centerAlign]}>
        <Image source={item.image} style={styles.desktopImg} />
        <Text style={[styles.regularBold]}>{item.title}</Text>
      </View>

      {printerType === item.id && (
        <View style={styles.marginRM}>
          <FontAwesome
            name={'check'}
            color={theme.colors.green}
            size={moderateScale(20)}
          />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <Wrapper>
      <BackButton
        title={t('PRINTER')}
        onPress={() => {
          navigationRef.goBack();
        }}
      />

      <FlatList
        data={printerOptions}
        keyExtractor={item => item.id}
        renderItem={renderPrinterItem}
        contentContainerStyle={{paddingBottom: moderateScale(20)}}
      />
    </Wrapper>
  );
};

export default Printer;

const styless = StyleSheet.create({
  printer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: moderateScale(5),
    borderRadius: moderateScale(5),
  },
});
