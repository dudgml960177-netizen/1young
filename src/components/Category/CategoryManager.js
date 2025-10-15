import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect, useRef } from "react";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import { categoriesState, googleCalendarSyncState, globalLoadingState } from "@store/atoms";
import { v4 as uuidv4 } from "uuid";
import { FiPlus, FiEdit2, FiTrash2, FiCalendar, FiCheck, FiX, FiUserPlus, FiChevronDown, FiShare2 } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { HexColorPicker } from "react-colorful";
import { googleCalendarService } from "@services/googleCalendarService";
import toast from "react-hot-toast";
import { COLOR_PALETTE } from "@constants/colors";
import styles from "./CategoryManager.module.scss";
export const CategoryManager = ({ onClose }) => {
    const [categories, setCategories] = useRecoilState(categoriesState);
    const googleSyncState = useRecoilValue(googleCalendarSyncState);
    const setGlobalLoading = useSetRecoilState(globalLoadingState);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    // 폼 상태
    const [formName, setFormName] = useState("");
    const [formDescription, setFormDescription] = useState("");
    const [formColor, setFormColor] = useState("#FFB6C1");
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [syncWithGoogle, setSyncWithGoogle] = useState(false);
    // 구글 캘린더 목록 (사용하지 않음 - 선택된 캘린더는 동기화 패널에서 관리)
    // const [googleCalendars, setGoogleCalendars] = useState<GoogleCalendar[]>([]);
    // 공유 관련 상태
    const [sharingCategoryId, setSharingCategoryId] = useState(null);
    const [shares, setShares] = useState({});
    const [showInviteForm, setShowInviteForm] = useState({});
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
    // 구글 캘린더 자동 동기화 제거됨
    // 이제 사용자가 구글 캘린더 동기화 패널에서 선택한 캘린더만 카테고리로 추가됩니다
    const handleCreateCategory = async () => {
        if (!formName.trim()) {
            toast.error("카테고리 이름을 입력해주세요");
            return;
        }
        let googleCalendarId = undefined;
        // 구글 캘린더와 연동하는 경우
        if (syncWithGoogle && googleSyncState.isConnected) {
            try {
                setGlobalLoading(true);
                googleCalendarId = await googleCalendarService.createCalendar(formName.trim(), formDescription.trim() || undefined);
                console.log("✅ 구글 캘린더 생성 완료:", googleCalendarId);
                // 캐시 무효화
                googleCalendarService.invalidateCalendarListCache();
            }
            catch (error) {
                console.error("❌ 구글 캘린더 생성 실패:", error);
                // 에러 메시지 개선
                let errorMessage = "구글 캘린더 생성에 실패했습니다";
                if (error?.message?.includes("403")) {
                    errorMessage = "권한이 없습니다. 구글 캘린더 생성 권한을 확인해주세요";
                }
                else if (error?.message?.includes("409")) {
                    errorMessage = "이미 같은 이름의 캘린더가 존재합니다";
                }
                else if (error?.message) {
                    errorMessage = `구글 캘린더 생성 실패: ${error.message}`;
                }
                toast.error(errorMessage);
                setGlobalLoading(false);
                return;
            }
            finally {
                setGlobalLoading(false);
            }
        }
        const newCategory = {
            id: uuidv4(),
            name: formName.trim(),
            description: formDescription.trim() || undefined,
            color: formColor,
            googleCalendarId,
            accessRole: googleCalendarId ? "owner" : undefined, // 구글 캘린더 생성 시 owner
            createdInApp: googleCalendarId ? true : undefined, // 앱에서 생성한 구글 캘린더는 true
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        setCategories([...categories, newCategory]);
        if (googleCalendarId) {
            toast.success(`"${formName}" 카테고리가 구글 캘린더와 연동되어 생성되었습니다`);
            // 구글 캘린더 캐시 무효화
            googleCalendarService.invalidateCalendarListCache();
        }
        else {
            toast.success(`"${formName}" 카테고리가 생성되었습니다`);
        }
        // 폼 초기화
        resetForm();
    };
    const handleUpdateCategory = () => {
        if (!editingCategory)
            return;
        if (!formName.trim()) {
            toast.error("카테고리 이름을 입력해주세요");
            return;
        }
        const updatedCategories = categories.map((cat) => cat.id === editingCategory.id
            ? {
                ...cat,
                name: formName.trim(),
                description: formDescription.trim() || undefined,
                color: formColor,
                updatedAt: new Date(),
            }
            : cat);
        setCategories(updatedCategories);
        toast.success("카테고리가 수정되었습니다");
        // 폼 초기화
        resetForm();
    };
    const handleDeleteCategory = async (category) => {
        if (category.isDefault) {
            toast.error("기본 카테고리는 삭제할 수 없습니다");
            return;
        }
        // 구글 연동 캘린더인 경우 추가 확인
        let confirmMessage = `"${category.name}" 카테고리를 삭제하시겠습니까?`;
        if (category.googleCalendarId) {
            confirmMessage += "\n\n⚠️ 구글 캘린더에서도 함께 삭제됩니다.";
        }
        if (!window.confirm(confirmMessage)) {
            return;
        }
        try {
            // 구글 캘린더 삭제 (연동된 경우)
            if (category.googleCalendarId && googleSyncState.isConnected) {
                setGlobalLoading(true);
                try {
                    await googleCalendarService.deleteCalendar(category.googleCalendarId);
                    console.log("✅ 구글 캘린더 삭제 완료:", category.googleCalendarId);
                    // 캐시 무효화
                    googleCalendarService.invalidateCalendarListCache();
                }
                catch (error) {
                    console.error("❌ 구글 캘린더 삭제 실패:", error);
                    // 에러 메시지 개선
                    let errorMessage = "구글 캘린더 삭제에 실패했습니다";
                    if (error?.message?.includes("403")) {
                        errorMessage = "권한이 없습니다. 캘린더 소유자만 삭제할 수 있습니다";
                    }
                    else if (error?.message?.includes("404")) {
                        errorMessage = "캘린더를 찾을 수 없습니다 (이미 삭제되었을 수 있습니다)";
                    }
                    else if (error?.message) {
                        errorMessage = `구글 캘린더 삭제 실패: ${error.message}`;
                    }
                    toast.error(errorMessage);
                    setGlobalLoading(false);
                    return;
                }
                finally {
                    setGlobalLoading(false);
                }
            }
            // 로컬 카테고리 삭제
            setCategories(categories.filter((cat) => cat.id !== category.id));
            // 공유 상태 정리
            setShares((prev) => {
                const newShares = { ...prev };
                delete newShares[category.id];
                return newShares;
            });
            // 공유 섹션이 열려있으면 닫기
            if (sharingCategoryId === category.id) {
                setSharingCategoryId(null);
            }
            // 구글 캘린더 캐시 무효화
            if (category.googleCalendarId && googleSyncState.isConnected) {
                googleCalendarService.invalidateCalendarListCache();
            }
            toast.success("카테고리가 삭제되었습니다");
        }
        catch (error) {
            console.error("카테고리 삭제 중 오류:", error);
            const errorMessage = error?.message
                ? `카테고리 삭제 중 오류: ${error.message}`
                : "카테고리 삭제 중 오류가 발생했습니다";
            toast.error(errorMessage);
        }
    };
    const startEdit = (category) => {
        setEditingCategory(category);
        setFormName(category.name);
        setFormDescription(category.description || "");
        setFormColor(category.color);
        setShowCreateForm(false);
        setSharingCategoryId(null); // 공유 섹션 닫기
    };
    const toggleShareSection = async (category) => {
        if (sharingCategoryId === category.id) {
            // 닫기
            setSharingCategoryId(null);
            // 초대 폼 초기화
            setInviteEmail("");
            setInviteRole("writer");
            setShowInviteForm((prev) => ({ ...prev, [category.id]: false }));
        }
        else {
            // 열기
            setSharingCategoryId(category.id);
            setEditingCategory(null); // 수정 폼 닫기
            setShowCreateForm(false); // 생성 폼 닫기
            // 초대 폼 초기화 (다른 카테고리에서 사용한 값 제거)
            setInviteEmail("");
            setInviteRole("writer");
            setShowInviteForm((prev) => ({ ...prev, [category.id]: false }));
            // 공유 목록 로드
            if (category.googleCalendarId) {
                const success = await loadShares(category.id, category.googleCalendarId);
                // 로드 실패 시 섹션 닫기
                if (!success) {
                    setSharingCategoryId(null);
                }
            }
        }
    };
    const loadShares = async (categoryId, googleCalendarId) => {
        try {
            setGlobalLoading(true);
            const shareList = await googleCalendarService.listCalendarShares(googleCalendarId);
            setShares((prev) => ({ ...prev, [categoryId]: shareList }));
            return true;
        }
        catch (error) {
            console.error("Failed to load shares:", error);
            // 에러 메시지 개선
            let errorMessage = "공유 목록을 불러오는데 실패했습니다";
            if (error?.message?.includes("403")) {
                errorMessage = "권한이 없습니다. 캘린더에 접근할 수 없습니다";
            }
            else if (error?.message?.includes("404")) {
                errorMessage = "캘린더를 찾을 수 없습니다";
            }
            else if (error?.message) {
                errorMessage = `공유 목록 로드 실패: ${error.message}`;
            }
            toast.error(errorMessage);
            // 에러 시 빈 배열로 초기화
            setShares((prev) => ({ ...prev, [categoryId]: [] }));
            return false;
        }
        finally {
            setGlobalLoading(false);
        }
    };
    const handleInviteUser = async (category) => {
        if (!category.googleCalendarId) {
            toast.error("구글 캘린더와 연동되지 않은 카테고리입니다");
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
        // 중복 초대 방지
        const existingShares = shares[category.id] || [];
        const isDuplicate = existingShares.some((share) => share.scope.type === "user" &&
            share.scope.value?.toLowerCase() === inviteEmail.toLowerCase());
        if (isDuplicate) {
            toast.error("이미 초대된 사용자입니다");
            return;
        }
        try {
            setGlobalLoading(true);
            const aclRuleId = await googleCalendarService.shareCalendar(category.googleCalendarId, inviteEmail, inviteRole);
            toast.success(`${inviteEmail}님을 초대했습니다`);
            // 폼 초기화
            const email = inviteEmail;
            const role = inviteRole;
            setInviteEmail("");
            setInviteRole("writer");
            setShowInviteForm((prev) => ({ ...prev, [category.id]: false }));
            // 부분 업데이트: 새 공유만 목록에 추가
            const newShare = {
                id: aclRuleId,
                role: role,
                scope: {
                    type: "user",
                    value: email,
                },
            };
            setShares((prev) => ({
                ...prev,
                [category.id]: [...(prev[category.id] || []), newShare],
            }));
        }
        catch (error) {
            console.error("Failed to invite user:", error);
            // 에러 메시지 개선
            let errorMessage = "사용자 초대에 실패했습니다";
            if (error?.message?.includes("403")) {
                errorMessage = "권한이 없습니다. 캘린더 소유자만 사용자를 초대할 수 있습니다";
            }
            else if (error?.message?.includes("404")) {
                errorMessage = "캘린더를 찾을 수 없습니다";
            }
            else if (error?.message?.includes("400")) {
                errorMessage = "잘못된 요청입니다. 이메일 주소를 확인해주세요";
            }
            else if (error?.message) {
                errorMessage = `사용자 초대 실패: ${error.message}`;
            }
            toast.error(errorMessage);
        }
        finally {
            setGlobalLoading(false);
        }
    };
    const handleRemoveShare = async (category, shareId, email) => {
        if (!category.googleCalendarId)
            return;
        const confirmMessage = email
            ? `${email}님의 접근 권한을 제거하시겠습니까?`
            : "이 공유를 제거하시겠습니까?";
        if (!window.confirm(confirmMessage))
            return;
        try {
            setGlobalLoading(true);
            await googleCalendarService.removeCalendarShare(category.googleCalendarId, shareId);
            toast.success("공유가 제거되었습니다");
            // 부분 업데이트: 해당 공유만 목록에서 제거
            setShares((prev) => ({
                ...prev,
                [category.id]: (prev[category.id] || []).filter((share) => share.id !== shareId),
            }));
        }
        catch (error) {
            console.error("Failed to remove share:", error);
            // 에러 메시지 개선
            let errorMessage = "공유 제거에 실패했습니다";
            if (error?.message?.includes("403")) {
                errorMessage = "권한이 없습니다. 캘린더 소유자만 공유를 제거할 수 있습니다";
            }
            else if (error?.message?.includes("404")) {
                errorMessage = "공유 정보를 찾을 수 없습니다";
            }
            else if (error?.message) {
                errorMessage = `공유 제거 실패: ${error.message}`;
            }
            toast.error(errorMessage);
        }
        finally {
            setGlobalLoading(false);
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
    const resetForm = () => {
        setFormName("");
        setFormDescription("");
        setFormColor("#FFB6C1");
        setSyncWithGoogle(false);
        setShowCreateForm(false);
        setEditingCategory(null);
        setShowColorPicker(false);
    };
    const handleClose = () => {
        // 모든 상태 초기화
        resetForm();
        setSharingCategoryId(null);
        setInviteEmail("");
        setInviteRole("writer");
        setShowInviteForm({});
        setShowRoleDropdown(false);
        onClose();
    };
    return (_jsxs("div", { className: styles.modal, children: [_jsx("div", { className: styles.overlay, onClick: handleClose }), _jsxs("div", { className: styles.content, children: [_jsxs("div", { className: styles.header, children: [_jsxs("h2", { children: [_jsx(FiCalendar, { size: 28 }), "\uCE74\uD14C\uACE0\uB9AC \uAD00\uB9AC"] }), _jsx("button", { className: styles.closeButton, onClick: handleClose, children: "\u00D7" })] }), _jsxs("div", { className: styles.body, children: [googleSyncState.isConnected && (_jsx("div", { className: styles.syncNotice, children: _jsxs("p", { children: [_jsx(FiCheck, { size: 16 }), "\uAD6C\uAE00 \uCE98\uB9B0\uB354 \uC5F0\uB3D9\uB428 - \uCE74\uD14C\uACE0\uB9AC\uB294 \uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uC790\uB3D9 \uB3D9\uAE30\uD654\uB429\uB2C8\uB2E4"] }) })), _jsxs("div", { className: styles.section, children: [_jsxs("div", { className: styles.sectionHeader, children: [_jsx("h3", { children: "\uB0B4 \uCE74\uD14C\uACE0\uB9AC" }), _jsxs("button", { className: styles.addButton, onClick: () => {
                                                    setShowCreateForm(!showCreateForm);
                                                    setEditingCategory(null);
                                                    setFormName("");
                                                    setFormDescription("");
                                                    setFormColor("#FFB6C1");
                                                }, children: [_jsx(FiPlus, {}), " \uC0C8 \uCE74\uD14C\uACE0\uB9AC"] })] }), showCreateForm && (_jsxs("div", { className: styles.inlineForm, children: [_jsx("h3", { children: "\uC0C8 \uCE74\uD14C\uACE0\uB9AC \uB9CC\uB4E4\uAE30" }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC774\uB984" }), _jsx("input", { type: "text", value: formName, onChange: (e) => setFormName(e.target.value), placeholder: "\uCE74\uD14C\uACE0\uB9AC \uC774\uB984", className: styles.input })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC124\uBA85 (\uC120\uD0DD\uC0AC\uD56D)" }), _jsx("textarea", { value: formDescription, onChange: (e) => setFormDescription(e.target.value), placeholder: "\uCE74\uD14C\uACE0\uB9AC \uC124\uBA85", className: styles.textarea, rows: 2 })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC0C9\uC0C1" }), _jsxs("div", { className: styles.colorSection, children: [_jsxs("div", { className: styles.colorOptions, children: [COLOR_PALETTE.map((color) => (_jsx("button", { type: "button", className: `${styles.colorOption} ${formColor === color ? styles.selected : ""}`, style: { backgroundColor: color }, onClick: () => setFormColor(color) }, color))), _jsx("button", { type: "button", className: styles.customColorButton, onClick: () => setShowColorPicker(!showColorPicker), children: "+" })] }), showColorPicker && (_jsxs("div", { className: styles.colorPickerWrapper, children: [_jsx(HexColorPicker, { color: formColor, onChange: setFormColor }), _jsx("input", { type: "text", value: formColor, onChange: (e) => setFormColor(e.target.value), className: styles.hexInput })] }))] })] }), googleSyncState.isConnected && (_jsxs("div", { className: styles.formGroup, children: [_jsxs("label", { className: styles.checkboxLabel, children: [_jsx("input", { type: "checkbox", checked: syncWithGoogle, onChange: (e) => setSyncWithGoogle(e.target.checked), className: styles.checkbox }), _jsx(FcGoogle, { size: 18, style: { marginLeft: "8px", marginRight: "4px" } }), _jsx("span", { children: "\uAD6C\uAE00 \uCE98\uB9B0\uB354\uC640 \uC5F0\uB3D9" })] }), _jsx("p", { className: styles.helperText, children: "\uCCB4\uD06C\uD558\uBA74 \uAD6C\uAE00 \uCE98\uB9B0\uB354\uC5D0\uB3C4 \uB3D9\uC77C\uD55C \uC774\uB984\uC758 \uCE98\uB9B0\uB354\uAC00 \uC0DD\uC131\uB429\uB2C8\uB2E4" })] })), _jsxs("div", { className: styles.formActions, children: [_jsxs("button", { className: styles.cancelButton, onClick: resetForm, children: [_jsx(FiX, {}), " \uCDE8\uC18C"] }), _jsxs("button", { className: styles.saveButton, onClick: handleCreateCategory, children: [_jsx(FiCheck, {}), " \uC0DD\uC131"] })] })] })), _jsx("div", { className: styles.categoryList, children: categories.map((category) => (_jsxs(React.Fragment, { children: [_jsxs("div", { className: styles.categoryItem, children: [_jsxs("div", { className: styles.categoryInfo, children: [_jsx("div", { className: styles.colorDot, style: { backgroundColor: category.color } }), _jsxs("div", { className: styles.categoryText, children: [_jsxs("strong", { children: [category.name, category.isDefault && (_jsx("span", { className: styles.defaultBadge, children: "\uAE30\uBCF8" }))] }), category.description && (_jsx("p", { className: styles.description, children: category.description })), category.googleCalendarId && (_jsxs("span", { className: styles.syncBadge, children: [_jsx(FiCheck, { size: 12 }), " \uAD6C\uAE00 \uC5F0\uB3D9\uB428"] }))] })] }), _jsxs("div", { className: styles.categoryActions, children: [category.googleCalendarId && googleSyncState.isConnected && category.accessRole && category.accessRole !== "reader" && (_jsx("button", { className: styles.shareButton, onClick: () => toggleShareSection(category), title: "\uACF5\uC720 \uAD00\uB9AC", children: _jsx(FiShare2, {}) })), _jsx("button", { className: styles.editButton, onClick: () => startEdit(category), title: "\uC218\uC815", children: _jsx(FiEdit2, {}) }), !category.isDefault && (_jsx("button", { className: styles.deleteButton, onClick: () => handleDeleteCategory(category), title: "\uC0AD\uC81C", children: _jsx(FiTrash2, {}) }))] })] }), sharingCategoryId === category.id && category.googleCalendarId && googleSyncState.isConnected && (_jsxs("div", { className: styles.inlineForm, children: [_jsxs("h3", { children: [_jsx(FiUserPlus, { style: { display: "inline", marginRight: "8px" } }), "\uACF5\uC720 \uC124\uC815"] }), !showInviteForm[category.id] && (_jsxs("button", { className: styles.addButton, onClick: () => setShowInviteForm((prev) => ({
                                                                ...prev,
                                                                [category.id]: true,
                                                            })), disabled: category.accessRole !== "owner", style: { marginBottom: "16px" }, title: category.accessRole !== "owner"
                                                                ? "캘린더 소유자만 사용자를 초대할 수 있습니다"
                                                                : "사용자 초대", children: [_jsx(FiPlus, {}), " \uC0AC\uC6A9\uC790 \uCD08\uB300"] })), showInviteForm[category.id] && (_jsxs("div", { style: { marginBottom: "16px" }, children: [_jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC774\uBA54\uC77C \uC8FC\uC18C" }), _jsx("input", { type: "email", placeholder: "\uCD08\uB300\uD560 \uC0AC\uC6A9\uC790\uC758 \uC774\uBA54\uC77C", value: inviteEmail, onChange: (e) => setInviteEmail(e.target.value), className: styles.input })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uAD8C\uD55C" }), _jsxs("div", { className: styles.roleSelect, ref: roleDropdownRef, children: [_jsxs("button", { type: "button", className: styles.roleButton, onClick: () => setShowRoleDropdown(!showRoleDropdown), children: [_jsx("span", { children: getRoleDisplayName(inviteRole) }), _jsx(FiChevronDown, { className: showRoleDropdown ? styles.rotated : "" })] }), showRoleDropdown && (_jsxs("div", { className: styles.roleDropdown, children: [_jsx("button", { type: "button", className: `${styles.roleOption} ${inviteRole === "reader" ? styles.selected : ""}`, onClick: () => {
                                                                                                setInviteRole("reader");
                                                                                                setShowRoleDropdown(false);
                                                                                            }, children: "\uC77D\uAE30 \uC804\uC6A9" }), _jsx("button", { type: "button", className: `${styles.roleOption} ${inviteRole === "writer" ? styles.selected : ""}`, onClick: () => {
                                                                                                setInviteRole("writer");
                                                                                                setShowRoleDropdown(false);
                                                                                            }, children: "\uD3B8\uC9D1 \uAC00\uB2A5" }), _jsx("button", { type: "button", className: `${styles.roleOption} ${inviteRole === "owner" ? styles.selected : ""}`, onClick: () => {
                                                                                                setInviteRole("owner");
                                                                                                setShowRoleDropdown(false);
                                                                                            }, children: "\uC18C\uC720\uC790" })] }))] })] }), _jsxs("div", { className: styles.formActions, children: [_jsxs("button", { className: styles.cancelButton, onClick: () => setShowInviteForm((prev) => ({
                                                                                ...prev,
                                                                                [category.id]: false,
                                                                            })), children: [_jsx(FiX, {}), " \uCDE8\uC18C"] }), _jsxs("button", { className: styles.saveButton, onClick: () => handleInviteUser(category), children: [_jsx(FiCheck, {}), " \uCD08\uB300"] })] })] })), _jsx("div", { className: styles.shareList, children: shares[category.id]?.length === 0 ? (_jsx("p", { className: styles.emptyMessage, children: "\uACF5\uC720\uB41C \uC0AC\uC6A9\uC790\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" })) : (shares[category.id]?.map((share) => (_jsxs("div", { className: styles.shareItem, children: [_jsxs("div", { className: styles.shareInfo, children: [_jsx("strong", { title: share.scope.value || share.scope.type, children: share.scope.value || share.scope.type }), _jsx("span", { className: styles.shareRole, children: getRoleDisplayName(share.role) })] }), share.scope.type === "user" && (_jsx("button", { className: styles.deleteButton, onClick: () => handleRemoveShare(category, share.id, share.scope.value), title: "\uACF5\uC720 \uC81C\uAC70", children: _jsx(FiTrash2, {}) }))] }, share.id)))) })] })), editingCategory?.id === category.id && (_jsxs("div", { className: styles.inlineForm, children: [_jsx("h3", { children: "\uCE74\uD14C\uACE0\uB9AC \uC218\uC815" }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC774\uB984" }), _jsx("input", { type: "text", value: formName, onChange: (e) => setFormName(e.target.value), placeholder: "\uCE74\uD14C\uACE0\uB9AC \uC774\uB984", className: styles.input })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC124\uBA85 (\uC120\uD0DD\uC0AC\uD56D)" }), _jsx("textarea", { value: formDescription, onChange: (e) => setFormDescription(e.target.value), placeholder: "\uCE74\uD14C\uACE0\uB9AC \uC124\uBA85", className: styles.textarea, rows: 2 })] }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uC0C9\uC0C1" }), _jsxs("div", { className: styles.colorSection, children: [_jsxs("div", { className: styles.colorOptions, children: [COLOR_PALETTE.map((color) => (_jsx("button", { type: "button", className: `${styles.colorOption} ${formColor === color ? styles.selected : ""}`, style: { backgroundColor: color }, onClick: () => setFormColor(color) }, color))), _jsx("button", { type: "button", className: styles.customColorButton, onClick: () => setShowColorPicker(!showColorPicker), children: "+" })] }), showColorPicker && (_jsxs("div", { className: styles.colorPickerWrapper, children: [_jsx(HexColorPicker, { color: formColor, onChange: setFormColor }), _jsx("input", { type: "text", value: formColor, onChange: (e) => setFormColor(e.target.value), className: styles.hexInput })] }))] })] }), _jsxs("div", { className: styles.formActions, children: [_jsxs("button", { className: styles.cancelButton, onClick: resetForm, children: [_jsx(FiX, {}), " \uCDE8\uC18C"] }), _jsxs("button", { className: styles.saveButton, onClick: handleUpdateCategory, children: [_jsx(FiCheck, {}), " \uC218\uC815"] })] })] }))] }, category.id))) })] })] })] })] }));
};
