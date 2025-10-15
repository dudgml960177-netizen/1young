import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useRecoilState, useRecoilValue } from "recoil";
import { googleCalendarSyncState, eventsState } from "@store/atoms";
import { useGoogleCalendarSync } from "@hooks/useGoogleCalendarSync";
import { googleCalendarService } from "@services/googleCalendarService";
import { electronStore } from "@utils/electronStore";
import { FcGoogle } from "react-icons/fc";
import { FiDownload, FiUpload, FiRefreshCw, FiArrowLeft, FiCheck, FiLogOut } from "react-icons/fi";
import styles from "./GoogleCalendarSyncPanel.module.scss";
import toast from "react-hot-toast";
export const GoogleCalendarSyncPanel = ({ onClose }) => {
    const [syncState, setSyncState] = useRecoilState(googleCalendarSyncState);
    const events = useRecoilValue(eventsState);
    const { importFromGoogle, exportMultipleToGoogle, syncBidirectional, isSyncing, } = useGoogleCalendarSync();
    const [dateRange, setDateRange] = useState("month");
    // 연동 관련 상태
    const [isConnecting, setIsConnecting] = useState(false);
    // 캘린더 선택 관련 상태
    const [showCalendarSelection, setShowCalendarSelection] = useState(false);
    const [availableCalendars, setAvailableCalendars] = useState([]);
    const [selectedCalendarIds, setSelectedCalendarIds] = useState([]);
    const [isLoadingCalendars, setIsLoadingCalendars] = useState(false);
    // 저장된 선택 캘린더 목록 불러오기
    useEffect(() => {
        const loadSelectedCalendars = async () => {
            try {
                const saved = await electronStore.get("selectedGoogleCalendars");
                if (saved && Array.isArray(saved)) {
                    setSelectedCalendarIds(saved);
                }
            }
            catch (error) {
                console.error("Failed to load selected calendars:", error);
            }
        };
        if (syncState.isConnected) {
            loadSelectedCalendars();
        }
    }, [syncState.isConnected]);
    // 구글 캘린더 연동
    const handleConnect = async () => {
        setIsConnecting(true);
        try {
            if (!window.electronApi?.googleOAuth ||
                !window.electronApi?.openExternal) {
                toast.error("Electron API를 사용할 수 없습니다");
                return;
            }
            // 1. OAuth 서버 시작
            const serverPromise = window.electronApi.googleOAuth.start();
            // 2. 브라우저 열기
            const authUrl = googleCalendarService.getAuthUrl();
            await window.electronApi.openExternal(authUrl);
            // 3. OAuth 서버에서 code 받기 대기
            const result = await serverPromise;
            if (!result.success || !result.code) {
                throw new Error(result.error || "인증 실패");
            }
            // 4. code를 토큰으로 교환
            const auth = await googleCalendarService.getTokenFromCode(result.code);
            const userEmail = await googleCalendarService.getUserEmail(auth.access_token);
            setSyncState({
                isConnected: true,
                userEmail,
                autoSync: false,
                lastSyncTime: new Date(),
            });
            toast.success(`구글 캘린더 연동 완료: ${userEmail}`);
        }
        catch (error) {
            console.error("Google Calendar connection failed:", error);
            toast.error("구글 캘린더 연동 실패. 다시 시도해주세요.");
        }
        finally {
            setIsConnecting(false);
        }
    };
    // 구글 캘린더 연동 해제
    const handleDisconnect = async () => {
        if (!window.confirm("구글 캘린더 연동을 해제하시겠습니까?")) {
            return;
        }
        setIsConnecting(true);
        try {
            await googleCalendarService.disconnect();
            setSyncState({
                isConnected: false,
                autoSync: false,
            });
            toast.success("구글 캘린더 연동 해제됨");
        }
        catch (error) {
            console.error("Disconnect failed:", error);
            toast.error("연동 해제 실패");
        }
        finally {
            setIsConnecting(false);
        }
    };
    // 자동 동기화 토글
    const handleToggleAutoSync = () => {
        setSyncState({
            ...syncState,
            autoSync: !syncState.autoSync,
        });
    };
    const getDateRange = () => {
        const now = new Date();
        let timeMin = new Date();
        let timeMax;
        switch (dateRange) {
            case "week":
                timeMin.setDate(now.getDate() - 7);
                timeMax = new Date(now);
                timeMax.setDate(now.getDate() + 7);
                break;
            case "month":
                timeMin.setMonth(now.getMonth() - 1);
                timeMax = new Date(now);
                timeMax.setMonth(now.getMonth() + 1);
                break;
            case "year":
                timeMin.setFullYear(now.getFullYear() - 1);
                timeMax = new Date(now);
                timeMax.setFullYear(now.getFullYear() + 1);
                break;
            // 사용 안함
            case "all":
                timeMin = new Date(2000, 0, 1);
                timeMax = undefined;
                break;
        }
        return { timeMin, timeMax };
    };
    // 캘린더 목록 불러오기 (캐시 사용)
    const loadCalendars = async () => {
        setIsLoadingCalendars(true);
        try {
            // 캐시 사용 (forceRefresh = false)
            const calendars = await googleCalendarService.listCalendars(false);
            setAvailableCalendars(calendars);
            // 저장된 선택 목록이 있으면 사용, 없으면 모든 캘린더 선택
            const saved = await electronStore.get("selectedGoogleCalendars");
            if (saved && Array.isArray(saved) && saved.length > 0) {
                // 저장된 캘린더 중 현재 사용 가능한 것만 필터링
                const validIds = saved.filter((id) => calendars.some((cal) => cal.id === id));
                setSelectedCalendarIds(validIds.length > 0 ? validIds : calendars.map((cal) => cal.id));
            }
            else {
                // 처음 사용하는 경우 모든 캘린더 선택
                setSelectedCalendarIds(calendars.map((cal) => cal.id));
            }
            setShowCalendarSelection(true);
        }
        catch (error) {
            console.error("Failed to load calendars:", error);
            toast.error("캘린더 목록 불러오기 실패");
        }
        finally {
            setIsLoadingCalendars(false);
        }
    };
    // 캘린더 선택 토글
    const toggleCalendar = (calendarId) => {
        setSelectedCalendarIds((prev) => prev.includes(calendarId)
            ? prev.filter((id) => id !== calendarId)
            : [...prev, calendarId]);
    };
    // 모두 선택/해제
    const toggleAllCalendars = () => {
        if (selectedCalendarIds.length === availableCalendars.length) {
            setSelectedCalendarIds([]);
        }
        else {
            setSelectedCalendarIds(availableCalendars.map((cal) => cal.id));
        }
    };
    // "가져오기" 버튼 클릭
    const handleImportClick = async () => {
        await loadCalendars();
    };
    // 선택한 캘린더에서 이벤트 가져오기
    const handleImport = async () => {
        if (selectedCalendarIds.length === 0) {
            toast.error("최소 1개 이상의 캘린더를 선택해주세요");
            return;
        }
        const { timeMin, timeMax } = getDateRange();
        try {
            // 선택한 캘린더 목록 저장
            await electronStore.set("selectedGoogleCalendars", selectedCalendarIds);
            // 선택한 캘린더 정보도 함께 저장 (카테고리 생성용)
            const selectedCalendarsInfo = availableCalendars.filter((cal) => selectedCalendarIds.includes(cal.id));
            await electronStore.set("selectedGoogleCalendarsInfo", selectedCalendarsInfo);
            await importFromGoogle(timeMin, timeMax, selectedCalendarIds);
            setShowCalendarSelection(false);
            toast.success(`${selectedCalendarIds.length}개의 캘린더가 선택되었습니다`);
        }
        catch (error) {
            // Error already handled in hook
        }
    };
    // 캘린더 선택 취소
    const handleCancelSelection = () => {
        setShowCalendarSelection(false);
        setAvailableCalendars([]);
        setSelectedCalendarIds([]);
    };
    const handleExport = async () => {
        if (events.length === 0) {
            toast.error("내보낼 이벤트가 없습니다");
            return;
        }
        const confirmed = window.confirm(`${events.length}개의 이벤트를 구글 캘린더로 보내시겠습니까?`);
        if (!confirmed)
            return;
        try {
            await exportMultipleToGoogle(events);
        }
        catch (error) {
            // Error already handled in hook
        }
    };
    const handleSync = async () => {
        try {
            await syncBidirectional();
        }
        catch (error) {
            // Error already handled in hook
        }
    };
    return (_jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.overlay, onClick: onClose }), _jsxs("div", { className: styles.content, children: [_jsxs("div", { className: styles.header, children: [_jsxs("h2", { children: [_jsx(FcGoogle, { size: 32 }), "\uAD6C\uAE00 \uCE98\uB9B0\uB354"] }), _jsx("button", { className: styles.closeButton, onClick: onClose, children: "\u00D7" })] }), _jsx("div", { className: styles.body, children: !syncState.isConnected ? (_jsxs("div", { className: styles.connectSection, children: [_jsx("p", { className: styles.description, children: "\uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uC5F0\uB3D9\uD558\uC5EC \uC774\uBCA4\uD2B8\uB97C \uB3D9\uAE30\uD654\uD558\uC138\uC694." }), _jsx("button", { className: styles.connectButton, onClick: handleConnect, disabled: isConnecting, children: isConnecting ? (_jsxs(_Fragment, { children: [_jsx(FiRefreshCw, { className: styles.spinning }), "\uC5F0\uB3D9 \uC911..."] })) : (_jsxs(_Fragment, { children: [_jsx(FcGoogle, { size: 24 }), "\uAD6C\uAE00 \uACC4\uC815\uC73C\uB85C \uC5F0\uB3D9\uD558\uAE30"] })) })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: styles.connectionStatus, children: [_jsx("div", { className: styles.statusBadge, children: "\uC5F0\uB3D9\uB428" }), _jsx("p", { children: syncState.userEmail }), syncState.lastSyncTime && (_jsxs("p", { className: styles.lastSync, children: ["\uB9C8\uC9C0\uB9C9 \uB3D9\uAE30\uD654: ", syncState.lastSyncTime.toLocaleString("ko-KR")] }))] }), _jsxs("div", { className: styles.section, children: [_jsxs("label", { className: styles.settingItem, children: [_jsx("input", { type: "checkbox", checked: syncState.autoSync, onChange: handleToggleAutoSync }), _jsx("span", { children: "\uC790\uB3D9 \uB3D9\uAE30\uD654 \uD65C\uC131\uD654" })] }), _jsx("p", { className: styles.settingDescription, children: "\uC774\uBCA4\uD2B8 \uCD94\uAC00/\uC218\uC815 \uC2DC \uC790\uB3D9\uC73C\uB85C \uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uB3D9\uAE30\uD654\uD569\uB2C8\uB2E4" })] }), _jsxs("div", { className: styles.section, children: [_jsx("h3", { children: "\uB3D9\uAE30\uD654 \uBC94\uC704" }), _jsxs("div", { className: styles.rangeSelector, children: [_jsx("button", { className: dateRange === "week" ? styles.active : "", onClick: () => setDateRange("week"), children: "1\uC8FC\uC77C" }), _jsx("button", { className: dateRange === "month" ? styles.active : "", onClick: () => setDateRange("month"), children: "1\uAC1C\uC6D4" }), _jsx("button", { className: dateRange === "year" ? styles.active : "", onClick: () => setDateRange("year"), children: "1\uB144" })] })] }), showCalendarSelection ? (_jsxs("div", { className: styles.calendarSelection, children: [_jsxs("div", { className: styles.selectionHeader, children: [_jsxs("button", { className: styles.backButton, onClick: handleCancelSelection, disabled: isSyncing, children: [_jsx(FiArrowLeft, { size: 20 }), "\uB4A4\uB85C"] }), _jsx("h3", { children: "\uAC00\uC838\uC62C \uCE98\uB9B0\uB354 \uC120\uD0DD" })] }), _jsxs("div", { className: styles.calendarList, children: [_jsx("div", { className: styles.selectAllContainer, children: _jsxs("label", { className: styles.calendarItem, children: [_jsx("input", { type: "checkbox", checked: selectedCalendarIds.length === availableCalendars.length &&
                                                                    availableCalendars.length > 0, onChange: toggleAllCalendars, disabled: isLoadingCalendars }), _jsx("div", { className: styles.calendarInfo, children: _jsx("strong", { children: "\uBAA8\uB450 \uC120\uD0DD" }) })] }) }), isLoadingCalendars ? (_jsxs("div", { className: styles.loading, children: [_jsx(FiRefreshCw, { className: styles.spinning }), _jsx("p", { children: "\uCE98\uB9B0\uB354 \uBAA9\uB85D \uBD88\uB7EC\uC624\uB294 \uC911..." })] })) : (availableCalendars.map((calendar) => (_jsxs("label", { className: styles.calendarItem, children: [_jsx("input", { type: "checkbox", checked: selectedCalendarIds.includes(calendar.id), onChange: () => toggleCalendar(calendar.id) }), _jsxs("div", { className: styles.calendarInfo, children: [_jsxs("strong", { children: [calendar.summary, calendar.primary && (_jsx("span", { className: styles.primaryBadge, children: "\uAE30\uBCF8" }))] }), calendar.description && (_jsx("p", { className: styles.description, children: calendar.description })), _jsxs("p", { className: styles.accessRole, children: ["\uAD8C\uD55C: ", calendar.accessRole] })] })] }, calendar.id))))] }), _jsxs("div", { className: styles.selectionActions, children: [_jsx("button", { className: styles.cancelButton, onClick: handleCancelSelection, disabled: isSyncing, children: "\uCDE8\uC18C" }), _jsx("button", { className: `${styles.importButton} ${styles.primary}`, onClick: handleImport, disabled: isSyncing || selectedCalendarIds.length === 0, children: isSyncing ? (_jsxs(_Fragment, { children: [_jsx(FiRefreshCw, { className: styles.spinning }), "\uAC00\uC838\uC624\uB294 \uC911..."] })) : (_jsxs(_Fragment, { children: [_jsx(FiCheck, {}), "\uC120\uD0DD\uD55C \uCE98\uB9B0\uB354\uC5D0\uC11C \uAC00\uC838\uC624\uAE30 (", selectedCalendarIds.length, "\uAC1C)"] })) })] })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: styles.section, children: [_jsx("h3", { children: "\uB3D9\uAE30\uD654 \uC791\uC5C5" }), _jsxs("div", { className: styles.actions, children: [_jsxs("button", { className: styles.actionButton, onClick: handleImportClick, disabled: isSyncing || isLoadingCalendars, children: [isLoadingCalendars ? (_jsx(FiRefreshCw, { size: 20, className: styles.spinning })) : (_jsx(FiDownload, { size: 20 })), _jsxs("div", { children: [_jsx("strong", { children: "\uAC00\uC838\uC624\uAE30" }), _jsx("p", { children: "\uAD6C\uAE00 \uCE98\uB9B0\uB354\uC5D0\uC11C \uC774\uBCA4\uD2B8 \uAC00\uC838\uC624\uAE30" })] })] }), _jsxs("button", { className: styles.actionButton, onClick: handleExport, disabled: isSyncing || events.length === 0, children: [_jsx(FiUpload, { size: 20 }), _jsxs("div", { children: [_jsx("strong", { children: "\uBCF4\uB0B4\uAE30" }), _jsxs("p", { children: ["\uAD6C\uAE00 \uCE98\uB9B0\uB354\uB85C \uC774\uBCA4\uD2B8 \uBCF4\uB0B4\uAE30 (", events.length, "\uAC1C)"] })] })] }), _jsxs("button", { className: `${styles.actionButton} ${styles.primary}`, onClick: handleSync, disabled: isSyncing, children: [isSyncing ? (_jsx(FiRefreshCw, { size: 20, className: styles.spinning })) : (_jsx(FiRefreshCw, { size: 20 })), _jsxs("div", { children: [_jsx("strong", { children: "\uC591\uBC29\uD5A5 \uB3D9\uAE30\uD654" }), _jsx("p", { children: "\uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uC644\uC804 \uB3D9\uAE30\uD654" })] })] })] })] }), syncState.autoSync && (_jsx("div", { className: styles.autoSyncNotice, children: _jsx("p", { children: "\u2139\uFE0F \uC790\uB3D9 \uB3D9\uAE30\uD654\uAC00 \uD65C\uC131\uD654\uB418\uC5B4 \uC788\uC2B5\uB2C8\uB2E4. \uC774\uBCA4\uD2B8\uB97C \uCD94\uAC00/\uC218\uC815\uD558\uBA74 \uC790\uB3D9\uC73C\uB85C \uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uB3D9\uAE30\uD654\uB429\uB2C8\uB2E4." }) }))] })), _jsxs("button", { className: styles.disconnectButton, onClick: handleDisconnect, disabled: isConnecting, children: [_jsx(FiLogOut, {}), "\uC5F0\uB3D9 \uD574\uC81C"] })] })) })] })] }));
};
