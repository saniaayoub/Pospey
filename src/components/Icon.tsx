import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import EvilIcons from 'react-native-vector-icons/EvilIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Octicons from 'react-native-vector-icons/Octicons';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface Props {
  name: any;
  style?: Object;
  size: number;
  color?: string;
  type?: string;
}
const Icon = ({name, style, size, color, type}: Props) => {
  const ICON_MAP = {
    MaterialCommunityIcons,
    Ionicons,
    Feather,
    EvilIcons,
    SimpleLineIcons,
    Entypo,
    AntDesign,
    FontAwesome,
    FontAwesome6,
    MaterialIcons,
    Octicons,
    Fontisto,
  };
  const Component = ICON_MAP[type] || MaterialCommunityIcons;

  return <Component name={name} size={size} color={color} style={style} />;
};

export default Icon;

const styles = StyleSheet.create({});
