import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {FlatList, Platform, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import {onChangeNumber} from '../config/constants';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import {getUserLocale} from '../helper/functions';
import {useAppSelector} from '../store/hooks';
import Btns from './Btns';
import Checkbox from './CheckBox';
import DropDownSimple from './DropDownSimple';
import Icon from './Icon';
import Input from './Input';
import OrBreak from './OrBreak';
import PhoneNumInput from './PhoneInput';
import TextAreaInput from './TextArea';
import DropDown from './dropdown';
import {PaymentMethodEnum} from '../helper/enums';

type Props = {
  value?: any;
  labelValueName?: any;
  onchangeTextName?: any;
  labelValueNumber?: any;
  datadropDown?: any;
  placeholdername?: any;
  onChangeDropdown?: any;
  valueDropdown?: any;
  update?: any;
  onChangeTextNumber?: any;
  valueRoles?: any;
  onSelectRole?: any;
  setValue?: any;
  value2?: any;
  setValue2?: any;
  value4?: any;
  setValue4?: any;
  selectedTypeRole?: any;
  value3?: any;
  setValue3?: any;
  type: string;
  reference: any;
  disableSubmitBtn?: any;
  onCancelButton: () => void;
  onSubmit: (...arg: any) => void;
  onBtn1Press: () => void;
  btn2disable?: boolean;
  title?: string;
  rightText?: string;
  onChangeText?: any;
  cashcollectedValue: any;
  confirmbutton: any;
  confirmbuttonDisable: any;
  bottomText?: string;
  bottomHighlightTxt?: any;
  total: any;
  checkbox?: boolean;
  disableDropDown?: boolean;
  toggleCheckBox?: boolean;
  setToggleCheckBox?: any;
  highlightColor?: string;
  error?: string;
  onSelectQty?: any;
  unit?: string;
  onPressUnit?: any;
  dataRole?: any;
  btnTitle?: string;
  searchError?: string;
  onSelect?: any;
  tax?: string;
};

const Measures = [10, 25, 50, 100, 250, 500];

const ProductInputs = ({
  type,
  value,
  setValue,
  value2,
  setValue2,
  valueDropdown,
  update,
  datadropDown,
  value3,
  setValue3,
  value4,
  setValue4,
  placeholdername,
  reference,
  rightText,
  disableSubmitBtn,
  title,
  onSubmit,
  onCancelButton,
  onBtn1Press,
  onSelect,
  disableDropDown,
  btn2disable,
  onChangeText,
  onChangeDropdown,
  cashcollectedValue,
  confirmbuttonDisable,
  bottomText,
  bottomHighlightTxt,
  checkbox,
  toggleCheckBox,
  setToggleCheckBox,
  highlightColor,
  error,
  onSelectQty,
  unit,
  onPressUnit,
  btnTitle,
  searchError,
  tax,
}: Props) => {
  const [error1, setError1] = useState('');
  const [error2, setError2] = useState('');
  const [activeHeading, setActiveHeading] = useState(1);

  const handlePress = (heading: any) => {
    setActiveHeading(heading);
  };
  const userLocale = getUserLocale();

  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {taxSettings} = useAppSelector(state => state?.Customers);

  const {ploading} = useAppSelector(state => state?.Profile);

  const currency = `${userData?.profileSettings?.currency?.currencySymbol?.trim()}`;

  const AddStock = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('ADD_STOCK')}
        </Text>

        <Input
          labelValue={value}
          onChangeText={val => {
            onChangeNumber(val, setValue, setError1, 'quantity', t);
          }}
          error={error1}
          keyboardType="numeric"
          label={t('QUANTITY')}
          placeholder={t('ENTER_NEW_QUANTITY')}
          RightComponent={() => {
            return (
              <Text style={[styles.regularBold, styles.marginRL]}>
                {rightText}
              </Text>
            );
          }}
        />

        <View style={[styles.row, styles.justifyBetween, {width: '100%'}]}>
          <Input
            labelValue={value2}
            onChangeText={val => {
              onChangeNumber(val, setValue2, setError1, 'price', t);
            }}
            error={error1}
            keyboardType="numeric"
            label={t('BUY_PRICE')}
            leftText={currency}
            placeholder={t('ENTER_PRICE')}
            customStyle={{width: '48%'}}
          />

          <Input
            labelValue={value3}
            onChangeText={val => {
              onChangeNumber(val, setValue3, setError1, 'price', t);
            }}
            leftText={currency}
            error={error1}
            keyboardType="numeric"
            label={t('SELL_PRICE')}
            placeholder={t('ENTER_PRICE')}
            customStyle={{width: '48%'}}
          />
        </View>
        <Btns
          reference={reference}
          btnText2={t('UPDATE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || error1 !== ''}
        />
      </View>
    );
  };

  const RemoveStock = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('REMOVE_STOCK')}
        </Text>
        <View
          style={[
            styles.row,
            styles.justifyBetween,
            {marginBottom: moderateScale(-10)},
          ]}>
          <Input
            labelValue={value}
            onChangeText={val => {
              onChangeNumber(val, setValue, setError1, 'quantity', t);
            }}
            error={error1}
            keyboardType="numeric"
            label={t('QUANTITY')}
            required={true}
            placeholder={t('ENTER')}
            RightComponent={() => {
              return (
                <Text style={[styles.regularBold, styles.marginRL]}>
                  {rightText}
                </Text>
              );
            }}
            customStyle={{width: '55%'}}
          />
          <Input
            labelValue={value2}
            placeholder={''}
            onChangeText={val => {
              onChangeNumber(val, setValue2, setError2, 'price', t);
            }}
            error={error2}
            keyboardType="numeric"
            label={t('PRICE')}
            leftText={`${currency} `}
            customStyle={{width: '40%'}}
          />
        </View>
        <TextAreaInput
          labelValue={value3}
          onChangeText={setValue3}
          label={t('REASON_OPTIONAL')}
          placeholder={t('ENTER_REASON')}
        />
        <Btns
          reference={reference}
          btnText2={t('UPDATE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || error1 != ''}
        />
      </View>
    );
  };

  const EditPrice = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('EDIT_PRICE')}
        </Text>
        <View
          style={[
            styles.row,
            styles.justifyBetween,
            {marginBottom: moderateScale(-10)},
          ]}>
          <Input
            labelValue={value}
            onChangeText={val => {
              onChangeNumber(val, setValue, setError1, 'price', t);
            }}
            error={error1}
            keyboardType="numeric"
            label={title ? title : t('BUY_PRICE')}
            placeholder={t('ENTER_PRICE')}
            leftText={`${currency} `}
            customStyle={{width: value2 ? '55%' : '100%'}}
          />
          {value2 ? (
            <Input
              editable={false}
              onChangeText={() => {}}
              labelValue={value2}
              keyboardType="numeric"
              label={t('FINAL_PRICE')}
              leftText={`${currency} `}
              customStyle={{width: '40%'}}
            />
          ) : null}
        </View>
        <Btns
          reference={reference}
          btnText2={t('UPDATE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || error1 !== ''}
        />
      </View>
    );
  };

  const ConfirmBill = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <View style={[styles.greyBorder, styles.paddingVS]}>
          <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>
          {taxSettings?.taxEnabled ? (
            <Text style={[styles.normalBold, styles.selfAlign]}>{tax}</Text>
          ) : null}
        </View>
        {taxSettings?.taxEnabled &&
        taxSettings?.cardTaxEnabled &&
        !taxSettings?.perProductTaxEnabled ? (
          <DropDown
            value={value3?.name}
            placeholder={t('SELECT_PAYMENT_MODE')}
            overFlow
            rightIcon={true}
            label={t('PAYMENT_MODE')}
            customStyle={{width: '100%', marginBottom: moderateScale(0)}}
            onSelect={(item: any) => {
              setValue3(item);
            }}
            bottomList={true}
            initialValue={t('CASH')}
            list={[
              {value: t('CARD'), id: PaymentMethodEnum.Card},
              {value: t('CASH'), id: PaymentMethodEnum.Cash},
            ]}
          />
        ) : null}

        <Input
          labelValue={value}
          onChangeText={setValue}
          error={error}
          keyboardType="numeric"
          leftText={`${currency} `}
          label={t('DISCOUNT')}
          placeholder={t('ENTER_DISCOUNT')}
        />

        <Input
          labelValue={value2}
          onChangeText={val => {
            onChangeNumber(val, setValue2, setError2, 'price', t);
          }}
          error=""
          keyboardType="numeric"
          label={t('CASH_COLLECTED')}
          placeholder={t('ENTER_AMOUNT')}
          leftText={`${currency} `}
          bottomText={bottomText}
          customStyle={{marginTop: 0}}
          bottomHighlightTxt={bottomHighlightTxt}
          btmTextClr={highlightColor}
        />

        {checkbox && (
          <View
            style={{
              alignSelf: 'flex-start',
              marginTop: -moderateScale(10),
              marginLeft: Platform.OS === 'ios' ? 0 : -moderateScale(5),
            }}>
            <Checkbox
              toggleCheckBox={toggleCheckBox}
              setToggleCheckBox={check => {
                setToggleCheckBox(check);
              }}
              text={t('ADD_DIFFERENCE')}
            />
          </View>
        )}
        <Btns
          reference={reference}
          btnText2={t('GENERATE_BILL')}
          onBtn2Press={onSubmit}
          btn2disable={disableSubmitBtn}
          onBtn1Press={() => {
            if (onBtn1Press) {
              onBtn1Press();
            }
            reference?.current?.close();
          }}
        />
      </View>
    );
  };

  const PriceRBSheet = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.regularBold, {fontSize: theme.fontSizes.big}]}>
          {/* {title} */}
          {title?.length >= 36 ? `${title?.substring(0, 36)}...` : title}
        </Text>

        <Input
          labelValue={value?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
          onChangeText={val => {
            setValue(val);
          }}
          keyboardType="numeric"
          label={t('PRICE_AFTER_DISCOUNT')}
          placeholder={t('ENTER_PRICE')}
          leftText={`${currency} `}
        />
        <Btns
          onBtn2Press={onSubmit}
          reference={reference}
          btnText2={t('UPDATE')}
          btn2disable={!value}
          onBtn1Press={() => reference.current.close()}
        />
      </View>
    );
  };

  const CashCollected = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>

        <Input
          keyboardType="numeric"
          label={t('CASH_COLLECTED')}
          placeholder={t('ENTER_AMOUNT')}
          leftText={`${currency} `}
          onChangeText={onChangeText}
          labelValue={cashcollectedValue}
        />

        <Btns
          onBtn2Press={onSubmit}
          btnText2={t('CONFIRM')}
          btn2disable={confirmbuttonDisable}
          onBtn1Press={() => reference.current.close()}
        />
      </View>
    );
  };

  const Discount = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <View style={[styles.greyBorder, styles.paddingVS]}>
          <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>
        </View>
        <Input
          labelValue={value}
          onChangeText={setValue}
          keyboardType="numeric"
          label={t('DISCOUNT')}
          error={error}
          RightComponent={() => (
            <TouchableOpacity
              onPress={onPressUnit}
              style={[
                styles.row,
                styles.centerAlign,
                styles.scanButton,
                {width: '25%'},
              ]}>
              <Text style={[styles.text, {color: theme.colors.darkText}]}>
                {unit ?? currency}
              </Text>
              <View
                style={[styles.centerAlign, {marginLeft: moderateScale(5)}]}>
                <Icon
                  name={'swap-horiz'}
                  color={theme.colors.darkText}
                  size={moderateScale(24)}
                  type="MaterialIcons"
                />
              </View>
            </TouchableOpacity>
          )}
          placeholder={t('ENTER_DISCOUNT')}
          bottomText={value ? bottomText : ''}
          bottomHighlightTxt={value ? bottomHighlightTxt : ''}
        />
        <OrBreak text={'or'} />
        <Input
          label={t('AMOUNT_AFTER_DISCOUNT')}
          labelValue={value2}
          onChangeText={setValue2}
          keyboardType="numeric"
          placeholder={t('ENTER_AMOUNT')}
          leftText={`${currency} `}
        />
        <Btns
          btnText2={t('CONFIRM')}
          onBtn1Press={() => {
            reference.current.close();
          }}
          btn2disable={!value}
          onBtn2Press={() => {
            onSubmit();
            reference.current.close();
          }}
        />
      </View>
    );
  };

  const ProductQuantityComp = () => {
    return (
      <View>
        <View
          style={[
            styles.row,
            styles.marginTS,
            styles.flexWrap,
            styles.justifyBetween,
          ]}>
          {Measures?.map(e => {
            return (
              <TouchableOpacity
                onPress={() => {
                  onSelectQty(e, type === 'quantityLtr' ? 'ml' : 'g');
                }}
                style={[
                  styles.greyBorder,
                  styles.paddingVM,
                  styles.paddingHS,
                  styles.centerAlign,
                  styles.marginBS,
                  {
                    width: '30%',
                    borderColor:
                      e === Number(value) && (unit === 'g' || unit === 'ml')
                        ? theme.colors.primary
                        : theme.colors.border,
                    backgroundColor:
                      e === Number(value) && (unit === 'g' || unit === 'ml')
                        ? theme.colors.secondary
                        : theme.colors.surface,
                  },
                ]}>
                <Text
                  style={[styles.normalBold, {color: theme.colors.darkText}]}>
                  {e} {type === 'quantityLtr' ? 'ml' : 'Grams'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <OrBreak text={'or'} />
        <View style={[styles.row, styles.justifyEvenly]}>
          <TouchableOpacity
            onPress={() => handlePress(1)}
            style={[
              styles.borderBottomText,
              {
                borderBottomColor:
                  activeHeading === 1
                    ? theme.colors.primary
                    : theme.colors.border,
              },
            ]}>
            <Text
              style={[
                styles.regularBold,
                activeHeading === 1
                  ? styles.activeHeading
                  : {
                      color: theme?.colors.grey2,
                      fontFamily: theme.fonts.regular,
                    },
                {textAlign: 'center'},
              ]}>
              {t('ADD_BY_QTY')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.borderBottomText,
              {
                borderBottomColor:
                  activeHeading === 2
                    ? theme.colors.primary
                    : theme.colors.border,
              },
            ]}
            onPress={() => handlePress(2)}>
            <Text
              style={[
                styles.regularBold,
                activeHeading === 2
                  ? styles.activeHeading
                  : {
                      color: theme?.colors.grey2,
                      fontFamily: theme.fonts.regular,
                    },
                {textAlign: 'center'},
              ]}>
              {t('ADD_BY_AMOUNT')}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          {activeHeading === 1 ? (
            <Input
              labelValue={value}
              onChangeText={setValue}
              keyboardType="numeric"
              placeholder={t('ENTER_QUANTITY')}
              RightComponent={() => (
                <TouchableOpacity
                  onPress={onPressUnit}
                  style={[
                    styles.row,
                    styles.centerAlign,
                    styles.scanButton,
                    {width: '25%'},
                  ]}>
                  <Text style={[styles.text, {color: theme.colors.darkText}]}>
                    {unit ? unit : type === 'quantityLtr' ? 'Ltr' : 'Kg'}{' '}
                  </Text>
                  <View
                    style={[
                      styles.centerAlign,
                      {marginLeft: moderateScale(5)},
                    ]}>
                    <Icon
                      name={'swap-horiz'}
                      color={theme.colors.darkText}
                      size={moderateScale(24)}
                      type="MaterialIcons"
                    />
                  </View>
                </TouchableOpacity>
              )}
            />
          ) : (
            <View
              style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
              <Input
                labelValue={value2}
                onChangeText={setValue2}
                keyboardType="numeric"
                placeholder={t('ADD_BY_AMOUNT')}
                RightComponent={() => (
                  <View style={[styles.centerAlign, styles.scanButton]}>
                    <Text style={[styles.text, {color: theme.colors.darkText}]}>
                      {`${currency} `}
                    </Text>
                  </View>
                )}
              />
            </View>
          )}
        </View>

        <OrBreak />
        <Input
          labelValue={value3?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
          onChangeText={setValue3}
          keyboardType="numeric"
          label={t('PRICE_AFTER_DISCOUNT')}
          placeholder={t('ENTER_PRICE')}
          leftText={`${currency} `}
          // bottomText={`Original Price (Excluding Tax):`}
          // bottomHighlightTxt={`${currency} ${value4?.toLocaleString(
          //   userLocale,
          //   {
          //     maximumFractionDigits: 2,
          //   },
          // )}`}
        />
        <Btns
          onBtn2Press={onSubmit}
          reference={reference}
          btnText2={t('ADD')}
          btn2disable={!value}
          onBtn1Press={() => reference.current.close()}
        />
      </View>
    );
  };

  const AddStaffDetails = () => {
    const [phError, setPhError] = useState('');

    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {update ? t('UPDATE_STAFF_DETAILS') : t('ADD_STAFF_DETAILS')}
        </Text>

        <Input
          label={t('NAME')}
          required={true}
          placeholder={placeholdername ? placeholdername : t('ENTER_NAME')}
          labelValue={value}
          onChangeText={setValue}
        />

        {update ? null : (
          // <Input
          //     label={t("PH_NUM")}
          //     placeholder={t("ENTER_PH_NUM")}
          //     labelValue={labelValueNumber}
          //     onChangeText={onChangeTextNumber}
          //     keyboardType={'numeric'}
          //   />

          <PhoneNumInput
            label={t('PH_NUM')}
            required={true}
            labelValue={value2}
            onChangeText={setValue2}
            onChangeCode={() => console.log('code')}
            error={phError}
            setError={setPhError}
          />
        )}
        <DropDownSimple
          required={true}
          marginTopText={verticalScale(5)}
          valueDropdown={valueDropdown}
          onChange={onChangeDropdown}
          dataDropdown={datadropDown}
          disableDropDown={disableDropDown}
        />

        <Btns
          reference={reference}
          onBtn1Press={onCancelButton}
          onBtn2Press={onSubmit}
          btn2disable={btn2disable || phError !== ''}
          btnText2={update ? t('UPDATE') : t('ADD')}
        />
      </View>
    );
  };

  const Internet = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>

        <View style={[styles.row, styles.justifyBetween, {width: '100%'}]}>
          <Input
            labelValue={value}
            onChangeText={setValue}
            error={error1}
            label={t('HOSTNAME_OR_IP')}
            required={true}
            placeholder={t('ENTER_HOSTMANE/IP')}
            customStyle={{width: '65%'}}
          />

          <Input
            labelValue={value2}
            onChangeText={setValue2}
            error={error1}
            keyboardType="numeric"
            required={true}
            label={t('SET_PORT')}
            placeholder={t('PORT')}
            customStyle={{width: '30%'}}
          />
        </View>

        <View style={[styles.row, styles.justifyBetween, {width: '100%'}]}>
          <Input
            labelValue={value3}
            onChangeText={setValue3}
            error={error1}
            label={t('PRINTER_NAME')}
            placeholder={t('ENTER_NAME')}
            customStyle={{width: '48%'}}
          />
          <DropDown
            value={value4}
            label={t('PRINTER_WIDTH')}
            placeholder={t('WIDTH')}
            customStyle={{width: '48%'}}
            onSelect={(item: any) => setValue4(item)}
            rightIcon={true}
            bottomList={true}
            initialValue="3 inch"
          />
        </View>

        {searchError ? <Text style={styles.errorText}>error</Text> : null}

        <Btns
          reference={reference}
          btnText2={btnTitle}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || !value2}
          btnStyle1={{paddingVertical: moderateScale(7)}}
          btnStyle={{paddingVertical: moderateScale(7)}}
        />
      </View>
    );
  };

  const BlenUsb = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>

        <View style={[styles.row, styles.justifyBetween, {width: '100%'}]}>
          <Input
            labelValue={value}
            onChangeText={setValue}
            error={error1}
            label={t('PRINTER_NAME')}
            placeholder={t('ENTER_NAME')}
            customStyle={{width: '48%'}}
          />

          <DropDown
            value={value2}
            label={t('PRINTER_WIDTH')}
            placeholder={t('WIDTH')}
            customStyle={{width: '48%'}}
            onSelect={(item: any) => setValue2(item)}
            rightIcon={true}
            bottomList={true}
            initialValue="3 inch"
          />
        </View>

        {searchError ? <Text style={styles.errorText}>error</Text> : null}

        <Btns
          reference={reference}
          btnText2={btnTitle}
          onBtn1Press={
            onBtn1Press ? () => onBtn1Press() : () => reference?.current.close()
          }
          onBtn2Press={onSubmit}
          btn2disable={!value}
          btnStyle1={{paddingVertical: moderateScale(7)}}
          btnStyle={{paddingVertical: moderateScale(7)}}
        />
      </View>
    );
  };
  const Tax = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('TAX_PERCENTAGE')}
        </Text>
        <View
          style={[
            styles.row,
            styles.justifyBetween,
            {marginBottom: moderateScale(-10)},
          ]}>
          <Input
            labelValue={value}
            onChangeText={val => {
              const regex = /^(100(\.00?)?|[0-9]?\d(\.\d{0,2})?)$/;
              if (val == '' || regex.test(val)) {
                setValue(val);
              }
            }}
            error={error1}
            keyboardType="numeric"
            label={t('TAX_PERCENTAGE')}
            rightIcon="percent"
            placeholder={t('ENTER')}
            RightComponent={() => {
              return (
                <Text style={[styles.regularBold, styles.marginRL]}>
                  {rightText}
                </Text>
              );
            }}
            customStyle={{width: '55%'}}
          />
          <Input
            editable={false}
            onChangeText={() => {}}
            labelValue={value2}
            keyboardType="numeric"
            label={t('FINAL_PRICE')}
            leftText={`${currency} `}
            customStyle={{width: '40%'}}
          />
        </View>

        <Btns
          reference={reference}
          btnText2={t('UPDATE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={btn2disable}
        />
      </View>
    );
  };
  return (
    <View>
      {type === 'add'
        ? AddStock()
        : type === 'edit'
        ? EditPrice()
        : type === 'cashpay'
        ? CashCollected()
        : type === 'price'
        ? PriceRBSheet()
        : type === 'discount'
        ? Discount()
        : type === 'tax'
        ? Tax()
        : type === 'quantityGram'
        ? ProductQuantityComp()
        : type === 'quantityLtr'
        ? ProductQuantityComp()
        : type === 'staff'
        ? AddStaffDetails()
        : type === 'bill'
        ? ConfirmBill()
        : type === 'internet'
        ? Internet()
        : type === 'bleUsb'
        ? BlenUsb()
        : RemoveStock()}
    </View>
  );
};

export default ProductInputs;
