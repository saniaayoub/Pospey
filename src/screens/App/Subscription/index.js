import {default as React, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {FlatList, Platform, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import Toast from 'react-native-toast-message';
import styles from '../../../GlobalStyles';
import {Checkmark, CrossMark} from '../../../assets/svgs';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Card from '../../../components/Card';
import Icon from '../../../components/Icon';
import PopUp from '../../../components/PopUp';
import CustomRBSheet from '../../../components/RBSheet';
import SwitchComp from '../../../components/Switch';
import WebViewThatOpensLinksInNavigator from '../../../components/webView';
import Wrapper from '../../../components/wrapper';
import theme from '../../../config/theme';
import {formatNumber, getUserLocale} from '../../../helper/functions';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {
  addSubscriptions,
  getPackages,
  getSubscriptions,
  setSubscribed,
} from '../../../store/onBoarding';
import i18next from 'i18next';

const Subscription = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();

  const fromHistory = route?.params?.from === 'history';
  const heightPerOption = moderateScale(80);
  const durationRbRef = useRef();
  const paymentRBRef = useRef();
  const addFeaRbRef = useRef();
  const popupRef = useRef();

  const langDir = i18next.dir();

  const userData = useAppSelector(state => state?.onBoarding.userData);
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  let selectedStyle = {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.secondary,
  };

  const features = [
    {name: 'Billings'},
    {name: 'Upload Via File'},
    {name: 'Manage Stock'},
    {name: 'Thermal Printer'},
    {name: 'Manage Customers'},
    {name: 'Taxation Setting'},
    {name: 'Low Stock Alerts'},
    {name: 'Basic Reports'},
    {name: 'Add Products'},
    {name: 'Multi-User Staff'},
    {name: 'Order History'},
    {name: 'Advanced Reports'},
    {name: ''},
    {name: 'Woo-commerce Integration (1 Site)'},
  ];

  const [url, setUrl] = useState('');
  const [unsavedAddFea, setUnsavedAddFea] = useState([]);
  const [addFeatures, setAddFeature] = useState([]);
  const [selfeatures, setSelFeature] = useState([]);
  const [mainPackages, setMainPackages] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [totalAfterDisc, setTotalAfterDisc] = useState(0);
  const [planDiscount, setPlanDiscount] = useState(0);
  const userLocale = getUserLocale();
  const isOneTimePkg = selectedPlan?.packageName === 'One-Time Plan';
  const isStarterPkg = selectedPlan?.packageName === 'Starter Plan';
  const [currentPlan, setCurrentPlan] = useState('');

  const isCurPlanOneTime = currentPlan === 'One-Time Plan' && fromHistory;
  const isPremium = selectedPlan?.packageName === 'Premium Plan';

  const filteredAddons = isStarterPkg
    ? addFeatures
    : addFeatures?.filter(e => e?.packageName !== 'Basic Reports');
  const addtotalAmount =
    isPremium || isOneTimePkg
      ? 0
      : filteredAddons?.reduce(
          (sum, elem) => sum + (elem?.isEnabled ? elem?.baseAmount || 0 : 0),
          0,
        );

  const addtotalAmountWithDur = selectedDuration
    ? selectedDuration * addtotalAmount
    : addtotalAmount;

  const total =
    selectedPlan && selectedDuration
      ? selectedDuration * selectedPlan?.baseAmount
      : selectedPlan?.baseAmount ?? 0;

  const referralDiscount = selectedPlan
    ? selectedPlan?.forInvitationBenefitAmount +
      selectedPlan?.invitedByBenefitAmount
    : 0;

  const hasAddOns = addFeatures?.some(e => e?.isEnabled);

  useEffect(() => {
    if (fromHistory) {
      fetchSubscriptions();
    }
    fetchPackages();
  }, []);

  const toggleSwitch = index => {
    setUnsavedAddFea(prev => {
      const updated = prev?.map(e => e);
      updated[index].isEnabled = !updated[index].isEnabled;
      return updated;
    });
  };

  function reorderPackagesByVisualLayout(packages) {
    const visualOrder = [
      'Starter Plan',
      'One-Time Plan',
      'Basic Plan',
      'Premium Plan',
    ];

    const packageMap = {};
    packages.forEach(pkg => {
      packageMap[pkg.packageName] = pkg;
    });

    return visualOrder.map(name => packageMap[name]).filter(Boolean);
  }

  const fetchSubscriptions = () => {
    dispatch(getSubscriptions()).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let subscriptions = res?.payload?.body?.row;

        const currentPlan = subscriptions
          ?.filter(
            item =>
              item?.subscriptionName !== 'Starter Plan' &&
              item?.isPaid &&
              item?.subscriptionStatus == 'Current',
          )
          ?.find(subs => !subs?.isAddon);

        setCurrentPlan(currentPlan?.subscriptionName);
      }
    });
  };

  const fetchPackages = () => {
    dispatch(getPackages()).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let list = res?.payload?.body?.packages?.row;

        let sorted = reorderPackagesByVisualLayout(
          list?.filter(e => !e?.isAddon),
        );

        setMainPackages(sorted);
        setAddFeature(list?.filter(e => e?.isAddon));
        setUnsavedAddFea(list?.filter(e => e?.isAddon));

        let initPlan = list?.find(
          e => !e?.isAddon && e?.packageName == 'Starter Plan',
        );

        if (!fromHistory && initPlan) {
          setSelectedPlan(initPlan);
          filterFeatures(initPlan);
        } else {
          if (isCurPlanOneTime) {
            initPlan = list?.find(e => e?.packageName == currentPlan);
          }
        }
      }
    });
  };

  const buyPackage = paymentType => {
    paymentRBRef?.current?.close();
    let addIDs = addFeatures?.filter(e => e?.isEnabled)?.map(e => e?.packageID);

    let form = {
      packageIds:
        isPremium || isOneTimePkg
          ? [selectedPlan?.packageID]
          : isCurPlanOneTime || isStarterPkg || !selectedPlan
          ? [...addIDs]
          : [selectedPlan?.packageID, ...addIDs],
      noOfMonth: selectedDuration ? selectedDuration : 1,
      paymentMode: paymentType,
    };

    dispatch(addSubscriptions(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        if (res?.payload?.body?.formUrl) {
          setUrl(res?.payload?.body?.formUrl);
        } else {
          popupRef?.current?.open();
        }
      }
    });
  };

  const filterFeatures = (item, addons = []) => {
    // 1. Create a map of accessList for quick lookup

    if (!item) {
      return;
    }
    const accessMap = Object.fromEntries(
      item?.packageDetails?.map(item => [item.name, item]),
    );

    // 2. Include enabled addons by matching their packageName with features' name
    addons?.forEach(addon => {
      if (addon.isEnabled && addon.packageName) {
        accessMap[addon.packageName] = {
          ...addon.packageDetails?.[0], // assuming 1 detail per addon
          name: addon.packageName,
        };
      }
    });

    // 2. Match access with features
    const updatedFeatures = features?.map(item => {
      const match =
        item?.name === 'Order History'
          ? accessMap['Order History - All Time'] ?? accessMap[item.name]
          : accessMap[item.name];

      return {
        ...item,
        ...(match || {}),
        available: !!match,
      };
    });

    // 3. Split into two arrays based on even/odd index
    const leftFeatures = updatedFeatures.filter((_, index) => index % 2 === 0);
    const rightFeatures = updatedFeatures.filter((_, index) => index % 2 === 1);

    setSelFeature({leftFeatures, rightFeatures});
  };

  const onPressPlan = item => {
    if (selectedPlan?.packageName === item?.packageName && fromHistory) {
      setSelectedPlan(null);
      setSelFeature({});
      setTotalAfterDisc(0);
      setPlanDiscount(0);
    } else {
      setSelectedPlan(item);
      filterFeatures(
        item,
        item?.packageName === 'One-Time Plan' ? [] : addFeatures,
      );
      setTotalAfterDisc(item?.baseAmount);
      setPlanDiscount(item?.packageDiscount);
    }
  };

  const RenderPlan = ({item, width}) => {
    let isItemOnetime = item?.packageName === 'One-Time Plan';
    let disable =
      (isCurPlanOneTime && item?.packageName !== 'Premium Plan') ||
      (fromHistory && item?.packageName === 'Starter Plan');
    return (
      <TouchableOpacity
        disabled={disable}
        onPress={() => onPressPlan(item)}
        style={[
          styles.borderContainer5,
          styles.paddingHS,
          styles.marginBS,
          styles.halfWidth,
          selectedPlan?.packageName === item?.packageName && !disable
            ? selectedStyle
            : null,
          disable && {opacity: 0.4},
          styles.justifyBetween,
          {width: width ?? '48%'},
        ]}>
        <Text style={[styles.normalBold, {color: theme.colors.darkText}]}>
          {item?.packageName}
        </Text>
        {item?.packageName !== 'Starter Plan' ? (
          <Text
            style={[
              styles.smallText,
              {marginTop: moderateScale(3)},
              isItemOnetime && {textDecorationLine: 'line-through'},
            ]}>
            {isItemOnetime
              ? `${currency} ${formatNumber(item?.baseAmount)}`
              : t('STARTS_FROM')}
          </Text>
        ) : (
          <Text
            style={[styles.smallText, {marginTop: -moderateScale(10)}]}></Text>
        )}

        <View style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
          <Text
            style={[
              styles.regularBold,
              {marginTop: -moderateScale(3), color: theme.colors.primary},
            ]}>
            {currency}{' '}
            {isItemOnetime
              ? formatNumber(item?.packageAmount)
              : formatNumber(item?.packageAmount - item?.packageDiscount)}
          </Text>
          <Text
            style={[
              styles.smallTabText,
              {
                paddingBottom: 0,
                color: theme.colors.greyText,
                marginTop: -moderateScale(5),
              },
            ]}>
            {item?.packagePeriod}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  let height = moderateScale(350);
  if (isOneTimePkg) {
    height = moderateScale(280);
  } else if (
    (!isPremium && hasAddOns) ||
    (selectedDuration && selectedDuration !== 3)
  ) {
    height = moderateScale(400);
  } else if (!isPremium && selectedDuration && hasAddOns && selectedPlan) {
    height = moderateScale(450);
  }

  const RenderDuration = ({duration, index}) => {
    let amount =
      isOneTimePkg || isStarterPkg || !selectedPlan
        ? duration * addtotalAmount
        : selectedPlan?.baseAmount * duration;
    let discount =
      !isOneTimePkg && selectedPlan
        ? selectedPlan?.packageDiscount * duration * index
        : 0;

    let amtAfterdisc = amount - discount;

    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedDuration(duration);
          setTotalAfterDisc(amtAfterdisc);
          setPlanDiscount(
            isOneTimePkg ? planDiscount : selectedPlan?.packageDiscount * index,
          );
        }}
        style={[
          styles.borderContainer3,
          styles.paddingHS,
          styles.marginBS,
          {
            width: '32%',
            paddingVertical: moderateScale(5),
          },
          selectedDuration === duration ? selectedStyle : null,
        ]}>
        <Text
          style={[
            styles.normalSmall,
            styles.marginBXS,
            {color: theme.colors.darkGrey},
          ]}>
          {duration} {t('MONTHS')}
        </Text>
        {duration !== 3 && !isOneTimePkg && !isStarterPkg ? (
          <Text
            style={[
              styles.smallTabText,
              {
                textDecorationLine: 'line-through',
                color: theme.colors.inputText,
                paddingBottom: 0,
              },
            ]}>
            {currency} {formatNumber(amount)}
          </Text>
        ) : (
          <Text style={[styles.smallTabText, {paddingBottom: 0}]}></Text>
        )}

        <Text
          style={[
            styles.regularBold,
            {marginTop: -moderateScale(5), color: theme.colors.primary},
          ]}>
          {currency} {formatNumber(amtAfterdisc)}
        </Text>
      </TouchableOpacity>
    );
  };

  const Amount = ({title, amount, amount2, color1, color2, textBold}) => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,

          {
            width: '100%',
            marginBottom: Platform.OS == 'ios' ? moderateScale(5) : 0,
          },
        ]}>
        <Text
          style={[
            textBold ? styles.normalBold : styles.normalSmall,
            {color: color1 ?? theme.colors.darkText},
          ]}>
          {title}
        </Text>
        <Text
          style={[
            textBold ? styles.normalBold : styles.normalSmall,
            {color: color2 ?? theme.colors.darkText},
          ]}>
          {amount2 ? amount2 : `${currency} ${formatNumber(amount)}`}
        </Text>
      </View>
    );
  };

  const displayName = item => {
    if (
      (item.name === 'Billings' || item?.name === 'Add Products') &&
      !isStarterPkg
    ) {
      return `${item.name} ${item?.limitType}`;
    }

    if (item.name === 'Billings' && isStarterPkg) {
      return `${item?.limit ?? ''} ${item?.name} / Day`;
    }

    if (item.name === 'Multi-User Staff' && item?.limitType === 'Fixed') {
      return `Multi-User (${item?.limit} Staff)`;
    }

    if (item.name === 'Order History' && item.limit === null) {
      return `${item?.name} - All Time`;
    }

    // Default case
    let suffix = '';
    if (item?.limit) {
      const type = item?.limitType?.replace(/Per\s*/g, '') || '';
      suffix = ` - ${item.limit} ${type}`;
    }

    return `${item?.name}${suffix}`;
  };

  const FeatureItem = ({item}) => {
    if (!item?.name) return null;

    return (
      <View
        style={[
          styles.row,
          styles.justifyStart,
          styles.marginBXS,
          {width: '90%'},
        ]}>
        <View style={{marginTop: moderateScale(3)}}>
          {item?.available ? <Checkmark /> : <CrossMark />}
        </View>
        <Text
          style={[
            styles.normalSmall,
            styles.marginLXS,
            {
              color: theme.colors.greyText,
              lineHeight: moderateScale(20),
            },
          ]}>
          {displayName(item)}
        </Text>
      </View>
    );
  };

  const onPressAddFeatures = () => {
    let temp = addFeatures?.map(e => ({...e}));

    temp?.filter(
      e =>
        selectedPlan?.packageDetails?.findIndex(
          detail =>
            e?.packageName?.includes(detail?.name) && detail?.limit === null,
        ) === -1,
    );

    setUnsavedAddFea(temp);
    addFeaRbRef?.current?.open();
  };

  return (
    <>
      {url ? (
        <WebViewThatOpensLinksInNavigator
          url={url}
          setUrl={setUrl}
          onSuccess={() => {
            Toast.show({
              type: 'success',
              text1: t('PAYMENT_SUCCESSFUL'),
              text2: t('UNDER_VERIFICATION_TEXT'),
            });
            dispatch(setSubscribed(true));
            setUrl('');
          }}
        />
      ) : (
        <>
          <Wrapper>
            <BackButton
              title={t('SUBSCRIPTION')}
              leftBtn={fromHistory ? true : false}
              onPress={() => navigation.goBack()}
              style={styles.marginBS}
            />
            {/*============== PLANS ============== */}

            {mainPackages?.length ? (
              <RenderPlan item={mainPackages?.[0]} width={'100%'} />
            ) : null}
            {mainPackages?.length ? (
              <View style={{height: 'auto'}}>
                <FlatList
                  data={mainPackages?.filter(
                    e => e?.packageName !== 'Starter Plan',
                  )}
                  scrollEnabled={false}
                  showsVerticalScrollIndicator={false}
                  numColumns={2}
                  keyExtractor={(elem, index) => index?.toString()}
                  columnWrapperStyle={[styles.fullWidth, styles.justifyBetween]}
                  renderItem={({item}) => <RenderPlan item={item} />}
                />
              </View>
            ) : (
              <View style={[styles.centerAlign]}>
                {/* <ActivityIndicator size={'small'} color={theme.colors.primary} /> */}
              </View>
            )}

            {selfeatures?.leftFeatures ? (
              <View style={[styles.paddingTS, styles.paddingS, styles.radius]}>
                <Text style={[styles.regularBold, styles.marginBS]}>
                  {t('FEATURES')}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                  }}>
                  {/* Left Column */}
                  <View
                    style={{
                      width: '48%',
                    }}>
                    {selfeatures?.leftFeatures?.map((item, index) => (
                      <FeatureItem key={`left-${index}`} item={item} />
                    ))}
                  </View>

                  {/* Right Column */}
                  <View style={{width: '48%'}}>
                    {selfeatures?.rightFeatures?.map((item, index) => (
                      <FeatureItem key={`right-${index}`} item={item} />
                    ))}
                  </View>
                </View>
              </View>
            ) : null}

            {/*============== ADDITIONAL FEATURES ============== */}
            {isPremium || isOneTimePkg ? null : (
              <TouchableOpacity
                onPress={onPressAddFeatures}
                style={[
                  styles.row,
                  styles.centerAlign,
                  styles.justifyBetween,
                  styles.inputContainer,
                  styles.paddingS,
                  styles.marginVS,
                  {
                    height: moderateScale(70),
                    flexDirection: langDir === 'rtl' ? 'row-reverse' : 'row',
                  },
                ]}>
                <View
                  style={[
                    styles.centerAlign,
                    {
                      alignSelf: langDir === 'rtl' ? 'flex-end' : 'flex-start',
                      flex: 1,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.normalBold,
                      styles.marginBXS,
                      {color: theme.colors.darkText},
                      {
                        textAlign: langDir === 'rtl' ? 'right' : 'left',
                        alignSelf:
                          langDir === 'rtl' ? 'flex-end' : 'flex-start',
                      },
                    ]}>
                    {t('ADD_FEATURES')}
                  </Text>

                  <Text
                    style={[
                      styles.smallText,
                      {
                        textAlign: langDir === 'rtl' ? 'right' : 'left',
                        alignSelf:
                          langDir === 'rtl' ? 'flex-end' : 'flex-start',
                      },
                    ]}>
                    {t('SELECT_ANY_ADD_FEATURES')}
                  </Text>
                </View>

                <Icon
                  name={'chevron-down'}
                  size={moderateScale(24)}
                  color={theme.colors.darkGrey}
                />
              </TouchableOpacity>
            )}

            <CustomRBSheet
              rbsheetRef={addFeaRbRef}
              height={
                Math.min(
                  (selectedPlan
                    ? unsavedAddFea?.filter(
                        e =>
                          selectedPlan?.packageDetails?.findIndex(
                            detail =>
                              e?.packageName?.includes(detail?.name) &&
                              detail?.limit === null,
                          ) === -1,
                      )
                    : unsavedAddFea
                  ).length * heightPerOption,
                  moderateScale(200),
                ) + moderateScale(200)
              }>
              <View style={[styles.centerAlign]}>
                <Text
                  style={[
                    styles.heading2,
                    styles.marginVXS,
                    {color: theme.colors.darkText},
                  ]}>
                  {t('ADD_FEATURES')}
                </Text>

                {(selectedPlan
                  ? unsavedAddFea?.filter(
                      e =>
                        selectedPlan?.packageDetails?.findIndex(
                          detail =>
                            e?.packageName?.includes(detail?.name) &&
                            detail?.limit === null,
                        ) === -1,
                    )
                  : unsavedAddFea
                )?.map((feature, index) => {
                  return (
                    <View
                      style={[
                        styles.row,
                        styles.centerAlign,
                        styles.justifyBetween,
                        styles.marginVXS,
                        {width: '100%'},
                      ]}>
                      <Text
                        style={[
                          styles.normalSmall,
                          {color: theme.colors.darkGrey, width: '50%'},
                        ]}>
                        {feature?.packageName}
                      </Text>
                      <View
                        style={[
                          styles.row,
                          styles.centerAlign,
                          styles.justifyBetween,
                        ]}>
                        <Text
                          style={[
                            styles.normalBold,
                            styles.marginRS,
                            {color: theme.colors.darkText},
                          ]}>
                          {currency} {formatNumber(feature?.baseAmount)}/
                          <Text style={styles.smallText}>
                            {feature?.packagePeriod}
                          </Text>
                        </Text>
                        <SwitchComp
                          value={feature.isEnabled}
                          toggleSwitch={() => {
                            let index1 = unsavedAddFea.findIndex(
                              e => e?.packageName === feature?.packageName,
                            );
                            toggleSwitch(index1);
                          }}
                        />
                      </View>
                    </View>
                  );
                })}

                <Button
                  title={t('SAVE')}
                  onPress={() => {
                    setAddFeature(unsavedAddFea?.map(e => e));

                    filterFeatures(
                      selectedPlan,
                      unsavedAddFea?.map(e => e),
                    );
                    addFeaRbRef?.current?.close();
                  }}
                  style={{width: '100%', marginVertical: moderateScale(25)}}
                />
              </View>
            </CustomRBSheet>

            <CustomRBSheet rbsheetRef={durationRbRef} height={height}>
              <View style={[styles.centerAlign]}>
                <Text
                  style={[
                    styles.heading2,
                    styles.marginBM,
                    {color: theme.colors.darkText},
                  ]}>
                  {t('SELECT_DURATION')}
                </Text>

                {isOneTimePkg ? null : (
                  <View
                    style={[
                      styles.row,
                      styles.centerAlign,
                      styles.justifyBetween,
                      {width: '100%'},
                    ]}>
                    {[3, 6, 12]?.map((duration, index) => {
                      return (
                        <RenderDuration duration={duration} index={index} />
                      );
                    })}
                  </View>
                )}

                <View style={[styles.borderContainer5, styles.paddingHM]}>
                  {selectedPlan ? (
                    <Amount
                      title={`${selectedPlan?.packageName} (${
                        isOneTimePkg ? t('LIFETIME') : t('MONTH')
                      })`}
                      amount={selectedPlan?.baseAmount}
                    />
                  ) : null}

                  {planDiscount > 0 &&
                  (selectedDuration > 3 || isOneTimePkg) ? (
                    <Amount
                      title={`${t('PLAN_DISC')}`}
                      amount2={`(${currency} ${formatNumber(planDiscount)})`}
                      color2={theme.colors.green}
                    />
                  ) : null}

                  {addtotalAmount > 0 ? (
                    <Amount
                      title={`${t('ADD_FEATURES')} (${t('MONTH')})`}
                      amount={addtotalAmount}
                    />
                  ) : null}

                  {addtotalAmount > 0 &&
                  selectedDuration &&
                  selectedPlan &&
                  !isStarterPkg ? (
                    <Amount
                      title={`${t('SUB_TOTAL')} (${t('MONTH')})`}
                      amount={
                        addtotalAmount + selectedPlan?.baseAmount - planDiscount
                      }
                    />
                  ) : null}

                  {referralDiscount > 0 ? (
                    <Amount
                      title={t('REFERRAL_DISCOUNT')}
                      amount2={`(${currency} ${referralDiscount})`}
                      color2={theme.colors.green}
                    />
                  ) : null}

                  {hasAddOns || selectedDuration || isOneTimePkg ? (
                    <Amount
                      textBold={true}
                      title={`${t('TOTAL')} ${
                        selectedDuration
                          ? `(${selectedDuration} ${t('MONTHS')})`
                          : ''
                      }`}
                      amount={formatNumber(
                        Number(
                          addtotalAmountWithDur +
                            (isOneTimePkg
                              ? selectedPlan?.packageAmount
                              : selectedPlan?.packageDiscount > 0
                              ? totalAfterDisc
                              : total) -
                            referralDiscount,
                        ),
                      )}
                    />
                  ) : null}
                </View>
                <Button
                  disable={!selectedDuration && !isOneTimePkg}
                  title={t('PAY_NOW')}
                  onPress={() => {
                    durationRbRef?.current?.close();
                    setTimeout(() => {
                      paymentRBRef?.current?.open();
                    }, 200);
                  }}
                  style={{width: '100%', marginVertical: moderateScale(25)}}
                />
              </View>
            </CustomRBSheet>

            <CustomRBSheet
              rbsheetRef={paymentRBRef}
              height={moderateScale(200)}>
              <View style={[styles.centerAlign]}>
                <Text
                  style={[
                    styles.heading2,
                    styles.marginTS,
                    styles.marginBM,
                    {color: theme.colors.darkText},
                  ]}>
                  {t('CHOOSE_PAY_OPTION')}
                </Text>

                <Card
                  title={t('CASH')}
                  leftImage={'cash'}
                  style={[styles.paddingVS, styles.marginBXS, {width: '100%'}]}
                  onPress={() => {
                    buyPackage('Cash');
                  }}
                />
                {/* <Card
                  title={t('DEBIT_CREDIT')}
                  leftImage={'meezan'}
                  style={[styles.paddingVS, styles.marginVXS, {width: '100%'}]}
                  onPress={() => {
                    buyPackage('Card');
                  }}
                /> */}
              </View>
            </CustomRBSheet>

            <CustomRBSheet rbsheetRef={popupRef} height={moderateScale(280)}>
              <PopUp
                title={t('SUBS_ACT_PEND')}
                text={`${t('SUBS_ACT_PEND_DESC')} ${t('PLZ_WAIT_TEXT')}`}
                btnTitle1={t('OKAY')}
                onPress={() => {
                  popupRef.current.close();
                  if (fromHistory) {
                    navigation?.goBack();
                  } else {
                    dispatch(setSubscribed(true));
                  }
                }}
              />
            </CustomRBSheet>
          </Wrapper>
          <Button
            disable={
              !selectedPlan &&
              addFeatures?.findIndex(e => e?.isEnabled == true) == -1
            }
            title={
              isStarterPkg && addFeatures?.findIndex(e => e?.isEnabled) == -1
                ? t('START_FREE')
                : t('BUY_NOW')
            }
            style={{
              position: 'absolute',
              width: '90%',
              alignSelf: 'center',
              bottom: 0,
            }}
            onPress={() => {
              // If only starter plan selected
              if (
                isStarterPkg &&
                addFeatures?.findIndex(e => e?.isEnabled) == -1
              ) {
                dispatch(setSubscribed(true));
              } else {
                durationRbRef?.current.open();
                setSelectedDuration(null);
                setTotalAfterDisc(selectedPlan?.baseAmount);
              }
            }}
          />
        </>
      )}
    </>
  );
};

export default Subscription;
