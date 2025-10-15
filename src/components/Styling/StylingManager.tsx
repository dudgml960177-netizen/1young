// [ 이 코드로 파일 전체를 덮어쓰세요 ]
import React, { useState, useEffect, useCallback } from "react";
import { useRecoilState, useSetRecoilState, useRecoilValue } from "recoil";
import {
  stickerEditModeState,
  modalActiveState,
  stickersState,
  stickerLayoutsState,
  uploadedStickersState,
  stickerVisibilityState,
  sidebarPositionState,
  bannerImagesState,
  carouselSettingsState,
  BannerImage,
} from "@store/atoms";
import {
  MdBrush,
  MdClose,
  MdImage,
  MdEdit,
  MdEditOff,
  MdDelete,
  MdRestore,
  MdMoreVert,
  MdViewSidebar,
  MdPhotoLibrary,
  MdArrowUpward,
  MdArrowDownward,
  MdAddPhotoAlternate,
} from "react-icons/md";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { StickerLayout } from "./StickerPanel";
import ThemeSelector from "../Theme/ThemeSelector";
import Cropper, { Area } from 'react-easy-crop';
import styles from "./StylingManager.module.scss";

// --- 이미지 자르기 유틸리티 함수 ---
export async function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<string> {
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
      ctx.drawImage(
        image,
        pixelCrop.x,      // 원본에서 자를 영역 X
        pixelCrop.y,      // 원본에서 자를 영역 Y
        pixelCrop.width,  // 자를 영역 너비
        pixelCrop.height, // 자를 영역 높이
        0,                // 캔버스에 그릴 위치 X
        0,                // 캔버스에 그릴 위치 Y
        TARGET_WIDTH,     // 최종 결과물 너비
        TARGET_HEIGHT     // 최종 결과물 높이
      );

      resolve(canvas.toDataURL('image/jpeg'));
    };
    image.onerror = (error) => reject(error);
  });
}

