import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// [ 이 코드로 파일 전체를 덮어쓰세요 ]
import { currentMonthState, diaryEntriesState, eventsState, selectedDateState, selectedEventState, viewModeState, } from "@store/atoms";
import { getCalendarDays, isCurrentDay, isCurrentMonth, isSameDayAs, weekDays, } from "@utils/calendar";
import { generateRecurringEvents, isEventOnDate } from "@utils/eventUtils";
import dayjs from "dayjs";
import React from "react";
import { MdCreate } from "react-icons/md";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import styles from "./Calendar.module.scss";
// CalendarDay 컴포넌트를 메모이제이션
const CalendarDay = React.memo(({ date, dayEvents, hasDiary, isSelected, isToday, isInCurrentMonth, onDateClick, onEventClick, }) => {
    return (_jsxs("div", { className: `${styles.calendarDay}
        ${!isInCurrentMonth ? styles.otherMonth : ""}
        ${isSelected ? styles.selected : ""}
        ${isToday ? styles.today : ""}`, onClick: () => onDateClick(date), children: [_jsx("div", { className: styles.dayNumber, children: date.getDate() }), _jsxs("div", { className: styles.dayContent, children: [dayEvents?.length > 0 && (
                    // ------------------------------------
                    _jsxs("div", { className: styles.eventList, children: [dayEvents.slice(0, 2).map((event) => (_jsxs("div", { className: styles.eventItem, style: { borderLeftColor: event.color, cursor: "pointer" }, onClick: (e) => {
                                    e.stopPropagation();
                                    onEventClick(event, date);
                                }, children: [_jsx("span", { className: styles.eventTime, children: event.startTime }), _jsx("span", { className: styles.eventTitle, children: event.title })] }, event.id))), dayEvents.length > 2 && (_jsxs("div", { className: styles.moreEvents, children: ["+", dayEvents.length - 2, "\uAC1C \uB354"] }))] })), hasDiary && (_jsx("div", { className: styles.diaryIndicator, title: "\uC77C\uAE30 \uC791\uC131\uB428", children: _jsx(MdCreate, {}) }))] })] }, date.toISOString()));
});
const Calendar = () => {
    const [currentMonth, setCurrentMonth] = useRecoilState(currentMonthState);
    const [selectedDate, setSelectedDate] = useRecoilState(selectedDateState);
    const setSelectedEvent = useSetRecoilState(selectedEventState);
    const events = useRecoilValue(eventsState);
    const diaryEntries = useRecoilValue(diaryEntriesState);
    const viewMode = useRecoilValue(viewModeState);
    // (모든 useMemo, useCallback 훅은 원본과 동일하게 유지됩니다)
    const calendarDays = React.useMemo(() => getCalendarDays(currentMonth), [currentMonth]);
    const expandedEvents = React.useMemo(() => {
        const rangeStart = dayjs(currentMonth).subtract(1, "month").startOf("month").toDate();
        const rangeEnd = dayjs(currentMonth).add(1, "month").endOf("month").toDate();
        const allEvents = [];
        events.forEach((event) => {
            if (event.recurrence) {
                const instances = generateRecurringEvents(event, rangeStart, rangeEnd);
                allEvents.push(...instances);
            }
            else {
                allEvents.push(event);
            }
        });
        return allEvents;
    }, [events, currentMonth]);
    const getEventsForDate = React.useCallback((date) => {
        const filtered = expandedEvents.filter((event) => isEventOnDate(event, date));
        return filtered.sort((a, b) => {
            if (a.isAllDay && !b.isAllDay)
                return -1;
            if (!a.isAllDay && b.isAllDay)
                return 1;
            if (a.isAllDay && b.isAllDay)
                return 0;
            if (a.startTime && b.startTime) {
                return a.startTime.localeCompare(b.startTime);
            }
            if (!a.startTime)
                return 1;
            if (!b.startTime)
                return -1;
            return 0;
        });
    }, [expandedEvents]);
    const hasDiaryEntry = React.useCallback((date) => {
        return diaryEntries.some((entry) => isSameDayAs(new Date(entry.date), date));
    }, [diaryEntries]);
    const handleDateClick = React.useCallback((date) => { setSelectedDate(date); }, [setSelectedDate]);
    const handleEventClick = React.useCallback((event, date) => { setSelectedEvent(event); setSelectedDate(date); }, [setSelectedEvent, setSelectedDate]);
    return (_jsxs("div", { className: styles.calendar, children: [_jsx("div", { className: styles.weekDays, children: weekDays.map((day) => (_jsx("div", { className: styles.weekDay, children: day }, day))) }), _jsx("div", { className: styles.gridWrapper, children: _jsx("div", { className: styles.calendarGrid, children: calendarDays.map((date) => (_jsx(CalendarDay, { date: date, dayEvents: getEventsForDate(date), hasDiary: hasDiaryEntry(date), isSelected: isSameDayAs(date, selectedDate), isToday: isCurrentDay(date), isInCurrentMonth: isCurrentMonth(date, currentMonth), onDateClick: handleDateClick, onEventClick: handleEventClick }, date.toISOString()))) }) })] }));
};
export default Calendar;
