"use client";

import { useEffect, useMemo, useState } from "react";
import { useStoryStore } from "@/stores/useStoryStore";
import type { ExtractedKeyNode } from "@/types/story";

interface SimulatorClientProps {
  onViewGraphCompare: () => void;
}

type ChoiceKind = "historical" | "if";
type StoryPageMode = "idle" | "historyResult" | "ifLoading" | "ifEnded";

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
  mode: StoryPageMode;
  consequenceText?: string;
  ifEndingText?: string;
}

const storageKey = "zhiju-story-progress-v2";

const fallbackNodes: ExtractedKeyNode[] = [
  {
    order: 1,
    context:
      "赤壁前夜，江北大营灯火摇晃。曹操面对不习水战的北方士卒、隐约蔓延的疫病，以及隔江严阵以待的孙刘联盟，必须决定是否继续压上全部兵力。",
    historical_choice: "采纳连环船之策，稳定军心后准备决战。",
    fictional_choice: "暂缓渡江，分散船阵并训练水军。",
    real_consequence: "连环船稳定了短期军心，却为后来的火攻埋下致命隐患。"
  },
  {
    order: 2,
    context:
      "东风骤起，江面传来敌船调动的消息。谋士提醒火攻风险，前线将领却认为敌军只是在虚张声势。",
    historical_choice: "维持连环船阵，判断敌军不敢正面来攻。",
    fictional_choice: "连夜拆索，命各船拉开距离戒备火攻。",
    real_consequence: "曹军未能及时调整，火势沿船阵蔓延，赤壁大败由此发生。"
  },
  {
    order: 3,
    context:
      "败势已成，北撤道路混乱。曹操必须在保存主力、安抚士气与重整北方秩序之间迅速取舍。",
    historical_choice: "率残部北撤，承认南征暂时失败。",
    fictional_choice: "留精锐断后，尝试在江陵重新组织反击。",
    real_consequence: "曹操退回北方，三国鼎立的格局逐渐成形。"
  }
];

function makeFallbackNodesFromMock(): ExtractedKeyNode[] {
  return fallbackNodes;
}

function loadSavedProgress(storyKey: string): SavedStoryProgress | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as SavedStoryProgress;
    return parsed.storyKey === storyKey ? parsed : null;
  } catch {
    return null;
  }
}

function saveProgress(progress: SavedStoryProgress) {
  window.localStorage.setItem(storageKey, JSON.stringify(progress));
}

