import {
  currentMonthState,
  diaryEntriesState,
  eventsState,
  selectedDateState,
  selectedEventState,
  viewModeState,
} from "@store/atoms";
import { Event } from "@types";
import {
  getCalendarDays,
  isCurrentDay,
  isCurrentMonth,
  isSameDayAs,
  weekDays,
} from "@utils/calendar";
import { generateRecurringEvents, isEventOnDate } from "@utils/eventUtils";
import dayjs from "dayjs";
import React, { useEffect } from "react";
import { MdCreate } from "react-icons/md";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import styles from "./Calendar.module.scss";

// CalendarDay 컴포넌트를 메모이제이션
const CalendarDay = React.memo(
  ({
    date,
    dayEvents,
    hasDiary,
    isSelected,
    isToday,
    isInCurrentMonth,
    onDateClick,
    onEventClick,
  }: {
    date: Date;
    dayEvents: Event[];
    hasDiary: boolean;
    isSelected: boolean;
    isToday: boolean;
    isInCurrentMonth: boolean;
    onDateClick: (date: Date) => void;
    onEventClick: (event: Event, date: Date) => void;
  }) => {
    return (
      <div
        key={date.toISOString()}
        className={`${styles.calendarDay}
        ${!isInCurrentMonth ? styles.otherMonth : ""}
        ${isSelected ? styles.selected : ""}
        ${isToday ? styles.today : ""}`}
        onClick={() => onDateClick(date)}
      >
        <div className={styles.dayNumber}>{date.getDate()}</div>
        <div className={styles.dayContent}>
          {dayEvents?.length > 0 && (
            <div className={styles.eventList}>
              {dayEvents.slice(0, 2).map((event) => (
                <div
                  key={event.id}
                  className={styles.eventItem}
                  style={{ borderLeftColor: event.color, cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEventClick(event, date);
                  }}
                >
                  <span className={styles.eventTime}>{event.startTime}</span>
                  <span className={styles.eventTitle}>{event.title}</span>
                </div>
              ))}
              {dayEvents.length > 2 && (
                <div className={styles.moreEvents}>+{dayEvents.length - 2}개 더</div>
              )}
            </div>
          )}
          {hasDiary && (
            <div className={styles.diaryIndicator} title="일기 작성됨">
              <MdCreate />
            </div>
          )}
        </div>
      </div>
    );
  }
);

const Calendar: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useRecoilState(currentMonthState);
  const [selectedDate, setSelectedDate] = useRecoilState(selectedDateState);
  const setSelectedEvent = useSetRecoilState(selectedEventState);
  const events = useRecoilValue(eventsState);
  const diaryEntries = useRecoilValue(diaryEntriesState);
  const viewMode = useRecoilValue(viewModeState);

  const calendarDays = React.useMemo(() => getCalendarDays(currentMonth), [currentMonth]);

  const expandedEvents = React.useMemo(() => {
    const rangeStart = dayjs(currentMonth).subtract(1, "month").startOf("month").toDate();
    const rangeEnd = dayjs(currentMonth).add(1, "month").endOf("month").toDate();
    const allEvents: Event[] = [];
    events.forEach((event) => {
      if (event.recurrence) {
        const instances = generateRecurringEvents(event, rangeStart, rangeEnd);
        allEvents.push(...instances);
      } else {
        allEvents.push(event);
      }
    });
    return allEvents;
  }, [events, currentMonth]);

  const getEventsForDate = React.useCallback(
    (date: Date): Event[] => {
      const filtered = expandedEvents.filter((event) => isEventOnDate(event, date));
      return filtered.sort((a, b) => {
        if (a.isAllDay && !b.isAllDay) return -1;
        if (!a.isAllDay && b.isAllDay) return 1;
        if (a.isAllDay && b.isAllDay) return 0;
        if (a.startTime && b.startTime) {
          return a.startTime.localeCompare(b.startTime);
        }
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return 0;
      });
    },
    [expandedEvents]
  );

  const hasDiaryEntry = React.useCallback(
    (date: Date): boolean => {
      return diaryEntries.some((entry) => isSameDayAs(new Date(entry.date), date));
    },
    [diaryEntries]
  );

  const handleDateClick = React.useCallback(
    (date: Date) => {
      setSelectedDate(date);
    },
    [setSelectedDate]
  );

  const handleEventClick = React.useCallback(
    (event: Event, date: Date) => {
      setSelectedEvent(event);
      setSelectedDate(date);
    },
    [setSelectedEvent, setSelectedDate]
  );

  // ✅ 개발용 디버그 코드: 캘린더 높이 자동 출력
  useEffect(() => {
    setTimeout(() => {
      const grid = document.querySelector(`.${styles.calendarGrid}`) as HTMLElement | null;
      const calendar = document.querySelector(`.${styles.calendar}`) as HTMLElement | null;

      if (grid && calendar) {
        console.log("✅ [Calendar Debug] calendarGrid height:", grid.offsetHeight);
        console.log("✅ [Calendar Debug] calendar element height:", calendar.offsetHeight);
        console.log("✅ [Calendar Debug] scrollHeight:", grid.scrollHeight);
      } else {
        console.warn("⚠️ [Calendar Debug] calendarGrid or calendar element not found.");
      }
    }, 500); // 렌더 완료 후 DOM 안정화 대기
  }, []);

  return (
    <div className={styles.calendar}>
      <div className={styles.weekDays}>
        {weekDays.map((day) => (
          <div key={day} className={styles.weekDay}>
            {day}
          </div>
        ))}
      </div>
      <div className={styles.gridWrapper}>
        <div className={styles.calendarGrid}>
          {calendarDays.map((date) => (
            <CalendarDay
              key={date.toISOString()}
              date={date}
              dayEvents={getEventsForDate(date)}
              hasDiary={hasDiaryEntry(date)}
              isSelected={isSameDayAs(date, selectedDate)}
              isToday={isCurrentDay(date)}
              isInCurrentMonth={isCurrentMonth(date, currentMonth)}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calendar;
