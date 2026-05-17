import {
  initialGraphData as caocaoGraphData,
  caocaoStoryTree,
  mockCharacters as caocaoCharacters,
  mockNodes as caocaoNodes,
  mockStory as caocaoStory
} from "@/data/mockStory";
import type { Character, GraphData, Node, Story, StoryFixture } from "@/types/story";

function buildGraphData(
  story: Story,
  characters: Character[],
  positions: Array<{ x: number; y: number }>
): GraphData {
  return {
    nodes: characters.map((character, index) => ({
      id: `graph-node-${character.characterId}`,
      characterId: character.characterId,
      label: character.name,
      role: character.role,
      camp: character.camp,
      x: positions[index]?.x ?? 240,
      y: positions[index]?.y ?? 160,
      size: character.characterId === story.protagonistCharacterId ? 64 : 52,
      color: character.avatarColor
    })),
    edges: characters.flatMap((character) =>
      character.relationships.map((relation) => ({
        id: `edge-${character.characterId}-${relation.targetCharacterId}`,
        source: character.characterId,
        target: relation.targetCharacterId,
        type: relation.type,
        label: relation.label,
        strength: relation.strength,
        description: relation.description
      }))
    )
  };
}

const xiangyuStory: Story = {
  storyId: "story-gaixia-xiangyu",
  title: "垓下之围：项羽视角",
  url: "mock://douyin/gaixia-xiangyu",
  subtitles:
    "垓下夜深，楚歌四起。项羽兵少粮尽，虞姬与部将皆在帐中等待最后的决断。",
  protagonistCharacterId: "char-xiangyu",
  entryNodeId: "node-gaixia-night",
  createdAt: "2026-05-16T00:00:00.000Z"
};

const xiangyuCharacters: Character[] = [
  {
    characterId: "char-xiangyu",
    storyId: xiangyuStory.storyId,
    name: "项羽",
    role: "西楚霸王，用户扮演角色",
    description: "勇冠三军，却在垓下陷入军心、情义与突围抉择的夹缝。",
    camp: "neutral",
    avatarColor: "#991B1B",
    relationships: [
      {
        targetCharacterId: "char-yuji",
        type: "ally",
        label: "生死相依",
        strength: 92,
        description: "虞姬是项羽最后的情感支点。"
      },
      {
        targetCharacterId: "char-liubang",
        type: "opponent",
        label: "楚汉相争",
        strength: 95,
        description: "刘邦完成合围，逼项羽走向最后决断。"
      },
      {
        targetCharacterId: "char-fan-zeng",
        type: "advisor",
        label: "旧日谋主",
        strength: 54,
        description: "范增虽已离世，其战略阴影仍提醒项羽曾错失时机。"
      }
    ]
  },
  {
    characterId: "char-yuji",
    storyId: xiangyuStory.storyId,
    name: "虞姬",
    role: "项羽伴侣",
    description: "在败局中守住项羽的尊严与柔软，也让他面对情义牵绊。",
    camp: "neutral",
    avatarColor: "#BE185D",
    relationships: [
      {
        targetCharacterId: "char-xiangyu",
        type: "ally",
        label: "托付生死",
        strength: 94,
        description: "虞姬愿与项羽共担败局。"
      }
    ]
  },
  {
    characterId: "char-liubang",
    storyId: xiangyuStory.storyId,
    name: "刘邦",
    role: "汉军统帅",
    description: "善用联盟与人心，借韩信合围完成对项羽的最终压制。",
    camp: "shu",
    avatarColor: "#15803D",
    relationships: [
      {
        targetCharacterId: "char-xiangyu",
        type: "opponent",
        label: "终局强敌",
        strength: 95,
        description: "刘邦等待项羽军心瓦解。"
      },
      {
        targetCharacterId: "char-hanxin",
        type: "ally",
        label: "君臣合围",
        strength: 80,
        description: "刘邦依靠韩信布置垓下合围。"
      }
    ]
  },
  {
    characterId: "char-hanxin",
    storyId: xiangyuStory.storyId,
    name: "韩信",
    role: "汉军主将",
    description: "以兵法和心理战瓦解楚军，是垓下局势真正的操盘者之一。",
    camp: "shu",
    avatarColor: "#2563EB",
    relationships: [
      {
        targetCharacterId: "char-xiangyu",
        type: "opponent",
        label: "兵法压制",
        strength: 88,
        description: "韩信用合围和楚歌不断消磨项羽士气。"
      }
    ]
  }
];

