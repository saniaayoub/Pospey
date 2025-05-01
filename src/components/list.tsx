import React from 'react';
import {Image, Text, TextInput, TouchableOpacity, View} from 'react-native';
import styles from '../GlobalStyles';
import Icon from './Icon';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import images from '../config/images';
import Customerimg from '../assets/images/customer.svg';
import {useTranslation} from 'react-i18next';
import i18next from 'i18next';

type Props = {
  data: any;
  onSelect: (unit: any) => void;
  selected: any;
  search?: boolean;
  title?: string;
};

const AddButton = ({text, onPress}: any) => {
  return (
    <>
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.greyBorder,
          styles.marginTM,
          styles.row,
          styles.marginBS,
          styles.paddingVXS,
        ]}>
        <Customerimg width={moderateScale(50)} height={moderateScale(50)} />

        <View style={[styles.flexColumn, {justifyContent: 'center'}]}>
          <Text
            style={[
              styles.regularBold,
              styles.marginLS,
              {color: theme.colors.darkText},
            ]}>
            {text}
          </Text>
        </View>
      </TouchableOpacity>
    </>
  );
};

const List = ({data, selected, title, search, onSelect}: Props) => {
  const {t} = useTranslation();
  const langDir = i18next?.dir();
  return (
    <View>
      {title ? (
        <Text style={[styles.heading2, styles.marginBS, {alignSelf: 'center'}]}>
          {title}
        </Text>
      ) : null}

      {search ? (
        <View
          style={[
            styles.row,
            styles.paddingHS,
            styles.marginVM,
            styles.inputContainer,
          ]}>
          <Icon
            name="search"
            size={moderateScale(20)}
            color={theme.colors.greyText}
            type={'Ionicons'}
          />
          <TextInput
            // onChangeText={onSearch}
            placeholder={t('SEARCH')}
            style={[
              styles.text,
              {paddingLeft: moderateScale(10), width: '100%'},
            ]}
          />
        </View>
      ) : null}

      {data?.map((item: any, index: any) => {
        if (item?.name === t('ADD_TO_NEW_BILL')) {
          return (
            <View>
              <AddButton text={item?.name} onPress={() => onSelect(item)} />
              {data?.length > 1 && (
                <View
                  style={[
                    styles.flexColumn,
                    {marginBottom: moderateScale(10), justifyContent: 'center'},
                  ]}>
                  <Text
                    style={[
                      styles.regularBold,
                      {color: theme.colors.darkText},
                    ]}>
                    {t(`OTHER_BILLS`)}
                  </Text>
                </View>
              )}
            </View>
          );
        }

        return (
          <TouchableOpacity
            onPress={() => onSelect(item)}
            key={index}
            style={[
              styles.greyBorder,
              styles.paddingVM,
              styles.marginBS,
              styles.row,
              item?.languageName &&
                selected === item?.languageName &&
                styles.borderContainer,
              item?.currencyShortName &&
                selected === item &&
                styles.borderContainer,
              selected?.name &&
                selected?.name === item?.name &&
                styles.borderContainer,
              styles.paddingHM,
              styles.justifyBetween,
              {alignItems: 'center'},
              langDir === 'rtl' &&
              item?.languageName == null &&
              item?.shopType == null &&
              item?.currencyShortName == null
                ? {justifyContent: 'flex-end'}
                : null,
            ]}>
            <View style={[styles.row, styles.centerAlign]}>
              {item?.languageName ? (
                item?.languageName === 'English' ? (
                  <Image
                    source={images.images.usflag}
                    style={{
                      marginRight: moderateScale(15),
                      width: moderateScale(24),
                      height: moderateScale(18),
                    }}
                  />
                ) : (
                  <Image
                    source={images.images.pakflag}
                    style={{
                      marginRight: moderateScale(15),
                      width: moderateScale(24),
                      height: moderateScale(18),
                    }}
                  />
                )
              ) : null}

              {item?.currencyShortName ? (
                item?.currencyShortName?.trim() === 'USD' ? (
                  <Image
                    source={images.images.usflag}
                    style={{
                      marginRight: moderateScale(15),
                      width: moderateScale(24),
                      height: moderateScale(18),
                    }}
                  />
                ) : (
                  <Image
                    source={images.images.pakflag}
                    style={{
                      marginRight: moderateScale(15),
                      width: moderateScale(24),
                      height: moderateScale(18),
                    }}
                  />
                )
              ) : null}

              {langDir === 'ltr' && item?.icon ? (
                <Icon
                  name={item?.icon}
                  size={moderateScale(22)}
                  color={theme.colors.primary}
                  type={item?.type ? item?.type : 'MaterialCommunityIcons'}
                />
              ) : null}

              <Text style={[styles.regularBold]}>
                {item?.icon ? '    ' : ''}
                {item?.languageName
                  ? item?.languageName
                  : item?.shopType
                  ? item?.shopType
                  : item?.name
                  ? item?.name
                  : item?.currencyShortName
                  ? item?.currencyShortName
                  : item?.subject}
              </Text>

              {langDir === 'rtl' && item?.icon ? (
                <Icon
                  name={item?.icon}
                  size={moderateScale(22)}
                  color={theme.colors.primary}
                  type={item?.type ? item?.type : 'MaterialCommunityIcons'}
                />
              ) : null}
            </View>
            {item?.rightText && (
              <Text style={[styles.regularBold]}>{item?.rightText}</Text>
            )}

            {item?.currencySymbol && (
              <Text style={[styles.regularBold]}>
                {item?.currencySymbol?.trim()}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default List;
