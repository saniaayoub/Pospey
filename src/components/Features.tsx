import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {moderateScale} from 'react-native-size-matters';

const FeatureBox = ({title, icon}: any) => {
  return (
    <View style={styles.box}>
      {/* Icon can be added here */}
      <View style={styles.iconPlaceholder}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const OtherFeatures = () => {
  return (
    <View style={styles.container}>
      <FeatureBox title="Quick Bill" />
      <FeatureBox title="Stocks" />
      <FeatureBox title="Orders" />
      <FeatureBox title="Customer" />
      <FeatureBox title="Report" />
      <FeatureBox title="Shop" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between', // Adds spacing between boxes
    padding: moderateScale(10), // Optional padding
  },
  box: {
    width: '22%', // Roughly 1/4th of the screen with some padding between
    height: moderateScale(60), // Fixed height of 60
    backgroundColor: '#fff',
    borderRadius: moderateScale(10),
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: moderateScale(10),
    borderWidth: 1,
    borderColor: '#ccc',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(5),
  },
  iconPlaceholder: {
    width: moderateScale(40),
    height: moderateScale(40),
    backgroundColor: '#f0f0f0',
    borderRadius: moderateScale(20),
    marginBottom: moderateScale(5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(10), // Smaller font size to fit inside the smaller boxes
    textAlign: 'center',
  },
});

export default OtherFeatures;