const xiangyuNodes: Node[] = [
  {
    nodeId: "node-gaixia-night",
    storyId: xiangyuStory.storyId,
    type: "choice",
    title: "垓下夜歌",
    text:
      "四面楚歌传入营中，士卒低声啜泣。虞姬望向你，部将请求趁夜突围。你如何回应这场败局？",
    historicalChoiceId: "opt-breakout-elite",
    options: [
      {
        optionId: "opt-breakout-elite",
        text: "率精锐突围，保霸王最后锋芒",
        nextNodeId: "node-wu-river",
        summary: "你选择带少数骑兵突围，把胜负留给最后一战。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-xiangyu",
              targetCharacterId: "char-yuji",
              type: "ally",
              label: "诀别之痛",
              strengthDelta: 4,
              description: "突围让情义变成不能回头的告别。"
            }
          ],
          flags: ["elite_breakout"]
        }
      },
      {
        optionId: "opt-negotiate",
        text: "派使者议和，尝试保全楚军余部",
        nextNodeId: "node-ending-surrender-talk",
        summary: "你压下骄傲，试图用谈判保存最后的楚人。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-xiangyu",
              targetCharacterId: "char-liubang",
              type: "rival",
              label: "放下死斗",
              strengthDelta: -18,
              description: "项羽暂时放下与刘邦的死斗姿态。"
            }
          ],
          flags: ["negotiation"]
        }
      }
    ]
  },
  {
    nodeId: "node-wu-river",
    storyId: xiangyuStory.storyId,
    type: "choice",
    title: "乌江渡口",
    text:
      "乌江亭长劝你渡江东归。身后追兵渐近，江东仍可能重聚旧部，但败亡的重量已经压在你心头。",
    historicalChoiceId: "opt-refuse-cross",
    options: [
      {
        optionId: "opt-refuse-cross",
        text: "无颜见江东父老，转身迎战",
        nextNodeId: "node-ending-historical-xiangyu",
        summary: "你拒绝渡江，以最后一战完成自己的尊严。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-xiangyu",
              targetCharacterId: "char-liubang",
              type: "opponent",
              label: "宁死不降",
              strengthDelta: 6,
              description: "项羽以死亡保留与刘邦最后的对抗。"
            }
          ],
          flags: ["refuse_cross"]
        }
      },
      {
        optionId: "opt-cross-river",
        text: "渡江东归，等待重整旗鼓",
        nextNodeId: "node-ending-return-east",
        summary: "你选择背负失败活下去，给楚地留一线可能。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-xiangyu",
              targetCharacterId: "char-hanxin",
              type: "rival",
              label: "来日再战",
              strengthDelta: -8,
              description: "项羽避开终局，韩信的围歼不再彻底。"
            }
          ],
          flags: ["cross_river"]
        }
      }
    ]
  },
  {
    nodeId: "node-ending-historical-xiangyu",
    storyId: xiangyuStory.storyId,
    type: "ending",
    title: "霸王别姬",
    text: "你在乌江边迎向追兵。垓下之败以悲壮收束，楚汉天下终归刘邦。",
    options: [],
    endingKey: "xiangyu_historical"
  },
  {
    nodeId: "node-ending-return-east",
    storyId: xiangyuStory.storyId,
    type: "ending",
    title: "江东再起",
    text: "你渡过乌江，败局没有消失，却从绝唱变成漫长的赎罪与再战。",
    options: [],
    endingKey: "xiangyu_return"
  },
  {
    nodeId: "node-ending-surrender-talk",
    storyId: xiangyuStory.storyId,
    type: "ending",
    title: "低首保楚",
    text: "议和未必能保住王业，却可能让更多楚军活下来。你的骄傲第一次让位于众人的生路。",
    options: [],
    endingKey: "xiangyu_negotiate"
  }
];

const chongzhenStory: Story = {
  storyId: "story-meishan-chongzhen",
  title: "煤山前夜：崇祯视角",
  url: "mock://douyin/meishan-chongzhen",
  subtitles:
    "李自成逼近京师，朝臣离散，国库空虚。崇祯在紫禁城中面对明朝最后一夜。",
  protagonistCharacterId: "char-chongzhen",
  entryNodeId: "node-capital-crisis",
  createdAt: "2026-05-16T00:00:00.000Z"
};

