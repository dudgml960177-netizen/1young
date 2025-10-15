import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useRecoilState } from 'recoil';
import { dDaysState, activeDDayState } from '@store/atoms';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import CustomDatePicker from './CustomDatePicker';
import styles from './DDayManager.module.scss';
const DDayManager = () => {
    const [ddays, setDDays] = useRecoilState(dDaysState);
    const [activeDDay, setActiveDDay] = useRecoilState(activeDDayState);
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
        setDDays(prev => prev.filter(d => d.id !== id));
        if (activeDDay?.id === id) {
            setActiveDDay(null);
        }
    };
    const handleSetActive = (dday) => {
        setActiveDDay(dday);
    };
    return (_jsxs("div", { className: styles.ddayManager, children: [_jsxs("div", { className: styles.header, children: [_jsx("h4", { className: styles.title, children: "D-Day \uAD00\uB9AC" }), _jsx("button", { className: styles.addButton, onClick: () => setShowForm(!showForm), children: showForm ? '취소' : '+ 추가' })] }), showForm && (_jsxs("form", { className: styles.form, onSubmit: handleSubmit, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "dday-title", children: "\uC81C\uBAA9" }), _jsx("input", { id: "dday-title", type: "text", value: title, onChange: (e) => setTitle(e.target.value), placeholder: "D-Day \uC81C\uBAA9", required: true })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uB0A0\uC9DC" }), _jsx(CustomDatePicker, { selected: targetDate, onChange: (date) => setTargetDate(date), placeholderText: "D-Day \uB0A0\uC9DC\uB97C \uC120\uD0DD\uD558\uC138\uC694" })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { htmlFor: "dday-desc", children: "\uC124\uBA85 (\uC120\uD0DD)" }), _jsx("textarea", { id: "dday-desc", value: description, onChange: (e) => setDescription(e.target.value), placeholder: "\uC5B4\uB5A4 \uB0A0\uC778\uC9C0 \uC124\uBA85\uD574\uC8FC\uC138\uC694", rows: 2 })] }), _jsxs("div", { className: styles.formActions, children: [_jsx("button", { type: "button", onClick: resetForm, className: styles.cancelButton, children: "\uCDE8\uC18C" }), _jsx("button", { type: "submit", className: styles.saveButton, children: editingDDay ? '수정' : '저장' })] })] })), _jsx("div", { className: styles.ddayList, children: ddays.length === 0 ? (_jsxs("div", { className: styles.emptyState, children: [_jsx("p", { children: "\uB4F1\uB85D\uB41C D-Day\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" }), _jsx("span", { children: "\uC911\uC694\uD55C \uB0A0\uC744 \uCD94\uAC00\uD574\uBCF4\uC138\uC694" })] })) : (ddays.map(dday => (_jsxs("div", { className: `${styles.ddayItem} ${activeDDay?.id === dday.id ? styles.active : ''}`, children: [_jsxs("div", { className: styles.ddayInfo, children: [_jsx("div", { className: styles.ddayItemTitle, children: dday.title }), _jsx("div", { className: styles.ddayItemDate, children: format(new Date(dday.targetDate), 'yyyy년 MM월 dd일') }), dday.description && (_jsx("div", { className: styles.ddayItemDesc, children: dday.description }))] }), _jsxs("div", { className: styles.ddayActions, children: [_jsx("button", { className: styles.activateButton, onClick: () => handleSetActive(dday), disabled: activeDDay?.id === dday.id, children: activeDDay?.id === dday.id ? '활성' : '선택' }), _jsx("button", { className: styles.editButton, onClick: () => handleEdit(dday), children: "\uC218\uC815" }), _jsx("button", { className: styles.deleteButton, onClick: () => handleDelete(dday.id), children: "\uC0AD\uC81C" })] })] }, dday.id)))) })] }));
};
export default DDayManager;
