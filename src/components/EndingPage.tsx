"use client";

import type { TrajectoryEvent } from "@/types/story";

interface EndingPageProps {
  characterName?: string | null;
  title?: string | null;
  subtitle?: string | null;
  story?: string | null;
  pathSimulation?: string | null;
  pathAppraisal?: string | null;
  historicalRecord?: string | null;
  historicalInsight?: string | null;
  allowOpinionReview?: boolean;
  userOpinion?: string;
  opinionAppraisal?: string | null;
  isOpinionAppraising?: boolean;
  onUserOpinionChange?: (value: string) => void;
  onSubmitOpinion?: () => void;
  realTrajectory?: TrajectoryEvent[] | null;
  isHistoricalRecordFavorite?: boolean;
  onSaveHistoricalRecord?: () => void;
  onRestart: () => void;
  onGoHome: () => void;
  onShowGraph: () => void;
}

function formatTrajectory(realTrajectory?: TrajectoryEvent[] | null) {
  const safeTrajectory = Array.isArray(realTrajectory)
    ? realTrajectory.filter(Boolean)
    : [];

  if (!safeTrajectory.length) {
    return "";
  }

  return safeTrajectory
    .map((item) => `${item.year}：${item.event}。${item.result}`)
    .join("\n");
}

export function EndingPage({
  characterName = "历史人物",
  title = "命运终章",
  subtitle = "你完成了这段历史旅程",
  story = "",
  pathSimulation = "",
  pathAppraisal = "",
  historicalRecord = "",
  historicalInsight = "",
  allowOpinionReview = false,
  userOpinion = "",
  opinionAppraisal = "",
  isOpinionAppraising = false,
  onUserOpinionChange,
  onSubmitOpinion,
  realTrajectory,
  isHistoricalRecordFavorite = false,
  onSaveHistoricalRecord,
  onRestart,
  onGoHome,
  onShowGraph
}: EndingPageProps) {
  const safeCharacterName = characterName?.trim() || "历史人物";
  const safeTitle = title?.trim() || "命运终章";
  const safeSubtitle = subtitle?.trim() || "你完成了这段历史旅程";
  const safeStory = story?.trim() || "你的故事正在整理中。";
  const safePathSimulation = pathSimulation?.trim() || safeStory;
  const safePathAppraisal =
    pathAppraisal?.trim() ||
    "AI 路径评价正在整理：这条路径的价值，在于让你看见个人选择如何与时代条件互相牵动。";
  const trajectoryText = formatTrajectory(realTrajectory);
  const safeHistoricalRecord =
    historicalRecord?.trim() || trajectoryText || "正史轨迹暂未生成。";
  const safeHistoricalInsight =
    historicalInsight?.trim() ||
    "AI 心境与智慧剖析正在整理：人物的选择从来不只来自性格，也来自资源、地理、人心和制度压力共同形成的边界。";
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
          <h3 className="ending-card-title">IF path 模拟 + AI 路径评价</h3>
          <p className="ending-kicker">{safeCharacterName}</p>
          <p className="ending-text" id="ending-story">
            {safeStory}
          </p>
          <div className="mt-6 border-t border-stone-900/10 pt-5">
            <p className="ending-kicker">路径回放</p>
            <p className="ending-text">{safePathSimulation}</p>
          </div>
          <div className="mt-5 border-t border-stone-900/10 pt-5">
            <p className="ending-kicker">AI 评价</p>
            <p className="ending-text">{safePathAppraisal}</p>
          </div>
        </div>

        <div className="ending-card">
          <div className="ending-card-heading">
            <h3 className="ending-card-title">正史实录 + AI 人物心境与智慧剖析</h3>
            <button
              className={`story-favorite-btn ${isHistoricalRecordFavorite ? "active" : ""}`}
              disabled={!onSaveHistoricalRecord}
              title={isHistoricalRecordFavorite ? "已收藏到个人收藏" : "收藏这段历史背景"}
              type="button"
              onClick={onSaveHistoricalRecord}
            >
              {isHistoricalRecordFavorite ? "已收藏" : "收藏背景"}
            </button>
          </div>
          <p className="ending-kicker">正史实录</p>
          <p className="ending-text">{safeHistoricalRecord}</p>
          <div className="mt-5 border-t border-stone-900/10 pt-5">
            <p className="ending-kicker">心境与智慧</p>
            <p className="ending-text">{safeHistoricalInsight}</p>
          </div>
        </div>

        {allowOpinionReview && (
          <div className="ending-card">
            <h3 className="ending-card-title">结局畅聊对话框</h3>
            <textarea
              className="opinion-textarea"
              value={userOpinion}
              onChange={(event) => onUserOpinionChange?.(event.target.value)}
              placeholder="和 AI 聊聊这个结局：它合理吗？人物还有别的选择吗？你会怎样改写这一段？"
              rows={5}
            />
            <div className="opinion-actions">
              <button
                className="btn btn-primary opinion-submit"
                disabled={!canSubmitOpinion}
                type="button"
                onClick={onSubmitOpinion}
              >
                {isOpinionAppraising ? "回应中..." : "发送"}
              </button>
            </div>

            {(safeOpinionAppraisal || isOpinionAppraising) && (
              <div className="opinion-result">
                <h4 className="opinion-result-title">AI 回应</h4>
                <p className="opinion-result-text">
                  {safeOpinionAppraisal || "AI 正在整理回应..."}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="ending-actions">
          <button className="btn btn-secondary" type="button" onClick={onRestart}>
            重新体验
          </button>
          <button className="btn btn-secondary" type="button" onClick={onGoHome}>
            返回首页
          </button>
          <button className="btn btn-primary" type="button" onClick={onShowGraph}>
            查看知识图谱 →
          </button>
        </div>
      </div>
    </div>
  );
}
