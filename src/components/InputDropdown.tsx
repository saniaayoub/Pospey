import React, { useEffect, useState } from 'react';
import {
    Text,
    TouchableOpacity,
    Image,
    View,
    FlatList,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { useTranslation } from 'react-i18next';
import styles from '../GlobalStyles';
import theme from '../config/theme';
import { width } from '../config/constants';
import Icon from './Icon';
import Input from './Input';

type CustomProps = {
    imageLeft?: any;
    value?: string;
    placeholder: string;
    onSelect?: (value: string) => void;
    customStyle?: object;
    error?: string;
    label?: string;
    required?: boolean;
    disableFlag?: boolean;
    disableType?: boolean;
    rightIcon?: boolean;
    deleteFunc?: () => void;
    border?: string;
    bottomList?: boolean;
    overFlow?: boolean;
    initialValue?: string;
    list?: any[];
    onChangeText?: (text: string) => void;
    input?: boolean;
    length?: number;
    listStyle?: any;
};

const InputDropDown = ({
    imageLeft,
    value = '',
    placeholder,
    customStyle,
    error,
    label,
    required,
    onSelect,
    disableType,
    disableFlag,
    deleteFunc,
    rightIcon,
    border,
    bottomList,
    overFlow,
    initialValue,
    list = [],
    onChangeText,
    input,
    length,
    listStyle,
}: CustomProps) => {
    const { t } = useTranslation();

    const [close, setClose] = useState(true);
    const [filtered, setFiltered] = useState(Array.isArray(list) ? list : []);

    // ✅ Update filtered list safely
    useEffect(() => {
        if (!Array.isArray(list)) {
            setFiltered([]);
            return;
        }

        if (!value || value.trim() === '') {
            setFiltered(list);
        } else {
            const temp = list.filter(item =>
                (item?.value || '')
                    .toString()
                    .toLowerCase()
                    .includes(value.toLowerCase())
            );
            setFiltered(temp);
        }
    }, [value, list]);

    return (
        <TouchableOpacity
            disabled={disableType}
            onPress={() => {
                setClose(prev => !prev);
                setFiltered(Array.isArray(list) ? list : []);
            }}
            style={[customStyle, { position: 'relative' }, styles.marginVS]}
            activeOpacity={1}>

            {/* Label Section */}
            {label ? (
                <View
                    style={[
                        styles.row,
                        styles.centerAlign,
                        styles.justifyBetween,
                        styles.marginBXS,
                    ]}>
                    <View style={[styles.row]}>
                        <Text style={styles.regularBold}>{label}</Text>
                        {required ? (
                            <Text style={[styles.regularBold, { color: theme.colors.danger }]}>
                                {' *'}
                            </Text>
                        ) : null}
                    </View>
                </View>
            ) : null}

            {/* Input Field */}
            <View
                style={[
                    styles.inputContainer,
                    { height: moderateScale(45) },
                    styles.paddingHM,
                    {
                        backgroundColor: border
                            ? theme.colors.surface
                            : theme.colors.inputBack,
                        borderColor: border ? theme.colors.border : theme.colors.inputBack,
                        borderWidth: border ? 1 : 0,
                    },
                ]}>
                {imageLeft ? (
                    <View
                        style={[
                            {
                                width: moderateScale(24),
                                height: moderateScale(18),
                            },
                        ]}>
                        <Image
                            source={imageLeft}
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="cover"
                        />
                    </View>
                ) : null}

                <Input
                    editable={input}
                    zIndex={10}
                    required={true}
                    placeholder={placeholder}
                    onChangeText={text => {
                        setClose(false);
                        onChangeText?.(text);
                    }}
                    onFocusCustom={() => {
                        setClose(false);
                        setFiltered(Array.isArray(list) ? list : []);
                    }}
                    onBlurCustom={() => {
                        setClose(true);
                    }}
                    labelValue={value || ''}
                    customStyle={{ width: '90%', zIndex: 1000 }}
                    inputStyle={{ paddingHorizontal: 0 }}
                    max={100}
                    textContentType={undefined}
                    autoComplete={undefined}
                />

                {rightIcon && (
                    <TouchableOpacity
                        disabled={disableType}
                        onPress={() => {
                            setClose(prev => !prev);
                            setFiltered(Array.isArray(list) ? list : []);
                        }}
                        style={[styles.centerAlign]}>
                        <Icon
                            name={'chevron-down'}
                            type="Entypo"
                            color={theme.colors.darkGrey}
                            size={border ? moderateScale(18) : moderateScale(22)}
                        />
                    </TouchableOpacity>
                )}
            </View>

            {/* Error Message */}
            {error && value ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : null}

            {/* Dropdown List */}
            {bottomList && !close && (filtered?.length > 0) ? (
                <View style={[listStyle, styles.dropdownList]}>
                    <FlatList
                        scrollEnabled
                        keyboardShouldPersistTaps="handled"
                        keyExtractor={(_, index) => index.toString()}
                        data={filtered?.slice(
                            0,
                            typeof length === 'number' ? length : filtered?.length || 0
                        )}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.paddingVXS}
                                onPress={() => {
                                    setClose(true);
                                    onChangeText?.(item?.value || '');
                                    onSelect?.(item?.value || '');
                                }}>
                                <Text style={styles.text}>{item?.value || 'Unnamed'}</Text>
                            </TouchableOpacity>
                        )}
                        style={{ flexGrow: 0 }}
                        contentContainerStyle={{ paddingBottom: moderateScale(20) }}
                        nestedScrollEnabled
                    />
                </View>
            ) : null}
        </TouchableOpacity>
    );
};

export default InputDropDown;
