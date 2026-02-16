import moment from 'moment';
import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import CalendarPicker from '../../../components/CalendarPickerWrapper';
import {LineChart, PieChart} from 'react-native-chart-kit';
import {moderateScale} from 'react-native-size-matters';
import styles from '../../../GlobalStyles';
import BackButton from '../../../components/BackButton';
import Button from '../../../components/Button';
import NoDataComp from '../../../components/NoDataComp';
import CustomRBSheet from '../../../components/RBSheet';
import CheckBoxList from '../../../components/checkboxList';
import DropDown from '../../../components/dropdown';
import List from '../../../components/list';
import Wrapper from '../../../components/wrapper';
import {navigate} from '../../../config/constants';
import theme from '../../../config/theme';
import {getUserLocale} from '../../../helper/functions';
import {getPSCLineChart, getTopSellingProduct} from '../../../store/Customers';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import SubsErrorModal from '../../../components/SubsErrorModal';
import {Localize} from '../../../components/CrossPlatformWrappers/LocalizeWrapper';
import {getDateFilterValue} from '../../../helper/functions';

const Statistics = ({navigation, route}) => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const listRef = useRef();
  const categoryRef = useRef();
  const screenWidth = Dimensions.get('window').width;
  const userLocale = getUserLocale();

  const [selectedCategories, setSelectedCategories] = useState([]);

  // For LineChart
  const [selectedLineChartDate, setSelectedLineChartDate] = useState({
    name: t('THIS_MONTH'),
  });
  const [lineStartDate, setLineStartDate] = useState(moment().startOf('day'));
  const [lineEndDate, setLineEndDate] = useState(moment().endOf('day'));

  // For PiChart
  const [selectedPieChartDate, setSelectedPieChartDate] = useState({
    name: t('THIS_MONTH'),
  });
  const [pieStartDate, setPieStartDate] = useState(moment().startOf('day'));
  const [pieEndDate, setPieEndDate] = useState(moment().endOf('day'));

  const [modalVisible, setModalVisible] = useState(false);
  const [activeChart, setActiveChart] = useState('line');
  const {products, categories} = useAppSelector(state => state.Products);
  const {timezone} = useAppSelector(state => state.Profile);

  const {topProducts, lineChart} = useAppSelector(state => state.Customers);

  const [tooltipIndex, setTooltipIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({x: 0, y: 0, visible: false});

  const legend = lineChart?.map(item => item?.dataCaption);

  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (route?.params?.access == false) {
      setShowModal(true);
    }
  }, []);

  const CHART_HEIGHT = moderateScale(300);
  const CHART_WIDTH = screenWidth - 5;
  const TOOLTIP_WIDTH = moderateScale(80);
  const TOOLTIP_HEIGHT = moderateScale(120);

  const adjustedX = Math.min(
    Math.max(tooltipPos.x - TOOLTIP_WIDTH / 2, 0), // not less than left
    CHART_WIDTH - TOOLTIP_WIDTH, // not beyond right edge
  );

  const adjustedY = Math.max(
    tooltipPos.y - TOOLTIP_HEIGHT - 10, // place above dot
    0, // never go above chart top
  );
  const getDatesByRange = range => {
    let startDate, endDate;

    switch (range) {
      case t('TODAY'):
        startDate = moment().startOf('day');
        endDate = moment().endOf('day');

        break;

      case t('LAST_15_DAYS'):
        startDate = moment().subtract(15, 'days').startOf('day');
        endDate = moment().endOf('day');
        break;

      case t('THIS_MONTH'):
        startDate = moment().startOf('month');
        endDate = moment().endOf('day');
        break;

      case t('ALL_TIME'):
        startDate = moment('2000-01-01').startOf('day');
        endDate = moment().endOf('day');
        break;

      case 'Custom2':
        if (activeChart === 'line') {
          startDate = moment(lineStartDate).startOf('day');
          if (!lineEndDate) {
            endDate = moment(lineStartDate).endOf('day');
          } else {
            endDate = moment(lineEndDate).endOf('day');
          }
        } else {
          startDate = moment(pieStartDate).startOf('day');
          if (!pieEndDate) {
            endDate = moment(pieStartDate).endOf('day');
          } else {
            endDate = moment(pieEndDate).endOf('day');
          }
        }
        break;

      default:
        startDate = moment().startOf('day');
        endDate = moment();
    }

    return {
      // keep local timezone offset instead of converting to UTC
      startDateTime: startDate.format('YYYY-MM-DDT00:00:00.000[Z]'),
      endDateTime: endDate.utc().format('YYYY-MM-DDTHH:mm:ss.SSS[Z]'),
    };
  };

  // const labels = lineChart[0]?.data.map(item => item.label);
  const formatNumber = value => {
    const num = +value;
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(0) + 'k';
    return num.toString();
  };

  const parseChartDataByFilter = (lineChart, caption, filterType) => {
    const rawData = lineChart?.find(i => i.dataCaption === caption)?.data || [];
    let parsedData = [];

    if (filterType === t('TODAY')) {
      parsedData = rawData.map(({label, value}) => ({
        label,
        value: +value,
      }));
      // ✅ Always add a 0-value starting point
    } else if (filterType === t('ALL_TIME')) {
      parsedData = rawData
        .filter(({label, value}) => /^\d{4}$/.test(label) && !isNaN(+value))
        .map(({label, value}) => ({
          label: String(label),
          value: +value,
        }))
        .sort((a, b) => +a.label - +b.label);
    } else {
      // For 15days, month, custom range
      parsedData = rawData
        .map(({label, value}) => {
          const [d, m, y] = label?.split('-')?.map(Number);
          return {
            label,
            value: +value,
            _date: new Date(y, m - 1, d),
          };
        })
        .sort((a, b) => a._date - b._date);
    }
    parsedData.unshift({
      label: '',
      value: 0,
    });
    return parsedData;
  };

  const formatLabelGeneric = (label, filterType) => {
    const {startDateTime, endDateTime} = getDatesByRange(filterType);
    const diffInDays = moment(endDateTime).diff(moment(startDateTime), 'days');

    if (diffInDays > 1 && diffInDays < 7 && filterType !== t('TODAY')) {
      return label?.substring(0, 3);
    }
    if (filterType === t('TODAY')) {
      if (!label) return ''; // empty label for starting point
      const [h] = label.split(':').map(Number);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      return `${hour12} ${ampm}`;
    }
    if (filterType === t('ALL_TIME')) {
      if (label === '0') return 'Start'; // 👈 Show as '0' or 'Start'
      return label;
    }

    if (!label.includes('-')) return label;

    const parts = label.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return label;

    const [d, m, y] = parts;
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(y, m - 1, d));
  };

  const generateXAxisLabels = (data, filterType, points = 5) => {
    const total = data.length;
    if (total <= points)
      return data.map(i => formatLabelGeneric(i.label, filterType));

    const step = Math.floor(total / (points - 1));
    return data.map((item, idx) =>
      idx === 0 || idx % step === 0 || idx === total - 1
        ? formatLabelGeneric(item.label, filterType)
        : '',
    );
  };

  const sales = parseChartDataByFilter(
    lineChart,
    'Sales',
    selectedLineChartDate?.name,
  );

  const profit = parseChartDataByFilter(
    lineChart,
    'Profit',
    selectedLineChartDate?.name,
  );

  const cost = parseChartDataByFilter(
    lineChart,
    'Cost',
    selectedLineChartDate?.name,
  );

  const xLabels = generateXAxisLabels(sales, selectedLineChartDate?.name);
  const data = {
    labels: xLabels,
    datasets: [
      {
        data: profit.map(d => d.value),
        color: () => '#F4A164',
        strokeWidth: 2,
      },
      {
        data: sales.map(d => d.value),
        color: () => '#dc2626',
        strokeWidth: 2,
      },
      {
        data: cost.map(d => d.value),
        color: () => '#8B85E2',
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: () => '#000',
    labelColor: () => '#000',
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#fff',
    },
    propsForBackgroundLines: {
      stroke: '#E5E5E5',
      strokeDasharray: '',
      strokeWidth: 1,
    },
  };

  const predefinedColors = [
    '#62B2FD',
    '#6EC1E4',
    '#9BDFC4',
    '#F99BAB',
    '#FFB44F',
  ];

  const formattedPieData = topProducts?.map((item, index) => {
    const color = predefinedColors[index % predefinedColors.length];
    return {
      name: item.label,
      population: parseFloat(item.value),
      color: color,
      legendFontColor: '#0D0D1275',
      legendFontSize: theme.fontSizes.small,
    };
  });

  const CustomDates = [
    {name: t('TODAY')},
    {name: t('LAST_15_DAYS')},
    {name: t('THIS_MONTH')},
    {name: t('ALL_TIME')},
    {name: t('CUSTOM')},
  ];

  const onDateChange = (date, type) => {
    if (activeChart === 'line') {
      if (type === 'END_DATE') {
        setLineEndDate(date);
      } else {
        setLineStartDate(date);
        setLineEndDate(moment().endOf('day'));
      }
    } else {
      if (type === 'END_DATE') {
        setPieEndDate(date);
      } else {
        setPieStartDate(date);
        setPieEndDate(moment().endOf('day'));
      }
    }
  };

  const DisplayDate = (selectedDate, startDate, endDate) => {
    return selectedDate.name === t('TODAY')
      ? `${t('TODAY')} (${moment().format('DD-MMM-YY')})`
      : selectedDate.name === t('LAST_15_DAYS')
      ? ` (${moment()
          .subtract(15, 'days')
          .format('DD-MMM-YY')} - ${moment().format('DD-MMM-YY')})`
      : selectedDate.name === t('THIS_MONTH')
      ? ` (${moment().startOf('month').format('DD-MMM-YY')} - ${moment()
          .endOf('month')
          .format('DD-MMM-YY')})`
      : selectedDate.name === t('ALL_TIME')
      ? t('ALL_TIME')
      : startDate && endDate
      ? `${moment(startDate).format('DD-MMM-YY')} - ${moment(endDate).format(
          'DD-MMM-YY',
        )}`
      : startDate
      ? `${moment(startDate).format('DD-MMM-YY')}`
      : `${t('TODAY')} (${moment().format('DD-MMM-YY')})`;
  };

  // For Line CHART
  const fetchLineChartCosts = () => {
    const {startDateTime, endDateTime} = getDatesByRange(
      selectedLineChartDate?.name,
    );
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      productCategoryIds:
        selectedCategories?.length > 0
          ? selectedCategories?.map(item => item?.id) //only these categories
          : null, //all products
      productIds: null,
      timeZone: timezone ?? Localize.getTimeZone(),
      dateFilterType: getDateFilterValue(selectedLineChartDate?.name),
    };

    dispatch(getPSCLineChart(form)).then(res => {
      listRef?.current?.close();
    });
  };

  useEffect(() => {
    fetchLineChartCosts();
  }, [selectedCategories, selectedLineChartDate]);

  // For PIE CHART
  const fetchTopSellingProduct = () => {
    const {startDateTime, endDateTime} = getDatesByRange(
      selectedPieChartDate?.name,
    );
    let form = {
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      dateFilterType: getDateFilterValue(selectedPieChartDate?.name),
      timezone: timezone ?? Localize.getTimeZone(),
    };
    dispatch(getTopSellingProduct(form)).then(res => {
      listRef?.current.close();
    });
  };

  useEffect(() => {
    fetchTopSellingProduct();
  }, [selectedPieChartDate]);

  const DateSelect = ({date, type, onPress, style}) => {
    return (
      <View
        style={[
          styles.row,
          styles.centerAlign,
          styles.justifyBetween,
          {marginBottom: moderateScale(-5)},
          style,
        ]}>
        <Text style={styles.regularBold}>{date}</Text>
        <Button
          title={type}
          onPress={onPress}
          rightIcon="caretdown"
          style={[
            styles.dropdown,
            styles.justifyBetween,
            styles.paddingHM,
            styles.paddingVXS,
            {
              borderRadius: moderateScale(20),
              width: 'auto',
            },
          ]}
          textStyle={[
            styles.normalBold,
            styles.marginRM,
            {
              fontFamily: theme.fonts.semiBold,
              lineHeight: moderateScale(20),
            },
          ]}
        />
      </View>
    );
  };

  const placeholderText = () => {
    let text = selectedCategories
      ?.map(e => {
        return e?.name;
      })
      ?.join(', ');

    let placeholder =
      categories?.length === selectedCategories?.length
        ? t('ALL_PRODUCTS')
        : text;

    return `${
      selectedCategories?.length
        ? placeholder?.length > 30
          ? `${placeholder?.substring(0, 32)}...`
          : placeholder
        : t('ALL_PRODUCTS')
    }`;
  };

  return (
    <View style={{flex: 1}}>
      <Wrapper style={{backgroundColor: '#f7f9f9'}}>
        <BackButton
          title={t('STATISTICS')}
          onPress={() => navigate({navigation, back: true})}
          style={{
            marginBottom: moderateScale(0),
            borderBottomColor: theme.colors.disable,
            borderBottomWidth: 1,
          }}
        />
        {/* Line Chart */}
        <DateSelect
          date={DisplayDate(selectedLineChartDate, lineStartDate, lineEndDate)}
          type={
            selectedLineChartDate?.name === 'Custom2'
              ? t('CUSTOM')
              : selectedLineChartDate?.name
          }
          onPress={() => {
            setActiveChart('line');
            listRef.current.open();
          }}
          style={{marginBottom: -moderateScale(15)}}
        />
        <SubsErrorModal isVisible={showModal} setIsVisible={setShowModal} />
        <DropDown
          onSelect={() => categoryRef.current.open()}
          placeholder={placeholderText()}
          rightIcon={true}
          inputViewStyle={{backgroundColor: '#eff1f5'}}
        />
        <View
          style={[
            {
              borderRadius: moderateScale(10),
              overflow: 'hidden',
              backgroundColor: theme.colors.surface,
            },
          ]}>
          <View
            style={[
              styles.marginTM,
              styles.marginBS,
              styles.row,
              styles.marginHS,
            ]}>
            {legend?.map((label, index) => {
              const color =
                index === 0
                  ? theme.colors.orange
                  : index === 1
                  ? theme.colors.graphRed
                  : theme.colors.purple;
              return (
                <View
                  key={index}
                  style={[
                    styles.row,
                    styles.marginBS,
                    styles.centerAlign,
                    styles.marginHS,
                  ]}>
                  <View
                    style={[
                      styles.circle2,
                      {marginTop: moderateScale(2), backgroundColor: color},
                    ]}
                  />
                  <Text style={styles.smallText}>{label}</Text>
                </View>
              );
            })}
          </View>

          {profit?.length > 0 || sales?.length > 0 || cost?.length > 0 ? (
            <TouchableWithoutFeedback
              onPress={() => {
                // Close tooltip when tapping outside
                if (tooltipIndex !== null) {
                  setTooltipIndex(null);
                  setTooltipPos({...tooltipPos, visible: false});
                }
              }}>
              <View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <LineChart
                    data={data}
                    width={screenWidth - 5}
                    height={moderateScale(300)}
                    chartConfig={chartConfig}
                    bezier
                    formatYLabel={value => formatNumber(Number(value))}
                    withDots
                    yAxisInterval={5000}
                    yLabelsOffset={moderateScale(5)}
                    withShadow={false}
                    onDataPointClick={({index, x, y}) => {
                      setTooltipIndex(index);
                      setTooltipPos({
                        x,
                        y,
                        visible: true,
                      });
                    }}
                    style={styless.chartStyle}
                  />

                  {tooltipIndex !== null && (
                    <View
                      style={[
                        styless.tooltip,
                        {
                          position: 'absolute',
                          top: adjustedY,
                          left: adjustedX,
                          width: TOOLTIP_WIDTH,
                          height: TOOLTIP_HEIGHT,
                        },
                      ]}>
                      <Text style={styless.tooltipText}>Profit:</Text>
                      <Text>
                        {formatNumber(Number(profit[tooltipIndex]?.value))}
                      </Text>
                      <Text style={[styless.tooltipText, {color: '#dc2626'}]}>
                        Sales:
                      </Text>
                      <Text>
                        {formatNumber(Number(sales[tooltipIndex]?.value))}
                      </Text>
                      <Text style={[styless.tooltipText, {color: '#8B85E2'}]}>
                        Cost:
                      </Text>
                      <Text>
                        {formatNumber(Number(cost[tooltipIndex]?.value))}
                      </Text>
                    </View>
                  )}

                  {tooltipPos.visible && (
                    <View
                      style={{
                        position: 'absolute',
                        top: TOOLTIP_HEIGHT + adjustedY,
                        height: 150,
                        bottom: 0,
                        left: adjustedX + 28,
                        width: 30,
                        backgroundColor: 'rgba(139, 133, 226, 0.12)',
                        borderRadius: 5,
                      }}
                    />
                  )}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          ) : (
            <View
              style={{
                paddingTop: moderateScale(30),
                paddingBottom: moderateScale(60),
              }}>
              <NoDataComp
                type="sales"
                text={t('NO_DATA_FOUND')}
                style={styles.marginTS}
              />
            </View>
          )}
        </View>
        <Text style={[styless.sellStyle, styles.marginTS]}>
          {t('TOP_SELL_PROD')}
        </Text>
        <DateSelect
          style={{marginTop: moderateScale(-15)}}
          date={DisplayDate(selectedPieChartDate, pieStartDate, pieEndDate)}
          type={
            selectedPieChartDate?.name === 'Custom2'
              ? t('CUSTOM')
              : selectedPieChartDate?.name
          }
          onPress={() => {
            setActiveChart('pie');
            listRef.current.open();
          }}
        />

        <View style={styless.piChartStyle}>
          {topProducts?.length > 0 ? (
            <View>
              <View
                style={[
                  styles.row,
                  styles.marginTS,
                  styles.marginHL,
                  {flexWrap: 'wrap'},
                ]}>
                {formattedPieData?.map((item, idx) => (
                  <View
                    key={idx}
                    style={[styles.centerAlign, styles.row, styles.marginBXS]}>
                    <View
                      style={[
                        styles.circle2,
                        {
                          backgroundColor: item.color,
                          marginTop: moderateScale(2),
                        },
                      ]}
                    />
                    <Text style={[styless.textStyle, styles.marginRM]}>
                      {item?.name}
                    </Text>
                  </View>
                ))}
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.paddingRS}>
                <PieChart
                  data={formattedPieData}
                  height={moderateScale(200)}
                  width={screenWidth - moderateScale(20)}
                  chartConfig={{
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  }}
                  hasLegend={false} // hide default legend
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="5"
                  paddingRight="20"
                />

                {/* Custom Legend */}
                <View
                  style={{
                    marginTop: moderateScale(10),
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    marginLeft: moderateScale(-150),
                  }}>
                  {formattedPieData?.map((item, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.centerAlign,
                        styles.row,
                        styles.marginBXS,
                      ]}>
                      <View
                        style={[
                          styles.circle2,
                          {
                            backgroundColor: item.color,
                            marginTop: moderateScale(2),
                          },
                        ]}
                      />
                      <Text style={[styless.textStyle, styles.marginRM]}>
                        {item.population}% {item?.name}
                      </Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          ) : (
            <View style={{paddingVertical: moderateScale(50)}}>
              <NoDataComp
                type="sales"
                text={t('NO_PRODUCT_FOUND')}
                style={styles.marginTS}
              />
            </View>
          )}
        </View>
        <CustomRBSheet rbsheetRef={listRef} height={moderateScale(380)}>
          <List
            data={CustomDates}
            selected={
              activeChart === 'line'
                ? selectedLineChartDate
                : selectedPieChartDate
            }
            onSelect={day => {
              setTooltipIndex(null);
              setTooltipPos({...tooltipPos, visible: false});
              if (day?.name === t('CUSTOM')) {
                setTimeout(() => {
                  setModalVisible(true);
                }, 500);
              } else {
                if (activeChart === 'line') {
                  setSelectedLineChartDate(day);
                } else {
                  setSelectedPieChartDate(day);
                }
              }
            }}
          />
        </CustomRBSheet>
        {Platform.OS === 'windows' && modalVisible ? (
          <View style={styles.overlay}>
            <View style={[styles.calendarView, {zIndex: 1000}]}>
              {/* Stop propagation so touches inside calendar don’t close modal */}
              <TouchableWithoutFeedback>
                <View style={styles.calendar}>
                  <CalendarPicker
                    startFromMonday={true}
                    allowRangeSelection={true}
                    todayBackgroundColor={theme.colors.primary}
                    selectedDayColor={theme.colors.primary}
                    selectedDayTextColor={theme.colors.surface}
                    onDateChange={onDateChange}
                    selectedStartDate={
                      activeChart === 'line' ? lineStartDate : pieStartDate
                    }
                    selectedEndDate={
                      activeChart === 'line' ? lineEndDate : pieEndDate
                    }
                  />

                  <View
                    style={[
                      styles.row,
                      styles.justifyBetween,
                      styles.selfAlign,
                    ]}>
                    <TouchableOpacity
                      onPress={() => setModalVisible(false)}
                      style={[styles.calendarBtn, styles.marginRL]}>
                      <Text style={{color: '#5422C6'}}>{t('CLOSE')}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        setModalVisible(false);
                        if (activeChart === 'line') {
                          setSelectedLineChartDate({name: 'Custom2'});
                        } else {
                          setSelectedPieChartDate({name: 'Custom2'});
                        }
                      }}
                      style={styles.calendarBtn2}>
                      <Text style={{color: 'white'}}>{t('SET_RANGE')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </View>
        ) : (
          <Modal
            animationType="slide"
            transparent={true}
            style={{zIndex: 1000}}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}>
            <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
              <View style={[styles.calendarView, {zIndex: 1000}]}>
                {/* Stop propagation so touches inside calendar don’t close modal */}
                <TouchableWithoutFeedback>
                  <View style={styles.calendar}>
                    <CalendarPicker
                      startFromMonday={true}
                      allowRangeSelection={true}
                      todayBackgroundColor={theme.colors.primary}
                      selectedDayColor={theme.colors.primary}
                      selectedDayTextColor={theme.colors.surface}
                      onDateChange={onDateChange}
                      selectedStartDate={
                        activeChart === 'line' ? lineStartDate : pieStartDate
                      }
                      selectedEndDate={
                        activeChart === 'line' ? lineEndDate : pieEndDate
                      }
                    />

                    <View
                      style={[
                        styles.row,
                        styles.justifyBetween,
                        styles.selfAlign,
                      ]}>
                      <TouchableOpacity
                        onPress={() => setModalVisible(false)}
                        style={[styles.calendarBtn, styles.marginRL]}>
                        <Text style={{color: '#5422C6'}}>{t('CLOSE')}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => {
                          setModalVisible(false);
                          if (activeChart === 'line') {
                            setSelectedLineChartDate({name: 'Custom2'});
                          } else {
                            setSelectedPieChartDate({name: 'Custom2'});
                          }
                        }}
                        style={styles.calendarBtn2}>
                        <Text style={{color: 'white'}}>{t('SET_RANGE')}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableWithoutFeedback>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        )}

        <CustomRBSheet rbsheetRef={categoryRef} height={moderateScale(400)}>
          <CheckBoxList
            title={`${t('SELECT')} ${t('CATEGORY')}`}
            search
            data={[
              {id: 0, name: t('ALL_PRODUCTS')},
              ...categories?.map(c => ({
                id: c?.categoryId,
                name: c?.categoryName,
              })),
            ]}
            selected={selectedCategories}
            onSelect={item => {
              setTooltipIndex(null);
              setTooltipPos({...tooltipPos, visible: false});
              setSelectedCategories(item);
            }}
          />
        </CustomRBSheet>
      </Wrapper>
    </View>
  );
};

export default Statistics;

const styless = StyleSheet.create({
  chartStyle: {
    borderRadius: 16,
    marginLeft: -moderateScale(10),
  },
  tooltip: {
    position: 'absolute',
    top: 60,
    // left: 16,
    right: 30,
    backgroundColor: 'white',
    padding: moderateScale(5),
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    width: '20%',
    alignItems: 'center',
  },
  tooltipText: {
    color: '#F4A164',
    fontWeight: 'bold',
  },
  textStyle: {
    color: '#0D0D1275',
    fontFamily: theme.fonts.regular,
    fontSize: theme.fontSizes.small,
  },
  sellStyle: {
    color: theme.colors.darkText,
    fontFamily: theme.fonts.semiBold,
    fontSize: theme.fontSizes.medium,
  },
  piChartStyle: {
    borderWidth: 1,
    borderColor: '#0F224314',
    backgroundColor: theme.colors.surface,
    // paddingHorizontal:moderateScale(10),
    marginBottom: moderateScale(10),
    borderRadius: moderateScale(10),
  },
});
