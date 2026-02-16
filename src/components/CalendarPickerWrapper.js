import React from 'react';
import CalendarPicker from 'react-native-calendar-picker';

const CalendarPickerWrapper = props => {
  const {allowRangeSelection = true, onDateChange, ...rest} = props;

  const handleDateChange = (date, type) => {
    // If CalendarPicker calls without a `type` (single tap) treat it as
    // selecting a single date — set both start and end to the same date.
    if (typeof type === 'undefined' || allowRangeSelection === false) {
      if (typeof onDateChange === 'function') {
        onDateChange(date, 'START_DATE');
        onDateChange(date, 'END_DATE');
      }
      return;
    }

    if (typeof onDateChange === 'function') onDateChange(date, type);
  };

  return (
    <CalendarPicker
      {...rest}
      allowRangeSelection={allowRangeSelection}
      onDateChange={handleDateChange}
    />
  );
};

export default CalendarPickerWrapper;
