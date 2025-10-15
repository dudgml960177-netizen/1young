import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import styles from "./TitleBar.module.scss";
const TitleBar = () => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [platform, setPlatform] = useState('');
    useEffect(() => {
        // 플랫폼 체크
        if (window.electronApi?.getPlatform) {
            window.electronApi.getPlatform().then(setPlatform);
        }
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);
    // Windows 플랫폼인 경우 타이틀바를 표시하지 않음
    if (platform === 'win32') {
        return null;
    }
    return (_jsxs("div", { className: styles.titleBar, children: [_jsx("div", { className: styles.dragRegion, children: _jsx("div", { className: styles.appTitle }) }), _jsx("div", { className: styles.controls, children: _jsx("div", { className: styles.currentTime, children: currentTime.toLocaleString("ko-KR", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                    }) }) })] }));
};
export default TitleBar;
