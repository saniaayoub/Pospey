import {Image, StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import styles from '../GlobalStyles';
import {TouchableOpacity} from 'react-native-gesture-handler';
import Icon from './Icon';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import {navigate} from '../config/constants';
type Props = {
  style: object;
  title: string;
  textt:string
};

// const Faq = ({style, title,textt}: Props) => {
//   const [show, setShow] = useState(false);

//   return (
//     <View style={[styles.greyBorder, styles.paddingVM, styles.marginBM, style, ]}>
//       <TouchableOpacity
//         onPress={() => {
//           setShow(!show);
//         }}
//         style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
//         <Text style={[styles.regularBold, styles.marginLM,{width:'85%'}]}>{title}</Text>

//         <Icon
//           name={show ? 'chevron-right' : 'chevron-down'}
//           type={'MaterialCommunityIcons'}
//           size={moderateScale(24)}
//           color={theme.colors.greyText}
//           style={{width:'8%',}}
//         />
//       </TouchableOpacity>
//       {show ? (
//         <View style={styles.marginTS}>
//           <Text
//             style={[
//               styles.normalSmall,
//               styles.marginLM,
//               {color: theme.colors.darkGrey},
//             ]}>
//           {textt}
//           </Text>
//         </View>
//       ) : null}
//     </View>
//   );
// };

// export default Faq;








const Faq = ({style, title, textt, isActive, onPress}:Props) => {

  return (
    <View style={[styles.greyBorder, styles.paddingVM, styles.marginBM, style]}>
      <TouchableOpacity
        onPress={onPress}
        style={[styles.row, styles.centerAlign, styles.justifyBetween]}>
        <Text style={[styles.regularBold, styles.marginLM,{width:'85%'}]}>{title}</Text>

        <Icon
          name={isActive ? 'chevron-down' : 'chevron-right'}
          type={'MaterialCommunityIcons'}
          size={moderateScale(24)}
          color={theme.colors.greyText}
          style={{width:'8%'}}
        />
      </TouchableOpacity>
      {isActive ? (
        <View style={styles.marginTS}>
          <Text
            style={[
              styles.normalSmall,
              styles.marginLM,
              {color: theme.colors.darkGrey},
            ]}>
            {textt}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default Faq;