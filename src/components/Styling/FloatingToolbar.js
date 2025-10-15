import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef } from 'react';
import { useRecoilState } from 'recoil';
import { stickersState, uploadedStickersState, stickerLayoutsState } from '@store/atoms';
import { MdAdd, MdSave, MdPhoto, MdUndo } from 'react-icons/md';
import { v4 as uuidv4 } from 'uuid';
import styles from './FloatingToolbar.module.scss';
const FloatingToolbar = ({ onClose, onCancel }) => {
    const [stickers, setStickers] = useRecoilState(stickersState);
    const [uploadedStickers, setUploadedStickers] = useRecoilState(uploadedStickersState);
    const [stickerLayouts, setStickerLayouts] = useRecoilState(stickerLayoutsState);
    const [showUploadPanel, setShowUploadPanel] = useState(false);
    const [showSaveDialog, setShowSaveDialog] = useState(false);
    const [layoutName, setLayoutName] = useState('');
    const fileInputRef = useRef(null);
    const getCurrentResolution = () => ({
        width: window.innerWidth,
        height: window.innerHeight
    });
    const handleMultipleImageUpload = (e) => {
        const files = Array.from(e.target.files || []);
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const result = reader.result;
                    const newTemplate = {
                        id: uuidv4(),
                        image: result,
                        name: file.name,
                        width: 100,
                        height: 100
                    };
                    setUploadedStickers(prev => [...prev, newTemplate]);
                };
                reader.readAsDataURL(file);
            }
        });
    };
    const addStickerToCanvas = (template) => {
        const newSticker = {
            ...template,
            id: uuidv4(),
            x: Math.random() * 200 + 50,
            y: Math.random() * 200 + 50,
            zIndex: Date.now(),
            rotation: 0
        };
        setStickers(prev => [...prev, newSticker]);
    };
    const handleSaveAndCompleteClick = () => {
        setLayoutName(`레이아웃 ${new Date().toLocaleString('ko-KR')}`);
        setShowSaveDialog(true);
    };
    const saveAndComplete = () => {
        if (!layoutName.trim())
            return;
        const currentResolution = getCurrentResolution();
        const newLayout = {
            id: uuidv4(),
            name: layoutName.trim(),
            resolution: currentResolution,
            stickers: [...stickers],
            savedAt: new Date()
        };
        setStickerLayouts(prev => [...prev, newLayout]);
        setShowSaveDialog(false);
        setLayoutName('');
        alert('레이아웃이 저장되었습니다!');
        // 저장 완료 후 편집 모드 종료
        onClose();
    };
    const cancelSave = () => {
        setShowSaveDialog(false);
        setLayoutName('');
    };
    const removeUploadedSticker = (id) => {
        setUploadedStickers(prev => prev.filter(s => s.id !== id));
    };
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: styles.floatingToolbar, children: _jsxs("div", { className: styles.toolbarContent, children: [_jsxs("button", { className: styles.toolButton, onClick: () => setShowUploadPanel(!showUploadPanel), title: "\uC2A4\uD2F0\uCEE4 \uC5C5\uB85C\uB4DC", children: [_jsx(MdAdd, {}), "\uC5C5\uB85C\uB4DC"] }), _jsxs("button", { className: styles.saveCompleteButton, onClick: handleSaveAndCompleteClick, title: "\uB808\uC774\uC544\uC6C3 \uC800\uC7A5 \uD6C4 \uAFB8\uBBF8\uAE30 \uC644\uB8CC", children: [_jsx(MdSave, {}), "\uC800\uC7A5 \uD6C4 \uC644\uB8CC"] }), _jsxs("button", { className: styles.cancelButton, onClick: onCancel, title: "\uAFB8\uBBF8\uAE30 \uCDE8\uC18C (\uC774\uC804 \uC0C1\uD0DC\uB85C \uB418\uB3CC\uB9AC\uAE30)", children: [_jsx(MdUndo, {}), "\uCDE8\uC18C"] })] }) }), showUploadPanel && (_jsxs("div", { className: styles.uploadPanel, children: [_jsxs("div", { className: styles.uploadHeader, children: [_jsx("h4", { children: "\uC2A4\uD2F0\uCEE4 \uC5C5\uB85C\uB4DC" }), _jsxs("button", { className: styles.uploadButton, onClick: () => fileInputRef.current?.click(), children: [_jsx(MdPhoto, {}), "\uC774\uBBF8\uC9C0 \uC120\uD0DD (\uB2E4\uC911)"] })] }), _jsx("div", { className: styles.stickerGrid, children: uploadedStickers.length === 0 ? (_jsxs("div", { className: styles.emptyState, children: [_jsx(MdPhoto, {}), _jsx("p", { children: "\uC5C5\uB85C\uB4DC\uB41C \uC2A4\uD2F0\uCEE4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" })] })) : (uploadedStickers.map(template => (_jsxs("div", { className: styles.stickerItem, children: [_jsx("div", { className: styles.stickerPreview, style: { backgroundImage: `url(${template.image})` }, onClick: () => addStickerToCanvas(template), title: "\uCE94\uBC84\uC2A4\uC5D0 \uCD94\uAC00" }), _jsxs("div", { className: styles.stickerInfo, children: [_jsx("span", { className: styles.stickerName, children: template.name.length > 12
                                                ? `${template.name.slice(0, 12)}...`
                                                : template.name }), _jsx("button", { className: styles.removeButton, onClick: () => removeUploadedSticker(template.id), children: "\u00D7" })] })] }, template.id)))) }), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", multiple: true, onChange: handleMultipleImageUpload, style: { display: 'none' } })] })), showSaveDialog && (_jsx("div", { className: styles.saveDialog, children: _jsxs("div", { className: styles.saveDialogContent, children: [_jsx("h4", { children: "\uB808\uC774\uC544\uC6C3 \uC800\uC7A5 \uD6C4 \uC644\uB8CC" }), _jsxs("div", { className: styles.inputGroup, children: [_jsx("label", { htmlFor: "layoutName", children: "\uB808\uC774\uC544\uC6C3 \uC774\uB984" }), _jsx("input", { id: "layoutName", type: "text", value: layoutName, onChange: (e) => setLayoutName(e.target.value), placeholder: "\uB808\uC774\uC544\uC6C3 \uC774\uB984\uC744 \uC785\uB825\uD558\uC138\uC694", autoFocus: true, onKeyPress: (e) => {
                                        if (e.key === 'Enter') {
                                            saveAndComplete();
                                        }
                                        else if (e.key === 'Escape') {
                                            cancelSave();
                                        }
                                    } })] }), _jsxs("div", { className: styles.dialogActions, children: [_jsx("button", { className: styles.cancelButton, onClick: cancelSave, children: "\uCDE8\uC18C" }), _jsx("button", { className: styles.confirmButton, onClick: saveAndComplete, disabled: !layoutName.trim(), children: "\uC800\uC7A5 \uD6C4 \uC644\uB8CC" })] })] }) }))] }));
};
export default FloatingToolbar;
