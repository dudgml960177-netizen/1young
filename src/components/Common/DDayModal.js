import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { dDaysState, activeDDayState, modalActiveState } from '@store/atoms';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { MdClose, MdEdit, MdDelete, MdCheck, MdCalendarToday } from 'react-icons/md';
import CustomDatePicker from './CustomDatePicker';
import styles from './DDayModal.module.scss';
const DDayModal = ({ onClose }) => {
    const [ddays, setDDays] = useRecoilState(dDaysState);
    const [activeDDay, setActiveDDay] = useRecoilState(activeDDayState);
    const setModalActive = useSetRecoilState(modalActiveState);
    const [showForm, setShowForm] = useState(false);
    const [editingDDay, setEditingDDay] = useState(null);
    // Form states
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [targetDate, setTargetDate] = useState(null);
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim() || !targetDate)
            return;
        const newDDay = {
            id: editingDDay?.id || uuidv4(),
            title: title.trim(),
            description: description.trim(),
            targetDate: targetDate,
            isActive: false,
            createdAt: editingDDay?.createdAt || new Date()
        };
        if (editingDDay) {
            setDDays(prev => prev.map(d => d.id === editingDDay.id ? newDDay : d));
            if (activeDDay?.id === editingDDay.id) {
                setActiveDDay(newDDay);
            }
        }
        else {
            setDDays(prev => [...prev, newDDay]);
            // 첫 번째 D-Day인 경우 자동 활성화
            if (ddays.length === 0) {
                setActiveDDay(newDDay);
            }
        }
        resetForm();
    };
    const resetForm = () => {
        setTitle('');
        setDescription('');
        setTargetDate(null);
        setShowForm(false);
        setEditingDDay(null);
    };
    const handleEdit = (dday) => {
        setEditingDDay(dday);
        setTitle(dday.title);
        setDescription(dday.description || '');
        setTargetDate(new Date(dday.targetDate));
        setShowForm(true);
    };
    const handleDelete = (id) => {
        if (confirm('정말 삭제하시겠습니까?')) {
            setDDays(prev => prev.filter(d => d.id !== id));
            if (activeDDay?.id === id) {
                setActiveDDay(null);
            }
        }
    };
    const handleSetActive = (dday) => {
        setActiveDDay(dday);
    };
    // 모달 마운트/언마운트 시 모달 상태 관리
    useEffect(() => {
        setModalActive(true);
        return () => setModalActive(false);
    }, [setModalActive]);
    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };
    return (_jsx("div", { className: styles.modalBackdrop, onClick: handleBackdropClick, children: _jsxs("div", { className: styles.modal, children: [_jsxs("div", { className: styles.modalHeader, children: [_jsx("h2", { className: styles.modalTitle, children: "D-Day \uAD00\uB9AC" }), _jsx("button", { className: styles.closeButton, onClick: onClose, children: _jsx(MdClose, {}) })] }), _jsxs("div", { className: styles.modalBody, children: [!showForm ? (_jsx("button", { className: styles.addNewButton, onClick: () => setShowForm(true), children: "+ \uC0C8\uB85C\uC6B4 D-Day \uCD94\uAC00" })) : (_jsxs("form", { className: styles.form, onSubmit: handleSubmit, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "modal-dday-title", children: "\uC81C\uBAA9" }), _jsx("input", { id: "modal-dday-title", type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "D-Day \uC81C\uBAA9\uC744 \uC785\uB825\uD558\uC138\uC694", required: true, autoFocus: true })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uB0A0\uC9DC" }), _jsx(CustomDatePicker, { selected: targetDate, onChange: (date) => setTargetDate(date), placeholderText: "D-Day \uB0A0\uC9DC\uB97C \uC120\uD0DD\uD558\uC138\uC694" })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "modal-dday-desc", children: "\uC124\uBA85 (\uC120\uD0DD)" }), _jsx("textarea", { id: "modal-dday-desc", value: description, onChange: (e) => setDescription(e.target.value), placeholder: "\uC5B4\uB5A4 \uB0A0\uC778\uC9C0 \uC124\uBA85\uD574\uC8FC\uC138\uC694", rows: 3 })] }), _jsxs("div", { className: styles.formActions, children: [_jsx("button", { type: "button", onClick: resetForm, className: styles.cancelButton, children: "\uCDE8\uC18C" }), _jsx("button", { type: "submit", className: styles.saveButton, children: editingDDay ? '수정' : '저장' })] })] })), _jsx("div", { className: styles.ddayList, children: ddays.length === 0 ? (_jsxs("div", { className: styles.emptyState, children: [_jsx("span", { className: styles.emptyIcon, children: _jsx(MdCalendarToday, {}) }), _jsx("p", { children: "\uB4F1\uB85D\uB41C D-Day\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" }), _jsx("span", { children: "\uC911\uC694\uD55C \uB0A0\uC744 \uCD94\uAC00\uD574\uBCF4\uC138\uC694" })] })) : (ddays.map(dday => {
                                const isActive = activeDDay?.id === dday.id;
                                return (_jsxs("div", { className: `${styles.ddayItem} ${isActive ? styles.active : ''}`, children: [_jsxs("div", { className: styles.ddayInfo, children: [_jsxs("div", { className: styles.ddayHeader, children: [_jsx("span", { className: styles.ddayItemTitle, children: dday.title }), isActive && (_jsx("span", { className: styles.activeBadge, children: "\uD65C\uC131" }))] }), _jsx("div", { className: styles.ddayItemDate, children: format(new Date(dday.targetDate), 'yyyy년 MM월 dd일') }), dday.description && (_jsx("div", { className: styles.ddayItemDesc, children: dday.description }))] }), _jsxs("div", { className: styles.ddayActions, children: [!isActive && (_jsx("button", { className: styles.activateButton, onClick: () => handleSetActive(dday), title: "\uD65C\uC131\uD654", children: _jsx(MdCheck, {}) })), _jsx("button", { className: styles.editButton, onClick: () => handleEdit(dday), title: "\uC218\uC815", children: _jsx(MdEdit, {}) }), _jsx("button", { className: styles.deleteButton, onClick: () => handleDelete(dday.id), title: "\uC0AD\uC81C", children: _jsx(MdDelete, {}) })] })] }, dday.id));
                            })) })] })] }) }));
};
export default DDayModal;