export function SimulatorClient({ onViewGraphCompare }: SimulatorClientProps) {
  const story = useStoryStore((state) => state.story);
  const extractedStoryData = useStoryStore((state) => state.extractedStoryData);
  const resetStory = useStoryStore((state) => state.resetStory);
  const storyNodes = useMemo(
    () =>
      extractedStoryData?.key_nodes?.length
        ? extractedStoryData.key_nodes
        : makeFallbackNodesFromMock(),
    [extractedStoryData]
  );
  const characterName =
    extractedStoryData?.character_name || story.title.split("：")[1] || "历史人物";
  const storyKey = `${story.storyId}-${characterName}-${storyNodes.length}`;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState<StoryPageMode>("idle");
  const [path, setPath] = useState<SavedStoryProgress["path"]>([]);
  const [visibleContext, setVisibleContext] = useState("");
  const [consequenceText, setConsequenceText] = useState("");
  const [ifEndingText, setIfEndingText] = useState("");

  const currentNode = storyNodes[currentIndex] ?? storyNodes[0];
  const totalNodes = storyNodes.length;
  const progressPercent = ((currentIndex + 1) / totalNodes) * 100;

  useEffect(() => {
    const saved = loadSavedProgress(storyKey);

    if (saved) {
      setCurrentIndex(Math.min(saved.currentIndex, totalNodes - 1));
      setPath(saved.path);
      setMode(saved.mode);
      setConsequenceText(saved.consequenceText ?? "");
      setIfEndingText(saved.ifEndingText ?? "");
    }
  }, [storyKey, totalNodes]);

  useEffect(() => {
    let index = 0;
    setVisibleContext("");

    const timer = window.setInterval(() => {
      index += 1;
      setVisibleContext(currentNode.context.slice(0, index));

      if (index >= currentNode.context.length) {
        window.clearInterval(timer);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, [currentNode.context, currentNode.order]);

  const persist = (
    nextIndex: number,
    nextPath: SavedStoryProgress["path"],
    nextMode: StoryPageMode,
    consequence?: string,
    ifEnding?: string
  ) => {
    saveProgress({
      storyKey,
      currentNodeId: `node-${storyNodes[nextIndex]?.order ?? currentNode.order}`,
      currentIndex: nextIndex,
      path: nextPath,
      mode: nextMode,
      consequenceText: consequence,
      ifEndingText: ifEnding
    });
  };

  const handleHistoricalChoice = () => {
    if (mode !== "idle") {
      return;
    }

    const nextPath = [
      ...path,
      {
        order: currentNode.order,
        choice: "historical" as const,
        text: currentNode.historical_choice,
        selectedAt: new Date().toISOString()
      }
    ];

    setPath(nextPath);
    setConsequenceText(currentNode.real_consequence);
    setMode("historyResult");
    persist(currentIndex, nextPath, "historyResult", currentNode.real_consequence);
  };

  const handleIfChoice = async () => {
    if (mode !== "idle") {
      return;
    }

    const nextPath = [
      ...path,
      {
        order: currentNode.order,
        choice: "if" as const,
        text: currentNode.fictional_choice,
        selectedAt: new Date().toISOString()
      }
    ];

    setPath(nextPath);
    setMode("ifLoading");
    persist(currentIndex, nextPath, "ifLoading");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3000);

    try {
      const response = await fetch("/api/if-ending", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          character: characterName,
          context: currentNode.context,
          fictionalChoice: currentNode.fictional_choice
        })
      });
      const payload = (await response.json()) as { ending?: string };
      const ending =
        payload.ending ??
        "命运在此刻改写，史书没有记下这条支线，却留下一个足以改变格局的余波。";

      setIfEndingText(ending);
      setMode("ifEnded");
      persist(currentIndex, nextPath, "ifEnded", undefined, ending);
    } catch {
      const ending =
        "这一次选择让命运迅速偏离正史。他避开了原本的结局，却也踏入更难预料的局面，旧秩序被撕开一道缝，新的代价随之到来。";

      setIfEndingText(ending);
      setMode("ifEnded");
      persist(currentIndex, nextPath, "ifEnded", undefined, ending);
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const handleNextChapter = () => {
    const nextIndex = currentIndex + 1;

    if (nextIndex >= totalNodes) {
      setMode("ifEnded");
      setIfEndingText("你沿着历史线走完全部节点。命运没有被改写，却在一次次选择中显出它沉重的必然。");
      persist(currentIndex, path, "ifEnded", undefined, ifEndingText);
      return;
    }

    setCurrentIndex(nextIndex);
    setMode("idle");
    setConsequenceText("");
    setIfEndingText("");
    persist(nextIndex, path, "idle");
  };

  const handleRestart = () => {
    window.localStorage.removeItem(storageKey);
    resetStory();
    setCurrentIndex(0);
    setMode("idle");
    setPath([]);
    setConsequenceText("");
    setIfEndingText("");
  };

  return (
    <section className="parchment-panel mx-auto flex min-h-[760px] max-w-6xl flex-col p-5 md:p-8">
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between text-sm font-semibold text-stone-800">
          <span>
            节点 {currentIndex + 1}/{totalNodes}
          </span>
          <span>{characterName}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-amber-950/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-red-800 via-amber-600 to-blue-700 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center rounded-md border border-amber-900/20 bg-amber-50/45 p-6 shadow-inner md:p-10">
        <p className="max-w-4xl text-center text-2xl font-medium leading-[2.1] text-stone-950 md:text-3xl">
          {visibleContext}
          <span className="ml-1 animate-pulse text-red-900">|</span>
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <button
          type="button"
          disabled={mode !== "idle"}
          onClick={handleHistoricalChoice}
          className="min-h-36 rounded-lg border border-red-300/30 bg-red-900 px-6 py-6 text-left text-xl font-semibold leading-8 text-red-50 shadow-xl shadow-red-950/20 transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="mb-3 block text-sm font-medium text-red-200">历史线</span>
          {currentNode.historical_choice}
        </button>

        <button
          type="button"
          disabled={mode !== "idle"}
          onClick={handleIfChoice}
          className="min-h-36 rounded-lg border border-blue-300/30 bg-blue-900 px-6 py-6 text-left text-xl font-semibold leading-8 text-blue-50 shadow-xl shadow-blue-950/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="mb-3 block text-sm font-medium text-blue-200">IF 线</span>
          {currentNode.fictional_choice}
        </button>
      </div>

      {mode === "historyResult" && (
        <div className="mt-6 rounded-lg border border-amber-800/25 bg-amber-100/75 p-5 text-stone-950 shadow-lg">
          <p className="text-sm font-semibold text-red-800">真实后果</p>
          <p className="mt-2 text-lg leading-8">{consequenceText}</p>
          <button
            type="button"
            onClick={handleNextChapter}
            className="mt-4 rounded-md bg-stone-950 px-5 py-3 text-sm font-semibold text-amber-50 transition hover:bg-stone-800"
          >
            进入下一章
          </button>
        </div>
      )}

      {mode === "ifLoading" && (
        <div className="mt-6 rounded-lg border border-blue-800/25 bg-blue-100/80 p-5 text-blue-950 shadow-lg">
          <p className="text-lg font-semibold">正在生成 IF 魔改结局...</p>
          <p className="mt-2 text-sm">请求将在 3 秒内返回，超时会自动使用本地兜底结局。</p>
        </div>
      )}

      {mode === "ifEnded" && (
        <div className="mt-6 rounded-lg border border-stone-800/20 bg-stone-950 p-6 text-amber-50 shadow-xl">
          <p className="text-sm font-semibold text-blue-300">游戏结束 / 快速通关</p>
          <p className="mt-3 text-lg leading-8">{ifEndingText}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-md border border-amber-200/30 px-5 py-3 text-sm font-semibold text-amber-50 transition hover:bg-white/10"
            >
              重来
            </button>
            <button
              type="button"
              onClick={onViewGraphCompare}
              className="rounded-md bg-amber-400 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-300"
            >
              查看最终结局对照
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
