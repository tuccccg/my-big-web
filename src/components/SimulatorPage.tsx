"use client";

import { useEffect, useState } from "react";
import type { KeyNode } from "@/types/story";

export interface SimulatorCharacter {
  name: string;
  title: string;
  avatar: string;
  desc: string;
  portraitUrl?: string | null;
}

export type SimulatorDecisionState = "idle" | "historical" | "fictional-loading";

interface SimulatorPageProps {
  character?: SimulatorCharacter | null;
  stepText: string;
  progress: number;
  chapter: string;
  currentNode?: KeyNode | null;
  decisionState: SimulatorDecisionState;
  isLastNode: boolean;
  onChooseHistorical: () => void;
  onChooseFictional: () => void;
  onContinue: () => void;
}

export function SimulatorPage({
  character,
  stepText,
  progress,
  chapter,
  currentNode,
  decisionState,
  onChooseHistorical,
  onChooseFictional,
  onContinue
}: SimulatorPageProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [typedStoryText, setTypedStoryText] = useState("");
  const safeCharacter = {
    name: character?.name?.trim() || "历史人物",
    title: character?.title?.trim() || "加载中",
    avatar: character?.avatar?.trim() || character?.name?.trim().slice(0, 1) || "史",
    desc: character?.desc?.trim() || "正在整理人物信息...",
    portraitUrl: character?.portraitUrl ?? null
  };
  const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : 0;
  const storyText = (currentNode?.context?.trim() ?? "")
    .split(/\r?\n/)
    .filter((line) => !/^\s*[\u2460\u2461]\s*/.test(line))
    .join("\n")
    .trim();
  const options = [
    {
      key: "historical",
      text: currentNode?.historical_choice?.trim() || "历史选项加载中...",
      onClick: onChooseHistorical,
      stateClass: decisionState === "historical" ? "correct" : ""
    },
    {
      key: "fictional",
      text: currentNode?.fictional_choice?.trim() || "假设选项加载中...",
      onClick: onChooseFictional,
      stateClass: decisionState === "fictional-loading" ? "wrong" : ""
    }
  ];
  const isLocked = decisionState !== "idle";
  const isTyping = Boolean(currentNode) && isMounted && typedStoryText.length < storyText.length;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    let currentIndex = 0;
    setTypedStoryText("");

    if (!storyText) {
      return;
    }

    const timer = window.setInterval(() => {
      currentIndex += 1;
      setTypedStoryText(storyText.slice(0, currentIndex));

      if (currentIndex >= storyText.length) {
        window.clearInterval(timer);
      }
    }, 25);

    return () => window.clearInterval(timer);
  }, [storyText, isMounted]);

  useEffect(() => {
    if (decisionState !== "historical" || isTyping) {
      return;
    }

    const timer = window.setTimeout(onContinue, 1000);
    return () => window.clearTimeout(timer);
  }, [decisionState, isTyping, onContinue]);

  if (!currentNode) {
    return (
      <div className="sim-page page active">
        <div className="empty-state">正在加载历史节点...</div>
      </div>
    );
  }

  return (
    <div className="sim-page page active" id="page-sim">
      <header className="sim-header">
        <div className="sim-title">历史人物模拟器</div>
        <div className="sim-progress">
          <span className="sim-progress-text" id="sim-step">
            {stepText}
          </span>
          <div className="sim-progress-bar">
            <div
              className="sim-progress-fill"
              id="sim-progress-fill"
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        </div>
      </header>

      <main className="sim-main">
        <aside className="sim-sidebar">
          <div className="character-portrait" id="character-portrait">
            {safeCharacter.portraitUrl ? (
              <img className="character-portrait-img" src={safeCharacter.portraitUrl} alt={safeCharacter.name} />
            ) : (
              safeCharacter.avatar
            )}
          </div>
          <div className="character-info">
            <h2 className="character-name" id="character-name">
              {safeCharacter.name}
            </h2>
            <p className="character-title" id="character-title">
              {safeCharacter.title}
            </p>
            <p className="character-desc" id="character-desc">
              {safeCharacter.desc}
            </p>
          </div>
        </aside>

        <div className="sim-content">
          <div className="story-card">
            <div className="story-chapter" id="story-chapter">
              {chapter}
            </div>
            <div className="story-text" id="story-text">
              {isMounted ? typedStoryText : ""}
              {isTyping && <span className="typing-cursor" />}
            </div>
          </div>

          <div className="options-list" id="options-list">
            {!isTyping &&
              options.map((option, index) => (
                <button
                  className={`option-btn ${option.stateClass} ${isLocked ? "disabled" : ""}`}
                  disabled={isLocked}
                  key={option.key}
                  type="button"
                  onClick={option.onClick}
                >
                  <span className="option-num">{index + 1}</span>
                  {option.text}
                </button>
              ))}
          </div>
        </div>
      </main>
    </div>
  );
}
