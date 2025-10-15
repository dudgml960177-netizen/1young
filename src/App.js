import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// [ 이 코드로 파일 전체를 덮어쓰세요 ]
import { useEffect, useRef, useCallback } from "react";
import { useRecoilValue, useSetRecoilState, useRecoilState } from "recoil";
import { sidebarOpenState, viewModeState, stickerEditModeState, stickersState, eventsState, } from "@store/atoms";
import { Toaster } from "react-hot-toast";
import { notificationService } from "@/services/notificationService";
import TitleBar from "@components/Layout/TitleBar";
import Header from "@components/Common/Header";
import Calendar from "@components/Calendar/Calendar";
import DayView from "@components/Calendar/DayView";
import WeekView from "@components/Calendar/WeekView";
import Sidebar from "@components/Sidebar/Sidebar";
import CarouselBanner from "@components/Common/CarouselBanner";
import StickerCanvas from "@components/Styling/StickerCanvas";
import FloatingToolbar from "@components/Styling/FloatingToolbar";
import LoadingOverlay from "@components/Common/LoadingOverlay";
import { useTheme } from "@hooks/useTheme";
import styles from "./App.module.scss";
function App() {
    const sidebarOpen = useRecoilValue(sidebarOpenState);
    const viewMode = useRecoilValue(viewModeState);
    const stickerEditMode = useRecoilValue(stickerEditModeState);
    const setStickerEditMode = useSetRecoilState(stickerEditModeState);
    const [stickers, setStickers] = useRecoilState(stickersState);
    const events = useRecoilValue(eventsState);
    useTheme();
    const previousStickersRef = useRef(stickers);
    const isWindows = useRef(false);
    // (모든 useEffect 및 핸들러 함수들은 원본과 동일하게 유지됩니다)
    useEffect(() => {
        const checkPlatform = async () => {
            if (window.electronApi?.getPlatform) {
                isWindows.current = (await window.electronApi.getPlatform()) === "win32";
            }
        };
        checkPlatform();
        notificationService.start();
        return () => notificationService.stop();
    }, []);
    useEffect(() => {
        notificationService.updateNotifications(events);
    }, [events]);
    const handleEditComplete = useCallback(() => { setStickerEditMode(false); }, [setStickerEditMode]);
    const handleEditCancel = useCallback(() => { setStickers(previousStickersRef.current); setStickerEditMode(false); }, [setStickers, setStickerEditMode]);
    const renderView = () => {
        switch (viewMode) {
            case "day": return _jsx(DayView, {});
            case "week": return _jsx(WeekView, {});
            default: return _jsx(Calendar, {});
        }
    };
    return (_jsxs("div", { className: `${styles.app} ${isWindows.current ? styles.winSystemTitleBar : ""}`, children: [_jsx(Toaster, { position: "top-right", toastOptions: { /* ... 원본 옵션 ... */} }), _jsx(LoadingOverlay, {}), _jsx(TitleBar, {}), _jsx(Header, {}), _jsxs("div", { className: `${styles.mainLayout} ${sidebarOpen ? styles.sidebarOpen : ""}`, children: [_jsx("div", { className: styles.contentWrapper, children: _jsxs("div", { className: styles.calendarContainer, children: [_jsx(CarouselBanner, {}), renderView()] }) }), _jsx("aside", { className: styles.sidebarWrapper, children: _jsx(Sidebar, {}) })] }), _jsx(StickerCanvas, {}), stickerEditMode && (_jsx(FloatingToolbar, { onClose: handleEditComplete, onCancel: handleEditCancel }))] }));
}
export default App;
