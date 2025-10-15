import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from 'react';
import ReactDOM from 'react-dom';
import Cropper from 'react-easy-crop';
import { MdCheck, MdClose } from 'react-icons/md';
import styles from './BannerCropModal.module.scss';
const createImage = (url) => new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', error => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
});
const getCroppedImg = async (imageSrc, pixelCrop) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('No 2d context');
    }
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (!blob) {
                reject(new Error('Canvas is empty'));
                return;
            }
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                resolve(reader.result);
            };
        }, 'image/jpeg');
    });
};
const BannerCropModal = ({ imageSrc, onCropComplete, onClose }) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    // ESC 키로 닫기
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);
    const onCropAreaChange = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);
    const handleCropComplete = async () => {
        if (croppedAreaPixels) {
            try {
                const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
                onCropComplete(croppedImage);
            }
            catch (e) {
                console.error(e);
            }
        }
    };
    const modalContent = (_jsx("div", { className: styles.modalOverlay, onClick: onClose, children: _jsxs("div", { className: styles.modalContent, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: styles.header, children: [_jsx("h2", { children: "\uBC30\uB108 \uC601\uC5ED \uC120\uD0DD" }), _jsx("p", { children: "\uBC30\uB108\uC5D0 \uD45C\uC2DC\uB420 \uC601\uC5ED\uC744 \uC120\uD0DD\uD558\uC138\uC694" })] }), _jsx("div", { className: styles.cropperContainer, children: _jsx(Cropper, { image: imageSrc, crop: crop, zoom: zoom, aspect: 6, onCropChange: setCrop, onCropComplete: onCropAreaChange, onZoomChange: setZoom, restrictPosition: true, style: {
                            containerStyle: {
                                background: '#f0f0f0',
                            },
                        } }) }), _jsx("div", { className: styles.controls, children: _jsxs("div", { className: styles.zoomControl, children: [_jsx("label", { children: "\uD655\uB300/\uCD95\uC18C" }), _jsx("input", { type: "range", value: zoom, min: 1, max: 3, step: 0.1, onChange: (e) => setZoom(Number(e.target.value)), className: styles.zoomSlider })] }) }), _jsxs("div", { className: styles.actions, children: [_jsxs("button", { className: styles.cancelButton, onClick: onClose, children: [_jsx(MdClose, {}), "\uCDE8\uC18C"] }), _jsxs("button", { className: styles.confirmButton, onClick: handleCropComplete, children: [_jsx(MdCheck, {}), "\uC801\uC6A9"] })] })] }) }));
    // React Portal을 사용하여 body에 직접 렌더링
    return ReactDOM.createPortal(modalContent, document.body);
};
export default BannerCropModal;