const chongzhenCharacters: Character[] = [
  {
    characterId: "char-chongzhen",
    storyId: chongzhenStory.storyId,
    name: "崇祯",
    role: "明朝末代皇帝，用户扮演角色",
    description: "勤政而多疑，在亡国危局中同时面对内外交困与信任崩塌。",
    camp: "neutral",
    avatarColor: "#374151",
    relationships: [
      {
        targetCharacterId: "char-wusangui",
        type: "ally",
        label: "边关倚重",
        strength: 62,
        description: "吴三桂仍握重兵，却远在山海关。"
      },
      {
        targetCharacterId: "char-lizicheng",
        type: "opponent",
        label: "兵临京师",
        strength: 96,
        description: "李自成大军逼近北京，明廷气数危急。"
      },
      {
        targetCharacterId: "char-yuanchonghuan",
        type: "suspicious",
        label: "旧案阴影",
        strength: 70,
        description: "袁崇焕旧案象征崇祯用人疑惧的长期代价。"
      }
    ]
  },
  {
    characterId: "char-wusangui",
    storyId: chongzhenStory.storyId,
    name: "吴三桂",
    role: "山海关总兵",
    description: "掌握边关重兵，是明廷最后可寄望的军事力量之一。",
    camp: "wei",
    avatarColor: "#1D4ED8",
    relationships: [
      {
        targetCharacterId: "char-chongzhen",
        type: "ally",
        label: "勤王迟疑",
        strength: 58,
        description: "距离、局势与利益让勤王变得迟疑。"
      }
    ]
  },
  {
    characterId: "char-lizicheng",
    storyId: chongzhenStory.storyId,
    name: "李自成",
    role: "大顺军领袖",
    description: "借民变与明廷崩坏直逼京师，成为王朝终局的外部压力。",
    camp: "shu",
    avatarColor: "#15803D",
    relationships: [
      {
        targetCharacterId: "char-chongzhen",
        type: "opponent",
        label: "改朝换代",
        strength: 96,
        description: "李自成的逼近让崇祯几乎失去回旋余地。"
      }
    ]
  },
  {
    characterId: "char-yuanchonghuan",
    storyId: chongzhenStory.storyId,
    name: "袁崇焕",
    role: "旧日辽东督师",
    description: "虽已被杀，却成为崇祯信任危机和战略误判的象征。",
    camp: "wei",
    avatarColor: "#7C3AED",
    relationships: [
      {
        targetCharacterId: "char-chongzhen",
        type: "suspicious",
        label: "君臣疑局",
        strength: 72,
        description: "袁崇焕旧案映照崇祯难以信人的心结。"
      }
    ]
  }
];

