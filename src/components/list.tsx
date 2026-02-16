import i18next from 'i18next';
import React, {useMemo, useState, useEffect} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Image,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import images from '../config/images';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';
import Checkbox from './CheckBox';
import {OnlineSvg, RiderSvg} from '../assets/svgs';

type Props = {
  data: any;
  onSelect: (unit: any) => void;
  selected: any;
  search?: boolean;
  title?: string;
  onSearchChange?: any;
  categoryStyle?: any;
  checkbox?: any;
  checkedItem?: any;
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
        <Image
          source={images?.images?.customer}
          style={{width: moderateScale(40), height: moderateScale(40)}}
        />
        {/* <Customerimg width={moderateScale(50)} height={moderateScale(50)} /> */}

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

const List = ({
  data,
  selected,
  onSearchChange,
  title,
  search,
  onSelect,
  categoryStyle,
  checkbox = false,
  checkedItem,
}: Props) => {
  const {t} = useTranslation();
  const langDir = i18next?.dir();
  const [searchText, setSearchText] = useState('');
  const [checkedIndex, setCheckedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!checkedItem) {
      setCheckedIndex(null);
      return;
    }

    const idx = data?.findIndex((d: any) => {
      if (d == null) return false;
      if (d?.id !== undefined && checkedItem?.id !== undefined) {
        return d.id === checkedItem.id;
      }
      return d.name === checkedItem.name;
    });

    setCheckedIndex(idx >= 0 ? idx : null);
  }, [checkedItem, data]);

  // Filter logic
  const filteredData = useMemo(() => {
    if (!searchText) return data;

    const lowerSearch = searchText.toLowerCase();
    return data.filter(item =>
      (
        item?.name ||
        item?.languageName ||
        item?.shopType ||
        item?.currencyShortName ||
        item?.subject ||
        ''
      )
        .toLowerCase()
        .includes(lowerSearch),
    );
  }, [searchText, data]);
  return (
    <View style={{zIndex: 1000}}>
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
            value={searchText}
            onChangeText={text => {
              setSearchText(text);
              if (onSearchChange) onSearchChange(text); // Optional callback
            }}
            placeholder={t('SEARCH')}
            placeholderTextColor={theme.colors.text}
            style={[
              styles.text,
              {paddingLeft: moderateScale(10), width: '100%'},
            ]}
          />
        </View>
      ) : null}

      {filteredData?.map((item: any, index: any) => {
        if (item?.name === t('ADD_TO_NEW_BILL')) {
          return (
            <View key={index}>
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
            onPress={() => {
              onSelect(item);
              setCheckedIndex(index);
            }}
            key={index}
            style={[
              categoryStyle,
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
              {checkbox && (
                <View>
                  <Checkbox
                    toggleCheckBox={checkedIndex === index}
                    setToggleCheckBox={(check: boolean) => {
                      setCheckedIndex(check ? index : null);
                      if (check) onSelect(item);
                    }}
                    mv={0}
                    style={{marginTop: 0, marginBottom: 0}}
                  />
                </View>
              )}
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
                item?.icon === 'foodpanda' ? (
                  <RiderSvg
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : item?.icon === 'Online' ? (
                  <OnlineSvg
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : (
                  <Icon
                    name={item?.icon}
                    size={moderateScale(22)}
                    color={theme.colors.primary}
                    type={item?.type ? item?.type : 'MaterialCommunityIcons'}
                  />
                )
              ) : null}

              <Text
                style={[
                  categoryStyle ? styles.smallTabText : styles.regularBold,
                ]}>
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
                {langDir === 'rtl' && item?.icon ? '   ' : ''}
              </Text>

              {langDir === 'rtl' && item?.icon ? (
                item?.icon === 'foodpanda' ? (
                  <RiderSvg
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : item?.icon === 'Online' ? (
                  <OnlineSvg
                    width={moderateScale(24)}
                    height={moderateScale(24)}
                  />
                ) : (
                  <Icon
                    name={item?.icon}
                    size={moderateScale(22)}
                    color={theme.colors.primary}
                    type={item?.type ? item?.type : 'MaterialCommunityIcons'}
                  />
                )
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
