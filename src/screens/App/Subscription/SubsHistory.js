import {default as React, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  FlatList,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import theme from '../../../config/theme';
import styles from '../../../GlobalStyles';
import {Checkmark, CrossMark} from '../../../assets/svgs';
import {moderateScale} from 'react-native-size-matters';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import Card from '../../../components/Card';
import CustomRBSheet from '../../../components/RBSheet';
import WebViewThatOpensLinksInNavigator from '../../../components/webView';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import moment from 'moment-timezone';
import SwitchComp from '../../../components/Switch';
import NoDataComp from '../../../components/NoDataComp';
import {useIsFocused} from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import {formatNumber, getUserLocale} from '../../../helper/functions';
import PopUp from '../../../components/PopUp';
import {getAllOrders} from '../../../store/Orders';
import {
  addSubscriptions,
  getPackages,
  setSubscribed,
  getSubscriptions,
} from '../../../store/onBoarding';

const SubsHistory = ({navigation, route}) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const durationRbRef = useRef();
  const popupRef = useRef();
  const paymentRBRef = useRef();
  const userData = useAppSelector(state => state?.onBoarding.userData);
  const currency = userData?.profileSettings?.currency?.currencySymbol?.trim();
  const scrollRef = useRef(null);
  const PLAN_WIDTH = moderateScale(273);
  const GAP = moderateScale(16); // Example horizontal margin/padding
  const isFocus = useIsFocused();

  const [url, setUrl] = useState(null);
  const [packages, setPackages] = useState([]);
  const [planName, setPlanName] = useState(null);
  const [addFeatures, setAddFeature] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeHeading, setActiveHeading] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [unsavedAddFea, setUnsavedAddFea] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [totalAfterDisc, setTotalAfterDisc] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [planDiscount, setPlanDiscount] = useState(0);
  const [billCount, setBillCount] = useState(0);

  let selectedStyle = {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.secondary,
  };

  useEffect(() => {
    if (isFocus) {
      fetchOrderCount();
    }
  }, [isFocus]);

  const fetchOrderCount = async () => {
    const form = {
      search: '',
      pageNumber: 1,
      pageSize: 2000,
    };

    await dispatch(getAllOrders(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let orders = res?.payload?.body?.orders;

        const today = new Date().toISOString().split('T')[0];

        const todaysOrders = orders?.filter(order => {
          const orderDate = order?.orderDate?.split('T')[0];
          return orderDate === today;
        });

        setBillCount(todaysOrders?.length);
      }
    });
  };

  const userLocale = getUserLocale();
  const referralDiscount =
    selectedPlan?.forInvitationBenefitAmount +
    selectedPlan?.invitedByBenefitAmount;

  const addtotalAmount =
    selectedPlan?.packageName === 'Premium Plan'
      ? 0
      : addFeatures?.reduce(
          (sum, elem) => sum + (elem?.isEnabled ? elem?.baseAmount || 0 : 0),
          0,
        );
  const addtotalAmountWithDur = selectedDuration
    ? selectedDuration * addtotalAmount
    : addtotalAmount;

  const totalWithDuration = selectedDuration
    ? selectedDuration * selectedPlan?.baseAmount
    : selectedPlan?.baseAmount;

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

  useEffect(() => {
    if (isFocus) {
      fetchSubscriptions();
      fetchPackages();
    }
  }, [isFocus]);

  const fetchSubscriptions = () => {
    dispatch(getSubscriptions()).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let pkgList = res?.payload?.body?.row;

        setSubscriptions(pkgList);
      }
    });
  };

  const fetchPackages = () => {
    dispatch(getPackages()).then(res => {
      if (res?.error?.message !== 'Rejected') {
        let pkgList = res?.payload?.body?.packages?.row;

        setPackages(pkgList);
        setAddFeature(pkgList?.filter(e => e?.isAddon));
        setUnsavedAddFea(pkgList?.filter(e => e?.isAddon));
      }
    });
  };

  const toggleSwitch = index => {
    const updated = [...addFeatures];
    updated[index].isEnabled = !updated[index].isEnabled;
    setAddFeature(updated);
  };

  const filterFeatures = item => {
    // Create a map of accessList for quick lookup
    let updatedFeatures;
    if (item) {
      const accessMap = Object.fromEntries(
        item?.subscriptionDetails?.map(item => [item.name, item]),
      );

      updatedFeatures = features?.map(item => {
        const match = accessMap[item.name];
        return {
          ...item,
          ...(match || {}),
          available: !!match,
        };
      });
    }
    // 3. Split into two arrays based on even/odd index
    const leftFeatures = updatedFeatures?.filter((_, index) => index % 2 === 0);
    const rightFeatures = updatedFeatures?.filter(
      (_, index) => index % 2 === 1,
    );
    return {leftFeatures, rightFeatures};
  };

  const buyPackage = paymentType => {
    paymentRBRef?.current?.close();

    let addIDs = addFeatures?.filter(e => e?.isEnabled)?.map(e => e?.packageID);
    let form = {
      packageIds: [selectedPlan?.packageID, ...addIDs],
      noOfMonth: selectedDuration ? selectedDuration : 1,
      paymentMode: paymentType,
    };

    dispatch(addSubscriptions(form)).then(res => {
      if (res?.error?.message !== 'Rejected') {
        if (res?.payload?.body?.formUrl) {
          setUrl(res?.payload?.body?.formUrl);
        } else {
          popupRef?.current?.open();
          fetchSubscriptions();
        }
      }
    });
  };

  const handlePress = heading => {
    setActiveHeading(heading);
  };

  let style = {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
  };

  const trialPackage = subscriptions?.find(
    item => item?.subscriptionName === 'Starter Plan',
  );

  const nonTrialPackages = subscriptions?.filter(
    item => item?.subscriptionName !== 'Starter Plan',
  );

  const currentPlans = nonTrialPackages?.filter(
    item => item?.isPaid && item?.subscriptionStatus == 'Current',
  );

  const selfeatures = filterFeatures(
    currentPlans?.length
      ? currentPlans?.find(e => !e?.isAddon)
      : typeof trialPackage == 'object'
      ? trialPackage
      : null,
  );

  const handleScroll = event => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const itemWidth = PLAN_WIDTH + GAP;
    const currentIndex = Math.round(offsetX / itemWidth);
    setActiveIndex(currentIndex);
  };

  const findPackage = item => {
    let pkg = packages?.find(e => e?.packageName === item?.subscriptionName);
    if (pkg) {
      setSelectedPlan(pkg);
      setTotalAfterDisc(pkg?.baseAmount);
      setPlanDiscount(pkg?.packageDiscount);
    }

    if (!item?.isAddon) {
      const subscriptionNames = subscriptions
        ?.filter(e => e?.isAddon && e?.subscriptionStatus === 'Current') //change it to current
        .map(e => e.subscriptionName.trim());

      const updatedFeatures = unsavedAddFea.map(feature => ({
        ...feature,
        isEnabled: subscriptionNames.includes(feature.packageName.trim()),
      }));

      setAddFeature(updatedFeatures);
    } else {
      setAddFeature([]);
    }

    setPlanName(item?.subscriptionName);
    durationRbRef?.current?.open();
  };

  const Amount = ({title, amount, amount2, color1, color2}) => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          styles.marginBXS,
          {width: '100%'},
        ]}>
        <Text
          style={[
            styles.normalSmall,
            {color: color1 ? color1 : theme.colors.darkText},
          ]}>
          {title}
        </Text>
        <Text
          style={[
            styles.normalSmall,
            {color: color2 ? color2 : theme.colors.darkText},
          ]}>
          {amount2 ? amount2 : `${currency} ${formatNumber(amount)}`}
        </Text>
      </View>
    );
  };

  const RenderDuration = ({duration, index}) => {
    let amount = selectedPlan?.baseAmount * duration;
    let discount = selectedPlan?.packageDiscount * duration * index;
    let amtAfterdisc = amount - discount;
    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedDuration(duration);
          setTotalAfterDisc(amtAfterdisc);

          setPlanDiscount(selectedPlan?.packageDiscount * index);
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
            styles.marginBS,
            {color: theme.colors.darkGrey},
          ]}>
          {duration} {t('MONTHS')}
        </Text>

        {duration !== 3 ? (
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

  const RenderPlan = ({item, textLimit = 16, style, text, disabled}) => {
    const subscriptionStart = new Date(item?.subscriptionStart); // treated as UTC
    const subscriptionEnd = new Date(item?.subscriptionEnd); // treated as UTC
    const now = new Date();
    const isStartInFuture = subscriptionStart > now;
    const isEndInFuture = subscriptionEnd > now;

    let value = isStartInFuture
      ? {text: t('UPCOMING'), color: theme.colors.secondary3}
      : isEndInFuture
      ? {text: t('CURRENT'), color: theme.colors.primary}
      : !isEndInFuture
      ? {text: t('EXPIRED'), color: theme.colors.darkText}
      : null;

    let isStarter = item.subscriptionName === 'Starter Plan';
    return (
      <View
        style={[
          styles.borderContainer3,
          styles.row,
          styles.justifyBetween,
          styles.planStyle,
          style,
        ]}>
        <View
          style={[
            styles.justifyBetween,
            Platform.OS === 'windows' ? null : {width: '70%'},
          ]}>
          <Text
            style={[
              styles.regularBold,
              styles.marginBS,
              {color: theme.colors.darkText},
            ]}>
            {item?.subscriptionName?.length > textLimit
              ? `${item?.subscriptionName?.substring(0, textLimit - 3)}...`
              : item?.subscriptionName}
          </Text>

          {!item?.isPaid ? (
            <Text style={[styles.normalBold, {color: theme.colors.darkGrey}]}>
              {t('REQUEST_DATE')}:{' '}
              <Text
                style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
                {moment(item?.subscriptionCreatedDate)?.format('DD MMM YYYY')}
              </Text>
            </Text>
          ) : isStarter ? (
            <Text style={[styles.normalBold, {color: theme.colors.darkGrey}]}>
              {25 - billCount} Bills Left / Day
            </Text>
          ) : item?.packagePeriod === 'Unlimited' ? null : (
            <Text style={[styles.normalBold, {color: theme.colors.darkGrey}]}>
              {t('EXP_DATE')}:{' '}
              <Text
                style={[styles.normalSmall, {color: theme.colors.darkGrey}]}>
                {moment(item?.subscriptionEnd)?.format('DD MMM YYYY')}
              </Text>
            </Text>
          )}
        </View>
        <View
          style={[
            styles.centerAlign,
            styles.justifyBetween,

            {alignItems: 'flex-end'},
            Platform.OS === 'windows'
              ? {alignItems: 'center', justifyContent: 'center'}
              : null,
          ]}>
          <Text
            style={[
              styles.regularBold,
              styles.marginBS,
              {fontFamily: theme.fonts.bold},
            ]}>
            {currency} {formatNumber(item?.subscriptionAmount)}
          </Text>
          {item?.isPaid && text ? (
            <TouchableOpacity
              onPress={() => {
                const pendingPkg = nonTrialPackages
                  ?.slice()
                  .reverse()
                  .find(e => e?.subscriptionStatus === 'Pending');

                if (pendingPkg) {
                  navigation?.navigate('PendingSubscription', {
                    pkg: pendingPkg,
                  });
                } else {
                  setSelectedDuration(null);
                  findPackage(item);
                }
              }}
              style={[
                styles.back,
                styles.centerAlign,
                Platform.OS === 'windows' && {
                  paddingTop: 5,
                  paddingBottom: 5,
                },
                !disabled && {backgroundColor: theme.colors.primary},
              ]}>
              <Text
                style={[
                  styles.smallText,

                  !disabled && {color: theme.colors.surface},
                ]}>
                {text}
              </Text>
            </TouchableOpacity>
          ) : !isStarter ? (
            <Text
              style={[
                styles.normalBold,
                {
                  color:
                    item?.subscriptionStatus == 'Pending'
                      ? theme.colors.yellow
                      : value?.color,
                },
              ]}>
              {item?.subscriptionStatus}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  const displayName = item => {
    let isStarterPkg =
      trialPackage?.subscriptionName === 'Starter Plan' &&
      currentPlans?.length == 0;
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

    return `${item.name}${suffix}`;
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
  return (
    <>
      {url ? (
        <WebViewThatOpensLinksInNavigator
          url={url}
          setUrl={setUrl}
          onSuccess={() => {
            setUrl('');
            Toast.show({
              type: 'success',
              text1: t('PAYMENT_SUCCESSFUL'),
              text2: t('UNDER_VERIFICATION_TEXT'),
            });
            fetchSubscriptions();
          }}
        />
      ) : (
        <ScrollView
          style={[
            {
              backgroundColor: theme.colors.surface,
              height: '100%',
            },
          ]}>
          <BackButton
            title={t('SUBSCRIPTION')}
            onPress={() => navigation.goBack()}
            style={[styles.paddingHL, styles.marginBXS]}
          />
          {/*============== PLANS ============== */}
          <View style={[styles.paddingHL]}>
            {trialPackage && !currentPlans?.length ? (
              // Single trial package view
              <RenderPlan
                item={trialPackage}
                disabled={true}
                style={[styles.marginBS, styles.marginRL, {width: '100%'}]}
              />
            ) : // Multiple packages with ScrollView
            currentPlans?.length ? (
              <ScrollView
                horizontal={currentPlans?.length > 1 ? true : false}
                showsHorizontalScrollIndicator={
                  Platform.OS === 'windows' ? true : false
                }
                onScroll={handleScroll}
                ref={scrollRef}>
                {currentPlans?.map((item, index) => (
                  <RenderPlan
                    item={item}
                    key={index}
                    text={
                      item?.packagePeriod === 'Unlimited' ? null : t('EXTEND')
                    }
                    style={[
                      styles.marginVS,
                      index === currentPlans?.length - 1 ? 0 : styles.marginRL,
                      {
                        width:
                          currentPlans?.length === 1
                            ? '100%'
                            : moderateScale(273),
                      },
                    ]}
                  />
                ))}
              </ScrollView>
            ) : null}
          </View>
          {currentPlans?.length > 1 ? (
            <View style={styles.dotsContainer}>
              {currentPlans?.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    activeIndex === index
                      ? styles.activeDot
                      : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>
          ) : null}

          <Button
            title={t('SUBS_PLANS')}
            onPress={() => {
              const pendingPkg = nonTrialPackages
                ?.slice()
                .reverse()
                .find(e => e?.subscriptionStatus === 'Pending');

              if (pendingPkg) {
                navigation?.navigate('PendingSubscription', {pkg: pendingPkg});
              } else {
                navigation?.navigate('Subscription', {
                  from: 'history',
                  plan: currentPlans?.length
                    ? currentPlans?.find(subs => !subs?.isAddon)
                    : null,
                });
              }
            }}
            style={[
              styles.whiteBtn,
              currentPlans?.length > 1 ? null : styles.marginTXS,
              Platform.OS == 'ios' ? null : {paddingVertical: moderateScale(5)},
              styles.marginHL,
            ]}
            textStyle={{color: theme.colors.primary}}
          />

          <View
            style={[
              styles.row,
              styles.justifyEvenly,
              // styles.marginB,
              styles.marginHL,
            ]}>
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
                Platform.OS == 'windows' && activeHeading === 1
                  ? {borderColor: theme.colors.primary}
                  : {borderColor: theme.colors.border},
              ]}>
              <Text
                style={[
                  styles.normalBold,
                  activeHeading === 2
                    ? styles.activeHeading
                    : {
                        color: theme?.colors.grey2,
                        fontFamily: theme.fonts.regular,
                      },
                  {textAlign: 'center'},
                ]}>
                {t('INCLUDED_IN_PLAN')}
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
                Platform.OS == 'windows' && activeHeading === 2
                  ? {borderColor: theme.colors.primary}
                  : {borderColor: theme.colors.border},
              ]}
              onPress={() => handlePress(2)}>
              <Text
                style={[
                  styles.normalBold,
                  activeHeading === 2
                    ? styles.activeHeading
                    : {
                        color: theme?.colors.grey2,
                        fontFamily: theme.fonts.regular,
                      },
                  {textAlign: 'center'},
                ]}>
                {t('HISTORY')}
              </Text>
            </TouchableOpacity>
          </View>
          {activeHeading === 1 ? (
            <View
              style={[
                // styles.paddingTS,
                selfeatures?.length && styles.backClr,
                styles.marginHL,
                {flex: 1},
              ]}>
              {selfeatures?.leftFeatures ? (
                <View
                  style={[
                    styles.paddingTS,
                    styles.paddingS,
                    {marginBottom: moderateScale(100)},
                    styles.radius,
                  ]}>
                  <Text style={[styles.regularBold, styles.marginBS]}>
                    {t('FEATURES')}
                  </Text>
                  <View style={[styles.row, styles.justifyBetween]}>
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
              ) : (
                <View style={[{flex: 1}, styles.centerAlign]}>
                  <NoDataComp text={t('NO_DATA_FOUND')} type="subscription" />
                </View>
              )}
            </View>
          ) : (
            <View style={{flex: 1}}>
              {nonTrialPackages?.length ? (
                <FlatList
                  data={nonTrialPackages}
                  numColumns={1}
                  key={1}
                  contentContainerStyle={[
                    styles.paddingTS,
                    {
                      paddingBottom: moderateScale(60),
                    },
                  ]}
                  keyExtractor={(item, index) => index?.toString()}
                  renderItem={({item}) => (
                    <RenderPlan
                      textLimit={27}
                      item={item}
                      style={[styles.marginB, style, styles.marginHL]}
                    />
                  )}
                />
              ) : (
                <View style={[styles.centerAlign, {flex: 1}]}>
                  <NoDataComp text={t('NO_DATA_FOUND')} type="subscription" />
                </View>
              )}
            </View>
          )}

          <CustomRBSheet
            rbsheetRef={durationRbRef}
            height={
              addFeatures?.length ? moderateScale(700) : moderateScale(380)
            }>
            {selectedPlan ? (
              <View style={[styles.centerAlign]}>
                <Text
                  style={[
                    styles.heading2,
                    styles.marginBM,
                    {color: theme.colors.darkText},
                  ]}>
                  {t('SELECT_DURATION')}
                </Text>
                <View
                  style={[
                    styles.row,
                    styles.centerAlign,
                    styles.justifyBetween,
                    {width: '100%'},
                  ]}>
                  {[3, 6, 12]?.map((duration, index) => {
                    return <RenderDuration duration={duration} index={index} />;
                  })}
                </View>
                {addFeatures?.length ? (
                  <View>
                    <Text
                      style={[
                        styles.regularBold,
                        styles.marginVXS,
                        {color: theme.colors.darkText},
                      ]}>
                      {t('ADD_FEATURES')}
                    </Text>

                    {addFeatures?.map((feature, index) => {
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
                              {
                                color: theme.colors.darkGrey,
                                width: '50%',
                              },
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
                              toggleSwitch={() => toggleSwitch(index)}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                ) : null}

                <View
                  style={[
                    styles.borderContainer5,
                    styles.marginVS,
                    styles.paddingHM,
                  ]}>
                  <Amount
                    title={`${selectedPlan?.packageName} (${t('MONTH')})`}
                    amount={selectedPlan?.baseAmount}
                  />

                  {selectedDuration && selectedDuration !== 3 ? (
                    <>
                      {selectedPlan?.isAddon ? null : (
                        <Amount
                          title={`${t('PLAN_DISC')}`}
                          amount2={`(${currency} ${formatNumber(
                            planDiscount,
                          )})`}
                          color2={theme.colors.green}
                        />
                      )}
                    </>
                  ) : null}

                  {addtotalAmount > 0 ? (
                    <Amount
                      title={`${t('ADD_FEATURES')} (${t('MONTH')})`}
                      amount={addtotalAmount}
                    />
                  ) : null}

                  {addtotalAmount > 0 && selectedDuration ? (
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
                      amount={formatNumber(referralDiscount)}
                      color2={theme.colors.green}
                    />
                  ) : null}
                  {addFeatures?.some(e => e?.isEnabled) || selectedDuration ? (
                    <Amount
                      title={`${t('TOTAL')} ${
                        selectedDuration
                          ? `(${selectedDuration} ${t('MONTHS')})`
                          : ''
                      }`}
                      amount={formatNumber(
                        Number(
                          (selectedPlan?.packageDiscount > 0
                            ? totalAfterDisc
                            : totalWithDuration) +
                            addtotalAmountWithDur -
                            referralDiscount,
                        ),
                      )}
                    />
                  ) : null}
                </View>
                <Button
                  disable={!selectedDuration}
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
            ) : (
              <View style={[styles.centerAlign]}>
                <Text
                  style={[styles.heading2, styles.marginBS, styles.textCenter]}>
                  {planName}
                </Text>

                <Text style={[styles.normalSmall, styles.textCenter]}>
                  {t('NOT_AVAILABLE')}
                </Text>

                <Button
                  title={t('CHOOSE_OTHER_PLAN')}
                  onPress={() => {
                    durationRbRef?.current?.close();
                    navigation?.navigate('Subscription');
                  }}
                  style={[styles.whiteBtn, styles.btn2]}
                  textStyle={{color: theme.colors.primary}}
                />
              </View>
            )}
          </CustomRBSheet>

          <CustomRBSheet rbsheetRef={popupRef} height={moderateScale(280)}>
            <PopUp
              title={t('SUBS_ACT_PEND')}
              text={`${t('SUBS_ACT_PEND_DESC')} ${t('PLZ_WAIT_TEXT')}`}
              btnTitle1={t('OKAY')}
              onPress={() => {
                popupRef.current.close();
                dispatch(setSubscribed(true));
              }}
            />
          </CustomRBSheet>
          <CustomRBSheet rbsheetRef={paymentRBRef} height={moderateScale(230)}>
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
                style={[styles.paddingVS, {width: '100%'}]}
                onPress={() => {
                  buyPackage('Card');
                }}
              /> */}
            </View>
          </CustomRBSheet>
        </ScrollView>
      )}
    </>
  );
};

export default SubsHistory;
