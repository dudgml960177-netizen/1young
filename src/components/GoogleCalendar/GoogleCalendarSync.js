import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { useRecoilState } from "recoil";
import { googleCalendarSyncState } from "@store/atoms";
import { googleCalendarService } from "@/services/googleCalendarService";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { FiRefreshCw, FiLogOut, FiCheck } from "react-icons/fi";
import styles from "./GoogleCalendarSync.module.scss";
export const GoogleCalendarSync = ({ onClose, }) => {
    const [syncState, setSyncState] = useRecoilState(googleCalendarSyncState);
    const [isLoading, setIsLoading] = useState(false);
    const handleConnect = async () => {
        setIsLoading(true);
        try {
            if (!window.electronApi?.googleOAuth ||
                !window.electronApi?.openExternal) {
                toast.error("Electron API를 사용할 수 없습니다");
                return;
            }
            // 1. OAuth 서버 시작 (먼저!)
            const serverPromise = window.electronApi.googleOAuth.start();
            // 2. 서버 시작 직후 브라우저 열기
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
            setIsLoading(false);
        }
    };
    const handleDisconnect = async () => {
        if (!window.confirm("구글 캘린더 연동을 해제하시겠습니까?")) {
            return;
        }
        setIsLoading(true);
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
            setIsLoading(false);
        }
    };
    const handleToggleAutoSync = () => {
        setSyncState({
            ...syncState,
            autoSync: !syncState.autoSync,
        });
    };
    return (_jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.overlay, onClick: onClose }), _jsxs("div", { className: styles.content, children: [_jsxs("div", { className: styles.header, children: [_jsxs("h2", { children: [_jsx(FcGoogle, { size: 32 }), "\uAD6C\uAE00 \uCE98\uB9B0\uB354 \uC5F0\uB3D9"] }), _jsx("button", { className: styles.closeButton, onClick: onClose, children: "\u00D7" })] }), _jsx("div", { className: styles.body, children: !syncState.isConnected ? (_jsx("div", { className: styles.connectSection, children: _jsx("button", { className: styles.connectButton, onClick: handleConnect, disabled: isLoading, children: isLoading ? (_jsxs(_Fragment, { children: [_jsx(FiRefreshCw, { className: styles.spinning }), "\uC5F0\uB3D9 \uC911..."] })) : (_jsxs(_Fragment, { children: [_jsx(FcGoogle, { size: 24 }), "\uAD6C\uAE00 \uACC4\uC815\uC73C\uB85C \uC5F0\uB3D9\uD558\uAE30"] })) }) })) : (_jsxs("div", { className: styles.connectedSection, children: [_jsxs("div", { className: styles.statusCard, children: [_jsx("div", { className: styles.statusIcon, children: _jsx(FiCheck, { size: 24 }) }), _jsxs("div", { className: styles.statusInfo, children: [_jsx("h3", { children: "\uC5F0\uB3D9\uB428" }), _jsx("p", { children: syncState.userEmail }), syncState.lastSyncTime && (_jsxs("p", { className: styles.lastSync, children: ["\uB9C8\uC9C0\uB9C9 \uB3D9\uAE30\uD654:", " ", syncState.lastSyncTime.toLocaleString("ko-KR")] }))] })] }), _jsxs("div", { className: styles.settings, children: [_jsxs("label", { className: styles.settingItem, children: [_jsx("input", { type: "checkbox", checked: syncState.autoSync, onChange: handleToggleAutoSync }), _jsx("span", { children: "\uC790\uB3D9 \uB3D9\uAE30\uD654 \uD65C\uC131\uD654" })] }), _jsx("p", { className: styles.settingDescription, children: "\uC774\uBCA4\uD2B8 \uCD94\uAC00/\uC218\uC815 \uC2DC \uC790\uB3D9\uC73C\uB85C \uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uB3D9\uAE30\uD654\uD569\uB2C8\uB2E4" })] }), _jsxs("button", { className: styles.disconnectButton, onClick: handleDisconnect, disabled: isLoading, children: [_jsx(FiLogOut, {}), "\uC5F0\uB3D9 \uD574\uC81C"] })] })) })] })] }));
};
