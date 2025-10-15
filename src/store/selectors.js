// src/store/selectors.ts
import { selector } from "recoil";
import { RRule } from "rrule";
import dayjs from "dayjs";
import { eventsState } from "./atoms";
/**
 * Recoil selector to generate all event occurrences, including recurring ones.
 * It expands recurring events into individual event instances within a predefined time range
 * (1 year in the past to 2 years in the future) for performance reasons.
 */
export const generatedEventsSelector = selector({
    key: "generatedEventsSelector",
    get: ({ get }) => {
        const events = get(eventsState);
        const generatedEvents = [];
        // 반복 빈도 문자열을 RRule 라이브러리의 Frequncy 열거형으로 매핑합니다.
        // 이렇게 하면 타입 안정성을 확보하고, 잘못된 문자열 입력을 방지할 수 있습니다.
        const frequencyMap = {
            YEARLY: RRule.YEARLY,
            MONTHLY: RRule.MONTHLY,
            WEEKLY: RRule.WEEKLY,
            DAILY: RRule.DAILY,
            HOURLY: RRule.HOURLY,
            MINUTELY: RRule.MINUTELY,
            SECONDLY: RRule.SECONDLY,
        };
        events.forEach((event) => {
            // 1. 반복 규칙(`recurrence`)이 없는 일반 이벤트는 그대로 배열에 추가합니다.
            if (!event.recurrence) {
                generatedEvents.push(event);
                return;
            }
            // 2. 반복 규칙이 있는 경우, RRule을 사용하여 가상 이벤트를 생성합니다.
            const { frequency, interval, byweekday, bymonthday, bysetpos, until, excludeDates } = event.recurrence;
            const freq = frequencyMap[frequency.toUpperCase()];
            // 유효하지 않은 frequency 값이 들어오면 경고를 출력하고 해당 이벤트를 건너뜁니다.
            if (freq === undefined) {
                console.warn(`[Event Generation] Invalid frequency "${frequency}" for event: "${event.title}" (ID: ${event.id}). Skipping.`);
                generatedEvents.push(event); // 문제가 있는 경우 원본 이벤트만이라도 표시
                return;
            }
            // RRule 생성에 필요한 옵션 객체를 정의합니다.
            const ruleOptions = {
                freq,
                interval,
                dtstart: dayjs(event.date).toDate(), // 시작일은 반드시 Date 객체여야 합니다.
                until: until ? dayjs(until).toDate() : null, // 종료일이 있다면 Date 객체로 변환합니다.
                byweekday,
                bymonthday,
                bysetpos,
            };
            try {
                const rule = new RRule(ruleOptions);
                // 성능 저하를 방지하기 위해 특정 기간 내의 이벤트만 생성합니다. (과거 1년 ~ 미래 2년)
                const rangeStart = dayjs().subtract(1, 'year').toDate();
                const rangeEnd = dayjs().add(2, 'year').toDate();
                const allOccurrences = rule.between(rangeStart, rangeEnd);
                // 제외할 날짜들을 Set으로 만들어 O(1) 시간 복잡도로 빠르게 조회할 수 있도록 합니다.
                const exclusionSet = new Set((excludeDates || []).map(dateStr => dayjs(dateStr).startOf('day').toISOString()));
                // 생성된 각 날짜에 대해 가상 이벤트를 만듭니다.
                allOccurrences.forEach((occurrenceDate) => {
                    // 제외할 날짜에 포함된다면 이벤트를 생성하지 않고 건너뜁니다.
                    if (exclusionSet.has(dayjs(occurrenceDate).startOf('day').toISOString())) {
                        return;
                    }
                    // 원본 이벤트 정보를 복사하여, 날짜와 ID만 수정한 새 이벤트 객체를 생성합니다.
                    generatedEvents.push({
                        ...event,
                        // 각 가상 이벤트는 고유한 ID를 가져야 합니다. (원본ID-날짜 조합)
                        id: `${event.id}-${dayjs(occurrenceDate).format("YYYYMMDDHHmmss")}`,
                        date: dayjs(occurrenceDate).toDate(),
                        baseEventId: event.id, // 이 이벤트가 어떤 원본 이벤트에서 파생되었는지 추적
                    });
                });
            }
            catch (error) {
                console.error(`[Event Generation] Failed to create RRule for event: "${event.title}" (ID: ${event.id}).`, error);
                // RRule 생성 중 오류 발생 시 원본 이벤트만 추가
                generatedEvents.push(event);
            }
        });
        return generatedEvents;
    },
});
