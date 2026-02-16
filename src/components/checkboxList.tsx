import React, { useMemo, useState } from 'react';
import { Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import styles from '../GlobalStyles';
import Icon from './Icon';
import { moderateScale } from 'react-native-size-matters';
import theme from '../config/theme';
import images from '../config/images';
import { useTranslation } from 'react-i18next';
import i18next from 'i18next';

type Props = {
    data: any[];
    onSelect: (selectedList: any[]) => void;
    selected: any[];
    search?: boolean;
    title?: string;
    onSearchChange?: (text: string) => void;
    categoryStyle?: any;
};


const CheckBoxList = ({
    data,
    selected = [],
    onSearchChange,
    title,
    search,
    onSelect,
    categoryStyle,
}: Props) => {
    const { t } = useTranslation();
    const langDir = i18next?.dir();
    const [searchText, setSearchText] = useState('');

    const filteredData = useMemo(() => {
        if (!searchText) return data;
        const lowerSearch = searchText.toLowerCase();
        return data.filter(item =>
            (item?.name || '').toLowerCase().includes(lowerSearch)
        );
    }, [searchText, data]);

    const isSelected = (item: any) => {
        return selected.some(sel => sel?.id === item?.id);
    };

    const isAllSelected = () => {
        const allExceptAll = data.filter(item => item?.id !== 0);
        return allExceptAll.every(item =>
            selected.some(sel => sel?.id === item?.id)
        );
    };

    const toggleSelection = (item: any) => {
        if (item?.id === 0) {
            // Select or Deselect All
            const allItems = data.filter(i => i?.id !== 0);
            console.log(allItems, 'akll')
            onSelect(isAllSelected() ? [] : allItems);
        } else {
            const alreadySelected = isSelected(item);
            let updatedList;

            if (alreadySelected) {
                updatedList = selected.filter(sel => sel?.id !== item?.id);
            } else {
                updatedList = [...selected, item];
            }

            // If All Selected After This, include All Products
            const allExceptAll = data.filter(d => d?.id !== 0);
            const nowAllSelected = allExceptAll.every(it =>
                updatedList.some(sel => sel?.id === it?.id)
            );

            if (nowAllSelected) {
                onSelect(allExceptAll);
            } else {
                onSelect(updatedList);
            }
        }
    };

    return (
        <View>
            {title && (
                <Text style={[styles.heading2, styles.marginBS, { alignSelf: 'center' }]}>
                    {title}
                </Text>
            )}

            {search && (
                <View style={[styles.row, styles.paddingHS, styles.marginVM, styles.inputContainer]}>
                    <Icon
                        name="search"
                        size={moderateScale(20)}
                        color={theme.colors.greyText}
                        type="Ionicons"
                    />
                    <TextInput
                        value={searchText}
                        onChangeText={text => {
                            setSearchText(text);
                            onSearchChange?.(text);
                        }}
                        placeholder={t('SEARCH')}
                        placeholderTextColor={theme.colors.text}
                        style={[styles.text, { paddingLeft: moderateScale(10), width: '100%' }]}
                    />
                </View>
            )}

            {filteredData.map((item, index) => {
                const selectedStatus =
                    item?.id === 0 ? isAllSelected() : isSelected(item);

                return (
                    <TouchableOpacity
                        onPress={() => toggleSelection(item)}
                        key={index}
                        style={[
                            categoryStyle,
                            styles.greyBorder,
                            styles.paddingVM,
                            styles.marginBS,
                            styles.row,
                            styles.paddingHM,
                            styles.justifyBetween,
                            { alignItems: 'center' },
                            langDir === 'rtl' ? { justifyContent: 'flex-end' } : null,
                        ]}>
                        <View style={[styles.row, styles.centerAlign]}>
                            {/* ✅ CHECKBOX */}
                            <TouchableOpacity
                                onPress={() => toggleSelection(item)}
                                style={{
                                    width: moderateScale(18),
                                    height: moderateScale(18),
                                    borderRadius: moderateScale(3),
                                    borderWidth: 1,
                                    borderColor: selectedStatus ? theme.colors.primary : theme.colors.inputText,
                                    backgroundColor: selectedStatus ? theme.colors.primary : 'transparent',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    marginRight: moderateScale(10),
                                }}>
                                {selectedStatus && (
                                    <Icon name="check" size={moderateScale(14)} color={theme.colors.surface} />
                                )}
                            </TouchableOpacity>

                            <Text style={styles.regularBold}>
                                {item?.name}
                            </Text>
                        </View>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

export default CheckBoxList;
