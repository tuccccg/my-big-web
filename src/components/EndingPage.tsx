"use client";

import type { TrajectoryEvent } from "@/types/story";

interface EndingPageProps {
  characterName?: string | null;
  title?: string | null;
  subtitle?: string | null;
  story?: string | null;
  allowOpinionReview?: boolean;
  userOpinion?: string;
  opinionAppraisal?: string | null;
  isOpinionAppraising?: boolean;
  onUserOpinionChange?: (value: string) => void;
  onSubmitOpinion?: () => void;
  realTrajectory?: TrajectoryEvent[] | null;
  onRestart: () => void;
  onGoHome: () => void;
  onShowGraph: () => void;
}

export function EndingPage({
  characterName = "历史人物",
  title = "命运终章",
  subtitle = "你完成了这段历史旅程",
  story = "",
  allowOpinionReview = false,
  userOpinion = "",
  opinionAppraisal = "",
  isOpinionAppraising = false,
  onUserOpinionChange,
  onSubmitOpinion,
  onRestart,
  onShowGraph
}: EndingPageProps) {
  const safeCharacterName = characterName?.trim() || "历史人物";
  const safeTitle = title?.trim() || "命运终章";
  const safeSubtitle = subtitle?.trim() || "你完成了这段历史旅程";
  const safeStory = story?.trim() || "你的故事正在整理中。";
  const safeOpinionAppraisal = opinionAppraisal?.trim() ?? "";
  const canSubmitOpinion = userOpinion.trim().length > 0 && !isOpinionAppraising;

  return (
    <div className="ending-page page active" id="page-ending">
      <div className="ending-content">
        <div className="ending-badge">结局达成</div>
        <h1 className="ending-title" id="ending-title">
          {safeTitle}
        </h1>
        <p className="ending-subtitle">
          {safeSubtitle}
        </p>

        <div className="ending-card">
          <h3 className="ending-card-title">你的故事</h3>
          <p className="ending-kicker">{safeCharacterName}</p>
          <p className="ending-text" id="ending-story">
            {safeStory}
          </p>
        </div>

        {allowOpinionReview && (
          <div className="ending-card">
            <h3 className="ending-card-title">你的看法</h3>
            <textarea
              className="opinion-textarea"
              value={userOpinion}
              onChange={(event) => onUserOpinionChange?.(event.target.value)}
              placeholder="写下你对这个魔改结局的判断，例如它合理在哪里、又忽略了什么。"
              rows={5}
            />
            <div className="opinion-actions">
              <button
                className="btn btn-primary opinion-submit"
                disabled={!canSubmitOpinion}
                type="button"
                onClick={onSubmitOpinion}
              >
                {isOpinionAppraising ? "评价中..." : "提交评价"}
              </button>
            </div>

            {(safeOpinionAppraisal || isOpinionAppraising) && (
              <div className="opinion-result">
                <h4 className="opinion-result-title">DeepSeek 评价</h4>
                <p className="opinion-result-text">
                  {safeOpinionAppraisal || "DeepSeek 正在评价你的看法..."}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="ending-actions">
          <button className="btn btn-secondary" type="button" onClick={onRestart}>
            重新体验
          </button>
          <button className="btn btn-primary" type="button" onClick={onShowGraph}>
            查看知识图谱 →
          </button>
        </div>
      </div>
    </div>
  );
}