const chongzhenNodes: Node[] = [
  {
    nodeId: "node-capital-crisis",
    storyId: chongzhenStory.storyId,
    type: "choice",
    title: "京师告急",
    text:
      "李自成逼近北京，城内人心浮动。朝臣建议南迁，也有人主张死守社稷。你作为崇祯，必须立刻决断。",
    historicalChoiceId: "opt-defend-capital",
    options: [
      {
        optionId: "opt-defend-capital",
        text: "留守京师，诏令天下勤王",
        nextNodeId: "node-last-court",
        summary: "你选择守住皇城体面，把希望寄托在勤王兵马。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-chongzhen",
              targetCharacterId: "char-wusangui",
              type: "ally",
              label: "急诏勤王",
              strengthDelta: 8,
              description: "崇祯把最后希望投向山海关兵马。"
            }
          ],
          flags: ["defend_capital"]
        }
      },
      {
        optionId: "opt-move-south",
        text: "秘密南迁，保留明廷延续可能",
        nextNodeId: "node-ending-southern-court",
        summary: "你放下天子守国门的姿态，先保留政权火种。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-chongzhen",
              targetCharacterId: "char-lizicheng",
              type: "rival",
              label: "避其锋芒",
              strengthDelta: -16,
              description: "南迁让李自成难以立刻完成王朝终结。"
            }
          ],
          flags: ["move_south"]
        }
      }
    ]
  },
  {
    nodeId: "node-last-court",
    storyId: chongzhenStory.storyId,
    type: "choice",
    title: "最后早朝",
    text:
      "勤王兵马未至，朝臣纷纷失措。你可以严惩逃臣以维持威严，也可以开城议和争取百姓生路。",
    historicalChoiceId: "opt-punish-and-wait",
    options: [
      {
        optionId: "opt-punish-and-wait",
        text: "严惩失职臣工，继续等待援军",
        nextNodeId: "node-ending-meishan",
        summary: "你坚持皇权秩序，却再难召回溃散的人心。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-chongzhen",
              targetCharacterId: "char-yuanchonghuan",
              type: "suspicious",
              label: "疑心加深",
              strengthDelta: 8,
              description: "崇祯仍以严厉和怀疑回应崩坏局面。"
            }
          ],
          flags: ["wait_for_rescue"]
        }
      },
      {
        optionId: "opt-open-negotiation",
        text: "派人议和，优先保护京城百姓",
        nextNodeId: "node-ending-negotiated-fall",
        summary: "你承认大势已去，试图把亡国伤害压到最低。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-chongzhen",
              targetCharacterId: "char-lizicheng",
              type: "rival",
              label: "城下议和",
              strengthDelta: -20,
              description: "崇祯从死守皇权转向保全百姓。"
            }
          ],
          flags: ["negotiate_fall"]
        }
      }
    ]
  },
  {
    nodeId: "node-ending-meishan",
    storyId: chongzhenStory.storyId,
    type: "ending",
    title: "煤山残月",
    text: "京师失守，你独上煤山。勤政未能挽回制度崩坏，明朝在孤绝中落幕。",
    options: [],
    endingKey: "chongzhen_historical"
  },
  {
    nodeId: "node-ending-southern-court",
    storyId: chongzhenStory.storyId,
    type: "ending",
    title: "南渡余火",
    text: "你南迁保存朝廷名义，亡国的羞辱仍在，但明廷获得重新整合的短暂机会。",
    options: [],
    endingKey: "chongzhen_south"
  },
  {
    nodeId: "node-ending-negotiated-fall",
    storyId: chongzhenStory.storyId,
    type: "ending",
    title: "城破而民全",
    text: "皇权体面不再完整，但京城少受兵燹。你第一次把帝王尊严放在百姓之后。",
    options: [],
    endingKey: "chongzhen_negotiate"
  }
];

export const storyFixtures = {
  caocao: {
    story: caocaoStory,
    characters: caocaoCharacters,
    nodes: caocaoNodes,
    storyTree: caocaoStoryTree,
    initialGraphData: caocaoGraphData,
    keywords: ["caocao", "曹操", "赤壁", "chibi", "三国"]
  },
  xiangyu: {
    story: xiangyuStory,
    characters: xiangyuCharacters,
    nodes: xiangyuNodes,
    initialGraphData: buildGraphData(xiangyuStory, xiangyuCharacters, [
      { x: 240, y: 160 },
      { x: 90, y: 300 },
      { x: 440, y: 120 },
      { x: 430, y: 310 }
    ]),
    keywords: ["xiangyu", "项羽", "垓下", "楚汉", "霸王"]
  },
  chongzhen: {
    story: chongzhenStory,
    characters: chongzhenCharacters,
    nodes: chongzhenNodes,
    initialGraphData: buildGraphData(chongzhenStory, chongzhenCharacters, [
      { x: 240, y: 160 },
      { x: 85, y: 310 },
      { x: 440, y: 110 },
      { x: 425, y: 315 }
    ]),
    keywords: ["chongzhen", "崇祯", "明朝", "煤山", "李自成"]
  }
} satisfies Record<string, StoryFixture>;

export type StoryFixtureKey = keyof typeof storyFixtures;

export function matchStoryFixture(input: string): StoryFixture {
  const normalizedInput = safeDecode(input || "").toLowerCase();
  const topic = getTopicParam(normalizedInput);
  const searchable = `${normalizedInput} ${topic ?? ""}`;

  return (
    Object.values(storyFixtures).find((fixture) =>
      fixture.keywords.some((keyword) => searchable.includes(keyword.toLowerCase()))
    ) ?? storyFixtures.caocao
  );
}

function safeDecode(input: string) {
  try {
    return decodeURIComponent(input);
  } catch {
    return input;
  }
}

function getTopicParam(input: string) {
  try {
    const url = new URL(input);
    return url.searchParams.get("topic");
  } catch {
    const match = input.match(/[?&]topic=([^&]+)/);
    return match?.[1] ?? null;
  }
}
