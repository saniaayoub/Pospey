import React, {useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, Platform, ScrollView, Text, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Btns from '../../../components/Btns';
import Input from '../../../components/Input';
import SwitchComp from '../../../components/Switch';
import Wrapper from '../../../components/wrapper';
import theme from '../../../config/theme';
import {navigationRef} from '../../../navigation';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import SubsErrorModal from '../../../components/SubsErrorModal';
import {saveTaxSettings, setTaxSettings} from '../../../store/Customers';
import Toast from 'react-native-toast-message';
import {
  formatWithCommas,
  maxDecInputVal,
  nonNegDecValRegex,
} from '../../../config/constants';

const TaxSettings = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const {taxSettings: initialTaxSettings} = useAppSelector(
    state => state.Customers,
  );
  const [error, setError] = useState('');
  const [taxSettings, setTaxSettingsState] = useState({
    taxEnabled: initialTaxSettings?.taxEnabled,
    taxRate: initialTaxSettings?.taxRate?.toString() ?? '',
    cardTaxEnabled: initialTaxSettings?.cardTaxEnabled ?? false,
    cardTaxRate: initialTaxSettings?.cardTaxRate?.toString(),
    perProductTaxEnabled: initialTaxSettings?.perProductTaxEnabled ?? false,
    roundTaxAmount: initialTaxSettings.roundTaxAmount ?? false,
    // fbrchargesEnabled: initialTaxSettings?.fbrchargesEnabled ?? false,
  });

  const [showModal, setShowModal] = useState(false);

  const isChanged = useMemo(() => {
    const normalize = obj => ({
      taxEnabled: !!obj?.taxEnabled,
      taxRate: parseFloat(obj?.taxRate) || 0,
      cardTaxEnabled: !!obj?.cardTaxEnabled,
      cardTaxRate: parseFloat(obj?.cardTaxRate) || 0,
      perProductTaxEnabled: !!obj?.perProductTaxEnabled,
      roundTaxAmount: !!obj?.roundTaxAmount,
    });

    const initialNormalized = normalize(initialTaxSettings);
    const currentNormalized = normalize(taxSettings);

    return (
      JSON.stringify(initialNormalized) !== JSON.stringify(currentNormalized)
    );
  }, [initialTaxSettings, taxSettings]);

  const handleToggle = key => {
    setTaxSettingsState(prevState => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };

  const handleInputChange = (key, val) => {
    const regex = /^(100(\.00?)?|[0-9]?\d(\.\d{0,2})?)$/;
    if (val === '' || regex.test(val)) {
      setTaxSettingsState(prevState => ({
        ...prevState,
        [key]: val,
      }));
    }
  };

  const setSettingsTax = () => {
    Keyboard.dismiss();
    let formattedTaxSettings;
    if (!taxSettings?.taxEnabled) {
      formattedTaxSettings = {
        taxEnabled: false,
        taxRate: 0,
        cardTaxEnabled: false,
        cardTaxRate: 0,
        perProductTaxEnabled: false,
        fbrchargesEnabled: false,
        roundTaxAmount: false,
      };
    } else {
      formattedTaxSettings = {
        ...taxSettings,
        taxRate: taxSettings.taxRate ? parseFloat(taxSettings.taxRate) : 0,
        cardTaxRate: taxSettings.cardTaxRate
          ? parseFloat(taxSettings.cardTaxRate)
          : 0,
      };
    }

    dispatch(setTaxSettings(formattedTaxSettings))?.then(res => {
      dispatch(saveTaxSettings(formattedTaxSettings));
      Toast.show({
        type: 'success',
        text1: t('TAX_SETTINGS_SAVED'),
      });
      if (!taxSettings?.taxEnabled) {
        navigationRef.goBack();
      }
    });
  };

  const TaxCard = () => (
    <View
      style={[
        styles.borderContainer5,
        styles.marginVS,
        {zIndex: 1},
        {marginBottom: moderateScale(100)},
      ]}>
      <Input
        customStyle={{marginTop: 0}}
        rightIcon="percent"
        label={t('ENTER_TAX_PERCENT')}
        placeholder={t('ENTER_TAX_PERCENT')}
        onChangeText={val => {
          const sanitizedInput = val?.replace(/[^0-9.]/g, '');

          if (nonNegDecValRegex.test(sanitizedInput) || sanitizedInput === '') {
            if (Number(sanitizedInput) > maxDecInputVal) {
              setError(t('DECIMAL_LIMIT_EXCEED'));
            } else {
              let formattedValue = sanitizedInput;
              formattedValue = formatWithCommas(sanitizedInput);
              handleInputChange('taxRate', formattedValue);
              setError('');
            }
          }
        }}
        labelValue={taxSettings.taxRate}
        keyboardType="numeric"
        error={''}
      />

      <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
        <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
          {t('APPLY_TAX')}
        </Text>
        <SwitchComp
          toggleSwitch={() => handleToggle('cardTaxEnabled')}
          value={taxSettings['cardTaxEnabled']}
        />
      </View>
      {taxSettings.cardTaxEnabled && (
        <Input
          customStyle={styles.marginTS}
          rightIcon="percent"
          // label={t('ENTER_CARD_TAX')}
          placeholder={t('ENTER_TAX_PERCENT')}
          onChangeText={val => {
            const sanitizedInput = val?.replace(/[^0-9.]/g, '');

            if (
              nonNegDecValRegex.test(sanitizedInput) ||
              sanitizedInput === ''
            ) {
              if (Number(sanitizedInput) > maxDecInputVal) {
                setError(t('DECIMAL_LIMIT_EXCEED'));
              } else {
                let formattedValue = sanitizedInput;
                formattedValue = formatWithCommas(sanitizedInput);
                handleInputChange('cardTaxRate', formattedValue);
                setError('');
              }
            }
          }}
          labelValue={taxSettings.cardTaxRate}
          keyboardType="numeric"
          error={''}
        />
      )}

      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {
            marginVertical:
              Platform.OS === 'ios' ? moderateScale(15) : moderateScale(5),
          },
        ]}>
        <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
          {t('PER_PROD_TAX')}
        </Text>
        <SwitchComp
          toggleSwitch={() => handleToggle('perProductTaxEnabled')}
          value={taxSettings['perProductTaxEnabled']}
        />
      </View>
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {
            marginVertical:
              Platform.OS === 'ios' ? moderateScale(15) : moderateScale(5),
          },
        ]}>
        <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
          {t('ROUND_OF_TAX')}
        </Text>
        <SwitchComp
          toggleSwitch={() => handleToggle('roundTaxAmount')}
          value={taxSettings['roundTaxAmount']}
        />
      </View>
      {/* <ToggleTab
        text={t('ENABLE_FBR_TXT')}
        toggleKey="fbrchargesEnabled"
        style={[{marginRight: moderateScale(-10)}]}
      /> */}
    </View>
  );

  return (
    <ScrollView
      keyboardShouldPersistTaps={'handled'}
      contentContainerStyle={[styles.main, {paddingHorizontal: 0}]}>
      <Wrapper>
        <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
        <BackButton
          title={t('TAX_SETTINGS')}
          onPress={() => navigationRef.goBack()}
        />

        <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
            {t('ENABLE_TEXT')}
          </Text>
          <SwitchComp
            toggleSwitch={() => handleToggle('taxEnabled')}
            value={taxSettings['taxEnabled']}
          />
        </View>
        {taxSettings.taxEnabled && TaxCard()}
      </Wrapper>
      <View style={styles.fixedButtonView}>
        <Btns
          btn2disable={!isChanged}
          btnText1={t('CANCEL')}
          btnText2={t('APPLY')}
          btnStyle1={{width: '48%'}}
          btnStyle={[{width: '48%', borderColor: theme.colors.border}]}
          textStyle={[styles.regularBold, {color: theme.colors.surface}]}
          onBtn1Press={() => {
            setTaxSettingsState({
              ...initialTaxSettings,
              taxRate: initialTaxSettings?.taxRate?.toString() ?? '',
              cardTaxRate: initialTaxSettings?.cardTaxRate?.toString() ?? '',
            });
          }}
          onBtn2Press={setSettingsTax}
          btn1Disable={!isChanged}
        />
      </View>
    </ScrollView>
  );
};

export default TaxSettings;
