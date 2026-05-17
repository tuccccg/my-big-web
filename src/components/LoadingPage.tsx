interface LoadingPageProps {
  progress: number;
  loadingText: string;
  loadingSub: string;
}

export function LoadingPage({
  progress,
  loadingText,
  loadingSub
}: LoadingPageProps) {
  const safeProgress = Math.max(0, Math.min(100, progress));

  return (
    <div className="page active" id="page-loading">
      <div className="loading-page">
        <div className="loading-content">
          <div className="loading-spinner" />
          <h2 className="loading-text" id="loading-text">
            {loadingText}
          </h2>
          <p className="loading-sub" id="loading-sub">
            {loadingSub}
          </p>
          <div className="loading-progress">
            <div
              className="loading-progress-bar"
              id="loading-bar"
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
