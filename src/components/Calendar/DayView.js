import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { selectedDateState, selectedEventState, eventsState, diaryEntriesState, } from "@store/atoms";
import { formatDate, isSameDayAs } from "@utils/calendar";
import { getEventsForDate } from "@utils/eventUtils";
import { startOfMonth, endOfMonth, addMonths, startOfDay, endOfDay, isBefore, isAfter, format, } from "date-fns";
import { ko } from "date-fns/locale";
import { MdCreate } from "react-icons/md";
import styles from "./DayView.module.scss";
const DayView = () => {
    const [selectedDate] = useRecoilState(selectedDateState);
    const setSelectedEvent = useSetRecoilState(selectedEventState);
    const events = useRecoilValue(eventsState);
    const diaryEntries = useRecoilValue(diaryEntriesState);
    // 반복 이벤트를 포함하여 선택된 날짜의 이벤트 가져오기
    const rangeStart = startOfMonth(addMonths(selectedDate, -1));
    const rangeEnd = endOfMonth(addMonths(selectedDate, 1));
    const dayEvents = getEventsForDate(events, selectedDate, rangeStart, rangeEnd).sort((a, b) => {
        if (a.startTime && b.startTime) {
            return a.startTime.localeCompare(b.startTime);
        }
        return 0;
    });
    const hasDiary = diaryEntries.some((entry) => isSameDayAs(new Date(entry.date), selectedDate));
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const formatHour = (hour) => {
        const period = hour < 12 ? "오전" : "오후";
        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        return `${period} ${displayHour}시`;
    };
    const getEventPosition = (event) => {
        const PIXELS_PER_HOUR = 80;
        const PIXELS_PER_MINUTE = PIXELS_PER_HOUR / 60;
        // Multi-day 이벤트 처리
        if (event.endDate && event.date !== event.endDate) {
            const currentDayStart = startOfDay(selectedDate);
            const currentDayEnd = endOfDay(selectedDate);
            const eventStart = new Date(event.date);
            const eventEnd = new Date(event.endDate);
            // 이벤트가 현재 날짜를 포함하는지 확인
            const startsBeforeToday = isBefore(eventStart, currentDayStart);
            const endsAfterToday = isAfter(eventEnd, currentDayEnd);
            // 하루 전체를 차지하는지 확인
            const isFullDayForToday = (startsBeforeToday ||
                !event.startTime ||
                (event.startTime && event.startTime === "00:00")) &&
                (endsAfterToday ||
                    !event.endTime ||
                    (event.endTime && event.endTime === "23:59"));
            if (isFullDayForToday) {
                // 이 날짜에서는 종일 이벤트로 처리
                return null; // 타임 그리드에는 표시하지 않음
            }
            // 시작 시간 계산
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
                height = Math.max(durationMinutes * PIXELS_PER_MINUTE, 25);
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
            return {
                top,
                height,
                isMultiDay: true,
                continuesFromPrevious: startsBeforeToday,
                continuesToNext: endsAfterToday,
            };
        }
        // 단일 날짜 이벤트
        if (!event.startTime)
            return null;
        const [hours, minutes] = event.startTime.split(":").map(Number);
        const startMinutes = hours * 60 + minutes;
        const top = startMinutes * PIXELS_PER_MINUTE;
        let height = PIXELS_PER_HOUR; // 기본 높이 (1시간)
        if (event.endTime) {
            const [endHours, endMinutes] = event.endTime.split(":").map(Number);
            const endTotalMinutes = endHours * 60 + endMinutes;
            const durationMinutes = endTotalMinutes - startMinutes;
            // 짧은 이벤트도 가독성을 위해 최소 25px 보장
            height = Math.max(durationMinutes * PIXELS_PER_MINUTE, 25);
        }
        return { top, height, isMultiDay: false };
    };
    return (_jsxs("div", { className: styles.dayView, children: [_jsxs("div", { className: styles.dayHeader, children: [_jsx("h2", { className: styles.dateTitle, children: formatDate(selectedDate) }), hasDiary && (_jsxs("span", { className: styles.diaryIndicator, children: [_jsx(MdCreate, {}), " \uC77C\uAE30 \uC791\uC131\uB428"] }))] }), _jsxs("div", { className: styles.timeGrid, children: [_jsxs("div", { className: styles.allDaySection, children: [_jsx("div", { className: styles.allDayLabel, children: "\uC885\uC77C" }), _jsx("div", { className: styles.allDayEvents, children: dayEvents
                                    .filter((e) => {
                                    // 종일 이벤트
                                    if (e.isAllDay || !e.startTime)
                                        return true;
                                    // Multi-day 이벤트 중 이 날짜를 전체로 차지하는 경우
                                    if (e.endDate && e.date !== e.endDate) {
                                        const currentDayStart = startOfDay(selectedDate);
                                        const currentDayEnd = endOfDay(selectedDate);
                                        const eventStart = new Date(e.date);
                                        const eventEnd = new Date(e.endDate);
                                        const startsBeforeToday = isBefore(eventStart, currentDayStart);
                                        const endsAfterToday = isAfter(eventEnd, currentDayEnd);
                                        return ((startsBeforeToday ||
                                            !e.startTime ||
                                            e.startTime === "00:00") &&
                                            (endsAfterToday || !e.endTime || e.endTime === "23:59"));
                                    }
                                    return false;
                                })
                                    .map((event) => (_jsxs("div", { className: styles.allDayEvent, style: { backgroundColor: event.color, cursor: "pointer" }, onClick: () => setSelectedEvent(event), children: [event.title, event.endDate && event.date !== event.endDate && (_jsxs("span", { className: styles.multiDayIndicator, children: [" ", "(", format(event.date, "M/d", { locale: ko }), " -", " ", format(event.endDate, "M/d", { locale: ko }), ")"] }))] }, event.id))) })] }), _jsxs("div", { className: styles.hourlyGrid, children: [hours.map((hour) => (_jsxs("div", { className: styles.hourRow, children: [_jsx("div", { className: styles.hourLabel, children: formatHour(hour) }), _jsx("div", { className: styles.hourContent })] }, hour))), _jsx("div", { className: styles.eventsContainer, children: dayEvents
                                    .filter((e) => !e.isAllDay && (e.startTime || (e.endDate && e.date !== e.endDate)))
                                    .map((event) => {
                                    const position = getEventPosition(event);
                                    if (!position)
                                        return null;
                                    return (_jsxs("div", { className: `${styles.timedEvent} ${position.isMultiDay ? styles.multiDay : ""}`, style: {
                                            top: `${position.top}px`,
                                            height: `${position.height}px`,
                                            backgroundColor: event.color,
                                            cursor: "pointer",
                                        }, onClick: () => setSelectedEvent(event), children: [position.continuesFromPrevious && (_jsx("div", { className: styles.continueIndicator, children: "\u2191 \uC774\uC804 \uB0A0\uC9DC\uBD80\uD130 \uACC4\uC18D" })), _jsx("div", { className: styles.eventTime, children: position.isMultiDay && event.endDate ? (_jsxs(_Fragment, { children: [format(event.date, "M/d HH:mm", { locale: ko }), " ~ ", format(event.endDate, "M/d HH:mm", { locale: ko })] })) : (_jsxs(_Fragment, { children: [event.startTime, event.endTime && ` - ${event.endTime}`] })) }), _jsx("div", { className: styles.eventTitle, children: event.title }), event.description && (_jsx("div", { className: styles.eventDescription, children: event.description })), position.continuesToNext && (_jsx("div", { className: styles.continueIndicator, children: "\u2193 \uB2E4\uC74C \uB0A0\uC9DC\uB85C \uACC4\uC18D" }))] }, event.id));
                                }) })] })] })] }));
};
export default DayView;
