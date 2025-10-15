import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { diaryEntriesState, eventsState, selectedDateState, selectedEventState, } from "@store/atoms";
import { getDaysInWeek, isCurrentDay, isSameDayAs } from "@utils/calendar";
import { getEventsForDate } from "@utils/eventUtils";
import { addMonths, endOfDay, endOfMonth, format, isAfter, isBefore, startOfDay, startOfMonth, } from "date-fns";
import { MdCreate } from "react-icons/md";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import styles from "./WeekView.module.scss";
const WeekView = () => {
    const [selectedDate, setSelectedDate] = useRecoilState(selectedDateState);
    const setSelectedEvent = useSetRecoilState(selectedEventState);
    const events = useRecoilValue(eventsState);
    const diaryEntries = useRecoilValue(diaryEntriesState);
    const weekDays = getDaysInWeek(selectedDate);
    const weekDayNames = ["일", "월", "화", "수", "목", "금", "토"];
    const getEventsForDateLocal = (date) => {
        // 반복 이벤트를 포함하여 해당 날짜의 이벤트 가져오기
        const rangeStart = startOfMonth(addMonths(date, -1));
        const rangeEnd = endOfMonth(addMonths(date, 1));
        return getEventsForDate(events, date, rangeStart, rangeEnd).sort((a, b) => {
            if (a.startTime && b.startTime) {
                return a.startTime.localeCompare(b.startTime);
            }
            return 0;
        });
    };
    const hasDiaryEntry = (date) => {
        return diaryEntries.some((entry) => isSameDayAs(new Date(entry.date), date));
    };
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const formatHour = (hour) => {
        return `${hour.toString().padStart(2, "0")}:00`;
    };
    const getEventPosition = (event, dayIndex, currentDate) => {
        const PIXELS_PER_HOUR = 80;
        const PIXELS_PER_MINUTE = PIXELS_PER_HOUR / 60;
        // Multi-day 이벤트 처리
        if (event.endDate && event.date !== event.endDate) {
            const weekStart = weekDays[0];
            const weekEnd = weekDays[6];
            const eventStart = new Date(event.date);
            const eventEnd = new Date(event.endDate);
            // 이벤트가 이번 주를 포함하는지 확인
            const startsBeforeWeek = isBefore(eventStart, weekStart);
            const endsAfterWeek = isAfter(eventEnd, weekEnd);
            // 현재 날짜에서의 시작 시간 계산
            const currentDayStart = startOfDay(currentDate);
            const currentDayEnd = endOfDay(currentDate);
            const startsBeforeToday = isBefore(eventStart, currentDayStart);
            const endsAfterToday = isAfter(eventEnd, currentDayEnd);
            // 시작 위치 계산
            let top = 0;
            if (!startsBeforeToday && event.startTime) {
                const [hours, minutes] = event.startTime.split(":").map(Number);
                top = (hours * 60 + minutes) * PIXELS_PER_MINUTE;
            }
            // 높이 계산
            let height = 1440 * PIXELS_PER_MINUTE; // 전체 24시간
            if (!startsBeforeToday &&
                !endsAfterToday &&
                event.startTime &&
                event.endTime) {
                // 오늘 시작하고 오늘 끝나는 경우
                const [startHours, startMinutes] = event.startTime
                    .split(":")
                    .map(Number);
                const [endHours, endMinutes] = event.endTime.split(":").map(Number);
                const durationMinutes = endHours * 60 + endMinutes - (startHours * 60 + startMinutes);
                height = durationMinutes * PIXELS_PER_MINUTE;
            }
            else if (!startsBeforeToday && event.startTime) {
                // 오늘 시작하지만 다른 날에 끝나는 경우
                const [startHours, startMinutes] = event.startTime
                    .split(":")
                    .map(Number);
                const remainingMinutes = 1440 - (startHours * 60 + startMinutes);
                height = remainingMinutes * PIXELS_PER_MINUTE;
            }
            else if (!endsAfterToday && event.endTime) {
                // 이전에 시작했지만 오늘 끝나는 경우
                const [endHours, endMinutes] = event.endTime.split(":").map(Number);
                const elapsedMinutes = endHours * 60 + endMinutes;
                height = elapsedMinutes * PIXELS_PER_MINUTE;
            }
            // 가로 위치와 너비 계산 (여러 날에 걸친 경우)
            let left = dayIndex * (100 / 7);
            let width = 100 / 7;
            // 이벤트가 여러 날에 걸쳐있는 경우
            const eventStartDay = weekDays.findIndex((day) => isSameDayAs(day, eventStart));
            const eventEndDay = weekDays.findIndex((day) => isSameDayAs(day, eventEnd));
            if (eventStartDay !== -1 &&
                eventEndDay !== -1 &&
                eventStartDay <= dayIndex &&
                dayIndex <= eventEndDay) {
                // 이벤트가 현재 주 내에서 여러 날에 걸침
                if (dayIndex === eventStartDay) {
                    // 시작 날짜
                    const daysSpanning = Math.min(eventEndDay - eventStartDay + 1, 7 - eventStartDay);
                    width = (100 / 7) * daysSpanning;
                }
                else {
                    // 중간이나 끝 날짜는 이미 시작 날짜에서 처리됨
                    return null;
                }
            }
            else if (startsBeforeWeek && eventEndDay >= dayIndex) {
                // 이전 주에서 시작
                if (dayIndex === 0) {
                    const daysSpanning = Math.min(eventEndDay + 1, 7);
                    left = 0;
                    width = (100 / 7) * daysSpanning;
                }
                else {
                    return null;
                }
            }
            else if (endsAfterWeek && eventStartDay <= dayIndex) {
                // 다음 주로 이어짐
                if (dayIndex === eventStartDay) {
                    width = (100 / 7) * (7 - eventStartDay);
                }
                else {
                    return null;
                }
            }
            return {
                top,
                height,
                left,
                width,
                isMultiDay: true,
                continuesFromPrevious: startsBeforeToday,
                continuesToNext: endsAfterToday,
                eventStart,
                eventEnd,
            };
        }
        // 단일 날짜 이벤트
        if (!event.startTime)
            return null;
        const [hours, minutes] = event.startTime.split(":").map(Number);
        const startMinutes = hours * 60 + minutes;
        const top = startMinutes * PIXELS_PER_MINUTE;
        let height = PIXELS_PER_HOUR; // Default height (1 hour)
        if (event.endTime) {
            const [endHours, endMinutes] = event.endTime.split(":").map(Number);
            const endTotalMinutes = endHours * 60 + endMinutes;
            const durationMinutes = endTotalMinutes - startMinutes;
            // Ensure proper height for short events (at least 25px for readability)
            height = Math.max(durationMinutes * PIXELS_PER_MINUTE, 25);
        }
        const left = dayIndex * (100 / 7);
        const width = 100 / 7;
        return { top, height, left, width, isMultiDay: false };
    };
    return (_jsxs("div", { className: styles.weekView, children: [_jsxs("div", { className: styles.weekHeader, children: [_jsx("div", { className: styles.timeColumn }), weekDays.map((date, index) => {
                        const isSelected = isSameDayAs(date, selectedDate);
                        const isToday = isCurrentDay(date);
                        const hasDiary = hasDiaryEntry(date);
                        return (_jsxs("div", { className: `${styles.dayHeader}
                ${isSelected ? styles.selected : ""}
                ${isToday ? styles.today : ""}`, onClick: () => setSelectedDate(date), children: [_jsx("div", { className: styles.dayName, children: weekDayNames[index] }), _jsx("div", { className: styles.dayNumber, children: date.getDate() }), hasDiary && (_jsx("span", { className: styles.diaryDot, children: _jsx(MdCreate, {}) }))] }, date.toISOString()));
                    })] }), _jsxs("div", { className: styles.weekContent, children: [_jsxs("div", { className: styles.allDayRow, children: [_jsx("div", { className: styles.allDayLabel, children: "\uC885\uC77C" }), weekDays.map((date) => {
                                const dayEvents = getEventsForDateLocal(date).filter((e) => e.isAllDay || !e.startTime);
                                return (_jsx("div", { className: styles.allDayCell, children: dayEvents.map((event) => (_jsx("div", { className: styles.allDayEvent, style: { backgroundColor: event.color, cursor: "pointer" }, onClick: () => {
                                            setSelectedEvent(event);
                                            setSelectedDate(date);
                                        }, children: event.title }, event.id))) }, date.toISOString()));
                            })] }), _jsxs("div", { className: styles.timeGrid, children: [_jsx("div", { className: styles.hoursColumn, children: hours.map((hour) => (_jsx("div", { className: styles.hourLabel, children: formatHour(hour) }, hour))) }), _jsxs("div", { className: styles.daysGrid, children: [weekDays.map((_, index) => (_jsx("div", { className: styles.dayColumn }, index))), _jsx("div", { className: styles.gridLines, children: hours.map((hour) => (_jsx("div", { className: styles.hourLine }, hour))) }), _jsx("div", { className: styles.eventsLayer, children: weekDays.map((date, dayIndex) => {
                                            const dayEvents = getEventsForDateLocal(date).filter((e) => !e.isAllDay && (e.startTime || (e.endDate && e.date !== e.endDate)));
                                            return dayEvents.map((event) => {
                                                const position = getEventPosition(event, dayIndex, date);
                                                if (!position)
                                                    return null;
                                                return (_jsxs("div", { className: `${styles.timedEvent} ${position.isMultiDay ? styles.multiDay : ""}`, style: {
                                                        top: `${position.top}px`,
                                                        height: `${position.height}px`,
                                                        left: `${position.left}%`,
                                                        width: `calc(${position.width}% - 4px)`,
                                                        backgroundColor: event.color,
                                                        cursor: "pointer",
                                                    }, onClick: () => {
                                                        setSelectedEvent(event);
                                                        setSelectedDate(date);
                                                    }, children: [position.continuesFromPrevious && (_jsx("div", { className: styles.continueIndicator, children: "\u2190 \uC774\uC804\uBD80\uD130" })), _jsx("div", { className: styles.eventTime, children: position.isMultiDay &&
                                                                position.eventStart &&
                                                                position.eventEnd ? (_jsxs(_Fragment, { children: [format(position.eventStart, "M/d HH:mm"), " ~ ", format(position.eventEnd, "M/d HH:mm")] })) : (event.startTime) }), _jsx("div", { className: styles.eventTitle, children: event.title }), position.continuesToNext && (_jsx("div", { className: styles.continueIndicator, children: "\uB2E4\uC74C\uC73C\uB85C \u2192" }))] }, `${event.id}-${dayIndex}`));
                                            });
                                        }) })] })] })] })] }));
};
export default WeekView;
