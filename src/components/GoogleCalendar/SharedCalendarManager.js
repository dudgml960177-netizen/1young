import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { useRecoilValue } from "recoil";
import { googleCalendarSyncState } from "@store/atoms";
import { FcGoogle } from "react-icons/fc";
import { FiPlus, FiUserPlus, FiTrash2, FiCalendar, FiChevronDown, } from "react-icons/fi";
import { googleCalendarService } from "@services/googleCalendarService";
import toast from "react-hot-toast";
import styles from "./SharedCalendarManager.module.scss";
export const SharedCalendarManager = ({ onClose, }) => {
    const syncState = useRecoilValue(googleCalendarSyncState);
    const [calendars, setCalendars] = useState([]);
    const [selectedCalendar, setSelectedCalendar] = useState(null);
    const [shares, setShares] = useState([]);
    const [loading, setLoading] = useState(false);
    // 새 캘린더 생성 폼 상태
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newCalendarName, setNewCalendarName] = useState("");
    const [newCalendarDescription, setNewCalendarDescription] = useState("");
    // 사용자 초대 폼 상태
    const [showInviteForm, setShowInviteForm] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteRole, setInviteRole] = useState("writer");
    const [showRoleDropdown, setShowRoleDropdown] = useState(false);
    const roleDropdownRef = useRef(null);
    // 드롭다운 외부 클릭 감지
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (roleDropdownRef.current &&
                !roleDropdownRef.current.contains(event.target)) {
                setShowRoleDropdown(false);
            }
        };
        if (showRoleDropdown) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showRoleDropdown]);
    // 캘린더 목록 로드 (구글 연동 시에만)
    useEffect(() => {
        if (syncState.isConnected) {
            loadCalendars();
        }
    }, [syncState.isConnected]);
    // 선택된 캘린더의 공유 목록 로드
    useEffect(() => {
        if (selectedCalendar) {
            loadShares(selectedCalendar.id);
        }
    }, [selectedCalendar]);
    const loadCalendars = async () => {
        try {
            setLoading(true);
            const calendarList = await googleCalendarService.listCalendars();
            setCalendars(calendarList);
        }
        catch (error) {
            console.error("Failed to load calendars:", error);
            toast.error("캘린더 목록을 불러오는데 실패했습니다");
        }
        finally {
            setLoading(false);
        }
    };
    const loadShares = async (calendarId) => {
        try {
            setLoading(true);
            const shareList = await googleCalendarService.listCalendarShares(calendarId);
            setShares(shareList);
        }
        catch (error) {
            console.error("Failed to load shares:", error);
            toast.error("공유 목록을 불러오는데 실패했습니다");
        }
        finally {
            setLoading(false);
        }
    };
    const handleCreateCalendar = async (e) => {
        e.preventDefault();
        if (!newCalendarName.trim()) {
            toast.error("캘린더 이름을 입력해주세요");
            return;
        }
        try {
            setLoading(true);
            const calendarId = await googleCalendarService.createCalendar(newCalendarName, newCalendarDescription);
            toast.success(`캘린더 "${newCalendarName}"가 생성되었습니다`);
            // 캐시 무효화
            googleCalendarService.invalidateCalendarListCache();
            // 폼 초기화 및 닫기
            setNewCalendarName("");
            setNewCalendarDescription("");
            setShowCreateForm(false);
            // 부분 업데이트: 새 캘린더만 목록에 추가
            const newCalendar = {
                id: calendarId,
                summary: newCalendarName,
                description: newCalendarDescription || undefined,
                accessRole: "owner",
            };
            setCalendars((prev) => [...prev, newCalendar]);
            setSelectedCalendar(newCalendar);
        }
        catch (error) {
            console.error("Failed to create calendar:", error);
            toast.error("캘린더 생성에 실패했습니다");
        }
        finally {
            setLoading(false);
        }
    };
    const handleInviteUser = async (e) => {
        e.preventDefault();
        if (!selectedCalendar) {
            toast.error("캘린더를 먼저 선택해주세요");
            return;
        }
        if (!inviteEmail.trim()) {
            toast.error("이메일을 입력해주세요");
            return;
        }
        // 간단한 이메일 형식 검증
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(inviteEmail)) {
            toast.error("유효한 이메일 주소를 입력해주세요");
            return;
        }
        try {
            setLoading(true);
            const aclRuleId = await googleCalendarService.shareCalendar(selectedCalendar.id, inviteEmail, inviteRole);
            toast.success(`${inviteEmail}님을 초대했습니다`);
            // 폼 초기화 및 닫기
            const email = inviteEmail;
            const role = inviteRole;
            setInviteEmail("");
            setInviteRole("writer");
            setShowInviteForm(false);
            // 부분 업데이트: 새 공유만 목록에 추가
            const newShare = {
                id: aclRuleId,
                role: role,
                scope: {
                    type: "user",
                    value: email,
                },
            };
            setShares((prev) => [...prev, newShare]);
        }
        catch (error) {
            console.error("Failed to invite user:", error);
            toast.error("사용자 초대에 실패했습니다");
        }
        finally {
            setLoading(false);
        }
    };
    const handleRemoveShare = async (shareId, email) => {
        if (!selectedCalendar)
            return;
        const confirmMessage = email
            ? `${email}님의 접근 권한을 제거하시겠습니까?`
            : "이 공유를 제거하시겠습니까?";
        if (!window.confirm(confirmMessage))
            return;
        try {
            setLoading(true);
            await googleCalendarService.removeCalendarShare(selectedCalendar.id, shareId);
            toast.success("공유가 제거되었습니다");
            // 부분 업데이트: 해당 공유만 목록에서 제거
            setShares((prev) => prev.filter((share) => share.id !== shareId));
        }
        catch (error) {
            console.error("Failed to remove share:", error);
            toast.error("공유 제거에 실패했습니다");
        }
        finally {
            setLoading(false);
        }
    };
    const getRoleDisplayName = (role) => {
        switch (role) {
            case "owner":
                return "소유자";
            case "writer":
                return "편집 가능";
            case "reader":
                return "읽기 전용";
            default:
                return role;
        }
    };
    // 구글 연동 안내 화면
    if (!syncState.isConnected) {
        return (_jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.overlay, onClick: onClose }), _jsxs("div", { className: styles.content, children: [_jsxs("div", { className: styles.header, children: [_jsxs("h2", { children: [_jsx(FcGoogle, { size: 32 }), "\uACF5\uC720 \uCE98\uB9B0\uB354 \uAD00\uB9AC"] }), _jsx("button", { className: styles.closeButton, onClick: onClose, children: "\u00D7" })] }), _jsx("div", { className: styles.body, children: _jsx("div", { className: styles.section, children: _jsxs("div", { style: { textAlign: "center", padding: "40px 20px" }, children: [_jsx(FcGoogle, { size: 64, style: { marginBottom: "20px" } }), _jsx("h3", { style: { marginBottom: "12px", fontSize: "18px" }, children: "\uAD6C\uAE00 \uCE98\uB9B0\uB354 \uC5F0\uB3D9\uC774 \uD544\uC694\uD569\uB2C8\uB2E4" }), _jsxs("p", { style: {
                                                color: "var(--color-text-secondary)",
                                                marginBottom: "24px",
                                            }, children: ["\uACF5\uC720 \uCE98\uB9B0\uB354 \uAD00\uB9AC \uAE30\uB2A5\uC744 \uC0AC\uC6A9\uD558\uB824\uBA74", _jsx("br", {}), "\uBA3C\uC800 \uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uC5F0\uB3D9\uD574\uC8FC\uC138\uC694."] })] }) }) })] })] }));
    }
    return (_jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.overlay, onClick: onClose }), _jsxs("div", { className: styles.content, children: [_jsxs("div", { className: styles.header, children: [_jsxs("h2", { children: [_jsx(FcGoogle, { size: 32 }), "\uACF5\uC720 \uCE98\uB9B0\uB354 \uAD00\uB9AC"] }), _jsx("button", { className: styles.closeButton, onClick: onClose, children: "\u00D7" })] }), _jsxs("div", { className: styles.body, children: [_jsxs("div", { className: styles.section, children: [_jsxs("div", { className: styles.sectionHeader, children: [_jsxs("h3", { children: [_jsx(FiCalendar, {}), " \uB0B4 \uCE98\uB9B0\uB354"] }), _jsxs("button", { className: styles.addButton, onClick: () => setShowCreateForm(!showCreateForm), disabled: loading, children: [_jsx(FiPlus, {}), " \uC0C8 \uCE98\uB9B0\uB354"] })] }), showCreateForm && (_jsxs("form", { className: styles.form, onSubmit: handleCreateCalendar, children: [_jsx("input", { type: "text", placeholder: "\uCE98\uB9B0\uB354 \uC774\uB984", value: newCalendarName, onChange: (e) => setNewCalendarName(e.target.value), className: styles.input, disabled: loading }), _jsx("textarea", { placeholder: "\uC124\uBA85 (\uC120\uD0DD\uC0AC\uD56D)", value: newCalendarDescription, onChange: (e) => setNewCalendarDescription(e.target.value), className: styles.textarea, disabled: loading, rows: 2 }), _jsxs("div", { className: styles.formActions, children: [_jsx("button", { type: "submit", className: styles.submitButton, disabled: loading, children: "\uC0DD\uC131" }), _jsx("button", { type: "button", className: styles.cancelButton, onClick: () => setShowCreateForm(false), disabled: loading, children: "\uCDE8\uC18C" })] })] })), _jsx("div", { className: styles.calendarList, children: loading && calendars.length === 0 ? (_jsx("p", { className: styles.loading, children: "\uB85C\uB529 \uC911..." })) : calendars.length === 0 ? (_jsx("p", { className: styles.empty, children: "\uCE98\uB9B0\uB354\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" })) : (calendars.map((calendar) => (_jsxs("div", { className: `${styles.calendarItem} ${selectedCalendar?.id === calendar.id
                                                ? styles.selected
                                                : ""}`, onClick: () => setSelectedCalendar(calendar), children: [_jsxs("div", { className: styles.calendarInfo, children: [_jsx("strong", { children: calendar.summary }), calendar.description && (_jsx("p", { className: styles.description, children: calendar.description })), calendar.primary && (_jsx("span", { className: styles.primaryBadge, children: "\uAE30\uBCF8" }))] }), _jsx("div", { className: styles.accessRole, children: getRoleDisplayName(calendar.accessRole || "") })] }, calendar.id)))) })] }), selectedCalendar && (_jsxs("div", { className: styles.section, children: [_jsxs("div", { className: styles.sectionHeader, children: [_jsxs("h3", { children: [_jsx(FiUserPlus, {}), " \uACF5\uC720 \uC124\uC815 - ", selectedCalendar.summary] }), _jsxs("button", { className: styles.addButton, onClick: () => setShowInviteForm(!showInviteForm), disabled: loading, children: [_jsx(FiPlus, {}), " \uC0AC\uC6A9\uC790 \uCD08\uB300"] })] }), showInviteForm && (_jsxs("form", { className: styles.form, onSubmit: handleInviteUser, children: [_jsx("input", { type: "email", placeholder: "\uC774\uBA54\uC77C \uC8FC\uC18C", value: inviteEmail, onChange: (e) => setInviteEmail(e.target.value), className: styles.input, disabled: loading }), _jsxs("div", { className: styles.customSelect, ref: roleDropdownRef, children: [_jsxs("button", { type: "button", className: styles.selectButton, onClick: () => setShowRoleDropdown(!showRoleDropdown), disabled: loading, children: [_jsx("span", { children: getRoleDisplayName(inviteRole) }), _jsx(FiChevronDown, { className: showRoleDropdown ? styles.rotated : "" })] }), showRoleDropdown && (_jsxs("div", { className: styles.selectDropdown, children: [_jsx("button", { type: "button", className: `${styles.selectOption} ${inviteRole === "reader" ? styles.selected : ""}`, onClick: () => {
                                                                    setInviteRole("reader");
                                                                    setShowRoleDropdown(false);
                                                                }, children: "\uC77D\uAE30 \uC804\uC6A9" }), _jsx("button", { type: "button", className: `${styles.selectOption} ${inviteRole === "writer" ? styles.selected : ""}`, onClick: () => {
                                                                    setInviteRole("writer");
                                                                    setShowRoleDropdown(false);
                                                                }, children: "\uD3B8\uC9D1 \uAC00\uB2A5" }), _jsx("button", { type: "button", className: `${styles.selectOption} ${inviteRole === "owner" ? styles.selected : ""}`, onClick: () => {
                                                                    setInviteRole("owner");
                                                                    setShowRoleDropdown(false);
                                                                }, children: "\uC18C\uC720\uC790" })] }))] }), _jsxs("div", { className: styles.formActions, children: [_jsx("button", { type: "submit", className: styles.submitButton, disabled: loading, children: "\uCD08\uB300" }), _jsx("button", { type: "button", className: styles.cancelButton, onClick: () => setShowInviteForm(false), disabled: loading, children: "\uCDE8\uC18C" })] })] })), _jsx("div", { className: styles.shareList, children: loading && shares.length === 0 ? (_jsx("p", { className: styles.loading, children: "\uB85C\uB529 \uC911..." })) : shares.length === 0 ? (_jsx("p", { className: styles.empty, children: "\uACF5\uC720\uB41C \uC0AC\uC6A9\uC790\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" })) : (shares.map((share) => (_jsxs("div", { className: styles.shareItem, children: [_jsxs("div", { className: styles.shareInfo, children: [_jsx("strong", { title: share.scope.value || share.scope.type, children: share.scope.value || share.scope.type }), _jsx("span", { className: styles.role, children: getRoleDisplayName(share.role) })] }), share.scope.type === "user" && (_jsx("button", { className: styles.removeButton, onClick: () => handleRemoveShare(share.id, share.scope.value), disabled: loading, title: "\uACF5\uC720 \uC81C\uAC70", children: _jsx(FiTrash2, {}) }))] }, share.id)))) })] }))] })] })] }));
};
