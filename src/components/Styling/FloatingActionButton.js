import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { MdBrush } from 'react-icons/md';
import StylingManager from './StylingManager';
import styles from './FloatingActionButton.module.scss';
const FloatingActionButton = () => {
    const [showStylingManager, setShowStylingManager] = useState(false);
    return (_jsxs(_Fragment, { children: [_jsx("button", { className: styles.fab, onClick: () => setShowStylingManager(true), title: "\uC2A4\uD0C0\uC77C\uB9C1 \uB9E4\uB2C8\uC800", children: _jsx(MdBrush, {}) }), showStylingManager && (_jsx(StylingManager, { onClose: () => setShowStylingManager(false) }))] }));
};
export default FloatingActionButton;
