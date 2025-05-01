import React, {useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Keyboard, ScrollView, Text, View} from 'react-native';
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
import ErrorModal from '../../../components/ErrorModal';
import {saveTaxSettings, setTaxSettings} from '../../../store/Customers';
import Toast from 'react-native-toast-message';

const TaxSettings = ({navigation}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();

  const {taxSettings: initialTaxSettings} = useAppSelector(
    state => state.Customers,
  );

  const [taxSettings, setTaxSettingsState] = useState({
    taxEnabled: initialTaxSettings?.taxEnabled ?? true,
    taxRate: initialTaxSettings?.taxRate?.toString() ?? '',
    cardTaxEnabled: initialTaxSettings?.cardTaxEnabled ?? false,
    cardTaxRate: initialTaxSettings?.cardTaxRate?.toString() ?? '',
    perProductTaxEnabled: initialTaxSettings?.perProductTaxEnabled ?? false,
    fbrchargesEnabled: initialTaxSettings?.fbrchargesEnabled ?? false,
  });

  const [showModal, setShowModal] = useState(false);

  const isChanged = useMemo(() => {
    const normalize = obj => ({
      ...obj,
      taxRate: parseFloat(obj?.taxRate) || 0, // Convert to number for comparison
      cardTaxRate: parseFloat(obj?.cardTaxRate) || 0,
    });
    return (
      JSON.stringify(normalize(initialTaxSettings)) !==
      JSON.stringify(normalize(taxSettings))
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

  const ToggleTab = ({text, toggleKey, style}) => (
    <View
      style={[styles.row, styles.centerAlign, styles.justifyBetween, style]}>
      <Text style={[styles.regularBold, {color: theme.colors.darkText}]}>
        {text}
      </Text>
      <SwitchComp
        toggleSwitch={() => handleToggle(toggleKey)}
        value={taxSettings[toggleKey]}
      />
    </View>
  );

  const TaxCard = () => (
    <View
      style={[
        styles.borderContainer5,
        styles.marginVS,
        {marginBottom: moderateScale(100)},
      ]}>
      <Input
        customStyle={{marginTop: 0}}
        rightIcon="percent"
        label={t('ENTER_TAX_PERCENT')}
        placeholder={t('ENTER_TAX_PERCENT')}
        onChangeText={val => handleInputChange('taxRate', val)}
        labelValue={taxSettings.taxRate}
        keyboardType="numeric"
        error={''}
      />
      <ToggleTab
        text={t('APPLY_TAX')}
        toggleKey="cardTaxEnabled"
        style={[styles.marginBS, {marginRight: moderateScale(-10)}]}
      />
      {taxSettings.cardTaxEnabled && (
        <Input
          customStyle={{marginTop: 0}}
          rightIcon="percent"
          label={t('ENTER_CARD_TAX')}
          placeholder={t('ENTER_TAX_PERCENT')}
          onChangeText={val => handleInputChange('cardTaxRate', val)}
          labelValue={taxSettings.cardTaxRate}
          keyboardType="numeric"
          error={''}
        />
      )}
      <ToggleTab
        text={t('PER_PROD_TAX')}
        toggleKey="perProductTaxEnabled"
        style={[styles.marginBS, {marginRight: moderateScale(-10)}]}
      />
      <ToggleTab
        text={t('ENABLE_FBR_TXT')}
        toggleKey="fbrchargesEnabled"
        style={[{marginRight: moderateScale(-10)}]}
      />
    </View>
  );

  return (
    <ScrollView
      keyboardShouldPersistTaps={'handled'}
      contentContainerStyle={[styles.main, {paddingHorizontal: 0}]}>
      <Wrapper>
        <ErrorModal isVisible={showModal} setIsVisible={setShowModal} />
        <BackButton
          title={t('TAX_SETTINGS')}
          onPress={() => navigationRef.goBack()}
        />
        <ToggleTab text={t('ENABLE_TEXT')} toggleKey="taxEnabled" />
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
          setTaxSettingsState(initialTaxSettings)
          }}
          onBtn2Press={setSettingsTax}
        />
      </View>
    </ScrollView>
  );
};

export default TaxSettings;
