import { jsx as _jsx } from "react/jsx-runtime";
import DatePicker from "react-datepicker";
import { ko } from "date-fns/locale";
import "react-datepicker/dist/react-datepicker.css";
import styles from "./CustomDatePicker.module.scss";
const CustomDatePicker = ({ selected, onChange, placeholderText = "날짜를 선택하세요", minDate, maxDate, showTimeSelect = false, timeIntervals = 30, dateFormat = showTimeSelect ? "yyyy/MM/dd h:mmaa" : "yyyy/MM/dd", className = "", disabled = false, }) => {
    return (_jsx("div", { className: `${styles.datePickerWrapper} ${className}`, children: _jsx(DatePicker, { selected: selected, onChange: onChange, locale: ko, dateFormat: dateFormat, placeholderText: placeholderText, minDate: minDate, maxDate: maxDate, showTimeSelect: showTimeSelect, timeIntervals: timeIntervals, disabled: disabled, className: styles.datePickerInput, calendarClassName: styles.datePickerCalendar, dayClassName: (date) => date.getDay() === 0
                ? styles.sunday
                : date.getDay() === 6
                    ? styles.saturday
                    : "", showPopperArrow: false, popperClassName: styles.datePickerPopper, popperPlacement: "bottom-start", popperProps: {
                strategy: "fixed",
            } }) }));
};
export default CustomDatePicker;
