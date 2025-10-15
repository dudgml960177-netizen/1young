import React, { useState, useEffect } from "react";
// ✅ 프로젝트 구조에 맞는 정확한 경로의 SCSS 파일을 import 합니다.
import styles from "./TitleBar.module.scss";

const TitleBar: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [platform, setPlatform] = useState<string | null>(null);

  useEffect(() => {
    // Electron의 preload 스크립트를 통해 플랫폼 정보를 가져옵니다.
    if (window.electronApi?.getPlatform) {
      window.electronApi.getPlatform().then(setPlatform);
    }

    // 1초마다 현재 시간을 업데이트하는 타이머를 설정합니다.
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // 컴포넌트가 사라질 때 타이머를 정리(clean-up)합니다.
    return () => clearInterval(timer);
  }, []);

  // 플랫폼 정보가 아직 로드되지 않았거나, Windows인 경우 타이틀바를 표시하지 않습니다.
  if (!platform || platform === 'win32') {
    return null;
  }
  
  // ✅ 모든 className을 SCSS 모듈 방식(styles.클래스명)으로 올바르게 적용합니다.
  return (
    <div className={styles.titleBar}>
      <div className={styles.dragRegion}>
        <div className={styles.appTitle}></div>
      </div>
      <div className={styles.controls}>
        <div className={styles.currentTime}>
          {currentTime.toLocaleString("ko-KR", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </div>
      </div>
    </div>
  );
};

export default TitleBar;

