import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { FiChevronDown } from "react-icons/fi";
import styles from "./CategorySelect.module.scss";
export const CategorySelect = ({ categories, value, onChange, }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const selectedCategory = categories.find((c) => c.id === value);
    // 외부 클릭 감지
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current &&
                !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);
    const handleSelect = (categoryId) => {
        onChange(categoryId);
        setIsOpen(false);
    };
    return (_jsxs("div", { className: styles.categorySelect, ref: dropdownRef, children: [_jsxs("button", { type: "button", className: styles.selectButton, onClick: () => setIsOpen(!isOpen), children: [_jsx("div", { className: styles.selectedValue, children: selectedCategory && (_jsxs(_Fragment, { children: [_jsx("span", { className: styles.colorDot, style: { backgroundColor: selectedCategory.color } }), _jsx("span", { className: styles.categoryName, children: selectedCategory.name })] })) }), _jsx(FiChevronDown, { className: `${styles.chevron} ${isOpen ? styles.open : ""}` })] }), isOpen && (_jsx("div", { className: styles.dropdown, children: categories.map((category) => (_jsxs("button", { type: "button", className: `${styles.option} ${category.id === value ? styles.selected : ""}`, onClick: () => handleSelect(category.id), children: [_jsx("span", { className: styles.colorDot, style: { backgroundColor: category.color } }), _jsx("span", { className: styles.categoryName, children: category.name }), category.isDefault && (_jsx("span", { className: styles.defaultBadge, children: "\uAE30\uBCF8" }))] }, category.id))) }))] }));
};
