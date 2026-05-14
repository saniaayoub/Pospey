import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import Wrapper from './wrapper';
import styles from '../GlobalStyles';
import Button from './Button';
import Btns from './Btns';
import theme from '../config/theme';
import Checkbox from './CheckBox';
import {moderateScale} from 'react-native-size-matters';
import {useTranslation} from 'react-i18next';
import Input from './Input';
import PhoneNumInput from './PhoneInput';
import TextAreaInput from './TextArea';
import InputDropDown from './InputDropdown';
import TimePicker from './timePicker';
import DropDown from './dropdown';
import {formattedTimezones, timezonesToCountries} from './timezone';

type Props = {
  title?: string;
  text?: string;
  name?: string;
  startText?: string;
  endText?: string;
  finalText?: string;
  qtyText?: string;
  style?: object;
  type?: string;
  btns?: boolean;
  greyBorder?: boolean;
  btnTitle1?: string;
  btnTitle2?: string;
  onPress: () => void;
  onBtn1Press?: () => void;
  onBtn2Press?: () => void;
  checkbox?: boolean;
  toggleCheckBox?: boolean;
  setToggleCheckBox?: any;
  centered?: boolean;
  checkBoxText?: string;
  input?: any;
  timeInput?: any;
  value?: any;
  setValue?: any;
  disable?: boolean;
  error?: string;
  setError?: any;
  enableTaxText?: any;
  inputDisable?: boolean;
  value2: any;
  setValue2: any;
  value3: any;
  setValue3: any;
};

const PopUp = ({
  title,
  name,
  text,
  startText,
  endText,
  qtyText = '',
  finalText = '',
  style,
  type,
  centered,
  btns,
  btnTitle1,
  btnTitle2,
  onPress,
  onBtn1Press,
  onBtn2Press,
  checkbox,
  toggleCheckBox,
  setToggleCheckBox,
  checkBoxText,
  input,
  value,
  setValue,
  value2,
  setValue2,
  value3,
  setValue3,
  error,
  setError,
  disable,
  enableTaxText,
  inputDisable,
  timeInput,
}: Props) => {
  const {t} = useTranslation();
  return (
    <View>
      <View style={[styles.centerAlign, style]}>
        <Text style={styles.heading2}>{title}</Text>
        {text == '' ? null : text ? (
          <Text
            style={[
              styles.text,
              styles.marginVS,
              centered ? null : {alignSelf: 'flex-start'},
            ]}>
            {text}
          </Text>
        ) : (
          <Text
            style={[
              styles.text,
              type === 'phoneInput' ? null : styles.marginVS,
              centered ? null : {alignSelf: 'flex-start'},
            ]}>
            {startText}
            <Text style={styles.regularBold}>{name}</Text>
            {endText}
            <Text style={styles.regularBold}>{qtyText}</Text>
            {finalText}
          </Text>
        )}
      </View>

      {type === 'phoneInput' ? (
        <PhoneNumInput
          label={t('PH_NUM')}
          required={true}
          onChangeText={setValue}
          labelValue={value}
          onChangeCode={code => {}}
          error={error}
          setError={setError}
        />
      ) : null}
      {checkbox && (
        <View
          style={{
            alignSelf: 'flex-start',
            marginTop: -moderateScale(10),
            marginBottom: -moderateScale(10),
          }}>
          <Checkbox
            toggleCheckBox={toggleCheckBox}
            setToggleCheckBox={check => {
              setToggleCheckBox(check);
            }}
            tax={enableTaxText}
            text={checkBoxText}
          />
        </View>
      )}

      {input === t('NOTE') ? (
        <TextAreaInput
          disableFlag={inputDisable}
          onChangeText={setValue}
          maxLength={1000}
          customStyle={{marginTop: moderateScale(-20)}}
          labelValue={value}
          // label={input}
          count={true}
          placeholder={t('ENTER_NOTE')}
        />
      ) : input === t('MASTER_PASSWORD') ? (
        <Input
          label={t('MASTER_PASSWORD')}
          placeholder={t('ENTER_MASTER_PASS')}
          secureTextEntry={true}
          onChangeText={val => {
            setValue(val);
          }}
          labelValue={value ? value : ''}
          textContentType={'password'}
          autoComplete={'password'}
        />
      ) : input ? (
        <Input
          label={t('PASSWORD')}
          placeholder={t('ENTER_PASS')}
          secureTextEntry={true}
          onChangeText={val => {
            setValue(val);
          }}
          labelValue={value ? value : ''}
          textContentType={'password'}
          autoComplete={'password'}
        />
      ) : timeInput ? (
        <View style={styles.flexColumn}>
          <DropDown
            value={value3?.value}
            placeholder={t('SELECT_TIME_ZONE')}
            overFlow
            rightIcon={true}
            label={t('TIME_ZONE')}
            customStyle={{width: '100%', marginBottom: moderateScale(0)}}
            onSelect={(item: any) => {
              setValue3(item);
            }}
            bottomList={true}
            initialValue={'timezone'}
            list={formattedTimezones}
          />
          <View style={[{width: '100%'}, styles.row, styles.justifyBetween]}>
            <TimePicker
              label={t('START_TIME')}
              labelValue={value}
              onChangeText={setValue}
              style={{width: '48%'}}
            />
            <TimePicker
              label={t('END_TIME')}
              labelValue={value2}
              onChangeText={setValue2}
              style={{width: '48%'}}
            />
          </View>
        </View>
      ) : null}

      {timeInput && error ? (
        <Text
          style={[
            styles.normalSmall,
            {
              color: theme.colors.red,
              marginTop: moderateScale(0),
              alignSelf: 'flex-start',
            },
          ]}>
          {error}
        </Text>
      ) : null}

      {btns ? (
        <Btns
          btnText1={btnTitle1 ? btnTitle1 : t('CANCEL')}
          btnText2={btnTitle2 ? btnTitle2 : t('DELETE')}
          onBtn1Press={onBtn1Press}
          onBtn2Press={onBtn2Press}
          btn2disable={disable ? disable : false}
          btnStyle={
            btnTitle2
              ? {}
              : {
                  backgroundColor: disable
                    ? theme.colors.disable
                    : theme.colors.red,
                }
          }
          borderColor={theme.colors.border}
        />
      ) : (
        <Button
          disable={disable}
          title={btnTitle1 ? btnTitle1 : t('CLOSE')}
          onPress={onPress}
        />
      )}
    </View>
  );
};

export default PopUp;
