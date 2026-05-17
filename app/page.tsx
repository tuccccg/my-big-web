"use client";

import { useEffect, useMemo, useRef, useState, startTransition } from "react";
import { EndingPage } from "@/components/EndingPage";
import { GraphPage } from "@/components/GraphPage";
import { HomePage, type DemoStoryKey } from "@/components/HomePage";
import { LoadingPage } from "@/components/LoadingPage";
import {
  SimulatorPage,
  type SimulatorCharacter,
  type SimulatorDecisionState
} from "@/components/SimulatorPage";
import { ToastViewport } from "@/components/ToastViewport";
import { matchStoryFixture } from "@/data/storyFixtures";
import { useStoryStore } from "@/stores/useStoryStore";
import { useToastStore } from "@/stores/useToastStore";
import type { ExtractedKeyNode, ExtractedStoryData, StoryPathRecord } from "@/types/story";

const loadingStages = [
  { progress: 14, text: "正在解析视频内容...", sub: "识别输入来源" },
  { progress: 32, text: "正在提取字幕...", sub: "清洗文本结构" },
  { progress: 58, text: "正在分析人物...", sub: "抽取关键抉择" },
  { progress: 78, text: "正在生成故事...", sub: "组织互动节点" },
  { progress: 94, text: "准备进入模拟器...", sub: "写入状态与角色信息" }
];

const fallbackOpinionAppraisal =
  "优点：你的看法能抓住魔改结局中的关键转折，愿意从人物处境和时代压力两方面理解选择。\n缺点：论证还可以更具体一些，例如补充资源、地理、人心或制度条件，避免把历史变化简化成单个人的一念之间。\n综合评价：这是一种有历史想象力的判断，若能继续把个人选择放回时代结构中，会更有说服力。";

function buildSimulatorCharacter(data: ExtractedStoryData | null): SimulatorCharacter {
  const keyNodes = getSafeKeyNodes(data);

  return {
    name: data?.character_name?.trim() || "历史人物",
    title: data?.era?.trim() || "时代未定",
    avatar: data?.character_name?.trim()?.slice(0, 1) || "史",
    desc:
      keyNodes?.[0]?.context?.trim() ||
      "AI 剧本已生成，你将沿着历史与假设线之间的裂缝做出自己的判断。"
  };
}

function buildUserPathSummary(path: StoryPathRecord[]) {
  const safePath = Array.isArray(path) ? path.filter(Boolean) : [];

  if (!safePath.length) {
    return "你尚未留下任何抉择记录。";
  }

  return safePath
    .map(
      (item, index) =>
        `第${index + 1}步，在第${item?.order ?? index + 1}章里你选择了${item?.choiceType === "historical" ? "历史线" : "IF线"}：${item?.choice ?? "未记录选项"}`
    )
    .join("；");
}

function buildRealPathSummary(nodes: ExtractedKeyNode[]) {
  const safeNodes = Array.isArray(nodes) ? nodes.filter(Boolean) : [];

  if (!safeNodes.length) {
    return "正史轨迹暂未生成。";
  }

  return safeNodes
    .map((node, index) => `第${node?.order ?? index + 1}章：${node?.real_consequence ?? "正史结果暂未生成"}`)
    .join("；");
}

function getSafeKeyNodes(data?: ExtractedStoryData | null) {
  return Array.isArray(data?.key_nodes) ? data.key_nodes.filter(Boolean) : [];
}

async function readStreamingText(response: Response) {
  if (!response.body) {
    return response.text();
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = "";

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    result += decoder.decode(value, { stream: true });
  }

  result += decoder.decode();
  return result.trim();
}

