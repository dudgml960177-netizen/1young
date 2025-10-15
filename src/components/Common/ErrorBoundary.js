import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from 'react';
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
        };
    }
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            error,
        };
    }
    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
    render() {
        if (this.state.hasError) {
            return (_jsxs("div", { style: {
                    padding: '40px',
                    textAlign: 'center',
                    color: '#333',
                }, children: [_jsx("h1", { children: "\uC571 \uC2E4\uD589 \uC911 \uC624\uB958\uAC00 \uBC1C\uC0DD\uD588\uC2B5\uB2C8\uB2E4" }), _jsxs("details", { style: { marginTop: '20px', textAlign: 'left' }, children: [_jsx("summary", { style: { cursor: 'pointer', fontWeight: 'bold' }, children: "\uC5D0\uB7EC \uC0C1\uC138 \uC815\uBCF4" }), _jsxs("pre", { style: {
                                    marginTop: '10px',
                                    padding: '20px',
                                    background: '#f5f5f5',
                                    borderRadius: '8px',
                                    overflow: 'auto',
                                }, children: [this.state.error?.toString(), '\n\n', this.state.error?.stack] })] }), _jsx("button", { onClick: () => window.location.reload(), style: {
                            marginTop: '20px',
                            padding: '10px 20px',
                            background: '#4285f4',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                        }, children: "\uC0C8\uB85C\uACE0\uCE68" })] }));
        }
        return this.props.children;
    }
}
export default ErrorBoundary;
