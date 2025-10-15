import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef } from "react";
import { useRecoilState, useSetRecoilState } from "recoil";
import { bannerImagesState, carouselSettingsState, stickerEditModeState, } from "@store/atoms";
import { MdPhoto, MdClose, MdCrop } from "react-icons/md";
import BannerCropModal from "./BannerCropModal";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { v4 as uuidv4 } from "uuid";
// Swiper 스타일 import
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import styles from "./CarouselBanner.module.scss";
const CarouselBanner = () => {
    const [bannerImages, setBannerImages] = useRecoilState(bannerImagesState);
    const [carouselSettings] = useRecoilState(carouselSettingsState);
    const setStickerEditMode = useSetRecoilState(stickerEditModeState);
    const [isHovered, setIsHovered] = useState(false);
    const [showCropModal, setShowCropModal] = useState(false);
    const [tempImage, setTempImage] = useState(null);
    const [editingImageId, setEditingImageId] = useState(null);
    const fileInputRef = useRef(null);
    const MAX_BANNERS = 12;
    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith("image/")) {
            if (bannerImages.length >= MAX_BANNERS) {
                alert(`최대 ${MAX_BANNERS}개의 배너만 추가할 수 있습니다.`);
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result;
                setTempImage(result);
                setEditingImageId(null); // 새 이미지 추가
                setShowCropModal(true);
                setStickerEditMode(false);
            };
            reader.readAsDataURL(file);
        }
        // Reset input value
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    const handleClick = () => {
        if (bannerImages.length === 0) {
            fileInputRef.current?.click();
        }
    };
    const handleCropImage = (e, imageId) => {
        e.stopPropagation();
        const image = bannerImages.find((img) => img.id === imageId);
        if (image) {
            setTempImage(image.image);
            setEditingImageId(imageId);
            setShowCropModal(true);
            setStickerEditMode(false);
        }
    };
    const handleCropComplete = (croppedImage) => {
        if (editingImageId) {
            // 기존 이미지 수정
            setBannerImages((prev) => prev.map((img) => img.id === editingImageId ? { ...img, image: croppedImage } : img));
        }
        else {
            // 새 이미지 추가
            const newImage = {
                id: uuidv4(),
                image: croppedImage,
                order: bannerImages.length,
            };
            setBannerImages((prev) => [...prev, newImage]);
        }
        setShowCropModal(false);
        setTempImage(null);
        setEditingImageId(null);
    };
    const handleCropCancel = () => {
        setShowCropModal(false);
        setTempImage(null);
        setEditingImageId(null);
    };
    const handleRemoveImage = (e, imageId) => {
        e.stopPropagation();
        setBannerImages((prev) => {
            const filtered = prev.filter((img) => img.id !== imageId);
            // 순서 재정렬
            return filtered.map((img, index) => ({ ...img, order: index }));
        });
    };
    const handleAddMore = (e) => {
        e.stopPropagation();
        if (bannerImages.length < MAX_BANNERS) {
            fileInputRef.current?.click();
        }
    };
    // 순서대로 정렬된 배너 이미지
    const sortedBanners = [...bannerImages].sort((a, b) => a.order - b.order);
    return (_jsxs("div", { className: styles.bannerContainer, onMouseEnter: () => setIsHovered(true), onMouseLeave: () => setIsHovered(false), onClick: handleClick, children: [bannerImages.length > 0 ? (_jsxs(_Fragment, { children: [_jsx(Swiper, { modules: [Autoplay, Pagination, Navigation], spaceBetween: 0, slidesPerView: 1, autoplay: carouselSettings.autoplay
                            ? {
                                delay: carouselSettings.delay,
                                disableOnInteraction: false,
                            }
                            : false, speed: carouselSettings.speed, pagination: false, navigation: sortedBanners.length > 1, loop: sortedBanners.length > 1, className: styles.swiper, children: sortedBanners.map((banner) => (_jsx(SwiperSlide, { children: _jsxs("div", { className: styles.banner, style: { backgroundImage: `url(${banner.image})` }, children: [_jsx("div", { className: styles.overlay }), isHovered && (_jsxs("div", { className: styles.slideControls, children: [_jsx("button", { className: styles.cropButton, onClick: (e) => handleCropImage(e, banner.id), title: "\uC774\uBBF8\uC9C0 \uC790\uB974\uAE30", children: _jsx(MdCrop, {}) }), _jsx("button", { className: styles.removeButton, onClick: (e) => handleRemoveImage(e, banner.id), title: "\uC774\uBBF8\uC9C0 \uC81C\uAC70", children: _jsx(MdClose, {}) })] }))] }) }, banner.id))) }), isHovered && bannerImages.length < MAX_BANNERS && (_jsx("div", { className: styles.globalControls, children: _jsxs("button", { className: styles.addButton, onClick: handleAddMore, title: "\uBC30\uB108 \uCD94\uAC00", children: [_jsx(MdPhoto, {}), "\uBC30\uB108 \uCD94\uAC00 (", bannerImages.length, "/", MAX_BANNERS, ")"] }) }))] })) : (_jsxs("div", { className: styles.uploadPrompt, children: [_jsx("div", { className: styles.uploadIcon }), _jsx("div", { className: styles.uploadText, children: "\uD074\uB9AD\uD558\uC5EC \uBC30\uB108 \uC774\uBBF8\uC9C0\uB97C \uCD94\uAC00" }), _jsxs("div", { className: styles.uploadHint, children: ["\uCD5C\uB300 ", MAX_BANNERS, "\uAC1C\uAE4C\uC9C0 \uCD94\uAC00 \uAC00\uB2A5 \u00B7 \uAD8C\uC7A5 \uD06C\uAE30: 1200 x 200px"] })] })), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleImageUpload, style: { display: "none" } }), showCropModal && tempImage && (_jsx(BannerCropModal, { imageSrc: tempImage, onCropComplete: handleCropComplete, onClose: handleCropCancel }))] }));
};
export default CarouselBanner;
