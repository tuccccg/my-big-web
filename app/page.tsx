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
import type {
  ExtractedKeyNode,
  ExtractedStoryData,
  FavoriteHistoricalBackground,
  Node,
  NodeOption,
  StoryPathRecord,
  TrajectoryEvent
} from "@/types/story";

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
        `第${index + 1}步，在${item?.nodeTitle ?? `第${item?.order ?? index + 1}章`}里你选择了${item?.choiceType === "historical" ? "正史路径" : "IF 分支"}：${item?.choice ?? "未记录选项"}`
    )
    .join("\n");
}

function buildPathSimulation(path: StoryPathRecord[], endingNode?: Node | null) {
  const replay = buildUserPathSummary(path);
  const endingText = endingNode?.text?.trim();

  if (!endingText) {
    return replay;
  }

  return `${replay}\n终局：${endingNode?.title ?? "命运终章"}。${endingText}`;
}

function buildRealPathSummary(
  trajectory?: TrajectoryEvent[] | null,
  fallbackNodes?: ExtractedKeyNode[]
) {
  const safeTrajectory = Array.isArray(trajectory) ? trajectory.filter(Boolean) : [];

  if (safeTrajectory.length) {
    return safeTrajectory
      .map((item) => `${item.year}：${item.event}。${item.result}`)
      .join("\n");
  }

  const safeNodes = Array.isArray(fallbackNodes) ? fallbackNodes.filter(Boolean) : [];

  if (!safeNodes.length) {
    return "正史轨迹暂未生成。";
  }

  return safeNodes
    .map((node, index) => `第${node?.order ?? index + 1}章：${node?.real_consequence ?? "正史结果暂未生成"}`)
    .join("\n");
}

function buildPathAppraisal(path: StoryPathRecord[], endingNode?: Node | null) {
  const hasFictionalChoice = path.some((item) => item.choiceType === "fictional");
  const firstFork = path.find((item) => item.choiceType === "fictional");

  if (endingNode?.pathAppraisal?.trim()) {
    return endingNode.pathAppraisal;
  }

  if (!hasFictionalChoice) {
    return "AI 路径评价：你完整走向正史结局。它的价值不在证明人物“必然失败”，而在呈现多个看似合理的局部判断，如何被风向、军心、地理和组织惯性叠加成最终结果。";
  }

  return `AI 路径评价：你的关键分岔出现在${firstFork?.nodeTitle ?? "某个历史节点"}。这条 IF 不是简单选错，而是把一个变量改写后继续推演其连锁代价：它可能绕开正史灾难，也会打开新的资源、人心与时间压力。`;
}

function getSafeKeyNodes(data?: ExtractedStoryData | null) {
  return Array.isArray(data?.key_nodes) ? data.key_nodes.filter(Boolean) : [];
}

function createFavoriteId(parts: Array<string | number | null | undefined>) {
  const source = parts
    .map((part) => `${part ?? ""}`.trim())
    .filter(Boolean)
    .join("|");
  let hash = 0;

  for (let index = 0; index < source.length; index += 1) {
    hash = (hash << 5) - hash + source.charCodeAt(index);
    hash |= 0;
  }

  return `favorite-${Math.abs(hash).toString(36)}`;
}