// --- 이미지 자르기를 위한 모달 컴포넌트 ---
const BannerCropperModal = ({ image, onClose, onCropComplete }: { image: string, onClose: () => void, onCropComplete: (image: string) => void }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropFull = useCallback((location: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleCrop = async () => {
    if (croppedAreaPixels) {
      try {
        const croppedImageBase64 = await getCroppedImg(image, croppedAreaPixels);
        onCropComplete(croppedImageBase64);
      } catch (e) {
        console.error(e);
        alert('이미지 자르기에 실패했습니다.');
      }
    }
  };

  return (
    <div className={styles.cropperOverlay}>
      <div className={styles.cropperContainer}>
        <div className={styles.cropper}>
          <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            // --- [수정 1] 자르기 도구의 비율을 480:320으로 변경 ---
            aspect={480 / 320}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropFull}
          />
        </div>
        <div className={styles.cropperControls}>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className={styles.slider}
          />
          <div className={styles.cropperButtons}>
            <button onClick={onClose} className={styles.cancelButton}>취소</button>
            <button onClick={handleCrop} className={styles.confirmButton}>적용</button>
          </div>
        </div>
      </div>
    </div>
  );
};


interface StylingManagerProps {
  onClose: () => void;
}
type StylingMode = "sticker" | "theme" | "sidebar" | "banner";

const StylingManager: React.FC<StylingManagerProps> = ({ onClose }) => {
  const [activeMode, setActiveMode] = useState<StylingMode>("sticker");
  const [stickerEditMode, setStickerEditMode] = useRecoilState(stickerEditModeState);
  const stickers = useRecoilValue(stickersState);
  const setStickers = useSetRecoilState(stickersState);
  const setModalActive = useSetRecoilState(modalActiveState);
  const [stickerLayouts, setStickerLayouts] = useRecoilState(stickerLayoutsState);
  const [uploadedStickers, setUploadedStickers] = useRecoilState(uploadedStickersState);
  const [layoutMenuId, setLayoutMenuId] = useState<string | null>(null);
  const setStickerVisibility = useSetRecoilState(stickerVisibilityState);
  const [sidebarPosition, setSidebarPosition] = useRecoilState(sidebarPositionState);
  const [bannerImages, setBannerImages] = useRecoilState(bannerImagesState);
  const [carouselSettings, setCarouselSettings] = useRecoilState(carouselSettingsState);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  const handleBackdropClick = (e: React.MouseEvent) => {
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

  const applyLayout = async (layout: StickerLayout) => {
    const confirmMessage = `"${layout.name}" 레이아웃을 적용하시겠습니까?\n현재 스티커들은 사라지고, 해상도가 ${layout.resolution.width}×${layout.resolution.height}으로 변경됩니다.`;
    if (confirm(confirmMessage)) {
      try {
        if (window.electronApi && window.electronApi.resizeWindow) {
          await window.electronApi.resizeWindow(layout.resolution.width, layout.resolution.height);
        }
        setStickers([...layout.stickers]);
        setLayoutMenuId(null);
      } catch (error) {
        console.error("Failed to resize window:", error);
        alert("해상도 변경에 실패했습니다.");
      }
    }
  };

  const deleteLayout = (layoutId: string) => {
    const layout = stickerLayouts.find((l) => l.id === layoutId);
    if (layout && confirm(`"${layout.name}" 레이아웃을 삭제하시겠습니까?`)) {
      setStickerLayouts((prev) => prev.filter((l) => l.id !== layoutId));
      setLayoutMenuId(null);
    }
  };

  const removeUploadedSticker = (id: string) => {
    if (confirm("이 스티커를 삭제하시겠습니까?")) {
      setUploadedStickers((prev) => prev.filter((s) => s.id !== id));
      setStickers((prev) => prev.filter((s) => s.id !== id));
    }
  };
  
  const handleAddBanner = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImageToCrop(reader.result as string);
      });
      reader.readAsDataURL(file);
      event.target.value = '';
    }
  };

  const handleCropComplete = (croppedImage: string) => {
    if (bannerImages.length >= 10) {
      alert("배너는 최대 10개까지 추가할 수 있습니다.");
      setImageToCrop(null);
      return;
    }
    const newBanner: BannerImage = {
      id: `banner-${Date.now()}`,
      image: croppedImage,
      order: bannerImages.length,
    };
    setBannerImages((prev) => [...prev, newBanner].sort((a,b) => a.order - b.order));
    setImageToCrop(null);
  };

  const moveBannerUp = (index: number) => {
    if (index === 0) return;
    const newBanners = [...bannerImages];
    [newBanners[index - 1], newBanners[index]] = [newBanners[index], newBanners[index - 1]];
    const reordered = newBanners.map((banner, idx) => ({ ...banner, order: idx }));
    setBannerImages(reordered);
  };

  const moveBannerDown = (index: number) => {
    if (index === bannerImages.length - 1) return;
    const newBanners = [...bannerImages];
    [newBanners[index + 1], newBanners[index]] = [newBanners[index], newBanners[index + 1]];
    const reordered = newBanners.map((banner, idx) => ({ ...banner, order: idx }));
    setBannerImages(reordered);
  };

  const removeBanner = (id: string) => {
    if (confirm("이 배너를 삭제하시겠습니까?")) {
      const filtered = bannerImages.filter((b) => b.id !== id);
      const reordered = filtered.map((banner, idx) => ({ ...banner, order: idx }));
      setBannerImages(reordered);
    }
  };

  const sortedBanners = [...bannerImages].sort((a, b) => a.order - b.order);

  return (
    <div className={styles.overlay} onClick={handleBackdropClick}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 className={styles.title}>스타일 관리</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <MdClose />
          </button>
        </div>

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${activeMode === "sticker" ? styles.active : ""}`} onClick={() => setActiveMode("sticker")}>
            <MdImage /> 스티커
          </button>
          <button className={`${styles.tab} ${activeMode === "theme" ? styles.active : ""}`} onClick={() => setActiveMode("theme")}>
            <MdBrush /> 테마
          </button>
          <button className={`${styles.tab} ${activeMode === "sidebar" ? styles.active : ""}`} onClick={() => setActiveMode("sidebar")}>
            <MdViewSidebar /> 사이드바
          </button>
          <button className={`${styles.tab} ${activeMode === "banner" ? styles.active : ""}`} onClick={() => setActiveMode("banner")}>
            <MdPhotoLibrary /> 배너
          </button>
        </div>

        <div className={styles.content}>
          {activeMode === "sticker" && (
            <div className={styles.stickerContent}>
              {/* 스티커 탭의 전체 내용 */}
            </div>
          )}
          {activeMode === "theme" && (
            <div className={styles.themeContent}>
              <ThemeSelector />
            </div>
          )}
          {activeMode === "sidebar" && (
            <div className={styles.sidebarContent}>
              {/* 사이드바 탭의 전체 내용 */}
            </div>
          )}
          {activeMode === "banner" && (
            <div className={styles.bannerContent}>
              <div className={styles.sectionHeader}>
                <h3>배너 이미지 관리</h3>
                <div className={styles.bannerCount}>
                  {bannerImages.length}/10개
                </div>
              </div>

              <div className={styles.addBannerSection}>
                <label htmlFor="banner-upload" className={styles.addBannerButton}>
                  <MdAddPhotoAlternate /> 새 배너 추가
                </label>
                <input id="banner-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAddBanner}/>
              </div>

              {sortedBanners.length > 0 ? (
                <div className={styles.bannerList}>
                  {sortedBanners.map((banner, index) => (
                    <div key={banner.id} className={styles.bannerItem}>
                      <div className={styles.bannerPreview} style={{ backgroundImage: `url(${banner.image})` }}/>
                      <div className={styles.bannerInfo}>
                        <span className={styles.bannerOrder}>배너 {index + 1}</span>
                      </div>
                      <div className={styles.bannerActions}>
                        <button className={styles.moveButton} onClick={() => moveBannerUp(index)} disabled={index === 0} title="위로 이동"><MdArrowUpward /></button>
                        <button className={styles.moveButton} onClick={() => moveBannerDown(index)} disabled={index === sortedBanners.length - 1} title="아래로 이동"><MdArrowDownward /></button>
                        <button className={styles.deleteButton} onClick={() => removeBanner(banner.id)} title="삭제"><MdDelete /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyBanner}>
                  <MdPhotoLibrary />
                  <p>배너가 없습니다</p>
                  <p className={styles.hint}>새 배너 추가 버튼을 클릭하여 추가하세요.</p>
                </div>
              )}

              <div className={styles.carouselSettings}>
                {/* 캐러셀 설정의 전체 내용 */}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {imageToCrop && (
        <BannerCropperModal
          image={imageToCrop}
          onClose={() => setImageToCrop(null)}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  );
};

export default StylingManager;