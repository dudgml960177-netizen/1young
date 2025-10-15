import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// [ 이 코드로 파일 전체를 덮어쓰세요 ]
import { useState, useEffect, useCallback } from "react";
import { useRecoilState, useSetRecoilState, useRecoilValue } from "recoil";
import { stickerEditModeState, modalActiveState, stickersState, stickerLayoutsState, uploadedStickersState, stickerVisibilityState, sidebarPositionState, bannerImagesState, carouselSettingsState, } from "@store/atoms";
import { MdBrush, MdClose, MdImage, MdDelete, MdViewSidebar, MdPhotoLibrary, MdArrowUpward, MdArrowDownward, MdAddPhotoAlternate, } from "react-icons/md";
import ThemeSelector from "../Theme/ThemeSelector";
import Cropper from 'react-easy-crop';
import styles from "./StylingManager.module.scss";
// --- 이미지 자르기 유틸리티 함수 ---
export async function getCroppedImg(imageSrc, pixelCrop) {
    const image = new Image();
    image.src = imageSrc;
    return new Promise((resolve, reject) => {
        image.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return reject(new Error('Canvas context could not be created.'));
            }
            // --- [수정 2] 캔버스 크기를 최종 목표 크기(480x320)로 설정 ---
            const TARGET_WIDTH = 480;
            const TARGET_HEIGHT = 320;
            canvas.width = TARGET_WIDTH;
            canvas.height = TARGET_HEIGHT;
            // 잘라낸 영역을 목표 크기로 리사이즈하며 그립니다.
            ctx.drawImage(image, pixelCrop.x, // 원본에서 자를 영역 X
            pixelCrop.y, // 원본에서 자를 영역 Y
            pixelCrop.width, // 자를 영역 너비
            pixelCrop.height, // 자를 영역 높이
            0, // 캔버스에 그릴 위치 X
            0, // 캔버스에 그릴 위치 Y
            TARGET_WIDTH, // 최종 결과물 너비
            TARGET_HEIGHT // 최종 결과물 높이
            );
            resolve(canvas.toDataURL('image/jpeg'));
        };
        image.onerror = (error) => reject(error);
    });
}
// --- 이미지 자르기를 위한 모달 컴포넌트 ---
const BannerCropperModal = ({ image, onClose, onCropComplete }) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const onCropFull = useCallback((location, pixels) => {
        setCroppedAreaPixels(pixels);
    }, []);
    const handleCrop = async () => {
        if (croppedAreaPixels) {
            try {
                const croppedImageBase64 = await getCroppedImg(image, croppedAreaPixels);
                onCropComplete(croppedImageBase64);
            }
            catch (e) {
                console.error(e);
                alert('이미지 자르기에 실패했습니다.');
            }
        }
    };
    return (_jsx("div", { className: styles.cropperOverlay, children: _jsxs("div", { className: styles.cropperContainer, children: [_jsx("div", { className: styles.cropper, children: _jsx(Cropper, { image: image, crop: crop, zoom: zoom, 
                        // --- [수정 1] 자르기 도구의 비율을 480:320으로 변경 ---
                        aspect: 480 / 320, onCropChange: setCrop, onZoomChange: setZoom, onCropComplete: onCropFull }) }), _jsxs("div", { className: styles.cropperControls, children: [_jsx("input", { type: "range", min: 1, max: 3, step: 0.1, value: zoom, onChange: (e) => setZoom(Number(e.target.value)), className: styles.slider }), _jsxs("div", { className: styles.cropperButtons, children: [_jsx("button", { onClick: onClose, className: styles.cancelButton, children: "\uCDE8\uC18C" }), _jsx("button", { onClick: handleCrop, className: styles.confirmButton, children: "\uC801\uC6A9" })] })] })] }) }));
};
const StylingManager = ({ onClose }) => {
    const [activeMode, setActiveMode] = useState("sticker");
    const [stickerEditMode, setStickerEditMode] = useRecoilState(stickerEditModeState);
    const stickers = useRecoilValue(stickersState);
    const setStickers = useSetRecoilState(stickersState);
    const setModalActive = useSetRecoilState(modalActiveState);
    const [stickerLayouts, setStickerLayouts] = useRecoilState(stickerLayoutsState);
    const [uploadedStickers, setUploadedStickers] = useRecoilState(uploadedStickersState);
    const [layoutMenuId, setLayoutMenuId] = useState(null);
    const setStickerVisibility = useSetRecoilState(stickerVisibilityState);
    const [sidebarPosition, setSidebarPosition] = useRecoilState(sidebarPositionState);
    const [bannerImages, setBannerImages] = useRecoilState(bannerImagesState);
    const [carouselSettings, setCarouselSettings] = useRecoilState(carouselSettingsState);
    const [imageToCrop, setImageToCrop] = useState(null);
    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };
    useEffect(() => {
        setModalActive(true);
        return () => setModalActive(false);
    }, [setModalActive]);
    const toggleStickerEditMode = () => {
        setStickerEditMode(!stickerEditMode);
        if (!stickerEditMode) {
            setStickerVisibility(true);
            onClose();
        }
    };
    const handleClearAllStickers = () => {
        if (confirm("모든 스티커를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
            setStickers([]);
        }
    };
    const applyLayout = async (layout) => {
        const confirmMessage = `"${layout.name}" 레이아웃을 적용하시겠습니까?\n현재 스티커들은 사라지고, 해상도가 ${layout.resolution.width}×${layout.resolution.height}으로 변경됩니다.`;
        if (confirm(confirmMessage)) {
            try {
                if (window.electronApi && window.electronApi.resizeWindow) {
                    await window.electronApi.resizeWindow(layout.resolution.width, layout.resolution.height);
                }
                setStickers([...layout.stickers]);
                setLayoutMenuId(null);
            }
            catch (error) {
                console.error("Failed to resize window:", error);
                alert("해상도 변경에 실패했습니다.");
            }
        }
    };
    const deleteLayout = (layoutId) => {
        const layout = stickerLayouts.find((l) => l.id === layoutId);
        if (layout && confirm(`"${layout.name}" 레이아웃을 삭제하시겠습니까?`)) {
            setStickerLayouts((prev) => prev.filter((l) => l.id !== layoutId));
            setLayoutMenuId(null);
        }
    };
    const removeUploadedSticker = (id) => {
        if (confirm("이 스티커를 삭제하시겠습니까?")) {
            setUploadedStickers((prev) => prev.filter((s) => s.id !== id));
            setStickers((prev) => prev.filter((s) => s.id !== id));
        }
    };
    const handleAddBanner = (event) => {
        if (event.target.files && event.target.files.length > 0) {
            const file = event.target.files[0];
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setImageToCrop(reader.result);
            });
            reader.readAsDataURL(file);
            event.target.value = '';
        }
    };
    const handleCropComplete = (croppedImage) => {
        if (bannerImages.length >= 10) {
            alert("배너는 최대 10개까지 추가할 수 있습니다.");
            setImageToCrop(null);
            return;
        }
        const newBanner = {
            id: `banner-${Date.now()}`,
            image: croppedImage,
            order: bannerImages.length,
        };
        setBannerImages((prev) => [...prev, newBanner].sort((a, b) => a.order - b.order));
        setImageToCrop(null);
    };
    const moveBannerUp = (index) => {
        if (index === 0)
            return;
        const newBanners = [...bannerImages];
        [newBanners[index - 1], newBanners[index]] = [newBanners[index], newBanners[index - 1]];
        const reordered = newBanners.map((banner, idx) => ({ ...banner, order: idx }));
        setBannerImages(reordered);
    };
    const moveBannerDown = (index) => {
        if (index === bannerImages.length - 1)
            return;
        const newBanners = [...bannerImages];
        [newBanners[index + 1], newBanners[index]] = [newBanners[index], newBanners[index + 1]];
        const reordered = newBanners.map((banner, idx) => ({ ...banner, order: idx }));
        setBannerImages(reordered);
    };
    const removeBanner = (id) => {
        if (confirm("이 배너를 삭제하시겠습니까?")) {
            const filtered = bannerImages.filter((b) => b.id !== id);
            const reordered = filtered.map((banner, idx) => ({ ...banner, order: idx }));
            setBannerImages(reordered);
        }
    };
    const sortedBanners = [...bannerImages].sort((a, b) => a.order - b.order);
    return (_jsxs("div", { className: styles.overlay, onClick: handleBackdropClick, children: [_jsxs("div", { className: styles.panel, children: [_jsxs("div", { className: styles.header, children: [_jsx("h2", { className: styles.title, children: "\uC2A4\uD0C0\uC77C \uAD00\uB9AC" }), _jsx("button", { className: styles.closeButton, onClick: onClose, children: _jsx(MdClose, {}) })] }), _jsxs("div", { className: styles.tabs, children: [_jsxs("button", { className: `${styles.tab} ${activeMode === "sticker" ? styles.active : ""}`, onClick: () => setActiveMode("sticker"), children: [_jsx(MdImage, {}), " \uC2A4\uD2F0\uCEE4"] }), _jsxs("button", { className: `${styles.tab} ${activeMode === "theme" ? styles.active : ""}`, onClick: () => setActiveMode("theme"), children: [_jsx(MdBrush, {}), " \uD14C\uB9C8"] }), _jsxs("button", { className: `${styles.tab} ${activeMode === "sidebar" ? styles.active : ""}`, onClick: () => setActiveMode("sidebar"), children: [_jsx(MdViewSidebar, {}), " \uC0AC\uC774\uB4DC\uBC14"] }), _jsxs("button", { className: `${styles.tab} ${activeMode === "banner" ? styles.active : ""}`, onClick: () => setActiveMode("banner"), children: [_jsx(MdPhotoLibrary, {}), " \uBC30\uB108"] })] }), _jsxs("div", { className: styles.content, children: [activeMode === "sticker" && (_jsx("div", { className: styles.stickerContent })), activeMode === "theme" && (_jsx("div", { className: styles.themeContent, children: _jsx(ThemeSelector, {}) })), activeMode === "sidebar" && (_jsx("div", { className: styles.sidebarContent })), activeMode === "banner" && (_jsxs("div", { className: styles.bannerContent, children: [_jsxs("div", { className: styles.sectionHeader, children: [_jsx("h3", { children: "\uBC30\uB108 \uC774\uBBF8\uC9C0 \uAD00\uB9AC" }), _jsxs("div", { className: styles.bannerCount, children: [bannerImages.length, "/10\uAC1C"] })] }), _jsxs("div", { className: styles.addBannerSection, children: [_jsxs("label", { htmlFor: "banner-upload", className: styles.addBannerButton, children: [_jsx(MdAddPhotoAlternate, {}), " \uC0C8 \uBC30\uB108 \uCD94\uAC00"] }), _jsx("input", { id: "banner-upload", type: "file", accept: "image/*", style: { display: 'none' }, onChange: handleAddBanner })] }), sortedBanners.length > 0 ? (_jsx("div", { className: styles.bannerList, children: sortedBanners.map((banner, index) => (_jsxs("div", { className: styles.bannerItem, children: [_jsx("div", { className: styles.bannerPreview, style: { backgroundImage: `url(${banner.image})` } }), _jsx("div", { className: styles.bannerInfo, children: _jsxs("span", { className: styles.bannerOrder, children: ["\uBC30\uB108 ", index + 1] }) }), _jsxs("div", { className: styles.bannerActions, children: [_jsx("button", { className: styles.moveButton, onClick: () => moveBannerUp(index), disabled: index === 0, title: "\uC704\uB85C \uC774\uB3D9", children: _jsx(MdArrowUpward, {}) }), _jsx("button", { className: styles.moveButton, onClick: () => moveBannerDown(index), disabled: index === sortedBanners.length - 1, title: "\uC544\uB798\uB85C \uC774\uB3D9", children: _jsx(MdArrowDownward, {}) }), _jsx("button", { className: styles.deleteButton, onClick: () => removeBanner(banner.id), title: "\uC0AD\uC81C", children: _jsx(MdDelete, {}) })] })] }, banner.id))) })) : (_jsxs("div", { className: styles.emptyBanner, children: [_jsx(MdPhotoLibrary, {}), _jsx("p", { children: "\uBC30\uB108\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4" }), _jsx("p", { className: styles.hint, children: "\uC0C8 \uBC30\uB108 \uCD94\uAC00 \uBC84\uD2BC\uC744 \uD074\uB9AD\uD558\uC5EC \uCD94\uAC00\uD558\uC138\uC694." })] })), _jsx("div", { className: styles.carouselSettings })] }))] })] }), imageToCrop && (_jsx(BannerCropperModal, { image: imageToCrop, onClose: () => setImageToCrop(null), onCropComplete: handleCropComplete }))] }));
};
export default StylingManager;
