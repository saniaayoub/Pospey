import React, {useRef} from 'react';
import {useTranslation} from 'react-i18next';
import {StyleSheet, Text, Pressable, View} from 'react-native';
import {moderateScale, verticalScale} from 'react-native-size-matters';
import {SwipeListView} from 'react-native-swipe-list-view';
import Empty from '../assets/images/Empty.svg';
import {height} from '../config/constants';
import theme from '../config/theme';
import styless from '../GlobalStyles';
import {getUserLocale} from '../helper/functions';
import Icon from '../components/Icon';

const SwipeableListWithHeader = ({
  data,
  onPressItem,
  setData,
  bill,
  calculateTotal,
}) => {
  const {t} = useTranslation();
  const listRef = useRef();
  const handleFullSwipe = rowKey => {
    console.log(`Full swipe action on: ${rowKey}`);
    deleteRow(rowKey); // Handle the full swipe action (e.g., delete the row)
  };

  const ITEM_HEIGHT = moderateScale(38);

  const deleteRow = rowKey => {
    const updatedList = data.filter(item => item.id !== rowKey);
    console.log(updatedList);
    if (updatedList?.length) {
      setData({...bill, products: updatedList});
      calculateTotal({...bill, products: updatedList});
    } else {
      setData({
        ...bill,
        total: 0,
        discount: 0,
        netAmount: 0,
        products: updatedList,
      });
    }
  };

  // useEffect(() => {
  //   if (data?.length > 3) {
  //     listRef.current.scrollToIndex({
  //       index: data?.length - 1,
  //       viewPosition: 1,
  //       viewOffset: 150,
  //     });
  //   }
  // }, [data]);
  const userLocale = getUserLocale();

  const renderItem = ({item, index}) => {
    let quantity;
    if (item?.productId) {
      quantity = item?.quantityType?.split(' ');
      quantity[0] = Number(quantity[0]);
      if (quantity[1] === 'ml' || quantity[1] === 'g') {
        quantity[0] = quantity[0] / 1000;
      }
    }
    return (
      <Pressable
        disabled={item?.productId == null || item?.productId == undefined}
        onPress={() => {
          onPressItem(index, item);
        }}
        style={styles.rowFront}>
        <Text style={[styles.itemCell, styles.fontstyle2]}>
          {item?.item}

          {item?.quantityType !== 'Piece' && item?.productId ? (
            <Text style={[styles.normalSmall]}> ({item?.quantityType})</Text>
          ) : null}
        </Text>
        <Text style={[styles.cell, styles.fontstyle2]}>
          {item?.quantity?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })}
        </Text>
        <Text style={[styles.cell, styles.fontstyle2]}>
          {item?.quantityType !== 'Piece' && item?.productId
            ? (quantity[0] * item?.retailRate)?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })
            : item?.retailRate?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
          {/* {item?.retailRate?.toLocaleString(userLocale, {
            maximumFractionDigits: 2,
          })} */}
        </Text>
        <Text style={[styles.amountCell, styles.fontstyle2]}>
          {item?.quantityType !== 'Piece' && item?.productId
            ? (quantity[0] * item?.retailRate * item?.quantity)?.toLocaleString(
                userLocale,
                {
                  maximumFractionDigits: 2,
                },
              )
            : (item?.retailRate * item?.quantity)?.toLocaleString(userLocale, {
                maximumFractionDigits: 2,
              })}
        </Text>
      </Pressable>
    );
  };

  const renderHiddenItem = () => (
    <View style={styles.rowBack}>
      <Icon
        name={'trash-can-outline'}
        type="MaterialCommunityIcons"
        color={theme.colors.surface}
        size={moderateScale(18)}
      />
      {/* <Text style={styles.hiddenText}>{t('DELETE')}</Text> */}
    </View>
  );

  const handleSwipeValueChange = swipeData => {
    const {key, value} = swipeData;
    if (value <= -150) {
      handleFullSwipe(key); // Ensure the correct row key is passed here
    }
  };

  return (
    <View style={{flex: 1}}>
      {/* Table Header */}
      <View style={[styles.tableHeader]}>
        <Text style={[styles.itemHeaderCell, styles.fontstyle]}>
          {t('ITEM')}
        </Text>
        <Text style={[styles.headerCell, styles.fontstyle]}>
          {t('QUANTITY')}
        </Text>
        <Text style={[styles.headerCell, styles.fontstyle]}>{t('PRICE')}</Text>
        <Text style={[styles.amountHeaderCell, styles.fontstyle]}>
          {t('AMOUNT')}
        </Text>
      </View>
      {data?.length ? (
        <SwipeListView
          getItemLayout={(data, index) => ({
            length: ITEM_HEIGHT,
            offset: ITEM_HEIGHT * index,
            index,
          })}
          listViewRef={listRef}
          data={data}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          renderHiddenItem={renderHiddenItem}
          rightOpenValue={-150}
          onSwipeValueChange={handleSwipeValueChange}
          disableRightSwipe={true} // Swipe only from right to left
        />
      ) : (
        <View
          style={[
            {flex: 1, marginTop: verticalScale(height * 0.04)},
            styless.centerAlign,
          ]}>
          <Empty width={moderateScale(40)} height={moderateScale(40)} />
          <Text
            style={[
              styless.smallTabText,
              styless.marginVXS,
              {color: theme.colors.darkGrey},
            ]}>
            {t('NO_PRODUCT_ADDED')}
          </Text>
        </View>
      )}
      {/* Swipeable List */}
    </View>
  );
};

const styles = StyleSheet.create({
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  itemHeaderCell: {
    flex: 2.5,
    textAlign: 'left',
    paddingLeft: 5,
  },
  headerCell: {
    flex: 1.8,
    textAlign: 'center',
  },
  amountHeaderCell: {
    flex: 1.7,
    textAlign: 'center',
  },
  rowFront: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderBottomColor: '#EEE',
    borderBottomWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 15,
    alignItems: 'center',
  },
  itemCell: {
    flex: 2.5,
    paddingLeft: 5,
  },
  fontstyle2: {
    fontWeight: 500,
    color: theme.colors.darkText,
    fontSize: theme.fontSizes.small,
  },
  fontstyle: {
    fontWeight: 700,
    color: theme.colors.darkText,
    fontSize: theme.fontSizes.regular,
  },
  cell: {
    flex: 1.8,
    textAlign: 'center',
  },
  amountCell: {
    flex: 1.8,
    textAlign: 'right',
  },
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingRight: 15,
  },
  hiddenText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});

export default SwipeableListWithHeader;
