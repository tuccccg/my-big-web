"use client";

import { useEffect, useMemo, useState } from "react";
import { useStoryStore } from "@/stores/useStoryStore";

interface GraphCompareViewProps {
  onRestart: () => void;
}

type ChoiceKind = "historical" | "if";

interface SavedStoryProgress {
  storyKey: string;
  currentNodeId: string;
  currentIndex: number;
  path: Array<{
    order: number;
    choice: ChoiceKind;
    text: string;
    selectedAt: string;
  }>;
  mode: string;
  consequenceText?: string;
  ifEndingText?: string;
}

const storageKey = "zhiju-story-progress-v2";
const fallbackHistoricalAppraisal =
  "你的假设路径展现出对风险的敏锐感知，也提醒我们必须回到时代条件之中审视可能性。平行想象的意义，不在于轻慢正史，而在于让我们更清醒地理解真实历史的重量。";

function loadSavedProgress() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as SavedStoryProgress) : null;
  } catch {
    return null;
  }
}

function formatUserPath(progress: SavedStoryProgress | null) {
  if (!progress?.path.length) {
    return "用户尚未留下选择路径。";
  }

  return progress.path
    .map(
      (item) =>
        `第${item.order}章：${item.choice === "historical" ? "历史线" : "IF线"} - ${item.text}`
    )
    .join("\n");
}

export function GraphCompareView({ onRestart }: GraphCompareViewProps) {
  const story = useStoryStore((state) => state.story);
  const extractedStoryData = useStoryStore((state) => state.extractedStoryData);
  const resetStory = useStoryStore((state) => state.resetStory);
  const [savedProgress, setSavedProgress] = useState<SavedStoryProgress | null>(null);
  const [historicalAppraisal, setHistoricalAppraisal] =
    useState("史学评注家正在整理路径...");
  const [visibleHistoricalAppraisal, setVisibleHistoricalAppraisal] = useState("");

  const keyNodes = useMemo(
    () => extractedStoryData?.key_nodes ?? [],
    [extractedStoryData]
  );
  const userPathText = useMemo(() => formatUserPath(savedProgress), [savedProgress]);
  const realPathText = useMemo(
    () =>
      keyNodes.length
        ? keyNodes
            .map((node) => `第${node.order}章：${node.real_consequence}`)
            .join("\n")
        : "正史轨迹暂未生成。",
    [keyNodes]
  );

  useEffect(() => {
    setSavedProgress(loadSavedProgress());
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchHistoricalAppraisal() {
      try {
        const response = await fetch("/api/historical-appraisal", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            userPath: userPathText,
            realPath: realPathText
          })
        });

        if (!response.ok) {
          throw new Error("Historical appraisal request failed");
        }

        const payload = (await response.json()) as {
          historicalAppraisal?: string;
        };
        if (isMounted) {
          setHistoricalAppraisal(
            payload.historicalAppraisal ?? fallbackHistoricalAppraisal
          );
        }
      } catch {
        if (isMounted) {
          setHistoricalAppraisal(fallbackHistoricalAppraisal);
        }
      }
    }

    fetchHistoricalAppraisal();

    return () => {
      isMounted = false;
    };
  }, [realPathText, userPathText]);

  useEffect(() => {
    let index = 0;
    setVisibleHistoricalAppraisal("");

    const timer = window.setInterval(() => {
      index += 1;
      setVisibleHistoricalAppraisal(historicalAppraisal.slice(0, index));

      if (index >= historicalAppraisal.length) {
        window.clearInterval(timer);
      }
    }, 34);

    return () => window.clearInterval(timer);
  }, [historicalAppraisal]);

  const handleRestart = () => {
    window.localStorage.removeItem(storageKey);
    resetStory();
    onRestart();
  };

  return (
    <section className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-amber-300">结局对照与史学路径评测模块</p>
          <h2 className="mt-1 text-3xl font-semibold text-amber-50">
            {story.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="rounded-md border border-amber-200/30 px-4 py-2 text-sm font-medium text-amber-50 transition hover:bg-white/10"
        >
          重新体验
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <article className="parchment-panel min-h-[430px] p-6">
          <div className="mb-5 border-b border-red-900/20 pb-4">
            <p className="text-sm font-semibold text-red-800">你的异闻录</p>
            <h3 className="mt-1 text-2xl font-semibold text-stone-950">
              偏离史书的选择路径
            </h3>
          </div>
          <div className="space-y-4">
            {savedProgress?.path.length ? (
              savedProgress.path.map((item) => (
                <div
                  key={`${item.order}-${item.selectedAt}`}
                  className="rounded-md border border-amber-900/20 bg-amber-50/60 p-4"
                >
                  <p className="text-xs font-semibold text-stone-600">
                    第 {item.order} 章 · {item.choice === "historical" ? "历史线" : "IF线"}
                  </p>
                  <p className="mt-2 text-base leading-7 text-stone-950">{item.text}</p>
                </div>
              ))
            ) : (
              <p className="text-base leading-7 text-stone-700">
                暂无异闻记录。先完成一次选择，史官才有东西可写。
              </p>
            )}
            {savedProgress?.ifEndingText && (
              <div className="rounded-md bg-stone-950 p-4 text-amber-50">
                <p className="text-xs font-semibold text-blue-300">IF 结局</p>
                <p className="mt-2 leading-7">{savedProgress.ifEndingText}</p>
              </div>
            )}
          </div>
        </article>

        <article className="parchment-panel min-h-[430px] p-6">
          <div className="mb-5 border-b border-stone-900/20 pb-4">
            <p className="text-sm font-semibold text-stone-800">正史实录</p>
            <h3 className="mt-1 text-2xl font-semibold text-stone-950">
              真实历史轨迹
            </h3>
          </div>
          <div className="space-y-4">
            {keyNodes.length ? (
              keyNodes.map((node) => (
                <div
                  key={node.order}
                  className="rounded-md border border-amber-900/20 bg-amber-50/60 p-4"
                >
                  <p className="text-xs font-semibold text-stone-600">
                    第 {node.order} 章 · 历史选择
                  </p>
                  <p className="mt-2 text-sm leading-6 text-stone-700">
                    {node.historical_choice}
                  </p>
                  <p className="mt-3 text-base leading-7 text-stone-950">
                    {node.real_consequence}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-base leading-7 text-stone-700">
                正史节点暂未生成，当前展示需要先完成 AI 传记解析。
              </p>
            )}
          </div>
        </article>
      </div>

      <section className="parchment-panel mt-6 p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <div className="mx-auto flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-stone-950 bg-gradient-to-b from-amber-100 to-red-200 shadow-xl md:mx-0">
            <div className="relative h-16 w-16 rounded-full bg-stone-950">
              <div className="absolute left-3 top-5 h-2 w-2 rounded-full bg-amber-100" />
              <div className="absolute right-3 top-5 h-2 w-2 rounded-full bg-amber-100" />
              <div className="absolute bottom-4 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-red-400" />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">史学路径评测</p>
            <p className="mt-3 min-h-28 text-xl font-semibold leading-9 text-stone-950">
              {visibleHistoricalAppraisal}
              <span className="ml-1 animate-pulse text-red-900">|</span>
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}
