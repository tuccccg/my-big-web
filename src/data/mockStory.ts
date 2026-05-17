import type { Character, GraphData, Node, Story } from "@/types/story";

export const mockStory: Story = {
  storyId: "story-chibi-caocao",
  title: "赤壁之战：曹操视角",
  url: "mock://douyin/chibi-caocao",
  subtitles:
    "建安十三年，曹操率大军南下，意图一统江东。长江之上，风向、疫病、谋士意见与盟军动向交织成一场关键抉择。",
  protagonistCharacterId: "char-caocao",
  entryNodeId: "node-camp-before-battle",
  createdAt: "2026-05-16T00:00:00.000Z"
};

export const mockCharacters: Character[] = [
  {
    characterId: "char-caocao",
    storyId: mockStory.storyId,
    name: "曹操",
    role: "魏军统帅，用户扮演角色",
    description:
      "北方霸主，挟天子以令诸侯。此刻他志在统一，却必须在军心、疫病与水战短板之间取舍。",
    camp: "wei",
    avatarColor: "#B91C1C",
    relationships: [
      {
        targetCharacterId: "char-xunyou",
        type: "advisor",
        label: "谋臣进策",
        strength: 82,
        description: "荀攸提醒曹操警惕江东火攻与水军不熟。"
      },
      {
        targetCharacterId: "char-zhouyu",
        type: "opponent",
        label: "隔江对峙",
        strength: 88,
        description: "周瑜统领江东水军，是曹操南征最大的阻力。"
      },
      {
        targetCharacterId: "char-liubei",
        type: "opponent",
        label: "联吴抗曹",
        strength: 76,
        description: "刘备借孙刘联盟保存实力，与曹操形成战略对抗。"
      }
    ]
  },
  {
    characterId: "char-xunyou",
    storyId: mockStory.storyId,
    name: "荀攸",
    role: "曹魏谋士",
    description:
      "善于洞察战局风险，主张稳扎稳打，避免在陌生水域贸然决战。",
    camp: "wei",
    avatarColor: "#7C3AED",
    relationships: [
      {
        targetCharacterId: "char-caocao",
        type: "advisor",
        label: "进谏辅佐",
        strength: 84,
        description: "以谨慎判断辅佐曹操制定南征策略。"
      }
    ]
  },
  {
    characterId: "char-zhouyu",
    storyId: mockStory.storyId,
    name: "周瑜",
    role: "东吴都督",
    description:
      "江东水军核心统帅，熟悉水战，善用地利与风势寻找反击窗口。",
    camp: "wu",
    avatarColor: "#0E7490",
    relationships: [
      {
        targetCharacterId: "char-caocao",
        type: "opponent",
        label: "水战强敌",
        strength: 90,
        description: "面对曹军压境，周瑜以水军优势寻找破局。"
      },
      {
        targetCharacterId: "char-liubei",
        type: "ally",
        label: "孙刘联盟",
        strength: 72,
        description: "与刘备阵营形成临时联盟，共同抗曹。"
      }
    ]
  },
  {
    characterId: "char-liubei",
    storyId: mockStory.storyId,
    name: "刘备",
    role: "汉室宗亲，孙刘联盟一方",
    description:
      "兵力有限但政治号召力强，借联盟与曹操周旋，等待保存与扩张的机会。",
    camp: "shu",
    avatarColor: "#15803D",
    relationships: [
      {
        targetCharacterId: "char-caocao",
        type: "opponent",
        label: "旧敌相持",
        strength: 80,
        description: "曹刘长期对立，赤壁前后矛盾进一步激化。"
      },
      {
        targetCharacterId: "char-zhouyu",
        type: "ally",
        label: "合力抗曹",
        strength: 70,
        description: "与江东联合，以小博大抵御曹军南下。"
      }
    ]
  }
];

