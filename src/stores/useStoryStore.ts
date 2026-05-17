"use client";

import { create } from "zustand";
import { storyFixtures } from "@/data/storyFixtures";
import type {
  ChoiceRecord,
  ExtractedStoryData,
  GraphData,
  GraphEdge,
  Node,
  StoryPathRecord,
  StoryFixture,
  StoryState
} from "@/types/story";

interface StoryStore extends StoryState {
  currentNode: Node | undefined;
  setActivePage: (page: StoryState["activePage"]) => void;
  loadStoryFixture: (fixture: StoryFixture) => void;
  setExtractedStoryData: (data: ExtractedStoryData | null) => void;
  setStoryData: (data: ExtractedStoryData) => void;
  setCurrentKeyNodeIndex: (index: number) => void;
  goToNextKeyNode: () => void;
  recordStoryPath: (record: StoryPathRecord) => void;
  resetStoryPath: () => void;
  chooseOption: (optionId: string) => void;
  goBack: () => void;
  resetStory: () => void;
  generateGraphData: () => void;
}

const defaultFixture = storyFixtures.caocao;

const getNodeById = (nodes: Node[], nodeId: string) =>
  nodes.find((node) => node.nodeId === nodeId);

const buildGraphFromChoices = (
  nodes: Node[],
  originalGraphData: GraphData,
  choiceHistory: ChoiceRecord[]
): GraphData => {
  const changedEdges = new Map<string, GraphEdge>();

  for (const record of choiceHistory) {
    const node = getNodeById(nodes, record.nodeId);
    const option = node?.options.find((item) => item.optionId === record.optionId);

    for (const change of option?.effect?.relationshipChanges ?? []) {
      const edgeId = `edge-${change.sourceCharacterId}-${change.targetCharacterId}`;
      const baseEdge = originalGraphData.edges.find((edge) => edge.id === edgeId);
      const currentEdge = changedEdges.get(edgeId) ?? baseEdge;

      changedEdges.set(edgeId, {
        id: edgeId,
        source: change.sourceCharacterId,
        target: change.targetCharacterId,
        type: change.type,
        label: change.label,
        strength: Math.max(
          0,
          Math.min(100, (currentEdge?.strength ?? 50) + change.strengthDelta)
        ),
        description: change.description,
        changedByChoiceId: record.optionId
      });
    }
  }

  const edges = originalGraphData.edges.map(
    (edge) => changedEdges.get(edge.id) ?? edge
  );

  for (const edge of changedEdges.values()) {
    if (!edges.some((item) => item.id === edge.id)) {
      edges.push(edge);
    }
  }

  return {
    nodes: originalGraphData.nodes,
    edges
  };
};

const createInitialState = (fixture: StoryFixture = defaultFixture): StoryState => ({
  activePage: "home",
  story: fixture.story,
  characters: fixture.characters,
  nodes: fixture.nodes,
  originalGraphData: fixture.initialGraphData,
  extractedStoryData: null,
  currentNodeId: fixture.story.entryNodeId,
  choiceHistory: [],
  graphData: fixture.initialGraphData,
  isFinished: false,
  currentKeyNodeIndex: 0,
  storyPath: []
});

export const useStoryStore = create<StoryStore>((set, get) => ({
  ...createInitialState(),
  currentNode: getNodeById(defaultFixture.nodes, defaultFixture.story.entryNodeId),

  setActivePage: (page) => {
    set({ activePage: page });
  },

  loadStoryFixture: (fixture) => {
    set({
      ...createInitialState(fixture),
      currentNode: getNodeById(fixture.nodes, fixture.story.entryNodeId)
    });
  },

  setExtractedStoryData: (data) => {
    set({
      extractedStoryData: data,
      currentKeyNodeIndex: 0,
      storyPath: []
    });
  },

  setStoryData: (data) => {
    set({
      activePage: "sim",
      extractedStoryData: data,
      currentKeyNodeIndex: 0,
      storyPath: [],
      isFinished: false
    });
  },

  setCurrentKeyNodeIndex: (index) => {
    const keyNodesLength = get().extractedStoryData?.key_nodes?.length ?? 0;
    const safeIndex =
      keyNodesLength > 0 ? Math.max(0, Math.min(index, keyNodesLength - 1)) : 0;
    set({ currentKeyNodeIndex: safeIndex });
  },

  goToNextKeyNode: () => {
    const { currentKeyNodeIndex, extractedStoryData } = get();
    const keyNodesLength = extractedStoryData?.key_nodes?.length ?? 0;

    if (keyNodesLength <= 0) {
      set({ currentKeyNodeIndex: 0 });
      return;
    }

    set({
      currentKeyNodeIndex: Math.min(currentKeyNodeIndex + 1, keyNodesLength - 1)
    });
  },

  recordStoryPath: (record) => {
    set(({ storyPath }) => ({
      storyPath: [...storyPath, record]
    }));
  },

  resetStoryPath: () => {
    set({
      currentKeyNodeIndex: 0,
      storyPath: []
    });
  },

  chooseOption: (optionId) => {
    const { currentNodeId, choiceHistory, nodes, originalGraphData } = get();
    const currentNode = getNodeById(nodes, currentNodeId);
    const selectedOption = currentNode?.options.find(
      (option) => option.optionId === optionId
    );

    if (!currentNode || !selectedOption) {
      return;
    }

    const nextHistory: ChoiceRecord[] = [
      ...choiceHistory,
      {
        nodeId: currentNode.nodeId,
        optionId: selectedOption.optionId,
        optionText: selectedOption.text,
        nextNodeId: selectedOption.nextNodeId,
        selectedAt: new Date().toISOString()
      }
    ];

    const nextNode = getNodeById(nodes, selectedOption.nextNodeId);

    set({
      currentNodeId: selectedOption.nextNodeId,
      currentNode: nextNode,
      choiceHistory: nextHistory,
      graphData: buildGraphFromChoices(nodes, originalGraphData, nextHistory),
      isFinished: nextNode?.type === "ending"
    });
  },

  goBack: () => {
    const { choiceHistory, nodes, originalGraphData, story } = get();
    const previousHistory = choiceHistory.slice(0, -1);
    const previousNodeId =
      previousHistory.at(-1)?.nextNodeId ?? story.entryNodeId;
    const previousNode = getNodeById(nodes, previousNodeId);

    set({
      currentNodeId: previousNodeId,
      currentNode: previousNode,
      choiceHistory: previousHistory,
      graphData: buildGraphFromChoices(nodes, originalGraphData, previousHistory),
      isFinished: previousNode?.type === "ending"
    });
  },

  resetStory: () => {
    const { activePage, story, characters, nodes, originalGraphData, extractedStoryData } =
      get();
    set({
      activePage,
      story,
      characters,
      nodes,
      originalGraphData,
      extractedStoryData,
      currentNodeId: story.entryNodeId,
      choiceHistory: [],
      graphData: originalGraphData,
      isFinished: false,
      currentNode: getNodeById(nodes, story.entryNodeId),
      currentKeyNodeIndex: 0,
      storyPath: []
    });
  },

  generateGraphData: () => {
    set(({ choiceHistory, nodes, originalGraphData }) => ({
      graphData: buildGraphFromChoices(nodes, originalGraphData, choiceHistory)
    }));
  }
}));
