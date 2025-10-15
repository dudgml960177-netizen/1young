import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSetRecoilState, useRecoilValue } from "recoil";
import { eventsState, selectedEventState, googleCalendarSyncState, categoriesState } from "@store/atoms";
import { v4 as uuidv4 } from "uuid";
import { isAfter } from "date-fns";
import toast from "react-hot-toast";
import CustomDatePicker from "@components/Common/CustomDatePicker";
import CustomTimePicker from "@components/Common/CustomTimePicker";
import { CategorySelect } from "./CategorySelect";
import { HexColorPicker } from "react-colorful";
import { useGoogleCalendarSync } from "@/hooks/useGoogleCalendarSync";
import { electronStore } from "@utils/electronStore";
import { COLOR_PALETTE } from "@constants/colors";
import styles from "./EventForm.module.scss";
const EventForm = ({ date, onClose, event }) => {
    const setEvents = useSetRecoilState(eventsState);
    const setSelectedEvent = useSetRecoilState(selectedEventState);
    // 구글 캘린더 동기화 상태 가져오기
    const syncState = useRecoilValue(googleCalendarSyncState);
    // 카테고리 목록 가져오기
    const categories = useRecoilValue(categoriesState);
    // 구글 캘린더 동기화 훅
    const { exportToGoogle, updateGoogleEvent } = useGoogleCalendarSync();
    const [title, setTitle] = useState(event?.title || "");
    const [categoryId, setCategoryId] = useState(event?.categoryId || categories.find((c) => c.isDefault)?.id || categories[0]?.id || "");
    const [startDate, setStartDate] = useState(event?.date ? new Date(event.date) : date);
    const [endDate, setEndDate] = useState(event?.endDate
        ? new Date(event.endDate)
        : event?.date
            ? new Date(event.date)
            : date);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [startTime, setStartTime] = useState(event?.startTime || "");
    const [endTime, setEndTime] = useState(event?.endTime || "");
    const [description, setDescription] = useState(event?.description || "");
    const [color, setColor] = useState(event?.color || "#FFB6C1");
    const [isAllDay, setIsAllDay] = useState(event?.isAllDay || false);
    const [isMultiDay, setIsMultiDay] = useState(!!event?.endDate &&
        new Date(event.date).getTime() !== new Date(event.endDate).getTime());
    const [isRecurring, setIsRecurring] = useState(!!event?.recurrence);
    const [recurrence, setRecurrence] = useState(() => {
        const baseRecurrence = event?.recurrence || {
            frequency: "daily",
            interval: 1,
        };
        // byweekday가 있으면 정렬
        if (baseRecurrence.byweekday && baseRecurrence.byweekday.length > 0) {
            return {
                ...baseRecurrence,
                byweekday: [...baseRecurrence.byweekday].sort((a, b) => a - b),
            };
        }
        return baseRecurrence;
    });
    const [monthlyType, setMonthlyType] = useState(event?.recurrence?.bymonthday ? "dayofmonth" : "dayofweek");
    const [reminder, setReminder] = useState(event?.reminder || false);
    const [reminderTime, setReminderTime] = useState(event?.reminderTime || "10min");
    const [reminderForAllOccurrences, setReminderForAllOccurrences] = useState(event?.reminderForAllOccurrences || false);
    const [customColors, setCustomColors] = useState([]);
    const [tempColor, setTempColor] = useState("#FFB6C1");
    // 카테고리 변경 시 카테고리 색상을 이벤트 색상으로 자동 적용
    useEffect(() => {
        const selectedCategory = categories.find((c) => c.id === categoryId);
        if (selectedCategory) {
            setColor(selectedCategory.color);
        }
    }, [categoryId, categories]);
    // Load custom colors from electron store
    useEffect(() => {
        const loadCustomColors = async () => {
            const stored = await electronStore.get("customColors");
            if (stored && Array.isArray(stored)) {
                setCustomColors(stored);
            }
        };
        loadCustomColors();
    }, []);
    // Save custom colors to electron store
    const saveCustomColors = async (colors) => {
        await electronStore.set("customColors", colors);
        setCustomColors(colors);
    };
    // Add new custom color
    const addCustomColor = async () => {
        console.log("addCustomColor called, tempColor:", tempColor);
        try {
            const newColor = { id: uuidv4(), color: tempColor };
            const updated = [...customColors, newColor];
            console.log("Saving custom colors:", updated);
            await saveCustomColors(updated);
            setColor(tempColor);
            setShowColorPicker(false);
            toast.success("커스텀 컬러가 추가되었습니다");
        }
        catch (error) {
            console.error("Error adding custom color:", error);
            toast.error("커스텀 컬러 추가 실패");
        }
    };
    // Delete custom color
    const deleteCustomColor = async (id) => {
        const updated = customColors.filter((c) => c.id !== id);
        await saveCustomColors(updated);
        toast.success("커스텀 컬러가 삭제되었습니다");
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) {
            toast.error("이벤트 제목을 입력해주세요");
            return;
        }
        // 날짜 유효성 검사
        if (isMultiDay) {
            if (isAfter(startDate, endDate)) {
                toast.error("시작 날짜가 종료 날짜보다 늦을 수 없습니다");
                return;
            }
        }
        // 시간 유효성 검사 (하루 종일이 아닌 경우)
        if (!isAllDay && startTime && endTime && !isMultiDay) {
            const [startHour, startMin] = startTime.split(":").map(Number);
            const [endHour, endMin] = endTime.split(":").map(Number);
            if (startHour > endHour ||
                (startHour === endHour && startMin >= endMin)) {
                toast.error("시작 시간이 종료 시간보다 늦을 수 없습니다");
                return;
            }
        }
        // 반복 이벤트 설정 처리
        let finalRecurrence = isRecurring ? { ...recurrence } : undefined;
        if (isRecurring && finalRecurrence) {
            // 월별 반복 설정
            if (recurrence.frequency === "monthly") {
                if (monthlyType === "dayofmonth") {
                    finalRecurrence.bymonthday = startDate.getDate();
                    delete finalRecurrence.byweekday;
                    delete finalRecurrence.bysetpos;
                }
                else {
                    // dayofweek: 몇 번째 무슨 요일
                    const dayOfWeek = startDate.getDay(); // 0=일요일, 1=월요일...
                    const rruleDayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // RRule: 0=월요일
                    const weekOfMonth = Math.ceil(startDate.getDate() / 7);
                    finalRecurrence.byweekday = [rruleDayOfWeek];
                    finalRecurrence.bysetpos = weekOfMonth;
                    delete finalRecurrence.bymonthday;
                }
            }
            // 주별 반복 시 요일이 선택되지 않았으면 시작일의 요일 사용
            if (recurrence.frequency === "weekly" &&
                (!finalRecurrence.byweekday || finalRecurrence.byweekday.length === 0)) {
                const dayOfWeek = startDate.getDay();
                const rruleDayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                finalRecurrence.byweekday = [rruleDayOfWeek];
            }
        }
        const newEvent = {
            id: event?.id || uuidv4(),
            title: title.trim(),
            date: startDate,
            endDate: isMultiDay ? endDate : undefined,
            startTime: !isAllDay ? startTime : undefined,
            endTime: !isAllDay ? endTime : undefined,
            description,
            color,
            categoryId: categoryId || undefined,
            isAllDay,
            recurrence: finalRecurrence,
            reminder,
            reminderTime: reminder ? reminderTime : undefined,
            reminderForAllOccurrences: reminder && isRecurring ? reminderForAllOccurrences : undefined,
            googleEventId: event?.googleEventId, // 기존 구글 이벤트 ID 유지
            googleCalendarId: event?.googleCalendarId, // 기존 구글 캘린더 ID 유지
            tags: [],
        };
        // 로컬 상태에 이벤트 저장
        setEvents((prev) => {
            if (event) {
                // 반복 이벤트의 경우 baseEventId 사용, 없으면 원본 ID 추출
                const targetId = event.baseEventId || event.id;
                return prev.map((e) => (e.id === targetId ? newEvent : e));
            }
            return [...prev, newEvent];
        });
        // 성공 메시지 표시
        toast.success(event ? "이벤트가 수정되었습니다" : "이벤트가 추가되었습니다");
        // 구글 캘린더 자동 동기화 (연동되고 autoSync가 켜져 있을 때만)
        if (syncState.isConnected && syncState.autoSync) {
            // 구글 캘린더에서 가져온 이벤트인지 확인 (ID가 'google_'로 시작)
            const isGoogleEvent = newEvent.id.startsWith('google_');
            try {
                // 수정 모드이고 googleEventId가 있으면 → 업데이트 (구글 이벤트든 일반 이벤트든)
                if (event && newEvent.googleEventId && newEvent.googleCalendarId) {
                    await updateGoogleEvent(newEvent);
                    console.log("✅ 구글 캘린더 이벤트가 업데이트되었습니다:", newEvent.title);
                }
                // 새 이벤트이고 구글 이벤트가 아닌 경우 → 생성
                else if (!event && !isGoogleEvent) {
                    const result = await exportToGoogle(newEvent);
                    if (result) {
                        // 구글 캘린더 ID 정보를 로컬 이벤트에 저장
                        setEvents((prev) => prev.map((e) => e.id === newEvent.id
                            ? {
                                ...e,
                                googleEventId: result.googleEventId,
                                googleCalendarId: result.googleCalendarId,
                            }
                            : e));
                        console.log("✅ 구글 캘린더에 이벤트가 자동 동기화되었습니다:", newEvent.title);
                    }
                }
                // 그 외의 경우 (구글 이벤트를 새로 생성하는 경우 등)는 건너뛰기
            }
            catch (error) {
                console.error("❌ 구글 캘린더 자동 동기화 실패:", error);
                // 에러가 발생해도 로컬 저장은 완료되었으므로 사용자에게 별도 에러 표시 안 함
            }
        }
        // 선택된 이벤트 초기화
        setSelectedEvent(null);
        onClose();
    };
    const modalContent = (_jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.overlay, onClick: onClose }), _jsxs("div", { className: styles.content, children: [_jsxs("div", { className: styles.header, children: [_jsx("h2", { children: event ? "이벤트 수정" : "새 이벤트" }), _jsx("button", { className: styles.closeButton, onClick: onClose, type: "button", children: "\u00D7" })] }), _jsxs("form", { className: styles.eventForm, onSubmit: handleSubmit, children: [_jsxs("div", { className: styles.formBody, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "title", children: "\uC774\uBCA4\uD2B8 \uC81C\uBAA9" }), _jsx("input", { id: "title", type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "\uC774\uBCA4\uD2B8 \uC81C\uBAA9\uC744 \uC785\uB825\uD558\uC138\uC694", required: true })] }), _jsx("div", { className: styles.formGroup, children: _jsxs("label", { className: styles.checkboxLabel, children: [_jsx("input", { type: "checkbox", checked: isMultiDay, onChange: (e) => {
                                                        setIsMultiDay(e.target.checked);
                                                        // 다중 날짜 선택 시 반복 이벤트 해제
                                                        if (e.target.checked) {
                                                            setIsRecurring(false);
                                                        }
                                                    } }), "\uC885\uB8CC \uB0A0\uC9DC \uC124\uC815"] }) }), _jsxs("div", { className: styles.dateGroup, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: isMultiDay ? "시작 날짜" : "날짜" }), _jsx(CustomDatePicker, { selected: startDate, onChange: (date) => date && setStartDate(date), placeholderText: "\uB0A0\uC9DC\uB97C \uC120\uD0DD\uD558\uC138\uC694" })] }), isMultiDay && (_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC885\uB8CC \uB0A0\uC9DC" }), _jsx(CustomDatePicker, { selected: endDate, onChange: (date) => date && setEndDate(date), placeholderText: "\uC885\uB8CC \uB0A0\uC9DC\uB97C \uC120\uD0DD\uD558\uC138\uC694", minDate: startDate })] }))] }), _jsx("div", { className: styles.formGroup, children: _jsxs("label", { className: styles.checkboxLabel, children: [_jsx("input", { type: "checkbox", checked: isAllDay, onChange: (e) => setIsAllDay(e.target.checked) }), "\uD558\uB8E8 \uC885\uC77C"] }) }), !isAllDay && (_jsxs("div", { className: styles.timeGroup, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC2DC\uC791 \uC2DC\uAC04" }), _jsx(CustomTimePicker, { value: startTime, onChange: setStartTime, placeholderText: "\uC2DC\uC791 \uC2DC\uAC04 \uC120\uD0DD" })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC885\uB8CC \uC2DC\uAC04" }), _jsx(CustomTimePicker, { value: endTime, onChange: setEndTime, placeholderText: "\uC885\uB8CC \uC2DC\uAC04 \uC120\uD0DD" })] })] })), _jsx("div", { className: styles.formGroup, children: _jsxs("label", { className: `${styles.checkboxLabel} ${isMultiDay ? styles.disabled : ""}`, title: isMultiDay
                                                ? "종료 날짜가 설정된 경우 반복 이벤트를 사용할 수 없습니다"
                                                : "", children: [_jsx("input", { type: "checkbox", checked: isRecurring, onChange: (e) => setIsRecurring(e.target.checked), disabled: isMultiDay }), "\uBC18\uBCF5 \uC774\uBCA4\uD2B8", isMultiDay && (_jsxs("span", { className: styles.disabledNote, children: [" ", "(\uC885\uB8CC \uB0A0\uC9DC \uC124\uC815 \uC2DC \uC0AC\uC6A9 \uBD88\uAC00)"] }))] }) }), isRecurring && (_jsxs("div", { className: styles.recurrenceGroup, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "frequency", children: "\uBC18\uBCF5 \uC8FC\uAE30" }), _jsxs("select", { id: "frequency", value: recurrence.frequency, onChange: (e) => setRecurrence({
                                                            ...recurrence,
                                                            frequency: e.target.value,
                                                        }), children: [_jsx("option", { value: "daily", children: "\uB9E4\uC77C" }), _jsx("option", { value: "weekly", children: "\uB9E4\uC8FC" }), _jsx("option", { value: "monthly", children: "\uB9E4\uC6D4" }), _jsx("option", { value: "yearly", children: "\uB9E4\uB144" })] })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "interval", children: "\uBC18\uBCF5 \uAC04\uACA9" }), _jsxs("div", { className: styles.intervalInput, children: [_jsx("input", { id: "interval", type: "number", min: "1", value: recurrence.interval || 1, onChange: (e) => setRecurrence({
                                                                    ...recurrence,
                                                                    interval: parseInt(e.target.value) || 1,
                                                                }) }), _jsxs("span", { children: [recurrence.frequency === "daily" && "일마다", recurrence.frequency === "weekly" && "주마다", recurrence.frequency === "monthly" && "개월마다", recurrence.frequency === "yearly" && "년마다"] })] })] }), recurrence.frequency === "weekly" && (_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uBC18\uBCF5 \uC694\uC77C" }), _jsx("div", { className: styles.weekdaySelector, children: ["월", "화", "수", "목", "금", "토", "일"].map((day, index) => {
                                                            const rruleIndex = index; // RRule: 0=월요일
                                                            const isSelected = recurrence.byweekday?.includes(rruleIndex) || false;
                                                            return (_jsx("button", { type: "button", className: `${styles.weekdayButton} ${isSelected ? styles.selected : ""}`, onClick: () => {
                                                                    const currentDays = recurrence.byweekday || [];
                                                                    const newDays = isSelected
                                                                        ? currentDays.filter((d) => d !== rruleIndex)
                                                                        : [...currentDays, rruleIndex].sort();
                                                                    setRecurrence({
                                                                        ...recurrence,
                                                                        byweekday: newDays.length > 0 ? newDays : undefined,
                                                                    });
                                                                }, children: day }, day));
                                                        }) })] })), recurrence.frequency === "monthly" && (_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uBC18\uBCF5 \uBC29\uC2DD" }), _jsxs("div", { className: styles.monthlyOptions, children: [_jsxs("label", { className: styles.radioLabel, children: [_jsx("input", { type: "radio", name: "monthlyType", checked: monthlyType === "dayofmonth", onChange: () => setMonthlyType("dayofmonth") }), "\uB9E4\uC6D4 ", startDate.getDate(), "\uC77C"] }), _jsxs("label", { className: styles.radioLabel, children: [_jsx("input", { type: "radio", name: "monthlyType", checked: monthlyType === "dayofweek", onChange: () => setMonthlyType("dayofweek") }), "\uB9E4\uC6D4 ", Math.ceil(startDate.getDate() / 7), "\uBC88\uC9F8", " ", ["일", "월", "화", "수", "목", "금", "토"][startDate.getDay()], "\uC694\uC77C"] })] })] })), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uBC18\uBCF5 \uC885\uB8CC" }), _jsx(CustomDatePicker, { selected: recurrence.endDate ? new Date(recurrence.endDate) : null, onChange: (date) => setRecurrence({
                                                            ...recurrence,
                                                            endDate: date || undefined,
                                                        }), placeholderText: "\uBC18\uBCF5 \uC885\uB8CC\uC77C \uC120\uD0DD (\uC120\uD0DD\uC0AC\uD56D)", minDate: startDate })] })] })), _jsx("div", { className: styles.formGroup, children: _jsxs("label", { className: styles.checkboxLabel, children: [_jsx("input", { type: "checkbox", checked: reminder, onChange: (e) => setReminder(e.target.checked), disabled: !startTime && !isAllDay }), "\uC54C\uB9BC \uC124\uC815", !startTime && !isAllDay && (_jsx("span", { className: styles.disabledNote, children: " (\uC2DC\uAC04 \uC124\uC815 \uD544\uC694)" }))] }) }), reminder && (_jsxs("div", { className: styles.reminderGroup, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "reminderTime", children: "\uC54C\uB9BC \uC2DC\uAC04" }), _jsxs("select", { id: "reminderTime", value: reminderTime, onChange: (e) => setReminderTime(e.target.value), children: [_jsx("option", { value: "now", children: isAllDay ? "자정 (00:00)" : "이벤트 시작 시" }), !isAllDay && (_jsxs(_Fragment, { children: [_jsx("option", { value: "5min", children: "5\uBD84 \uC804" }), _jsx("option", { value: "10min", children: "10\uBD84 \uC804" }), _jsx("option", { value: "30min", children: "30\uBD84 \uC804" }), _jsx("option", { value: "1hour", children: "1\uC2DC\uAC04 \uC804" })] }))] })] }), isRecurring && reminder && (_jsxs("div", { className: styles.formGroup, children: [_jsxs("label", { className: styles.checkboxLabel, children: [_jsx("input", { type: "checkbox", checked: reminderForAllOccurrences, onChange: (e) => setReminderForAllOccurrences(e.target.checked) }), "\uBAA8\uB4E0 \uBC18\uBCF5 \uC77C\uC815\uC5D0 \uC54C\uB9BC \uC801\uC6A9"] }), _jsx("p", { className: styles.reminderNote, children: reminderForAllOccurrences
                                                            ? "반복되는 모든 일정에 알림이 설정됩니다."
                                                            : "첫 번째 일정에만 알림이 설정됩니다." })] }))] })), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "description", children: "\uC124\uBA85" }), _jsx("textarea", { id: "description", value: description, onChange: (e) => setDescription(e.target.value), placeholder: "\uC124\uBA85 \uCD94\uAC00 (\uC120\uD0DD\uC0AC\uD56D)", rows: 3 })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "category", children: "\uCE74\uD14C\uACE0\uB9AC" }), _jsx(CategorySelect, { categories: categories, value: categoryId, onChange: setCategoryId })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC0C9\uC0C1" }), _jsxs("div", { className: styles.colorSection, children: [_jsxs("div", { className: styles.colorOptions, children: [COLOR_PALETTE.map((colorOption) => (_jsx("button", { type: "button", className: `${styles.colorOption} ${color === colorOption ? styles.selected : ""}`, style: { backgroundColor: colorOption }, onClick: () => setColor(colorOption), title: "\uAE30\uBCF8 \uCEEC\uB7EC" }, colorOption))), customColors.map((customColor) => (_jsxs("div", { className: styles.customColorItem, children: [_jsx("button", { type: "button", className: `${styles.colorOption} ${color === customColor.color ? styles.selected : ""}`, style: { backgroundColor: customColor.color }, onClick: () => setColor(customColor.color), title: "\uCEE4\uC2A4\uD140 \uCEEC\uB7EC" }), _jsx("button", { type: "button", className: styles.deleteButton, onClick: (e) => {
                                                                            e.stopPropagation();
                                                                            deleteCustomColor(customColor.id);
                                                                        }, title: "\uC0AD\uC81C", children: "\u00D7" })] }, customColor.id))), _jsx("button", { type: "button", className: styles.customColorButton, onClick: () => setShowColorPicker(!showColorPicker), title: "\uCEE4\uC2A4\uD140 \uCEEC\uB7EC \uCD94\uAC00", children: "+" })] }), showColorPicker && (_jsxs("div", { className: styles.colorPickerPopover, children: [_jsx("div", { className: styles.colorPickerCover, onMouseDown: (e) => {
                                                                    // 컬러 피커 컨텐츠 외부를 클릭한 경우에만 닫기
                                                                    if (e.target === e.currentTarget) {
                                                                        setShowColorPicker(false);
                                                                    }
                                                                } }), _jsxs("div", { className: styles.colorPickerContent, onWheel: (e) => {
                                                                    // 스크롤 이벤트가 부모로 전파되지 않도록 방지
                                                                    e.stopPropagation();
                                                                }, onMouseDown: (e) => {
                                                                    // 컬러 피커 내부 클릭 시 이벤트 전파 방지
                                                                    e.stopPropagation();
                                                                }, children: [_jsx(HexColorPicker, { color: tempColor, onChange: setTempColor }), _jsxs("div", { className: styles.hexInputContainer, children: [_jsx("label", { htmlFor: "hexInput", className: styles.hexLabel, children: "HEX" }), _jsx("input", { id: "hexInput", type: "text", className: styles.hexInput, value: tempColor, onChange: (e) => {
                                                                                    let value = e.target.value.trim().toUpperCase();
                                                                                    // 빈 값은 허용
                                                                                    if (value === '') {
                                                                                        setTempColor('#');
                                                                                        return;
                                                                                    }
                                                                                    // # 기호 자동 추가
                                                                                    if (!value.startsWith('#')) {
                                                                                        value = '#' + value;
                                                                                    }
                                                                                    // 헥사코드 문자만 허용 (0-9, A-F)
                                                                                    // 입력 중간 단계도 허용 (1~6자리)
                                                                                    if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                                                                                        setTempColor(value);
                                                                                    }
                                                                                }, placeholder: "#000000", maxLength: 7 })] }), _jsxs("div", { className: styles.colorPickerActions, children: [_jsx("button", { type: "button", className: styles.cancelColorButton, onClick: () => setShowColorPicker(false), children: "\uCDE8\uC18C" }), _jsx("button", { type: "button", className: styles.addColorButton, onClick: addCustomColor, children: "\uCD94\uAC00" })] })] })] }))] })] })] }), _jsxs("div", { className: styles.formActions, children: [_jsx("button", { type: "button", className: styles.cancelButton, onClick: onClose, children: "\uCDE8\uC18C" }), _jsx("button", { type: "submit", className: styles.saveButton, children: event ? "수정" : "저장" })] })] })] })] }));
    return createPortal(modalContent, document.body);
};
export default EventForm;
