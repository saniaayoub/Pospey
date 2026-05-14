import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Platform, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import {
  convertToNumberForm,
  formatWithCommas,
  onChangeNumber,
} from '../config/constants';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import {formatNumber} from '../helper/functions';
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
import {UserRoles} from '../helper/enums';
import Button from './Button';
import InputDropDown from './InputDropdown';
import {emailRegex} from '../config/forms';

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
  btnStyle?: any;
  emptyCutomerTitle?: any;
  addCustomerButtonStyle?: any;
  customerButtonStyle?: any;
  valueRoles?: any;
  onSelectRole?: any;
  setValue?: any;
  value2?: any;
  setValue2?: any;
  totalStyle?: any;
  value4?: any;
  setValue4?: any;
  selectedTypeRole?: any;
  value3?: any;
  setValue3?: any;
  value5?: any;
  setValue5?: any;
  value6?: any;
  setValue6?: any;
  type: string;
  reference: any;
  disableSubmitBtn?: any;
  onCancelButton: () => void;
  onSubmit: (...arg: any) => void;
  onBtn1Press: () => void;
  btn2disable?: boolean;
  title?: string;
  rightText?: string;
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
  labelMargin?: any;
  btnStyle1?: any;
  dataRole?: any;
  btnTitle?: string;
  searchError?: string;
  tax?: string;
  customer?: string;
  addCustomer?: any;
  bill?: any;
  edit?: boolean;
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
  btnStyle,
  datadropDown,
  value3,
  setValue3,
  btnStyle1,
  value4,
  setValue4,
  value5,
  setValue5,
  value6,
  setValue6,
  placeholdername,
  emptyCutomerTitle,
  customerButtonStyle,
  addCustomerButtonStyle,
  reference,
  rightText,
  disableSubmitBtn,
  title,
  onSubmit,
  onCancelButton,
  onBtn1Press,
  totalStyle,
  labelMargin,
  disableDropDown,
  btn2disable,
  onChangeDropdown,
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
  customer,
  addCustomer,
  bill,
  edit = false,
}: Props) => {
  const [error1, setError1] = useState('');
  const [error2, setError2] = useState('');
  const [activeHeading, setActiveHeading] = useState(1);
  const {categories} = useAppSelector(state => state.Products);
  const handlePress = (heading: any) => {
    setActiveHeading(heading);
  };

  const {t} = useTranslation();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const {taxSettings} = useAppSelector(state => state?.Customers);
  const {paymentMethods} = useAppSelector(state => state?.Profile);
  const cardOptions = paymentMethods?.map(m => {
    return {value: m?.paymentMethod, id: m?.paymentMethodId};
  });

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
            onChangeNumber(val, setValue, setError1, 'price', t);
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
          {userData?.role !== UserRoles?.Staff &&
          userData?.role !== UserRoles?.Cashier ? (
            <View style={{width: '48%'}}>
              <Input
                editable={userData?.role !== UserRoles.Staff}
                labelValue={value2}
                onChangeText={val => {
                  onChangeNumber(val, setValue2, setError1, 'price', t);
                }}
                error={error1}
                keyboardType="numeric"
                label={t('TOTAL_BUY_PRICE')}
                leftText={currency}
                placeholder={t('ENTER_PRICE')}
              />
              {value > 0 && (
                <Text style={{color: styles.text}}>
                  Per {rightText}:{' '}
                  <Text
                    style={[{color: theme.colors.primary, fontWeight: 'bold'}]}>
                    {currency}{' '}
                    {formatWithCommas(
                      (
                        convertToNumberForm(value2) / convertToNumberForm(value)
                      ).toFixed(2),
                    )}
                  </Text>
                </Text>
              )}
            </View>
          ) : null}

          <Input
            labelValue={value3}
            onChangeText={val => {
              onChangeNumber(val, setValue3, setError1, 'price', t);
            }}
            leftText={currency}
            error={error ?? error1}
            keyboardType="numeric"
            label={t('SELL_PRICE')}
            placeholder={t('ENTER_PRICE')}
            customStyle={{
              width: userData?.role === UserRoles?.Staff ? '100%' : '48%',
            }}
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
  const UpdateProdDesc = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('EDIT')} {t('PROD_DESC')}
        </Text>

        <TextAreaInput
          labelValue={value}
          onChangeText={setValue}
          label={t('PROD_DESC')}
          placeholder={t('ENTER_PROD_DESC')}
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

  const UpdateProdCategory = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('EDIT')} {t('CATEGORY')}
        </Text>

        <InputDropDown
          value={value}
          label={t('CATEGORY')}
          placeholder={t('ENTER_CATEGORY')}
          listStyle={{
            height: moderateScale(300),
            paddingBottom: moderateScale(50),
          }}
          onSelect={(item: any) => {
            setValue(item);
          }}
          list={categories?.map(elem => {
            return {value: elem?.categoryName, id: elem?.categoryId};
          })}
          // length={10}
          onChangeText={(text: any) => setValue(text)}
          input={true}
          rightIcon={true}
          bottomList={true}
        />
        <Btns
          reference={reference}
          btnText2={t('UPDATE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || error1 != ''}
          btnStyle={{zIndex: -1}}
          btnStyle1={{zIndex: -1}}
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
              onChangeNumber(val, setValue, setError1, 'price', t);
            }}
            error={error1}
            keyboardType="numeric"
            label={t('QUANTITY')}
            required={true}
            placeholder={t('REMOVE_QTY')}
            RightComponent={() => {
              return (
                <Text style={[styles.regularBold, styles.marginRL]}>
                  {rightText}
                </Text>
              );
            }}
            // customStyle={{ width: '55%' }}
          />
          {/* <Input
            labelValue={value2}
            placeholder={''}
            onChangeText={val => {
              onChangeNumber(val, setValue2, setError2, 'price', t);
            }}
            error={error2}
            keyboardType="numeric"
            label={t('PRICE')}
            leftText={`${currency} `}
            customStyle={{ width: '40%' }}
          /> */}
        </View>

        <InputDropDown
          value={value3}
          label={t('REASON')}
          placeholder={t('SELECT_REASON')}
          listStyle={{
            height: moderateScale(300),
            paddingBottom: moderateScale(50),
          }}
          onSelect={(item: any) => {
            setValue3(item);
          }}
          list={[
            {value: t('DAMAGED'), name: 'Damaged', id: 1},
            {value: t('EXPIRED'), name: 'Expired', id: 2},
            {value: t('WASTAGE'), name: 'Wastage', id: 3},
            {value: t('PROD_WASTE'), name: 'Production Waste', id: 4},
            {value: t('QTY_REJECTED'), name: 'Quality Rejected', id: 5},
            {value: t('OTHER'), name: 'other', id: 6},
          ]}
          // length={10}
          onChangeText={(text: any) => setValue3(text)}
          input={false}
          rightIcon={true}
          bottomList={true}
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

  const RemoveQuickMenuItem = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('REMOVE_ITEM')}
        </Text>

        <Text style={[styles.text, styles.justifyStart]}>
          {t('REMOVE_ITEM_REASON')}
        </Text>

        <InputDropDown
          value={value}
          label={t('REASON')}
          placeholder={t('SELECT_REASON')}
          listStyle={{
            height: moderateScale(300),
            paddingBottom: moderateScale(50),
          }}
          onSelect={(item: any) => {
            setValue(item);
          }}
          list={[
            {value: t('DAMAGED_WASTED'), name: 'Damaged / Wasted', id: 1},
            {value: t('CUSTOMER_CANCELLED'), name: 'Customer Cancelled', id: 2},
            {value: t('WRONG_ORDER'), name: 'Wrong Order', id: 3},
            {value: t('ITEM_RETURNED'), name: 'Item Returned', id: 4},
            {value: t('QUALITY_ISSUE'), name: 'Quality Issue', id: 5},
            {value: t('BILLING_ERROR'), name: 'Billing Error', id: 6},
            {value: t('STAFF_ERROR'), name: 'Staff Error', id: 7},
            {
              value: t('LONG_WAIT_DELAY'),
              name: 'Long Wait / Delay in Serving',
              id: 8,
            },
            {value: t('OTHER'), name: 'Other', id: 9},
          ]}
          onChangeText={(text: any) => setValue(text)}
          input={false}
          rightIcon={true}
          bottomList={true}
        />

        <Btns
          reference={reference}
          btnText2={t('SAVE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || error1 != ''}
        />
      </View>
    );
  };

  const SetMasterPassword = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>
          {t('MASTER_PASSWORD')}
        </Text>

        <Text style={[styles.normalSmall, styles.selfAlign]}>
          {t('MASTER_PASS_TEXT')}
        </Text>

        <Input
          label={t('ENTER_ACCOUNT_PASSWORD')}
          placeholder={t('ENTER_ACCOUNT_PASSWORD')}
          secureTextEntry={true}
          onChangeText={val => {
            setValue(val);
          }}
          labelValue={value ? value : ''}
          textContentType={'password'}
          autoComplete={'password'}
          required
        />

        <Input
          label={t('ENTER_MASTER_PASS')}
          placeholder={t('ENTER_MASTER_PASS')}
          secureTextEntry={true}
          onChangeText={val => {
            setValue2(val);
          }}
          labelValue={value2 ? value2 : ''}
          textContentType={'password'}
          autoComplete={'password'}
          error={error}
        />

        <Btns
          reference={reference}
          btnText2={t('SAVE')}
          onBtn1Press={() => reference.current.close()}
          onBtn2Press={onSubmit}
          btn2disable={!value || error1 != ''}
        />
      </View>
    );
  };

  const EditPrice = () => {
    // Compute display value for final price; round if tax rounding enabled
    let displayFinalPrice: any = value2;
    if (
      taxSettings?.taxEnabled &&
      taxSettings?.roundTaxAmount &&
      value2 !== undefined &&
      value2 !== null
    ) {
      // value2 may be formatted string, remove commas then round
      const numeric = Number(String(value2).replace(/,/g, '')) || 0;
      displayFinalPrice = formatNumber(Math.round(numeric));
    }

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
            error={error ?? error1}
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
              labelValue={displayFinalPrice}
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
        <View
          style={[
            styles.greyBorder,
            styles.paddingVS,
            styles.marginTL,
            totalStyle,
          ]}>
          <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>
          {taxSettings?.taxEnabled ? (
            <Text style={[styles.normalBold, styles.selfAlign]}>{tax}</Text>
          ) : null}
        </View>

        {customer ? (
          <View style={[styles.row, styles.marginTS, styles.justifyBetween]}>
            <View
              style={[
                styles.greyBorder,
                styles.paddingVXS,
                {width: '65%'},
                bill?.walkIn && {
                  borderWidth: 0,
                  overflow: 'hidden',
                  paddingHorizontal: 0,
                  paddingVertical: 0,
                  marginTop: 0,
                },
                customerButtonStyle,
              ]}>
              {bill?.walkIn ? (
                <Input
                  customStyle={{marginTop: 0, marginBottom: 0}}
                  labelValue={value4}
                  onChangeText={setValue4}
                />
              ) : (
                <Text style={[styles.text, {color: theme.colors.darkText}]}>
                  {customer}
                </Text>
              )}
            </View>
            <Button
              onPress={addCustomer}
              title={emptyCutomerTitle ? '' : t('ADD')}
              leftIcon={'user-plus'}
              iconColor={theme.colors.surface}
              style={[
                styles.paddingVXS,
                {marginVertical: 0, height: moderateScale(45), width: '30%'},
                addCustomerButtonStyle,
              ]}
              textStyle={[styles.normalSmall, {color: theme.colors.surface}]}
            />
          </View>
        ) : null}
        {/* {taxSettings?.taxEnabled &&
          taxSettings?.cardTaxEnabled &&
          !taxSettings?.perProductTaxEnabled ? ( */}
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
          list={cardOptions}
        />
        {/* ) : null} */}

        <Input
          labelValue={value}
          onChangeText={setValue}
          keyboardType="numeric"
          label={t('DISCOUNT')}
          labelMargin={labelMargin}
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
          // bottomText={value ? bottomText : ''}
          // bottomHighlightTxt={value ? bottomHighlightTxt : ''}
        />

        <Input
          labelValue={value2}
          onChangeText={val => {
            onChangeNumber(val, setValue2, setError2, 'price', t);
          }}
          error=""
          keyboardType="numeric"
          label={t('CASH_COLLECTED')}
          labelMargin={labelMargin}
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
          btnText2={edit ? t('UPDATE_BILL') : t('GENERATE_BILL')}
          onBtn2Press={onSubmit}
          btn2disable={disableSubmitBtn}
          onBtn1Press={() => {
            if (onBtn1Press) {
              onBtn1Press();
            }
            reference?.current?.close();
          }}
          btnStyle1={btnStyle1}
          btnStyle={btnStyle}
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
          labelValue={formatNumber(value)}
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
        <DropDown
          value={value2?.name}
          placeholder={t('SELECT_PAYMENT_MODE')}
          overFlow
          rightIcon={true}
          label={t('PAYMENT_MODE')}
          customStyle={{width: '100%', marginBottom: moderateScale(0)}}
          onSelect={(item: any) => {
            setValue2(item?.id);
          }}
          bottomList={true}
          initialValue={t('CASH')}
          list={cardOptions?.filter(e => e.id !== 4)}
        />
        <Input
          keyboardType="numeric"
          label={t('CASH_COLLECTED')}
          placeholder={t('ENTER_AMOUNT')}
          leftText={`${currency} `}
          onChangeText={val => {
            onChangeNumber(val, setValue, setError1, 'price', t);
          }}
          labelValue={value}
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
          labelValue={formatNumber(value3)}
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
  const validateInput = value => {
    if (emailRegex.test(value)) {
      return {type: 'email', isValid: true};
    }

    return {type: null, isValid: false};
  };

  const AddStaffDetails = () => {
    // const [phError, setPhError] = useState('');
    const [disable, setDisable] = useState(true);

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
          onChangeText={text => {
            setValue(text);
            setDisable(false);
          }}
        />

        {update ? null : (
          <>
            {/* <PhoneNumInput
              label={t('PH_NUM')}
              required={true}
              labelValue={value3}
              onChangeText={text => {
                setValue3(text);
                setDisable(false);
              }}
              onChangeCode={() => console.log('code')}
              error={phError}
              setError={setPhError}
            /> */}
            <Input
              label={t('EMAIL_ADDRESS')}
              required={true}
              placeholder={`${t('ENTER')} ${t('EMAIL_ADDRESS')}`}
              onChangeText={text => {
                setValue2(text);
                setDisable(false);
                if (validateInput(text).isValid) {
                  setError1('');
                } else {
                  setError1('Enter a valid email');
                }
              }}
              labelValue={value2}
              error={error1}
              textContentType={'username'}
              autoComplete={'username'}
              customStyle={{marginTop: moderateScale(10)}}
            />
          </>
        )}
        <DropDownSimple
          required={true}
          marginTopText={verticalScale(5)}
          valueDropdown={valueDropdown}
          onChange={val => {
            onChangeDropdown(val);
            setDisable(false);
          }}
          dataDropdown={datadropDown}
          disableDropDown={disableDropDown}
        />

        <Btns
          reference={reference}
          onBtn1Press={onCancelButton}
          onBtn2Press={onSubmit}
          btn2disable={disable || btn2disable || error1 !== ''}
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

        <View
          style={[
            Platform.OS == 'windows' ? styles.centerAlign : styles.justifyStart,
            {width: '100%'},
          ]}>
          <Checkbox
            mv={moderateScale(0.1)}
            toggleCheckBox={value5}
            setToggleCheckBox={setValue5}
            text={t('SET_AS_RECEIPT')}
          />
          <Checkbox
            mv={moderateScale(0.1)}
            toggleCheckBox={value6}
            setToggleCheckBox={setValue6}
            text={t('SET_AS_TOKEN')}
          />
        </View>

        {searchError ? (
          <Text style={styles.errorText}>{searchError}</Text>
        ) : null}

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
      <View
        style={{
          paddingBottom: moderateScale(30),
          paddingTop: moderateScale(10),
        }}>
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
            initialValue={value2 === 80 ? '3 inch' : '2 inch'}
          />
        </View>
        <View style={[styles.justifyStart, {width: '100%'}]}>
          <Checkbox
            mv={moderateScale(0.1)}
            toggleCheckBox={value3}
            setToggleCheckBox={setValue3}
            text={t('SET_AS_RECEIPT')}
          />
          <Checkbox
            mv={moderateScale(0.1)}
            toggleCheckBox={value4}
            setToggleCheckBox={setValue4}
            text={t('SET_AS_TOKEN')}
          />
        </View>

        {searchError ? (
          <Text style={styles.errorText}>{searchError}</Text>
        ) : null}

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

  const Tables = () => {
    return (
      <View style={{paddingBottom: moderateScale(30)}}>
        <Text style={[styles.heading2, styles.selfAlign]}>{title}</Text>

        <Input
          // keyboardType="numeric"
          label={t('TABLE_NAME')}
          placeholder={t('ENTER_TABLE_NAME')}
          onChangeText={setValue}
          labelValue={value}
        />

        <Btns
          onBtn2Press={onSubmit}
          btnText2={t('SAVE')}
          btn2disable={!value}
          onBtn1Press={() => reference.current.close()}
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
        : type === 'quickmenuremove'
        ? RemoveQuickMenuItem()
        : type === 'setmasterpassword'
        ? SetMasterPassword()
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
        : type === 'tables'
        ? Tables()
        : type === 'prodDesc'
        ? UpdateProdDesc()
        : type === 'prodCategory'
        ? UpdateProdCategory()
        : RemoveStock()}
    </View>
  );
};

export default ProductInputs;
