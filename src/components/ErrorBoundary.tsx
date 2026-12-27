import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught UI error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] dark:bg-[#121212] text-[#1A1F2C] dark:text-[#F4F1EA] p-6 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="text-2xl font-bold font-heading">حدث خطأ غير متوقع</h1>
            <p className="text-sm text-[#4A4E59] dark:text-[#C8C4BA] leading-relaxed">
              نعتذر عن هذا الانقطاع المؤقت. يمكنك إعادة تحميل الصفحة للعودة إلى القراءة بسلاسة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
