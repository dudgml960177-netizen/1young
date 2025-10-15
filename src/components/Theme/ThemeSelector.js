import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "@hooks/useTheme";
import { v4 as uuidv4 } from "uuid";
import { HexColorPicker } from "react-colorful";
import { MdEdit, MdDelete } from "react-icons/md";
import styles from "./ThemeSelector.module.scss";
const ThemeSelector = () => {
    const { currentTheme, allThemes, selectTheme, createCustomTheme, updateCustomTheme, deleteCustomTheme, previewTheme, resetPreview, } = useTheme();
    const [showCustomForm, setShowCustomForm] = useState(false);
    const [editingTheme, setEditingTheme] = useState(null);
    const [customThemeName, setCustomThemeName] = useState("");
    const [activeColorPicker, setActiveColorPicker] = useState(null);
    const [colorPickerPosition, setColorPickerPosition] = useState({ top: 0, left: 0 });
    const colorPickerRef = useRef(null);
    const formRef = useRef(null);
    const [customColors, setCustomColors] = useState({
        primary: "#FFB6C1",
        secondary: "#FFC0CB",
        accent: "#FFE4E1",
        background: "#FFF8F5",
        surface: "#FFFFFF",
        text: "#4A4A4A",
        textSecondary: "#8B8B8B",
        border: "#F5E6E0",
        danger: "#FF6B6B",
        dangerLight: "#FFE5E5",
    });
    const [isPreviewing, setIsPreviewing] = useState(false);
    // 컴포넌트가 언마운트되거나 폼이 닫힐 때 미리보기 리셋
    useEffect(() => {
        if (!showCustomForm && isPreviewing) {
            resetPreview();
            setIsPreviewing(false);
        }
    }, [showCustomForm, isPreviewing, resetPreview]);
    // 색상이 변경될 때마다 실시간 미리보기
    useEffect(() => {
        if (showCustomForm && isPreviewing) {
            previewTheme(customColors);
        }
    }, [customColors, showCustomForm, isPreviewing, previewTheme]);
    const handleSaveTheme = () => {
        if (!customThemeName.trim())
            return;
        if (editingTheme) {
            // Update existing theme
            updateCustomTheme(editingTheme.id, {
                name: customThemeName,
                colors: customColors,
            });
        }
        else {
            // Create new theme
            const newTheme = {
                id: uuidv4(),
                name: customThemeName,
                colors: customColors,
            };
            createCustomTheme(newTheme);
            selectTheme(newTheme.id);
        }
        setShowCustomForm(false);
        setEditingTheme(null);
        setCustomThemeName("");
        setIsPreviewing(false);
        setActiveColorPicker(null);
    };
    const handleCancelCustomForm = () => {
        setShowCustomForm(false);
        setEditingTheme(null);
        setCustomThemeName("");
        setIsPreviewing(false);
        setActiveColorPicker(null);
        resetPreview();
    };
    const handleEditTheme = (theme) => {
        setEditingTheme(theme);
        setCustomThemeName(theme.name);
        setCustomColors(theme.colors);
        setShowCustomForm(true);
    };
    const togglePreview = () => {
        if (isPreviewing) {
            resetPreview();
            setIsPreviewing(false);
        }
        else {
            previewTheme(customColors);
            setIsPreviewing(true);
        }
    };
    const renderThemePreview = (theme) => {
        return (_jsxs("div", { className: `${styles.themeCard} ${currentTheme.id === theme.id ? styles.selected : ""}`, onClick: () => selectTheme(theme.id), children: [_jsxs("div", { className: styles.colorPreview, children: [_jsx("div", { className: styles.colorBar, style: { backgroundColor: theme.colors.primary } }), _jsx("div", { className: styles.colorBar, style: { backgroundColor: theme.colors.secondary } }), _jsx("div", { className: styles.colorBar, style: { backgroundColor: theme.colors.accent } }), _jsx("div", { className: styles.colorBar, style: { backgroundColor: theme.colors.background } })] }), _jsx("div", { className: styles.themeName, children: theme.name }), !theme.id.includes("pastel") && (_jsxs("div", { className: styles.themeActions, children: [_jsx("button", { className: styles.editTheme, onClick: (e) => {
                                e.stopPropagation();
                                handleEditTheme(theme);
                            }, title: "\uD14C\uB9C8 \uC218\uC815", children: _jsx(MdEdit, {}) }), _jsx("button", { className: styles.deleteTheme, onClick: (e) => {
                                e.stopPropagation();
                                if (confirm(`"${theme.name}" 테마를 삭제하시겠습니까?`)) {
                                    deleteCustomTheme(theme.id);
                                }
                            }, title: "\uD14C\uB9C8 \uC0AD\uC81C", children: _jsx(MdDelete, {}) })] }))] }));
    };
    return (_jsxs("div", { className: styles.themeSelector, children: [_jsxs("div", { className: styles.section, children: [_jsx("h4", { className: styles.sectionTitle, children: "\uD14C\uB9C8 \uD504\uB9AC\uC14B" }), _jsx("div", { className: styles.themeGrid, children: allThemes
                            .filter((t) => t.id.includes("pastel"))
                            .map((theme) => renderThemePreview(theme)) })] }), allThemes.filter((t) => !t.id.includes("pastel")).length > 0 && (_jsxs("div", { className: styles.section, children: [_jsx("h4", { className: styles.sectionTitle, children: "\uCEE4\uC2A4\uD140 \uD14C\uB9C8" }), _jsx("div", { className: styles.themeGrid, children: allThemes
                            .filter((t) => !t.id.includes("pastel"))
                            .map((theme) => renderThemePreview(theme)) })] })), !showCustomForm ? (_jsx("button", { className: styles.createButton, onClick: () => setShowCustomForm(true), children: "+ \uCEE4\uC2A4\uD140 \uD14C\uB9C8 \uB9CC\uB4E4\uAE30" })) : (_jsxs("div", { className: styles.customForm, ref: formRef, children: [_jsx("h4", { className: styles.formTitle, children: editingTheme ? "테마 수정" : "커스텀 테마 만들기" }), _jsxs("div", { className: styles.formGroup, children: [_jsx("label", { children: "\uD14C\uB9C8 \uC774\uB984" }), _jsx("input", { type: "text", value: customThemeName, onChange: (e) => setCustomThemeName(e.target.value), placeholder: "\uD14C\uB9C8 \uC774\uB984\uC744 \uC785\uB825\uD558\uC138\uC694" })] }), _jsxs("div", { className: styles.previewToggle, children: [_jsxs("label", { className: styles.previewLabel, children: [_jsx("input", { type: "checkbox", checked: isPreviewing, onChange: togglePreview }), "\uC2E4\uC2DC\uAC04 \uBBF8\uB9AC\uBCF4\uAE30"] }), _jsx("span", { className: styles.previewHint, children: isPreviewing
                                    ? "변경사항이 실시간으로 적용됩니다"
                                    : "체크하면 색상 변경을 미리 볼 수 있습니다" })] }), _jsx("div", { className: styles.colorInputs, children: Object.entries(customColors).map(([key, value]) => (_jsxs("div", { className: styles.colorInput, children: [_jsxs("label", { children: [key === "primary" && "주 색상", key === "secondary" && "보조 색상", key === "accent" && "강조 색상", key === "background" && "배경색", key === "surface" && "표면색", key === "text" && "텍스트", key === "textSecondary" && "보조 텍스트", key === "border" && "테두리", key === "danger" && "위험", key === "dangerLight" && "위험 (연한)"] }), _jsxs("div", { className: styles.colorControl, children: [_jsx("button", { className: styles.colorButton, style: { backgroundColor: value }, onClick: (e) => {
                                                if (activeColorPicker === key) {
                                                    setActiveColorPicker(null);
                                                }
                                                else {
                                                    const button = e.currentTarget;
                                                    const rect = button.getBoundingClientRect();
                                                    const viewportHeight = window.innerHeight;
                                                    const viewportWidth = window.innerWidth;
                                                    const pickerHeight = 220;
                                                    const pickerWidth = 200;
                                                    let top = rect.bottom + 10;
                                                    let left = rect.left;
                                                    // 화면 아래쪽 공간 체크
                                                    if (top + pickerHeight > viewportHeight - 20) {
                                                        // 위쪽으로 표시
                                                        top = rect.top - pickerHeight - 10;
                                                    }
                                                    // 화면 오른쪽 공간 체크
                                                    if (left + pickerWidth > viewportWidth - 20) {
                                                        left = viewportWidth - pickerWidth - 20;
                                                    }
                                                    // 화면 왼쪽 공간 체크
                                                    if (left < 20) {
                                                        left = 20;
                                                    }
                                                    setColorPickerPosition({ top, left });
                                                    setActiveColorPicker(key);
                                                }
                                            } }), _jsx("input", { type: "text", value: value, onChange: (e) => setCustomColors((prev) => ({
                                                ...prev,
                                                [key]: e.target.value,
                                            })), className: styles.colorText }), activeColorPicker === key && (_jsxs("div", { className: styles.colorPickerPopover, style: {
                                                top: `${colorPickerPosition.top}px`,
                                                left: `${colorPickerPosition.left}px`,
                                            }, children: [_jsx("div", { className: styles.colorPickerCover, onClick: () => setActiveColorPicker(null) }), _jsx(HexColorPicker, { color: value, onChange: (color) => setCustomColors((prev) => ({
                                                        ...prev,
                                                        [key]: color,
                                                    })) })] }))] })] }, key))) }), _jsxs("div", { className: styles.formActions, children: [_jsx("button", { className: styles.cancelButton, onClick: handleCancelCustomForm, children: "\uCDE8\uC18C" }), _jsx("button", { className: styles.saveButton, onClick: handleSaveTheme, disabled: !customThemeName.trim(), children: editingTheme ? "테마 수정" : "테마 생성" })] })] }))] }));
};
export default ThemeSelector;
