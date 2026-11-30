import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra lỗi không mong muốn.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('MQ Perfume ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Hệ thống đang gặp sự cố kết nối hoặc quyền truy cập. Vui lòng tải lại trang.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMsg = 'Tài khoản hiện tại không đủ quyền thực hiện thao tác này.';
      }
      return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#1F241D] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#F3EFE6] border border-[#E8E1D3] rounded-2xl p-8 text-center">
            <p className="text-xs tracking-widest uppercase text-[#5E6E52] mb-2">MQ Perfume</p>
            <h1 className="font-display text-3xl font-semibold mb-3">Không thể tải nội dung</h1>
            <p className="text-sm text-[#555D51] mb-6 leading-relaxed">{friendlyMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#3D4A35] text-[#FAF8F3] text-sm font-medium rounded-lg hover:bg-[#303B2A] transition-colors"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
