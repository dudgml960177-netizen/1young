import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useSetRecoilState, useRecoilState, useRecoilValue } from "recoil";
import { eventsState, selectedEventState, googleCalendarSyncState } from "@store/atoms";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import toast from "react-hot-toast";
import EventForm from "./EventForm";
import EventDetail from "./EventDetail";
import RecurringEventDeleteModal from "@components/Common/RecurringEventDeleteModal";
import { googleCalendarService } from "@services/googleCalendarService";
import styles from "./EventList.module.scss";
const EventList = ({ events }) => {
    const setEvents = useSetRecoilState(eventsState);
    const [selectedEvent, setSelectedEvent] = useRecoilState(selectedEventState);
    const syncState = useRecoilValue(googleCalendarSyncState);
    const [editingEvent, setEditingEvent] = useState(null);
    const [deletingEvent, setDeletingEvent] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const handleEventClick = (event) => {
        setSelectedEvent(event);
    };
    const handleEdit = (event) => {
        setEditingEvent(event);
        setSelectedEvent(null);
    };
    const handleDelete = async (event) => {
        // 반복 이벤트인 경우 모달 표시
        if (event.recurrence || event.baseEventId) {
            setDeletingEvent(event);
            setShowDeleteModal(true);
        }
        else {
            // 일반 이벤트는 바로 삭제 확인
            if (confirm("이 이벤트를 삭제하시겠습니까?")) {
                // 로컬에서 삭제
                setEvents((prev) => prev.filter((e) => e.id !== event.id));
                toast.success("이벤트가 삭제되었습니다");
                // 구글 캘린더 자동 동기화 (연동되고 autoSync가 켜져 있을 때만)
                if (syncState.isConnected && syncState.autoSync && event.googleEventId && event.googleCalendarId) {
                    try {
                        await googleCalendarService.deleteEvent(event.googleEventId, event.googleCalendarId);
                        console.log("✅ 구글 캘린더에서 이벤트가 자동 삭제되었습니다:", event.title);
                    }
                    catch (error) {
                        console.error("❌ 구글 캘린더 자동 삭제 실패:", error);
                        // 에러가 발생해도 로컬 삭제는 완료되었으므로 사용자에게 별도 에러 표시 안 함
                    }
                }
            }
        }
    };
    const handleDeleteSingle = () => {
        if (!deletingEvent)
            return;
        // 단일 인스턴스만 삭제 (excludeDates에 추가)
        const targetId = deletingEvent.baseEventId || deletingEvent.id;
        const dateToExclude = deletingEvent.date.toISOString();
        setEvents((prev) => prev.map((e) => {
            if (e.id === targetId) {
                return {
                    ...e,
                    recurrence: e.recurrence
                        ? {
                            ...e.recurrence,
                            excludeDates: [
                                ...(e.recurrence.excludeDates || []),
                                dateToExclude,
                            ],
                        }
                        : undefined,
                };
            }
            return e;
        }));
        setShowDeleteModal(false);
        setDeletingEvent(null);
        toast.success("선택한 이벤트가 삭제되었습니다");
    };
    const handleDeleteAll = async () => {
        if (!deletingEvent)
            return;
        // 전체 시리즈 삭제
        const targetId = deletingEvent.baseEventId || deletingEvent.id;
        // 로컬에서 삭제
        setEvents((prev) => prev.filter((e) => e.id !== targetId));
        setShowDeleteModal(false);
        setDeletingEvent(null);
        toast.success("모든 반복 이벤트가 삭제되었습니다");
        // 구글 캘린더 자동 동기화 (연동되고 autoSync가 켜져 있을 때만)
        if (syncState.isConnected && syncState.autoSync && deletingEvent.googleEventId && deletingEvent.googleCalendarId) {
            try {
                await googleCalendarService.deleteEvent(deletingEvent.googleEventId, deletingEvent.googleCalendarId);
                console.log("✅ 구글 캘린더에서 반복 이벤트가 자동 삭제되었습니다:", deletingEvent.title);
            }
            catch (error) {
                console.error("❌ 구글 캘린더 자동 삭제 실패:", error);
                // 에러가 발생해도 로컬 삭제는 완료되었으므로 사용자에게 별도 에러 표시 안 함
            }
        }
    };
    const formatTime = (time) => {
        if (!time)
            return "";
        const [hours, minutes] = time.split(":");
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? "오후" : "오전";
        const displayHour = hour % 12 || 12;
        return `${ampm} ${displayHour}:${minutes}`;
    };
    if (selectedEvent) {
        // 선택된 이벤트를 events 배열에서 찾기
        // 반복 이벤트의 경우 전달된 events prop에 인스턴스가 포함되어 있음
        const event = events.find((e) => e.id === selectedEvent.id);
        if (event) {
            return _jsx(EventDetail, { event: event, onEdit: () => handleEdit(event) });
        }
    }
    if (editingEvent) {
        return (_jsx(EventForm, { date: new Date(editingEvent.date), event: editingEvent, onClose: () => setEditingEvent(null) }));
    }
    if (events.length === 0) {
        return (_jsxs("div", { className: styles.emptyState, children: [_jsx("p", { children: "\uC774 \uB0A0\uC9DC\uC5D0 \uC774\uBCA4\uD2B8\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" }), _jsx("span", { children: "\"\uC774\uBCA4\uD2B8 \uCD94\uAC00\"\uB97C \uD074\uB9AD\uD558\uC5EC \uC0DD\uC131\uD558\uC138\uC694" })] }));
    }
    // 시간순으로 정렬: 종일 이벤트 → 시간 이벤트 (시간순)
    const sortedEvents = [...events].sort((a, b) => {
        // 종일 이벤트는 맨 앞으로
        if (a.isAllDay && !b.isAllDay)
            return -1;
        if (!a.isAllDay && b.isAllDay)
            return 1;
        if (a.isAllDay && b.isAllDay)
            return 0;
        // 시간이 있는 이벤트는 시간순으로 정렬
        if (a.startTime && b.startTime) {
            return a.startTime.localeCompare(b.startTime);
        }
        // 시작 시간이 없는 이벤트는 뒤로
        if (!a.startTime)
            return 1;
        if (!b.startTime)
            return -1;
        return 0;
    });
    return (_jsxs("div", { className: styles.eventList, children: [sortedEvents.map((event) => (_jsxs("div", { className: styles.eventItem, onClick: () => handleEventClick(event), style: { cursor: "pointer" }, children: [_jsx("div", { className: styles.colorBar, style: { backgroundColor: event.color } }), _jsxs("div", { className: styles.eventContent, children: [_jsxs("h4", { className: styles.eventTitle, children: [event.title, event.recurrence && (_jsx("span", { className: styles.recurringBadge, children: "\uBC18\uBCF5" }))] }), event.endDate && event.date !== event.endDate && (_jsxs("p", { className: styles.eventDateRange, children: [format(event.date, "MM/dd", { locale: ko }), " ~", " ", format(event.endDate, "MM/dd", { locale: ko })] })), (event.startTime || event.endTime || event.isAllDay) && (_jsx("p", { className: styles.eventTime, children: event.isAllDay ? ("하루 종일") : (_jsxs(_Fragment, { children: [formatTime(event.startTime), event.endTime && ` - ${formatTime(event.endTime)}`] })) })), event.recurrence && (_jsxs("p", { className: styles.recurrenceInfo, children: [event.recurrence.frequency === "daily" && `매일`, event.recurrence.frequency === "weekly" && `매주`, event.recurrence.frequency === "monthly" && `매월`, event.recurrence.frequency === "yearly" && `매년`, event.recurrence.interval &&
                                        event.recurrence.interval > 1 &&
                                        ` ${event.recurrence.interval}번`] })), event.description && (_jsx("p", { className: styles.eventDescription, children: event.description }))] }), _jsxs("div", { className: styles.eventActions, children: [_jsx("button", { className: styles.editButton, onClick: (e) => {
                                    e.stopPropagation();
                                    setEditingEvent(event);
                                }, children: "\uC218\uC815" }), _jsx("button", { className: styles.deleteButton, onClick: (e) => {
                                    e.stopPropagation();
                                    handleDelete(event);
                                }, children: "\uC0AD\uC81C" })] })] }, event.id))), deletingEvent && (_jsx(RecurringEventDeleteModal, { isOpen: showDeleteModal, eventTitle: deletingEvent.title, eventDate: deletingEvent.date, onDeleteSingle: handleDeleteSingle, onDeleteAll: handleDeleteAll, onCancel: () => {
                    setShowDeleteModal(false);
                    setDeletingEvent(null);
                } }))] }));
};
export default EventList;
