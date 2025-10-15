import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { useRecoilState, useSetRecoilState } from "recoil";
import { bannerImageState, stickerEditModeState } from "@store/atoms";
import { MdPhoto, MdClose } from "react-icons/md";
import BannerCropModal from "./BannerCropModal";
import styles from "./CustomBanner.module.scss";
const CustomBanner = () => {
    const [bannerImage, setBannerImage] = useRecoilState(bannerImageState);
    const setStickerEditMode = useSetRecoilState(stickerEditModeState);
    const [isHovered, setIsHovered] = useState(false);
    const [showCropModal, setShowCropModal] = useState(false);
    const [tempImage, setTempImage] = useState(null);
    const fileInputRef = useRef(null);
    // 크롭 모달이 열릴 때 스티커 편집 모드 비활성화
    useEffect(() => {
        if (showCropModal) {
            setStickerEditMode(false);
        }
    }, [showCropModal, setStickerEditMode]);
    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result;
                setTempImage(result);
                setShowCropModal(true);
            };
            reader.readAsDataURL(file);
        }
        // Reset input value to allow selecting the same file again
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    const handleClick = () => {
        if (!bannerImage) {
            fileInputRef.current?.click();
        }
    };
    const handleCropImage = (e) => {
        e.stopPropagation();
        if (bannerImage) {
            setTempImage(bannerImage);
            setShowCropModal(true);
        }
    };
    const handleCropComplete = (croppedImage) => {
        setBannerImage(croppedImage);
        setShowCropModal(false);
        setTempImage(null);
    };
    const handleCropCancel = () => {
        setShowCropModal(false);
        setTempImage(null);
    };
    const handleRemoveImage = (e) => {
        e.stopPropagation();
        setBannerImage(null);
    };
    return (_jsxs("div", { className: styles.bannerContainer, onMouseEnter: () => setIsHovered(true), onMouseLeave: () => setIsHovered(false), onClick: handleClick, children: [bannerImage ? (_jsxs(_Fragment, { children: [_jsx("div", { className: styles.banner, style: { backgroundImage: `url(${bannerImage})` }, children: _jsx("div", { className: styles.overlay }) }), isHovered && (_jsxs("div", { className: styles.controls, children: [_jsx("button", { className: styles.changeButton, onClick: (e) => {
                                    e.stopPropagation();
                                    fileInputRef.current?.click();
                                }, title: "\uC774\uBBF8\uC9C0 \uBCC0\uACBD", children: _jsx(MdPhoto, {}) }), _jsx("button", { className: styles.removeButton, onClick: handleRemoveImage, title: "\uC774\uBBF8\uC9C0 \uC81C\uAC70", children: _jsx(MdClose, {}) })] }))] })) : (_jsxs("div", { className: styles.uploadPrompt, children: [_jsx("div", { className: styles.uploadIcon }), _jsx("div", { className: styles.uploadText, children: "\uD074\uB9AD\uD558\uC5EC \uBC30\uB108 \uC774\uBBF8\uC9C0\uB97C \uCD94\uAC00" }), _jsx("div", { className: styles.uploadHint, children: "\uAD8C\uC7A5 \uD06C\uAE30: 1200 x 200px" })] })), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleImageUpload, style: { display: "none" } }), showCropModal && tempImage && (_jsx(BannerCropModal, { imageSrc: tempImage, onCropComplete: handleCropComplete, onClose: handleCropCancel }))] }));
};
export default CustomBanner;
