import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef } from 'react';
import { useRecoilState, useRecoilValue } from 'recoil';
import { stickersState, stickerEditModeState } from '@store/atoms';
import { MdAdd, MdDelete, MdPhoto, MdLock } from 'react-icons/md';
import { v4 as uuidv4 } from 'uuid';
import styles from './StickerPanel.module.scss';
const StickerPanel = () => {
    const [stickers, setStickers] = useRecoilState(stickersState);
    const stickerEditMode = useRecoilValue(stickerEditModeState);
    const [uploadedStickers, setUploadedStickers] = useState([]);
    const fileInputRef = useRef(null);
    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result;
                const newSticker = {
                    id: uuidv4(),
                    image: result,
                    width: 100,
                    height: 100,
                    name: file.name
                };
                setUploadedStickers(prev => [...prev, newSticker]);
            };
            reader.readAsDataURL(file);
        }
    };
    const addStickerToCanvas = (uploadedSticker) => {
        // Generate random position in percentages for responsive behavior
        const xPercent = Math.random() * 60 + 10; // 10% to 70%
        const yPercent = Math.random() * 60 + 10; // 10% to 70%
        const widthPercent = 12; // Default 12% of container width
        const heightPercent = 12; // Default 12% of container height
        const newSticker = {
            ...uploadedSticker,
            id: uuidv4(),
            x: 0, // Will be calculated from percentage
            y: 0, // Will be calculated from percentage
            width: 100, // Will be calculated from percentage
            height: 100, // Will be calculated from percentage
            xPercent,
            yPercent,
            widthPercent,
            heightPercent,
            zIndex: Date.now(),
            rotation: 0
        };
        setStickers(prev => [...prev, newSticker]);
    };
    const removeUploadedSticker = (id) => {
        setUploadedStickers(prev => prev.filter(s => s.id !== id));
        setStickers(prev => prev.filter(s => s.id !== id));
    };
    const clearAllStickers = () => {
        if (confirm('모든 스티커를 제거하시겠습니까?')) {
            setStickers([]);
        }
    };
    return (_jsxs("div", { className: styles.stickerPanel, children: [!stickerEditMode && (_jsxs("div", { className: styles.modeAlert, children: [_jsx(MdLock, {}), _jsx("span", { children: "\uD3B8\uC9D1 \uBAA8\uB4DC\uB97C \uD65C\uC131\uD654\uD574\uC57C \uC2A4\uD2F0\uCEE4\uB97C \uC5C5\uB85C\uB4DC\uD558\uACE0 \uD3B8\uC9D1\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4." })] })), _jsxs("div", { className: `${styles.section} ${!stickerEditMode ? styles.disabled : ''}`, children: [_jsxs("div", { className: styles.sectionHeader, children: [_jsx("h3", { className: styles.sectionTitle, children: "\uC2A4\uD2F0\uCEE4 \uC5C5\uB85C\uB4DC" }), _jsxs("button", { className: styles.uploadButton, onClick: () => stickerEditMode && fileInputRef.current?.click(), disabled: !stickerEditMode, children: [_jsx(MdAdd, {}), "\uC774\uBBF8\uC9C0 \uCD94\uAC00"] })] }), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleImageUpload, style: { display: 'none' }, multiple: true }), _jsx("div", { className: styles.stickerGrid, children: uploadedStickers.length === 0 ? (_jsxs("div", { className: styles.emptyState, children: [_jsx(MdPhoto, { className: styles.emptyIcon }), _jsx("p", { children: "\uC5C5\uB85C\uB4DC\uB41C \uC2A4\uD2F0\uCEE4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" }), _jsx("span", { children: "\uC774\uBBF8\uC9C0\uB97C \uCD94\uAC00\uD574\uBCF4\uC138\uC694" })] })) : (uploadedStickers.map(sticker => (_jsxs("div", { className: `${styles.stickerItem} ${!stickerEditMode ? styles.disabled : ''}`, children: [_jsx("div", { className: styles.stickerPreview, style: { backgroundImage: `url(${sticker.image})` }, onClick: () => stickerEditMode && addStickerToCanvas(sticker), title: stickerEditMode ? '캔버스에 추가' : '편집 모드에서만 사용 가능' }), _jsxs("div", { className: styles.stickerActions, children: [_jsx("span", { className: styles.stickerName, children: sticker.name.length > 12
                                                ? `${sticker.name.slice(0, 12)}...`
                                                : sticker.name }), _jsx("button", { className: styles.deleteButton, onClick: () => stickerEditMode && removeUploadedSticker(sticker.id), disabled: !stickerEditMode, title: "\uC0AD\uC81C", children: _jsx(MdDelete, {}) })] })] }, sticker.id)))) })] }), _jsxs("div", { className: `${styles.section} ${!stickerEditMode ? styles.disabled : ''}`, children: [_jsxs("div", { className: styles.sectionHeader, children: [_jsx("h3", { className: styles.sectionTitle, children: "\uCE94\uBC84\uC2A4 \uAD00\uB9AC" }), _jsx("button", { className: styles.clearButton, onClick: () => stickerEditMode && clearAllStickers(), disabled: stickers.length === 0 || !stickerEditMode, children: "\uC804\uCCB4 \uC81C\uAC70" })] }), _jsxs("div", { className: styles.info, children: [_jsxs("p", { children: ["\uD604\uC7AC \uCE94\uBC84\uC2A4\uC5D0 ", stickers.length, "\uAC1C\uC758 \uC2A4\uD2F0\uCEE4\uAC00 \uBC30\uCE58\uB418\uC5B4 \uC788\uC2B5\uB2C8\uB2E4."] }), _jsxs("p", { className: styles.hint, children: ["\u2022 \uC2A4\uD2F0\uCEE4\uB97C \uD074\uB9AD\uD558\uBA74 \uCE94\uBC84\uC2A4\uC5D0 \uCD94\uAC00\uB429\uB2C8\uB2E4", _jsx("br", {}), "\u2022 \uCE94\uBC84\uC2A4\uC5D0\uC11C \uC2A4\uD2F0\uCEE4\uB97C \uB4DC\uB798\uADF8\uD558\uC5EC \uC704\uCE58\uB97C \uC870\uC815\uD558\uC138\uC694", _jsx("br", {}), "\u2022 \uC2A4\uD2F0\uCEE4\uB97C \uB354\uBE14\uD074\uB9AD\uD558\uBA74 \uD06C\uAE30\uB97C \uC870\uC815\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4"] })] })] })] }));
};
export default StickerPanel;
