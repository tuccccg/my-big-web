export type NodeType = "story" | "choice" | "ending";

export type RelationType =
  | "self"
  | "ally"
  | "advisor"
  | "opponent"
  | "rival"
  | "suspicious";

export interface CharacterRelation {
  targetCharacterId: string;
  type: RelationType;
  label: string;
  strength: number;
  description: string;
}

export interface Character {
  characterId: string;
  storyId: string;
  name: string;
  role: string;
  description: string;
  camp: "wei" | "shu" | "wu" | "neutral";
  avatarColor: string;
  relationships: CharacterRelation[];
}

export interface NodeOptionEffect {
  relationshipChanges?: Array<{
    sourceCharacterId: string;
    targetCharacterId: string;
    type: RelationType;
    label: string;
    strengthDelta: number;
    description: string;
  }>;
  flags?: string[];
}

export interface NodeOption {
  optionId: string;
  text: string;
  nextNodeId: string;
  summary: string;
  isHistorical?: boolean;
  effect?: NodeOptionEffect;
}

export interface Node {
  nodeId: string;
  storyId: string;
  type: NodeType;
  title: string;
  text: string;
  options: NodeOption[];
  historicalChoiceId?: string;
  endingKey?: string;
  unlockAchievementId?: string;
  endingSubtitle?: string;
  pathAppraisal?: string;
  historicalRecord?: string;
  aiCharacterInsight?: string;
}

export interface StoryTreeOption {
  optionId: string;
  text: string;
  nextNodeId: string;
  isHistorical: boolean;
  summary?: string;
  effect?: NodeOptionEffect;
}

export interface StoryTreeNode {
  id: string;
  chapter: string;
  text: string;
  options: StoryTreeOption[];
  endingKey?: string;
  endingSubtitle?: string;
  pathAppraisal?: string;
  historicalRecord?: string;
  aiCharacterInsight?: string;
  unlockAchievementId?: string;
}

export interface StoryTree {
  startNodeId: string;
  nodes: Record<string, StoryTreeNode>;
}

export interface Story {
  storyId: string;
  title: string;
  url: string;
  subtitles: string;
  protagonistCharacterId: string;
  entryNodeId: string;
  createdAt: string;
}

export interface ChoiceRecord {
  nodeId: string;
  optionId: string;
  optionText: string;
  nextNodeId: string;
  selectedAt: string;
}

export interface GraphNode {
  id: string;
  characterId: string;
  label: string;
  role: string;
  camp: Character["camp"];
  x: number;
  y: number;
  size: number;
  color: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: RelationType;
  label: string;
  strength: number;
  description: string;
  changedByChoiceId?: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface StoryFixture {
  story: Story;
  characters: Character[];
  nodes: Node[];
  storyTree?: StoryTree;
  initialGraphData: GraphData;
  keywords: string[];
}

export interface KeyNode {
  order: number;
  context: string;
  historical_choice: string;
  fictional_choice: string;
  real_consequence: string;
}

export interface TrajectoryEvent {
  year: string;
  event: string;
  result: string;
}

export interface StoryData {
  character_name: string;
  era: string;
  key_nodes: KeyNode[];
  real_trajectory?: TrajectoryEvent[];
  historicalAppraisal?: string;
}

export type ExtractedKeyNode = KeyNode;
export type ExtractedStoryData = StoryData;

export type StoryChoiceType = "historical" | "fictional";

export interface StoryPathRecord {
  order: number;
  nodeId?: string;
  nodeTitle?: string;
  context: string;
  choice: string;
  choiceType: StoryChoiceType;
  isHistorical?: boolean;
  nextNodeId?: string;
  realConsequence?: string;
  ifEnding?: string;
}

export interface FavoriteHistoricalBackground {
  id: string;
  title: string;
  characterName: string;
  era: string;
  background: string;
  historicalChoice?: string;
  fictionalPrompt?: string;
  realConsequence?: string;
  historicalRecord?: string;
  historicalInsight?: string;
  pathSimulation?: string;
  pathAppraisal?: string;
  sourceTitle?: string;
  sourceUrl?: string;
  note?: string;
  createdAt: string;
}

export interface StoryState {
  activePage: "home" | "loading" | "sim" | "ending" | "graph";
  story: Story;
  characters: Character[];
  nodes: Node[];
  originalGraphData: GraphData;
  extractedStoryData: ExtractedStoryData | null;
  currentNodeId: string;
  choiceHistory: ChoiceRecord[];
  graphData: GraphData;
  isFinished: boolean;
  currentKeyNodeIndex: number;
  storyPath: StoryPathRecord[];
}
