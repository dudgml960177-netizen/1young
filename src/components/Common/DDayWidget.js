import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useRecoilValue } from 'recoil';
import { activeDDayState } from '@store/atoms';
import { differenceInDays } from 'date-fns';
import { MdCalendarToday, MdSettings } from 'react-icons/md';
import DDayModal from './DDayModal';
import styles from './DDayWidget.module.scss';
const DDayWidget = () => {
    const activeDDay = useRecoilValue(activeDDayState);
    const [daysDiff, setDaysDiff] = useState(0);
    const [showModal, setShowModal] = useState(false);
    useEffect(() => {
        if (activeDDay) {
            const updateDaysDiff = () => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const targetDate = new Date(activeDDay.targetDate);
                targetDate.setHours(0, 0, 0, 0);
                const diff = differenceInDays(targetDate, today);
                setDaysDiff(diff);
            };
            updateDaysDiff();
            const interval = setInterval(updateDaysDiff, 1000 * 60 * 60); // 1시간마다 체크
            return () => clearInterval(interval);
        }
    }, [activeDDay]);
    const formatDDay = (days) => {
        if (days === 0)
            return 'D-DAY';
        if (days > 0)
            return `D-${days}`;
        return `D+${Math.abs(days)}`;
    };
    const getDDayStyle = (days) => {
        if (days === 0)
            return styles.dday;
        if (days > 0 && days <= 7)
            return styles.soon;
        if (days > 0)
            return styles.future;
        return styles.past;
    };
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: styles.ddayWidget, children: activeDDay ? (_jsxs("div", { className: `${styles.ddayContent} ${getDDayStyle(daysDiff)}`, onClick: () => setShowModal(true), children: [_jsxs("div", { className: styles.ddayInfo, children: [_jsx("span", { className: styles.ddayBadge, children: formatDDay(daysDiff) }), _jsxs("div", { className: styles.ddayText, children: [_jsx("div", { className: styles.ddayTitle, children: activeDDay.title }), activeDDay.description && (_jsx("div", { className: styles.ddayDescription, children: activeDDay.description }))] })] }), _jsx("button", { className: styles.settingsButton, title: "D-Day \uAD00\uB9AC", children: _jsx(MdSettings, {}) })] })) : (_jsxs("div", { className: styles.emptyDDay, onClick: () => setShowModal(true), children: [_jsx("span", { className: styles.addIcon, children: _jsx(MdCalendarToday, {}) }), _jsx("span", { className: styles.addText, children: "D-Day \uC124\uC815\uD558\uAE30" })] })) }), showModal && (_jsx(DDayModal, { onClose: () => setShowModal(false) }))] }));
};
export default DDayWidget;
