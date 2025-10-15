import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { VscChromeMinimize, VscChromeMaximize, VscChromeRestore, VscChromeClose } from 'react-icons/vsc';
import styles from './WindowTitleBar.module.scss';
const WindowTitleBar = () => {
    const [isMaximized, setIsMaximized] = useState(false);
    const [platform, setPlatform] = useState('');
    useEffect(() => {
        // 플랫폼 체크
        if (window.electronApi?.getPlatform) {
            window.electronApi.getPlatform().then(setPlatform);
        }
        // 최대화 상태 체크
        const checkMaximized = async () => {
            if (window.electronApi?.isMaximized) {
                const maximized = await window.electronApi.isMaximized();
                setIsMaximized(maximized);
            }
        };
        checkMaximized();
        // 윈도우 리사이즈 이벤트 리스너
        const handleResize = () => checkMaximized();
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);
    const handleMinimize = () => {
        if (window.electronApi?.minimizeWindow) {
            window.electronApi.minimizeWindow();
        }
    };
    const handleMaximize = async () => {
        if (window.electronApi?.maximizeWindow) {
            await window.electronApi.maximizeWindow();
            const maximized = await window.electronApi.isMaximized();
            setIsMaximized(maximized);
        }
    };
    const handleClose = () => {
        if (window.electronApi?.closeWindow) {
            window.electronApi.closeWindow();
        }
    };
    // Windows 플랫폼이 아니면 타이틀바를 표시하지 않음
    if (platform !== 'win32') {
        return null;
    }
    return (_jsxs("div", { className: styles.titleBar, children: [_jsx("div", { className: styles.dragRegion, children: _jsx("span", { className: styles.title, children: "\uC2E0\uC57C \uCE98\uB9B0\uB354" }) }), _jsxs("div", { className: styles.windowControls, children: [_jsx("button", { className: styles.windowButton, onClick: handleMinimize, title: "\uCD5C\uC18C\uD654", children: _jsx(VscChromeMinimize, {}) }), _jsx("button", { className: styles.windowButton, onClick: handleMaximize, title: isMaximized ? "복원" : "최대화", children: isMaximized ? _jsx(VscChromeRestore, {}) : _jsx(VscChromeMaximize, {}) }), _jsx("button", { className: `${styles.windowButton} ${styles.closeButton}`, onClick: handleClose, title: "\uB2EB\uAE30", children: _jsx(VscChromeClose, {}) })] })] }));
};
export default WindowTitleBar;
