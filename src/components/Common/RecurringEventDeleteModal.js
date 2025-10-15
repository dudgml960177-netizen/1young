import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import styles from "./RecurringEventDeleteModal.module.scss";
const RecurringEventDeleteModal = ({ isOpen, eventTitle, eventDate, onDeleteSingle, onDeleteAll, onCancel, }) => {
    if (!isOpen)
        return null;
    const formatDate = (date) => {
        return new Intl.DateTimeFormat("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long",
        }).format(date);
    };
    return (_jsx("div", { className: styles.overlay, children: _jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.header, children: _jsx("h3", { children: "\uBC18\uBCF5 \uC774\uBCA4\uD2B8 \uC0AD\uC81C" }) }), _jsxs("div", { className: styles.content, children: [_jsxs("p", { className: styles.eventInfo, children: [_jsxs("strong", { children: ["\"", eventTitle, "\""] }), _jsx("br", {}), _jsx("span", { className: styles.date, children: formatDate(eventDate) })] }), _jsx("p", { className: styles.question, children: "\uC774 \uBC18\uBCF5 \uC774\uBCA4\uD2B8\uB97C \uC5B4\uB5BB\uAC8C \uC0AD\uC81C\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?" }), _jsxs("div", { className: styles.options, children: [_jsxs("button", { className: styles.optionButton, onClick: onDeleteSingle, children: [_jsx("div", { className: styles.optionTitle, children: "\uC774 \uC774\uBCA4\uD2B8\uB9CC \uC0AD\uC81C" }), _jsx("div", { className: styles.optionDescription, children: "\uC120\uD0DD\uD55C \uB0A0\uC9DC\uC758 \uC774\uBCA4\uD2B8\uB9CC \uC0AD\uC81C\uD558\uACE0, \uB2E4\uB978 \uBC18\uBCF5 \uC77C\uC815\uC740 \uC720\uC9C0\uD569\uB2C8\uB2E4." })] }), _jsxs("button", { className: styles.optionButton, onClick: onDeleteAll, children: [_jsx("div", { className: styles.optionTitle, children: "\uBAA8\uB4E0 \uBC18\uBCF5 \uC774\uBCA4\uD2B8 \uC0AD\uC81C" }), _jsx("div", { className: styles.optionDescription, children: "\uC774 \uC2DC\uB9AC\uC988\uC758 \uBAA8\uB4E0 \uBC18\uBCF5 \uC774\uBCA4\uD2B8\uB97C \uC0AD\uC81C\uD569\uB2C8\uB2E4." })] })] })] }), _jsx("div", { className: styles.footer, children: _jsx("button", { className: styles.cancelButton, onClick: onCancel, children: "\uCDE8\uC18C" }) })] }) }));
};
export default RecurringEventDeleteModal;
