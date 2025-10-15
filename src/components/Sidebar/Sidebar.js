import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { selectedDateState, selectedEventState, eventsState, diaryEntriesState, sidebarOpenState, } from "@store/atoms";
import EventForm from "./EventForm";
import EventList from "./EventList";
import DiarySection from "./DiarySection";
import TodoMemo from "./TodoMemo";
import DDayWidget from "../Common/DDayWidget";
import { formatDate } from "@utils/calendar";
import { getEventsForDate } from "@utils/eventUtils";
import { startOfMonth, endOfMonth, addMonths } from "date-fns";
import styles from "./Sidebar.module.scss";
const Sidebar = () => {
    const [sidebarOpen] = useRecoilState(sidebarOpenState);
    const selectedDate = useRecoilValue(selectedDateState);
    const setSelectedEvent = useSetRecoilState(selectedEventState);
    const events = useRecoilValue(eventsState);
    const diaryEntries = useRecoilValue(diaryEntriesState);
    const [activeTab, setActiveTab] = useState("events");
    const [showEventForm, setShowEventForm] = useState(false);
    // 날짜가 변경되면 선택된 이벤트 초기화
    useEffect(() => {
        setSelectedEvent(null);
    }, [selectedDate, setSelectedEvent]);
    // 탭이 변경되면 선택된 이벤트 초기화
    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setSelectedEvent(null);
    };
    // 이벤트 추가 폼을 열 때 선택된 이벤트 초기화
    const handleToggleEventForm = () => {
        setShowEventForm(!showEventForm);
        if (!showEventForm) {
            setSelectedEvent(null);
        }
    };
    // 반복 이벤트를 포함하여 선택된 날짜의 이벤트 가져오기
    // 선택된 날짜 기준 3개월 범위로 반복 이벤트 계산
    const rangeStart = startOfMonth(addMonths(selectedDate, -1));
    const rangeEnd = endOfMonth(addMonths(selectedDate, 2));
    const selectedDateEvents = getEventsForDate(events, selectedDate, rangeStart, rangeEnd);
    const selectedDateDiary = diaryEntries.find((entry) => formatDate(new Date(entry.date)) === formatDate(selectedDate));
    if (!sidebarOpen) {
        return null;
    }
    return (_jsxs("aside", { className: styles.sidebar, children: [_jsx(DDayWidget, {}), _jsx("div", { className: styles.divider }), _jsxs("div", { className: styles.sidebarHeader, children: [_jsx("h3", { className: styles.dateTitle, children: formatDate(selectedDate) }), _jsxs("div", { className: styles.tabs, children: [_jsx("button", { className: `${styles.tab} ${activeTab === "events" ? styles.active : ""}`, onClick: () => handleTabChange("events"), children: "\uC774\uBCA4\uD2B8" }), _jsx("button", { className: `${styles.tab} ${activeTab === "todoMemo" ? styles.active : ""}`, onClick: () => handleTabChange("todoMemo"), children: "\uB9AC\uC2A4\uD2B8" }), _jsx("button", { className: `${styles.tab} ${activeTab === "diary" ? styles.active : ""}`, onClick: () => handleTabChange("diary"), children: "\uC77C\uAE30" })] })] }), _jsxs("div", { className: styles.sidebarContent, children: [activeTab === "events" && (_jsxs(_Fragment, { children: [_jsx("div", { className: styles.actionBar, children: _jsx("button", { className: styles.addButton, onClick: handleToggleEventForm, children: showEventForm ? "취소" : "+ 이벤트 추가" }) }), showEventForm && (_jsx(EventForm, { date: selectedDate, onClose: () => setShowEventForm(false) })), _jsx(EventList, { events: selectedDateEvents })] })), activeTab === "todoMemo" && _jsx(TodoMemo, { date: selectedDate }), activeTab === "diary" && (_jsx(DiarySection, { date: selectedDate, entry: selectedDateDiary }))] })] }));
};
export default Sidebar;