function joinKeyNodeText(
  nodes: ExtractedKeyNode[],
  pick: (node: ExtractedKeyNode) => string | undefined
) {
  return nodes
    .map((node, index) => {
      const text = pick(node)?.trim();
      return text ? `第${node.order ?? index + 1}章：${text}` : "";
    })
    .filter(Boolean)
    .join("\n");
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
  const nodes = useStoryStore((state) => state.nodes);
  const currentStoryNode = useStoryStore((state) => state.currentNode);
  const choiceHistory = useStoryStore((state) => state.choiceHistory);
  const graphData = useStoryStore((state) => state.graphData);
  const extractedStoryData = useStoryStore((state) => state.extractedStoryData);
  const setExtractedStoryData = useStoryStore((state) => state.setExtractedStoryData);
  const setStoryData = useStoryStore((state) => state.setStoryData);
  const storyPath = useStoryStore((state) => state.storyPath);
  const setCurrentKeyNodeIndex = useStoryStore((state) => state.setCurrentKeyNodeIndex);
  const recordStoryPath = useStoryStore((state) => state.recordStoryPath);
  const resetStoryPath = useStoryStore((state) => state.resetStoryPath);
  const chooseOption = useStoryStore((state) => state.chooseOption);
  const loadStoryFixture = useStoryStore((state) => state.loadStoryFixture);
  const resetStory = useStoryStore((state) => state.resetStory);
  const favorites = useStoryStore((state) => state.favorites);
  const selectedFavoriteId = useStoryStore((state) => state.selectedFavoriteId);
  const isFavoritesOpen = useStoryStore((state) => state.isFavoritesOpen);
  const hydrateFavorites = useStoryStore((state) => state.hydrateFavorites);
  const openFavorites = useStoryStore((state) => state.openFavorites);
  const closeFavorites = useStoryStore((state) => state.closeFavorites);
  const selectFavorite = useStoryStore((state) => state.selectFavorite);
  const addFavorite = useStoryStore((state) => state.addFavorite);
  const removeFavorite = useStoryStore((state) => state.removeFavorite);
  const updateFavoriteNote = useStoryStore((state) => state.updateFavoriteNote);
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
  const [endingPathSimulation, setEndingPathSimulation] = useState("");
  const [endingPathAppraisal, setEndingPathAppraisal] = useState("");
  const [endingHistoricalRecord, setEndingHistoricalRecord] = useState("");
  const [endingHistoricalInsight, setEndingHistoricalInsight] = useState("");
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
  const totalChoiceNodes = Math.max(nodes.filter((node) => node.type === "choice").length, 1);
  const currentStepNumber = Math.min(choiceHistory.length + 1, totalChoiceNodes);
  const simulatorCharacter = buildSimulatorCharacter(extractedStoryData);
  const selectedFavorite = useMemo(
    () => favorites.find((item) => item.id === selectedFavoriteId) ?? favorites[0] ?? null,
    [favorites, selectedFavoriteId]
  );
  const currentBackgroundFavorite = useMemo<FavoriteHistoricalBackground | null>(() => {
    const keyNodeIndex =
      keyNodes.length > 0 ? Math.min(choiceHistory.length, keyNodes.length - 1) : -1;
    const extractedNode = keyNodeIndex >= 0 ? keyNodes[keyNodeIndex] : null;
    const historicalOption = currentStoryNode?.options.find(
      (option) =>
        option.isHistorical ?? option.optionId === currentStoryNode.historicalChoiceId
    );
    const fictionalOption = currentStoryNode?.options.find(
      (option) =>
        !(option.isHistorical ?? option.optionId === currentStoryNode.historicalChoiceId)
    );
    const background =
      extractedNode?.context?.trim() || currentStoryNode?.text?.trim() || "";

    if (!background) {
      return null;
    }

    const title =
      extractedNode?.order && currentStoryNode?.title
        ? `第${extractedNode.order}章 · ${currentStoryNode.title}`
        : currentStoryNode?.title?.trim() || `${simulatorCharacter.name}的历史背景`;

    return {
      id: createFavoriteId([
        "node",
        simulatorCharacter.name,
        simulatorCharacter.title,
        title,
        background
      ]),
      title,
      characterName: simulatorCharacter.name,
      era: extractedStoryData?.era?.trim() || simulatorCharacter.title,
      background,
      historicalChoice:
        extractedNode?.historical_choice?.trim() || historicalOption?.text?.trim(),
      fictionalPrompt:
        extractedNode?.fictional_choice?.trim() || fictionalOption?.text?.trim(),
      realConsequence:
        extractedNode?.real_consequence?.trim() || historicalOption?.summary?.trim(),
      sourceTitle: story?.title,
      sourceUrl: story?.url?.startsWith("mock://") ? undefined : story?.url,
      createdAt: new Date().toISOString()
    };
  }, [
    choiceHistory.length,
    currentStoryNode,
    extractedStoryData?.era,
    keyNodes,
    simulatorCharacter.name,
    simulatorCharacter.title,
    story?.title,
    story?.url
  ]);
  const endingBackgroundFavorite = useMemo<FavoriteHistoricalBackground | null>(() => {
    const backgroundFromNodes = joinKeyNodeText(keyNodes, (node) => node.context);
    const background =
      backgroundFromNodes || endingHistoricalRecord.trim() || endingStory.trim();

    if (!background) {
      return null;
    }

    const title = `${simulatorCharacter.name} · ${endingTitle || "历史背景归档"}`;

    return {
      id: createFavoriteId([
        "ending",
        simulatorCharacter.name,
        simulatorCharacter.title,
        title,
        background
      ]),
      title,
      characterName: simulatorCharacter.name,
      era: extractedStoryData?.era?.trim() || simulatorCharacter.title,
      background,
      historicalChoice: joinKeyNodeText(keyNodes, (node) => node.historical_choice),
      fictionalPrompt: joinKeyNodeText(keyNodes, (node) => node.fictional_choice),
      realConsequence: joinKeyNodeText(keyNodes, (node) => node.real_consequence),
      historicalRecord: endingHistoricalRecord,
      historicalInsight: endingHistoricalInsight,
      pathSimulation: endingPathSimulation,
      pathAppraisal: endingPathAppraisal,
      sourceTitle: story?.title,
      sourceUrl: story?.url?.startsWith("mock://") ? undefined : story?.url,
      createdAt: new Date().toISOString()
    };
  }, [
    endingHistoricalInsight,
    endingHistoricalRecord,
    endingPathAppraisal,
    endingPathSimulation,
    endingStory,
    endingTitle,
    extractedStoryData?.era,
    keyNodes,
    simulatorCharacter.name,
    simulatorCharacter.title,
    story?.title,
    story?.url
  ]);
  const isCurrentBackgroundFavorite = Boolean(
    currentBackgroundFavorite &&
      favorites.some((favorite) => favorite.id === currentBackgroundFavorite.id)
  );
  const isEndingBackgroundFavorite = Boolean(
    endingBackgroundFavorite &&
      favorites.some((favorite) => favorite.id === endingBackgroundFavorite.id)
  );

  useEffect(() => {
    hydrateFavorites();
  }, [hydrateFavorites]);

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

    if (!nodes.length || !currentStoryNode) {
      pushToast("历史节点加载失败，请检查输入或重试", "warning");
      resetStoryPath();
      startTransition(() => setActivePage("home"));
      return;
    }
  }, [
    activePage,
    currentStoryNode,
    nodes.length,
    pushToast,
    resetStoryPath,
    setActivePage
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
    setEndingPathSimulation("");
    setEndingPathAppraisal("");
    setEndingHistoricalRecord("");
    setEndingHistoricalInsight("");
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

  const finishRun = async (nextPath: StoryPathRecord[], endingNode?: Node | null) => {
    const userPath = buildUserPathSummary(nextPath);
    const realPath = buildRealPathSummary(extractedStoryData?.real_trajectory, keyNodes);
    const hasFictionalChoice = nextPath.some((item) => item.choiceType === "fictional");
    const pathSimulation = buildPathSimulation(nextPath, endingNode);
    const pathAppraisal = buildPathAppraisal(nextPath, endingNode);

    setEndingTitle(
      endingNode?.title?.trim() ||
        (hasFictionalChoice ? "异闻已成" : "正史归卷")
    );
    setEndingStory(endingNode?.text?.trim() || userPath);
    setEndingNeedsOpinion(true);
    setEndingUserPath(userPath);
    setEndingRealPath(realPath);
    setEndingPathSimulation(pathSimulation);
    setEndingPathAppraisal(pathAppraisal);
    setEndingHistoricalRecord(endingNode?.historicalRecord?.trim() || realPath);
    setEndingHistoricalInsight(
      endingNode?.aiCharacterInsight?.trim() ||
        extractedStoryData?.historicalAppraisal?.trim() ||
        "人物心境与智慧剖析正在整理：真正的历史判断，既要看见一人一念，也要看见时代条件如何限定选择的边界。"
    );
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

  const handleChooseOption = (option: NodeOption) => {
    if (!currentStoryNode || currentStoryNode.type !== "choice" || decisionState !== "idle") {
      return;
    }

    const isHistorical =
      option.isHistorical ?? option.optionId === currentStoryNode.historicalChoiceId;
    const nextNode = nodes.find((node) => node.nodeId === option.nextNodeId) ?? null;

    if (!nextNode) {
      pushToast("分支节点缺失，请回到首页重新开始", "warning");
      return;
    }

    const baseRecord: StoryPathRecord = {
      order: choiceHistory.length + 1,
      nodeId: currentStoryNode.nodeId,
      nodeTitle: currentStoryNode.title,
      context: currentStoryNode.text,
      choice: option.text,
      choiceType: isHistorical ? "historical" : "fictional",
      isHistorical,
      nextNodeId: option.nextNodeId,
      realConsequence: option.summary
    };
    const nextPath = [...safeStoryPath, baseRecord];

    recordStoryPath(baseRecord);
    setDecisionState(isHistorical ? "historical" : "fictional-loading");
    chooseOption(option.optionId);

    window.setTimeout(() => {
      setDecisionState("idle");

      if (nextNode.type === "ending") {
        void finishRun(nextPath, nextNode);
      }
    }, nextNode.type === "ending" ? 420 : 220);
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
    setEndingPathSimulation("");
    setEndingPathAppraisal("");
    setEndingHistoricalRecord("");
    setEndingHistoricalInsight("");
    setUserOpinion("");
    setOpinionAppraisal("");
    setIsOpinionAppraising(false);
    setInputValue("");
    startTransition(() => setActivePage("home"));
  };

  const handleShowGraph = () => {
    startTransition(() => setActivePage("graph"));
  };

  const saveFavorite = (favorite: FavoriteHistoricalBackground | null) => {
    if (!favorite) {
      pushToast("当前还没有可收藏的历史背景", "warning");
      return;
    }

    const wasAdded = addFavorite({
      ...favorite,
      createdAt: new Date().toISOString()
    });

    pushToast(
      wasAdded ? "已收藏到个人收藏" : "这段历史背景已在个人收藏里",
      wasAdded ? "success" : "info"
    );
  };

  const handleSaveCurrentBackground = () => {
    saveFavorite(currentBackgroundFavorite);
  };

  const handleSaveEndingBackground = () => {
    saveFavorite(endingBackgroundFavorite);
  };

  return (
    <main className="app-container">
      <ToastViewport />
      <div className="bg-pattern" />

      {activePage === "home" && (
        <HomePage
          urlValue={inputValue}
          favorites={favorites}
          selectedFavorite={selectedFavorite}
          isFavoritesOpen={isFavoritesOpen}
          onUrlChange={setInputValue}
          onParse={handleParse}
          onLoadDemo={handleLoadDemo}
          onOpenFavorites={openFavorites}
          onCloseFavorites={closeFavorites}
          onSelectFavorite={selectFavorite}
          onRemoveFavorite={removeFavorite}
          onUpdateFavoriteNote={updateFavoriteNote}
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
          stepText={`第 ${currentStepNumber}/${totalChoiceNodes} 关`}
          progress={(currentStepNumber / totalChoiceNodes) * 100}
          chapter={currentStoryNode?.title ?? "历史节点加载中"}
          currentNode={currentStoryNode ?? null}
          decisionState={decisionState}
          isCurrentFavorite={isCurrentBackgroundFavorite}
          onFavoriteCurrent={handleSaveCurrentBackground}
          onChooseOption={handleChooseOption}
          onExit={handleRestart}
        />
      )}

      {activePage === "ending" && (
        <EndingPage
          characterName={simulatorCharacter.name}
          title={endingTitle}
          subtitle={`${story?.title?.trim() || simulatorCharacter?.name || "历史人物"} · 结局归档`}
          story={endingStory}
          pathSimulation={endingPathSimulation}
          pathAppraisal={endingPathAppraisal}
          historicalRecord={endingHistoricalRecord}
          historicalInsight={endingHistoricalInsight}
          allowOpinionReview={endingNeedsOpinion}
          userOpinion={userOpinion}
          opinionAppraisal={opinionAppraisal}
          isOpinionAppraising={isOpinionAppraising}
          onUserOpinionChange={setUserOpinion}
          onSubmitOpinion={handleSubmitOpinion}
          realTrajectory={extractedStoryData?.real_trajectory}
          isHistoricalRecordFavorite={isEndingBackgroundFavorite}
          onSaveHistoricalRecord={handleSaveEndingBackground}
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
