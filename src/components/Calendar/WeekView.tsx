import React from "react";
import {
  diaryEntriesState,
  eventsState,
  selectedDateState,
  selectedEventState,
} from "@store/atoms";
import { Event } from "@types";
import { getDaysInWeek, isCurrentDay, isSameDayAs } from "@utils/calendar";
import { getEventsForDate } from "@utils/eventUtils";
import { addMonths, endOfMonth, format, startOfMonth } from "date-fns";
import { MdCreate } from "react-icons/md";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import styles from "./WeekView.module.scss";

const PIXELS_PER_HOUR = 80;
const PIXELS_PER_MINUTE = PIXELS_PER_HOUR / 60;

const WeekView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useRecoilState(selectedDateState);
  const setSelectedEvent = useSetRecoilState(selectedEventState);
  const events = useRecoilValue(eventsState);
  const diaryEntries = useRecoilValue(diaryEntriesState);

  const weekDays = getDaysInWeek(selectedDate);
  const weekDayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // 스크롤바 폭 실측 → CSS 변수로 주입 (세로선 정렬 유지)
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const meas = () => {
      // 측정용 div
      const probe = document.createElement("div");
      probe.style.cssText = "width:100px;height:100px;overflow:scroll;position:absolute;top:-9999px;";
      el.appendChild(probe);
      const sbw = probe.offsetWidth - probe.clientWidth;
      el.removeChild(probe);
      // 루트에 적용(모든 그리드 정렬에 동일 반영)
      document.documentElement.style.setProperty("--sbw", `${Math.max(sbw, 0)}px`);
    };
    meas();
    window.addEventListener("resize", meas);
    return () => window.removeEventListener("resize", meas);
  }, []);

  const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

  const getEventsForDateLocal = (date: Date) => {
    const rangeStart = startOfMonth(addMonths(date, -1));
    const rangeEnd = endOfMonth(addMonths(date, 1));
    return getEventsForDate(events, date, rangeStart, rangeEnd).sort((a, b) => {
      if (a.startTime && b.startTime) return a.startTime.localeCompare(b.startTime);
      return 0;
    });
  };

  const getEventPosition = (event: Event, dayIndex: number) => {
    if (!event.startTime) return null;

    const [h, m] = event.startTime.split(":").map(Number);
    const startMinutes = h * 60 + m;
    const top = startMinutes * PIXELS_PER_MINUTE;

    let height = PIXELS_PER_HOUR;
    if (event.endTime) {
      const [eh, em] = event.endTime.split(":").map(Number);
      const duration = eh * 60 + em - startMinutes;
      height = Math.max(duration * PIXELS_PER_MINUTE, 25);
    }

    const left = (dayIndex / 7) * 100;
    const width = 100 / 7;
    return { top, height, left, width };
  };

  const hasDiaryEntry = (date: Date) =>
    diaryEntries.some((entry) => isSameDayAs(new Date(entry.date), date));

  return (
    <div className={styles.weekView} ref={hostRef}>
      {/* ===== 요일 헤더 ===== */}
      <div className={styles.weekHeader}>
        <div className={styles.timeColumn} />
        {weekDays.map((date, i) => {
          const isToday = isCurrentDay(date);
          const isSelected = isSameDayAs(date, selectedDate);
          const hasDiary = hasDiaryEntry(date);

          return (
            <div
              key={date.toISOString()}
              className={`${styles.dayHeader}
                ${i === 0 ? styles.sunday : ""}
                ${i === 6 ? styles.saturday : ""}
                ${isToday ? styles.today : ""}
                ${isSelected ? styles.selected : ""}`}
              onClick={() => setSelectedDate(date)}
            >
              <div className={styles.dayName}>{weekDayNames[i]}</div>
              <div className={styles.dayNumber}>{date.getDate()}</div>
              {hasDiary && (
                <span className={styles.diaryDot}>
                  <MdCreate />
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* ===== 종일 ===== */}
      <div className={styles.allDayRow}>
        <div className={styles.allDayLabel}>종일</div>
        {weekDays.map((date) => {
          const dayEvents = getEventsForDateLocal(date).filter(
            (e) => e.isAllDay || !e.startTime
          );
          return (
            <div key={date.toISOString()} className={styles.allDayCell}>
              {dayEvents.map((event) => (
                <div
                  key={event.id}
                  className={styles.allDayEvent}
                  style={{ backgroundColor: event.color }}
                  onClick={() => {
                    setSelectedEvent(event);
                    setSelectedDate(date);
                  }}
                >
                  {event.title}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* ===== 스크롤 2-중 래퍼 ===== */}
      <div className={styles.scrollerHost}>
        <div className={styles.scroller}>
          {/* ===== 타임테이블 ===== */}
          <div className={styles.timeGrid}>
            {/* 시간 라벨 (왼쪽 고정 열) */}
            <div className={styles.hoursColumn}>
              {hours.map((hour) => (
                <div key={hour} className={styles.hourLabel}>
                  {formatHour(hour)}
                </div>
              ))}
            </div>

            {/* 요일 칼럼 + 가로선 + 이벤트 레이어 */}
            <div className={styles.daysGrid}>
              {weekDays.map((_, index) => (
                <div key={index} className={styles.dayColumn} />
              ))}

              {/* 가로선 (1시간 간격, 테마색 반영) */}
              <div className={styles.gridLines}>
                {hours.map((hour) => (
                  <div key={hour} className={styles.hourLine} />
                ))}
              </div>

              {/* 이벤트 레이어 */}
              <div className={styles.eventsLayer}>
                {weekDays.map((date, dayIndex) => {
                  const dayEvents = getEventsForDateLocal(date).filter(
                    (e) => !e.isAllDay && e.startTime
                  );
                  return dayEvents.map((event) => {
                    const pos = getEventPosition(event, dayIndex);
                    if (!pos) return null;
                    return (
                      <div
                        key={`${event.id}-${dayIndex}`}
                        className={styles.timedEvent}
                        style={{
                          top: `${pos.top}px`,
                          height: `${pos.height}px`,
                          left: `${pos.left}%`,
                          width: `calc(${pos.width}% - 4px)`,
                          backgroundColor: event.color,
                        }}
                        onClick={() => {
                          setSelectedEvent(event);
                          setSelectedDate(date);
                        }}
                      >
                        <div className={styles.eventTime}>{event.startTime}</div>
                        <div className={styles.eventTitle}>{event.title}</div>
                      </div>
                    );
                  });
                })}
              </div>
            </div>
          </div>
          {/* /timeGrid */}
        </div>
        {/* /scroller */}
      </div>
      {/* /scrollerHost */}
    </div>
  );
};

export default WeekView;
