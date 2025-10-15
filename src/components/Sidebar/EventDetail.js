import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useRecoilState, useSetRecoilState } from "recoil";
import { selectedEventState, eventsState } from "@store/atoms";
import dayjs from "dayjs";
import "dayjs/locale/ko";
import toast from "react-hot-toast";
import RecurringEventDeleteModal from "@components/Common/RecurringEventDeleteModal";
import styles from "./EventDetail.module.scss";
const EventDetail = ({ event, onEdit }) => {
    const [selectedEvent, setSelectedEvent] = useRecoilState(selectedEventState);
    const setEvents = useSetRecoilState(eventsState);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const handleClose = () => {
        setSelectedEvent(null);
    };
    const handleDelete = () => {
        // 반복 이벤트인 경우 모달 표시
        if (event.recurrence || event.baseEventId) {
            setShowDeleteModal(true);
        }
        else {
            // 일반 이벤트는 바로 삭제 확인
            if (confirm("이 이벤트를 삭제하시겠습니까?")) {
                setEvents((prev) => prev.filter((e) => e.id !== event.id));
                setSelectedEvent(null);
                toast.success("이벤트가 삭제되었습니다");
            }
        }
    };
    const handleDeleteSingle = () => {
        // 단일 인스턴스만 삭제 (excludeDates에 추가)
        const targetId = event.baseEventId || event.id;
        const dateToExclude = event.date.toISOString();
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
        setSelectedEvent(null);
        toast.success("선택한 이벤트가 삭제되었습니다");
    };
    const handleDeleteAll = () => {
        // 전체 시리즈 삭제
        const targetId = event.baseEventId || event.id;
        setEvents((prev) => prev.filter((e) => e.id !== targetId));
        setShowDeleteModal(false);
        setSelectedEvent(null);
        toast.success("모든 반복 이벤트가 삭제되었습니다");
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
    return (_jsxs("div", { className: styles.eventDetail, children: [_jsxs("div", { className: styles.detailHeader, children: [_jsx("button", { className: styles.closeButton, onClick: handleClose, children: "\u2190" }), _jsx("h3", { children: "\uC774\uBCA4\uD2B8 \uC0C1\uC138" })] }), _jsx("div", { className: styles.detailBody, children: _jsxs("div", { className: styles.detailContent, children: [_jsxs("div", { className: styles.detailGroup, children: [_jsx("label", { children: "\uC81C\uBAA9" }), _jsx("div", { className: styles.detailValue, children: event.title })] }), _jsxs("div", { className: styles.detailGroup, children: [_jsx("label", { children: "\uB0A0\uC9DC" }), _jsx("div", { className: styles.detailValue, children: event.endDate && event.date !== event.endDate ? (_jsxs(_Fragment, { children: [dayjs
                                                .utc(event.date)
                                                .local()
                                                .locale("ko")
                                                .format("YYYY년 MM월 DD일"), " ", "~", " ", dayjs
                                                .utc(event.endDate)
                                                .local()
                                                .locale("ko")
                                                .format("YYYY년 MM월 DD일")] })) : (dayjs
                                        .utc(event.date)
                                        .local()
                                        .locale("ko")
                                        .format("YYYY년 MM월 DD일 dddd")) })] }), (event.startTime || event.endTime || event.isAllDay) && (_jsxs("div", { className: styles.detailGroup, children: [_jsx("label", { children: "\uC2DC\uAC04" }), _jsx("div", { className: styles.detailValue, children: event.isAllDay ? ("하루 종일") : (_jsxs(_Fragment, { children: [formatTime(event.startTime), event.endTime && ` - ${formatTime(event.endTime)}`] })) })] })), event.recurrence && (_jsxs("div", { className: styles.detailGroup, children: [_jsx("label", { children: "\uBC18\uBCF5" }), _jsxs("div", { className: styles.detailValue, children: [event.recurrence.frequency === "daily" && "매일", event.recurrence.frequency === "weekly" && "매주", event.recurrence.frequency === "monthly" && "매월", event.recurrence.frequency === "yearly" && "매년", event.recurrence.interval && event.recurrence.interval > 1 && (_jsxs(_Fragment, { children: [" ", event.recurrence.interval, "\uBC88"] })), event.recurrence.frequency === "weekly" &&
                                            event.recurrence.byweekday &&
                                            event.recurrence.byweekday.length > 0 && (_jsxs(_Fragment, { children: [" - ", (() => {
                                                    // RRule format: 0=Monday, 1=Tuesday, ..., 6=Sunday
                                                    const dayNames = [
                                                        "월",
                                                        "화",
                                                        "수",
                                                        "목",
                                                        "금",
                                                        "토",
                                                        "일",
                                                    ];
                                                    // 요일 인덱스를 정렬해서 표시
                                                    return [...event.recurrence.byweekday]
                                                        .sort((a, b) => a - b)
                                                        .map((dayIndex) => dayNames[dayIndex])
                                                        .join(", ");
                                                })(), "\uC694\uC77C"] })), event.recurrence.frequency === "monthly" &&
                                            event.recurrence.bymonthday && (_jsxs(_Fragment, { children: [" - \uB9E4\uC6D4 ", event.recurrence.bymonthday, "\uC77C"] })), event.recurrence.frequency === "monthly" &&
                                            event.recurrence.byweekday &&
                                            event.recurrence.bysetpos && (_jsxs(_Fragment, { children: [" - 매월 ", event.recurrence.bysetpos, "\uBC88\uC9F8", " ", ["월", "화", "수", "목", "금", "토", "일"][event.recurrence.byweekday[0]], "\uC694\uC77C"] }))] })] })), event.reminder && event.reminderTime && (_jsxs("div", { className: styles.detailGroup, children: [_jsx("label", { children: "\uC54C\uB9BC" }), _jsxs("div", { className: styles.detailValue, children: [event.reminderTime === "now" &&
                                            (event.isAllDay ? "자정 (00:00)" : "이벤트 시작 시"), event.reminderTime === "5min" && "5분 전", event.reminderTime === "10min" && "10분 전", event.reminderTime === "30min" && "30분 전", event.reminderTime === "1hour" && "1시간 전"] })] })), event.description && (_jsxs("div", { className: styles.detailGroup, children: [_jsx("label", { children: "\uC124\uBA85" }), _jsx("div", { className: styles.detailValue, children: event.description })] }))] }) }), _jsxs("div", { className: styles.detailActions, children: [_jsx("button", { className: styles.editButton, onClick: onEdit, children: "\uC218\uC815" }), _jsx("button", { className: styles.deleteButton, onClick: handleDelete, children: "\uC0AD\uC81C" })] }), _jsx(RecurringEventDeleteModal, { isOpen: showDeleteModal, eventTitle: event.title, eventDate: event.date, onDeleteSingle: handleDeleteSingle, onDeleteAll: handleDeleteAll, onCancel: () => setShowDeleteModal(false) })] }));
};
export default EventDetail;
