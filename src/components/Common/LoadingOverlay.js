import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRecoilValue } from "recoil";
import { globalLoadingState } from "@store/atoms";
import styles from "./LoadingOverlay.module.scss";
const LoadingOverlay = () => {
    const isLoading = useRecoilValue(globalLoadingState);
    if (!isLoading)
        return null;
    return (_jsx("div", { className: styles.overlay, children: _jsxs("div", { className: styles.spinnerContainer, children: [_jsx("div", { className: styles.spinner }), _jsx("p", { className: styles.loadingText, children: "\uCC98\uB9AC \uC911..." })] }) }));
};
export default LoadingOverlay;