export default function Page() {
  const activePage = useStoryStore((state) => state.activePage);
  const setActivePage = useStoryStore((state) => state.setActivePage);
  const story = useStoryStore((state) => state.story);
  const characters = useStoryStore((state) => state.characters);
  const graphData = useStoryStore((state) => state.graphData);
  const extractedStoryData = useStoryStore((state) => state.extractedStoryData);
  const setExtractedStoryData = useStoryStore((state) => state.setExtractedStoryData);
  const setStoryData = useStoryStore((state) => state.setStoryData);
  const currentKeyNodeIndex = useStoryStore((state) => state.currentKeyNodeIndex);
  const storyPath = useStoryStore((state) => state.storyPath);
  const setCurrentKeyNodeIndex = useStoryStore((state) => state.setCurrentKeyNodeIndex);
  const goToNextKeyNode = useStoryStore((state) => state.goToNextKeyNode);
  const recordStoryPath = useStoryStore((state) => state.recordStoryPath);
  const resetStoryPath = useStoryStore((state) => state.resetStoryPath);
  const loadStoryFixture = useStoryStore((state) => state.loadStoryFixture);
  const resetStory = useStoryStore((state) => state.resetStory);
  const pushToast = useToastStore((state) => state.pushToast);

  const [inputValue, setInputValue] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(12);
  const [loadingText, setLoadingText] = useState(loadingStages[0].text);
  const [loadingSub, setLoadingSub] = useState(loadingStages[0].sub);
  const [decisionState, setDecisionState] =
    useState<SimulatorDecisionState>("idle");
  const [endingTitle, setEndingTitle] = useState("命运终章");
  const [endingStory, setEndingStory] = useState("");
  const [endingNeedsOpinion, setEndingNeedsOpinion] = useState(false);
  const [endingUserPath, setEndingUserPath] = useState("");
  const [endingRealPath, setEndingRealPath] = useState("");
  const [userOpinion, setUserOpinion] = useState("");
  const [opinionAppraisal, setOpinionAppraisal] = useState("");
  const [isOpinionAppraising, setIsOpinionAppraising] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loadingTimerRef = useRef<number | null>(null);

  const keyNodes = useMemo(
    () => getSafeKeyNodes(extractedStoryData),
    [extractedStoryData]
  );
  const safeStoryPath = Array.isArray(storyPath) ? storyPath : [];
  const currentNode = keyNodes?.[currentKeyNodeIndex] ?? null;
  const totalKeyNodes = Math.max(keyNodes.length, 1);
  const currentStepNumber = Math.min(Math.max(currentKeyNodeIndex + 1, 1), totalKeyNodes);
  const simulatorCharacter = buildSimulatorCharacter(extractedStoryData);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        window.clearInterval(loadingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activePage !== "sim") {
      return;
    }

    if (!keyNodes.length) {
      pushToast("视频传记解析失败，请检查输入或重试", "warning");
      resetStoryPath();
      startTransition(() => setActivePage("home"));
      return;
    }

    if (currentKeyNodeIndex < 0 || currentKeyNodeIndex >= keyNodes.length) {
      setCurrentKeyNodeIndex(0);
    }
  }, [
    activePage,
    currentKeyNodeIndex,
    keyNodes,
    pushToast,
    resetStoryPath,
    setActivePage,
    setCurrentKeyNodeIndex
  ]);

  const startLoadingTicker = () => {
    if (loadingTimerRef.current) {
      window.clearInterval(loadingTimerRef.current);
    }

    let stageIndex = 0;
    setLoadingProgress(loadingStages[0].progress);
    setLoadingText(loadingStages[0].text);
    setLoadingSub(loadingStages[0].sub);

    loadingTimerRef.current = window.setInterval(() => {
      stageIndex = Math.min(stageIndex + 1, loadingStages.length - 1);
      setLoadingProgress(loadingStages[stageIndex].progress);
      setLoadingText(loadingStages[stageIndex].text);
      setLoadingSub(loadingStages[stageIndex].sub);
    }, 850);
  };

  const stopLoadingTicker = () => {
    if (loadingTimerRef.current) {
      window.clearInterval(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
  };

  const startScenario = async (requestType: "url" | "demo", sourceInput: string) => {
    const trimmedInput = sourceInput.trim();

    if (!trimmedInput || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    resetStoryPath();
    setDecisionState("idle");
    setEndingNeedsOpinion(false);
    setEndingUserPath("");
    setEndingRealPath("");
    setUserOpinion("");
    setOpinionAppraisal("");
    setIsOpinionAppraising(false);
    startTransition(() => setActivePage("loading"));
    startLoadingTicker();

    try {
      const response = await fetch("/api/parse-story", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ type: requestType, value: trimmedInput })
      });
      const extracted = (await response.json()) as ExtractedStoryData | null;
      const extractedKeyNodes = getSafeKeyNodes(extracted);
      const fixture = matchStoryFixture(`${trimmedInput} ${extracted?.character_name ?? ""}`);

      if (!extracted || !extractedKeyNodes.length) {
        pushToast("视频传记解析失败，请检查输入或重试", "warning");
        resetStoryPath();
        startTransition(() => setActivePage("home"));
        return;
      }

      loadStoryFixture(fixture);
      startTransition(() => setActivePage("loading"));
      setLoadingProgress(100);
      setLoadingText("剧本生成完成");
      setLoadingSub("即将进入历史模拟器");

      window.setTimeout(() => {
        setStoryData({ ...extracted, key_nodes: extractedKeyNodes });
      }, 400);
    } catch {
      const fallbackFixture = matchStoryFixture(trimmedInput);
      loadStoryFixture(fallbackFixture);
      setExtractedStoryData(null);
      resetStoryPath();
      pushToast("视频传记解析失败，请检查输入或重试", "warning");
      startTransition(() => setActivePage("home"));
    } finally {
      window.setTimeout(() => {
        stopLoadingTicker();
        setIsSubmitting(false);
      }, 450);
    }
  };

  const handleParse = () => {
    void startScenario("url", inputValue);
  };

  const handleLoadDemo = (storyKey: DemoStoryKey) => {
    const demoInput =
      storyKey === "caocao" ? "曹操" : storyKey === "liubei" ? "刘备" : "诸葛亮";
    setInputValue(demoInput);
    void startScenario("demo", storyKey);
  };

  const finishRun = async (
    nextPath: StoryPathRecord[],
    endingOverride?: { title?: string; story?: string }
  ) => {
    const userPath = buildUserPathSummary(nextPath);
    const realPath = buildRealPathSummary(keyNodes);
    const hasFictionalChoice = nextPath.some((item) => item.choiceType === "fictional");

    setEndingTitle(
      endingOverride?.title ??
        (hasFictionalChoice ? "异闻已成" : "正史归卷")
    );
    setEndingStory(endingOverride?.story ?? userPath);
    setEndingNeedsOpinion(hasFictionalChoice);
    setEndingUserPath(userPath);
    setEndingRealPath(realPath);
    setUserOpinion("");
    setOpinionAppraisal("");
    setIsOpinionAppraising(false);
    startTransition(() => setActivePage("ending"));
  };

  const handleSubmitOpinion = async () => {
    const trimmedOpinion = userOpinion.trim();

    if (!endingNeedsOpinion) {
      return;
    }

    if (!trimmedOpinion) {
      pushToast("先写下你对魔改结局的看法", "warning");
      return;
    }

    setIsOpinionAppraising(true);
    setOpinionAppraisal("DeepSeek 正在评价你的看法...");

    try {
      const response = await fetch("/api/opinion-appraisal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          characterName: simulatorCharacter.name,
          endingTitle,
          endingStory,
          userOpinion: trimmedOpinion,
          userPath: endingUserPath,
          realPath: endingRealPath
        })
      });
      const payload = (await response.json()) as {
        opinionAppraisal?: string;
        warning?: string;
      };

      setOpinionAppraisal(payload.opinionAppraisal ?? fallbackOpinionAppraisal);

      if (!response.ok || payload.warning) {
        pushToast(payload.warning ?? "用户看法评价生成失败，已使用保底评价", "warning");
      }
    } catch {
      setOpinionAppraisal(fallbackOpinionAppraisal);
      pushToast("用户看法评价异常，已使用保底评价", "warning");
    } finally {
      setIsOpinionAppraising(false);
    }
  };

  const handleHistoricalChoice = () => {
    if (!currentNode || decisionState !== "idle") {
      return;
    }

    recordStoryPath({
      order: currentNode?.order ?? currentKeyNodeIndex + 1,
      context: currentNode?.context ?? "",
      choice: currentNode?.historical_choice ?? "",
      choiceType: "historical",
      realConsequence: currentNode?.real_consequence ?? ""
    });
    setDecisionState("historical");
  };

  const handleContinueAfterHistorical = () => {
    const nextPath = safeStoryPath.length > 0 ? safeStoryPath : [];
    const isLastNode = currentKeyNodeIndex >= keyNodes.length - 1;

    if (isLastNode) {
      void finishRun(nextPath);
      return;
    }

    goToNextKeyNode();
    setDecisionState("idle");
  };

  const handleFictionalChoice = async () => {
    if (!currentNode || decisionState !== "idle") {
      return;
    }

    setDecisionState("fictional-loading");

    const baseRecord: StoryPathRecord = {
      order: currentNode?.order ?? currentKeyNodeIndex + 1,
      context: currentNode?.context ?? "",
      choice: currentNode?.fictional_choice ?? "",
      choiceType: "fictional"
    };

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 3000);

    try {
      const response = await fetch("/api/generate-ending", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          character_name: extractedStoryData?.character_name,
          character: extractedStoryData?.character_name,
          context: currentNode?.context ?? "",
          fictional_choice: currentNode?.fictional_choice ?? "",
          fictionalChoice: currentNode?.fictional_choice ?? ""
        })
      });
      const streamedEnding = await readStreamingText(response);
      const ifEnding =
        streamedEnding ||
        "他踏入另一条命运支流，短暂改写了败局，却也让史书从此多出一段无人敢断言的异闻。";
      const nextPath = [...safeStoryPath, { ...baseRecord, ifEnding }];

      recordStoryPath({ ...baseRecord, ifEnding });
      await finishRun(nextPath, { title: "魔改人生", story: ifEnding });
    } catch {
      const ifEnding =
        "他踏入另一条命运支流，短暂改写了败局，却也让史书从此多出一段无人敢断言的异闻。";
      const nextPath = [...safeStoryPath, { ...baseRecord, ifEnding }];

      recordStoryPath({ ...baseRecord, ifEnding });
      await finishRun(nextPath, { title: "魔改人生", story: ifEnding });
    } finally {
      window.clearTimeout(timeoutId);
      setDecisionState("idle");
    }
  };

  const handleRestart = () => {
    resetStory();
    setExtractedStoryData(null);
    setCurrentKeyNodeIndex(0);
    resetStoryPath();
    setDecisionState("idle");
    setEndingStory("");
    setEndingTitle("命运终章");
    setEndingNeedsOpinion(false);
    setEndingUserPath("");
    setEndingRealPath("");
    setUserOpinion("");
    setOpinionAppraisal("");
    setIsOpinionAppraising(false);
    setInputValue("");
    startTransition(() => setActivePage("home"));
  };

  const handleShowGraph = () => {
    startTransition(() => setActivePage("graph"));
  };

  return (
    <main className="app-container">
      <ToastViewport />
      <div className="bg-pattern" />

      {activePage === "home" && (
        <HomePage
          urlValue={inputValue}
          onUrlChange={setInputValue}
          onParse={handleParse}
          onLoadDemo={handleLoadDemo}
        />
      )}

      {activePage === "loading" && (
        <LoadingPage
          progress={loadingProgress}
          loadingText={loadingText}
          loadingSub={loadingSub}
        />
      )}

      {activePage === "sim" && (
        <SimulatorPage
          character={simulatorCharacter}
          stepText={`第 ${currentStepNumber}/${totalKeyNodes} 关`}
          progress={(currentStepNumber / totalKeyNodes) * 100}
          chapter={currentNode ? `第${currentNode.order}章 · 历史抉择` : "历史节点加载中"}
          currentNode={currentNode}
          decisionState={decisionState}
          isLastNode={Boolean(currentNode) && currentKeyNodeIndex >= keyNodes.length - 1}
          onChooseHistorical={handleHistoricalChoice}
          onChooseFictional={handleFictionalChoice}
          onContinue={handleContinueAfterHistorical}
        />
      )}

      {activePage === "ending" && (
        <EndingPage
          characterName={simulatorCharacter.name}
          title={endingTitle}
          subtitle={`${story?.title?.trim() || simulatorCharacter?.name || "历史人物"} · 结局归档`}
          story={endingStory}
          allowOpinionReview={endingNeedsOpinion}
          userOpinion={userOpinion}
          opinionAppraisal={opinionAppraisal}
          isOpinionAppraising={isOpinionAppraising}
          onUserOpinionChange={setUserOpinion}
          onSubmitOpinion={handleSubmitOpinion}
          realTrajectory={extractedStoryData?.real_trajectory}
          onRestart={handleRestart}
          onGoHome={handleRestart}
          onShowGraph={handleShowGraph}
        />
      )}

      {activePage === "graph" && (
        <GraphPage
          graphData={graphData}
          characters={characters}
          characterName={simulatorCharacter.name}
          realTrajectory={extractedStoryData?.real_trajectory}
          onGoHome={handleRestart}
        />
      )}
    </main>
  );
}
