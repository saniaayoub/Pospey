import DateTimePicker from '@react-native-community/datetimepicker';
import React, {useState} from 'react';
import {Modal, Platform, Text, TouchableOpacity, View} from 'react-native';
import {moderateScale} from 'react-native-size-matters';
import theme from '../config/theme';
import styles from '../GlobalStyles';
import Icon from './Icon';

type CustomProps = {
  labelValue: string;
  onChangeText: (arg: any) => void;
  customStyle?: object;
  labelMargin?: any;
  error?: any;
  label?: string;
  required?: boolean;
  onPressRight?: () => void;
  inputStyle?: any;
  zIndex?: number;
  style?: object;
  initialTime?: Date;
  onTimeChange?: (date: Date) => void;
  is24Hour?: boolean;
  minuteInterval?: number; // iOS only
};

const TimePicker = ({
  labelValue,
  onChangeText,
  customStyle,
  labelMargin,
  error,
  label,
  required,
  onPressRight,
  inputStyle,
  zIndex,
  style,
  initialTime = new Date(),
  is24Hour = false,
  minuteInterval = 1, // iOS only
}: CustomProps) => {
  const [date, setDate] = useState(initialTime);
  const [showPicker, setShowPicker] = useState(false);

  // Handler called by the native picker
  const onChange = (event, selectedDate) => {
    // On Android the event.type can be 'dismissed' or 'set'
    if (Platform.OS === 'android') {
      setShowPicker(false); // Android shows a modal and we should hide it after selection/dismiss
    }

    if (selectedDate) {
      onChangeText(new Date(selectedDate));
    }
  };

  const formatTime = d => {
    const hours = d.getHours();
    const minutes = d.getMinutes();
    if (is24Hour) {
      const hh = hours.toString().padStart(2, '0');
      const mm = minutes.toString().padStart(2, '0');
      return `${hh}:${mm}`;
    }

    const period = hours >= 12 ? 'PM' : 'AM';
    const hr12 = hours % 12 === 0 ? 12 : hours % 12;
    const mm = minutes.toString().padStart(2, '0');
    return `${hr12}:${mm} ${period}`;
  };

  const to12HourFormat = time => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const formattedHour = h % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <TouchableOpacity
      onPress={() => {
        setShowPicker(true);
      }}
      style={[customStyle, styles.marginVS, style, {zIndex: zIndex}]}>
      {label ? (
        <View
          style={[
            styles.row,
            styles.centerAlign,
            styles.justifyBetween,
            styles.marginBXS,
            labelMargin,
          ]}>
          <View style={[styles.row]}>
            <Text style={styles.regularBold}>{label}</Text>
            <Text style={[styles.regularBold, {color: theme.colors.danger}]}>
              {required ? ' *' : null}
            </Text>
          </View>
        </View>
      ) : null}

      <TouchableOpacity
        onPress={() => {
          setShowPicker(true);
        }}
        style={[styles.row, styles.inputContainer, styles.paddingHM]}>
        <Text style={[styles.input, styles.text]}>
          {labelValue
            ? typeof labelValue === 'object'
              ? formatTime(labelValue)
              : to12HourFormat(labelValue)
            : '00:00'}
        </Text>
        <Icon
          name={'access-alarm'}
          type={'MaterialIcons'}
          color={theme.colors.text}
          size={moderateScale(22)}
        />
      </TouchableOpacity>
      {showPicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={date}
          mode="time"
          testID="dateTimePicker"
          is24Hour={is24Hour}
          display={'default'}
          onChange={onChange}
          // style={{display: 'none'}}
          themeVariant="light"
          minuteInterval={minuteInterval} // works on iOS only
        />
      )}

      {/* iOS — show modal picker */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={showPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPicker(false)}>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}>
            <View
              style={{
                backgroundColor: theme.colors.text,
                borderRadius: moderateScale(20),
                paddingBottom: moderateScale(20),
              }}>
              <DateTimePicker
                value={date}
                mode="time"
                display="spinner"
                is24Hour={is24Hour}
                minuteInterval={minuteInterval}
                onChange={onChange}
                style={{
                  backgroundColor: theme.colors.text,
                  borderRadius: moderateScale(20),
                }}
              />
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  paddingTop: moderateScale(10),
                  paddingRight: moderateScale(20),
                }}>
                <TouchableOpacity onPress={() => setShowPicker(false)}>
                  <Text
                    style={[
                      styles.regularBold,
                      {
                        color: theme.colors.surface,
                      },
                    ]}>
                    Done
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </TouchableOpacity>
  );
};

export default TimePicker;