export const mockNodes: Node[] = [
  {
    nodeId: "node-camp-before-battle",
    storyId: mockStory.storyId,
    type: "choice",
    title: "江北大营",
    text:
      "大军抵达赤壁，北方士卒不习水战，营中又有疫病苗头。谋士建议暂缓决战，前锋将领则催促趁势渡江。你作为曹操，如何定夺？",
    historicalChoiceId: "opt-chain-ships",
    options: [
      {
        optionId: "opt-chain-ships",
        text: "接受连环船之策，稳定军心后寻机决战",
        nextNodeId: "node-east-wind",
        summary: "你选择用铁索连船缓解士卒晕船，暂时稳住阵脚。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-caocao",
              targetCharacterId: "char-xunyou",
              type: "advisor",
              label: "采纳部分谏言",
              strengthDelta: 4,
              description: "曹操采纳稳定军心的建议，但仍保留速战倾向。"
            }
          ],
          flags: ["ships_chained"]
        }
      },
      {
        optionId: "opt-delay-train",
        text: "暂缓渡江，训练水军并分散船阵",
        nextNodeId: "node-scouting",
        summary: "你压下急战声音，改为训练水军并降低火攻风险。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-caocao",
              targetCharacterId: "char-xunyou",
              type: "advisor",
              label: "高度信任",
              strengthDelta: 10,
              description: "曹操明显倾向谋士的保守判断。"
            }
          ],
          flags: ["fleet_dispersed"]
        }
      }
    ]
  },
  {
    nodeId: "node-east-wind",
    storyId: mockStory.storyId,
    type: "choice",
    title: "东风忽起",
    text:
      "夜色中江面风向突变，探子回报江东船队有异常调动。有人认为只是骚扰，有人怀疑火攻将至。连环船阵已成，你是否立刻调整？",
    historicalChoiceId: "opt-dismiss-warning",
    options: [
      {
        optionId: "opt-dismiss-warning",
        text: "判断敌军虚张声势，维持连环船阵",
        nextNodeId: "node-ending-historical",
        summary: "你相信大军压境的威慑足以压制江东，未及时拆解船阵。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-caocao",
              targetCharacterId: "char-zhouyu",
              type: "opponent",
              label: "轻敌误判",
              strengthDelta: 8,
              description: "周瑜抓住曹军连环船的致命弱点。"
            }
          ],
          flags: ["fire_attack_exposed"]
        }
      },
      {
        optionId: "opt-break-chain",
        text: "连夜拆索，命各船拉开距离戒备火攻",
        nextNodeId: "node-ending-cautious",
        summary: "你承认风险过高，牺牲阵型稳定换取生存空间。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-caocao",
              targetCharacterId: "char-zhouyu",
              type: "rival",
              label: "识破火攻",
              strengthDelta: -10,
              description: "曹操及时调整，削弱周瑜火攻的决定性优势。"
            }
          ],
          flags: ["fire_attack_prevented"]
        }
      }
    ]
  },
  {
    nodeId: "node-scouting",
    storyId: mockStory.storyId,
    type: "choice",
    title: "疑云与斥候",
    text:
      "你放慢推进后，江东与刘备阵营的联络更加频繁。斥候请求深入江南探查，但这会拖慢主力攻势。你如何处理？",
    options: [
      {
        optionId: "opt-send-scouts",
        text: "派精锐斥候南下，优先确认孙刘虚实",
        nextNodeId: "node-ending-stalemate",
        summary: "你获得更多情报，避免贸然进入周瑜预设战场。",
        effect: {
          relationshipChanges: [
            {
              sourceCharacterId: "char-caocao",
              targetCharacterId: "char-liubei",
              type: "suspicious",
              label: "识破联动",
              strengthDelta: 6,
              description: "曹操更加重视刘备在联盟中的牵制作用。"
            }
          ],
          flags: ["alliance_detected"]
        }
      },
      {
        optionId: "opt-pressure-advance",
        text: "保持压力推进，逼迫孙刘联盟仓促接战",
        nextNodeId: "node-east-wind",
        summary: "你试图以兵力优势压垮对手，但重新接近火攻风险。",
        effect: {
          flags: ["pressure_advance"]
        }
      }
    ]
  },
  {
    nodeId: "node-ending-historical",
    storyId: mockStory.storyId,
    type: "ending",
    title: "火烧赤壁",
    text:
      "东风助火，江面火船疾进。连环船阵迅速蔓延成烈焰，曹军大败北撤。你的一统之势被迫中断，三分格局由此成形。",
    options: [],
    endingKey: "historical_defeat",
    unlockAchievementId: "ach-history-witness"
  },
  {
    nodeId: "node-ending-cautious",
    storyId: mockStory.storyId,
    type: "ending",
    title: "险渡火局",
    text:
      "火攻未能一举摧毁曹军。你虽仍受疫病和水战制约，却保住主力，江东必须面对更漫长的消耗战。",
    options: [],
    endingKey: "cautious_survival",
    unlockAchievementId: "ach-break-chain"
  },
  {
    nodeId: "node-ending-stalemate",
    storyId: mockStory.storyId,
    type: "ending",
    title: "隔江相持",
    text:
      "更充分的情报让你避开决战陷阱。战事转入相持，统一速度放缓，但曹军没有在赤壁遭遇毁灭性打击。",
    options: [],
    endingKey: "strategic_stalemate",
    unlockAchievementId: "ach-watchful-commander"
  }
];

export const initialGraphData: GraphData = {
  nodes: mockCharacters.map((character, index) => ({
    id: `graph-node-${character.characterId}`,
    characterId: character.characterId,
    label: character.name,
    role: character.role,
    camp: character.camp,
    x: [240, 120, 420, 420][index] ?? 240,
    y: [160, 320, 100, 280][index] ?? 160,
    size: character.characterId === mockStory.protagonistCharacterId ? 64 : 52,
    color: character.avatarColor
  })),
  edges: mockCharacters.flatMap((character) =>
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
