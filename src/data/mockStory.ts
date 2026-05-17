import type { Character, GraphData, Node, Story, StoryTree } from "@/types/story";

export const mockStory: Story = {
  storyId: "story-chibi-caocao",
  title: "赤壁之战：曹操视角",
  url: "mock://douyin/chibi-caocao",
  subtitles:
    "建安十三年，曹操率大军南下，意图一统江东。长江之上，风向、疫病、谋士意见与盟军动向交织成一场关键抉择。",
  protagonistCharacterId: "char-caocao",
  entryNodeId: "node_1",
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

const caocaoHistoricalRecord =
  "建安十三年冬，曹操南征至赤壁。北军不习水战，军中疫病渐起；孙刘联军把握江风与火攻窗口，大破曹军。曹操烧船北退，南方统一窗口关闭，魏、蜀、吴三分格局由此走向成形。";

const caocaoInsight =
  "曹操的心境并非单纯轻敌，而是处在胜势惯性与现实边界的拉扯中：他刚取荆州，兵锋极盛，因此更容易相信组织规模可以压过水战短板。赤壁给出的智慧，是强者最需要警惕自己的连续胜利；真正的统帅之明，不只在于敢进，也在于看见天时、地利、人心何时已经不再站在自己一边。";

export const caocaoStoryTree: StoryTree = {
  startNodeId: "node_1",
  nodes: {
    node_1: {
      id: "node_1",
      chapter: "第一章 · 赤壁风起",
      text:
        "建安十三年冬，大军压至赤壁，北方将士不习水战，晕浪者十之八九。周瑜黄盖在对岸虎视眈眈，此时谋士献上“铁锁连舟”之策，你待如何？",
      options: [
        {
          optionId: "opt_chain_ships",
          text: "采纳连环船之策，锁战船以稳军心。",
          nextNodeId: "node_2_history",
          isHistorical: true,
          summary: "你选择用铁索连船缓解士卒晕船，短期稳定了军心，也把船阵命运绑在同一阵风里。",
          effect: {
            relationshipChanges: [
              {
                sourceCharacterId: "char-caocao",
                targetCharacterId: "char-xunyou",
                type: "advisor",
                label: "采纳稳军之策",
                strengthDelta: 4,
                description: "曹操以组织力稳定水寨，却留下火攻隐患。"
              }
            ],
            flags: ["ships_chained"]
          }
        },
        {
          optionId: "opt_retreat_north_bank",
          text: "拒绝连环，令全军暂缓渡江，退守江北营帐。",
          nextNodeId: "node_2_if_path",
          isHistorical: false,
          summary: "你放弃速胜节奏，避开连环火攻的直接风险，但军中疫病和新降之众开始放大另一种危机。",
          effect: {
            relationshipChanges: [
              {
                sourceCharacterId: "char-caocao",
                targetCharacterId: "char-xunyou",
                type: "advisor",
                label: "转向谨慎",
                strengthDelta: 10,
                description: "曹操明显倾向谋士的保守判断，以时间换取水战准备。"
              }
            ],
            flags: ["north_bank_delay", "fleet_dispersed"]
          }
        }
      ]
    },
    node_2_history: {
      id: "node_2_history",
      chapter: "第二章 · 烈火张天",
      text:
        "你锁了战船，江面平稳如陆地。然而当夜狂风大作，黄盖率数十艘火船顺风冲锋，烈火瞬间蔓延！此时你是否亲自断后撤退？",
      options: [
        {
          optionId: "opt_huarong_retreat",
          text: "狼狈撤走，走华容道退回北方。",
          nextNodeId: "ending_real_history",
          isHistorical: true,
          summary: "你承认南线已不可为，先保核心班底与北方根基。",
          effect: {
            relationshipChanges: [
              {
                sourceCharacterId: "char-caocao",
                targetCharacterId: "char-zhouyu",
                type: "opponent",
                label: "赤壁败退",
                strengthDelta: 8,
                description: "周瑜抓住曹军连环船的致命弱点，迫使曹操北撤。"
              }
            ],
            flags: ["huarong_retreat", "fire_attack_exposed"]
          }
        },
        {
          optionId: "opt_counterattack_jingzhou",
          text: "孤注一掷，调集荆州水军拼死反扑。",
          nextNodeId: "ending_caocao_died",
          isHistorical: false,
          summary: "你把败势当作最后赌局，试图用威望强压混乱，却把统帅暴露在火海与溃兵之间。",
          effect: {
            relationshipChanges: [
              {
                sourceCharacterId: "char-caocao",
                targetCharacterId: "char-zhouyu",
                type: "opponent",
                label: "火海决死",
                strengthDelta: 14,
                description: "曹操强行反扑，反而让周瑜获得围歼中枢的机会。"
              }
            ],
            flags: ["desperate_counterattack"]
          }
        }
      ]
    },
    node_2_if_path: {
      id: "node_2_if_path",
      chapter: "第二章 · 偏安之抉",
      text:
        "你拒绝了连环船并退守江北。周瑜火攻无从下手。但北方疫病大面积爆发，军心涣散，刘备趁机派人来劝降荆州新兵，你该如何应对？",
      options: [
        {
          optionId: "opt_force_sick_battle",
          text: "斩杀来使，强行带病发动决战。",
          nextNodeId: "ending_failed_battle",
          isHistorical: false,
          summary: "你用威权压住动摇，却让病气、恐惧和水战短板一同被推上战场。",
          effect: {
            relationshipChanges: [
              {
                sourceCharacterId: "char-caocao",
                targetCharacterId: "char-liubei",
                type: "opponent",
                label: "激化新兵离心",
                strengthDelta: 10,
                description: "刘备抓住荆州新兵未稳的裂缝，让曹军内部承压。"
              }
            ],
            flags: ["sick_forced_battle"]
          }
        },
        {
          optionId: "opt_smart_retreat",
          text: "果断放弃荆州，全军无损撤回许昌屯田。",
          nextNodeId: "ending_smart_retreat",
          isHistorical: false,
          summary: "你承认此时的南征收益已经低于代价，保存组织力，转向长期国力经营。",
          effect: {
            relationshipChanges: [
              {
                sourceCharacterId: "char-caocao",
                targetCharacterId: "char-liubei",
                type: "rival",
                label: "错失扩张窗口",
                strengthDelta: -6,
                description: "曹操撤回北方，给孙刘喘息空间，也避免主力被拖入江南泥潭。"
              }
            ],
            flags: ["smart_retreat", "xuchang_farming"]
          }
        }
      ]
    },
    ending_real_history: {
      id: "ending_real_history",
      chapter: "正史结局 · 华容余烬",
      text:
        "东风助火，江面火船疾进。连环船阵迅速蔓延成烈焰，曹军大败北撤。你保住了北方根基，却失去了顺势吞并江东的窗口，三分天下的轮廓从赤壁火光中显影。",
      options: [],
      endingKey: "historical_defeat",
      endingSubtitle: "唯一正史路径完成",
      pathAppraisal:
        "AI 路径评价：这条路径完全贴合正史。它显示曹操在胜势中选择了最能稳住眼前军心的方案，却低估了水战、风向与敌方火攻的联合作用。正史不是“选错一步就败”，而是一连串优势惯性把风险推到不可逆的临界点。",
      historicalRecord: caocaoHistoricalRecord,
      aiCharacterInsight: caocaoInsight,
      unlockAchievementId: "ach-history-witness"
    },
    ending_caocao_died: {
      id: "ending_caocao_died",
      chapter: "IF 结局 · 江火吞雄",
      text:
        "你没有选择北撤，而是亲率荆州水军反扑。火势、乱军与江东夹击让中军旗号断绝，曹操殒于赤壁。北方诸将仓促争权，曹魏秩序提前裂开，孙刘联盟则在震惊中瓜分荆襄。",
      options: [],
      endingKey: "caocao_died_at_chibi",
      endingSubtitle: "魔改 IF · 统帅殒命",
      pathAppraisal:
        "AI 路径评价：这条 IF 的关键不在火攻本身，而在失败后仍试图用个人威望逆转结构性败局。它有戏剧性，但代价极高；当水寨秩序已经崩溃，统帅亲临前线不再是勇决，而可能变成整个政权的风险暴露。",
      historicalRecord: caocaoHistoricalRecord,
      aiCharacterInsight: caocaoInsight,
      unlockAchievementId: "ach-if-firefall"
    },
    ending_failed_battle: {
      id: "ending_failed_battle",
      chapter: "IF 结局 · 病军南溃",
      text:
        "你斩杀来使，强令病军渡江。火攻虽未得手，疫病与离心却先一步击穿军心。荆州新兵阵前倒戈，水战败势扩大为全面溃散，曹军未被一把火吞没，却被自身疲敝拖垮。",
      options: [],
      endingKey: "failed_sick_battle",
      endingSubtitle: "魔改 IF · 强攻自败",
      pathAppraisal:
        "AI 路径评价：这条 IF 证明避开一个历史陷阱，并不等于赢得战争。你化解了连环火攻，却没有化解疫病、训练不足和新降之众不稳。强行决战把隐藏成本一次性兑现，失败更像组织承压后的自然坍塌。",
      historicalRecord: caocaoHistoricalRecord,
      aiCharacterInsight: caocaoInsight,
      unlockAchievementId: "ach-if-sick-rout"
    },
    ending_smart_retreat: {
      id: "ending_smart_retreat",
      chapter: "IF 结局 · 北归养锋",
      text:
        "你果断放弃荆州，携主力完整撤回许昌。南方暂归孙刘，北方却未伤筋骨。数年屯田整军后，曹魏以更稳的制度和粮秣再次南望；天下仍未统一，却少了一场毁灭性的赤壁大败。",
      options: [],
      endingKey: "smart_retreat",
      endingSubtitle: "魔改 IF · 以退为进",
      pathAppraisal:
        "AI 路径评价：这是最克制也最有战略耐心的 IF。它牺牲短期声势，换取主力、财政和政治秩序的完整保存。合理性较强，但仍要面对一个代价：孙刘获得更从容的整合时间，南北分裂未必消失，只是换了一种更漫长的形态。",
      historicalRecord: caocaoHistoricalRecord,
      aiCharacterInsight: caocaoInsight,
      unlockAchievementId: "ach-if-wise-retreat"
    }
  }
};

function buildNodesFromStoryTree(story: Story, tree: StoryTree): Node[] {
  return Object.values(tree.nodes).map((node) => ({
    nodeId: node.id,
    storyId: story.storyId,
    type: node.options.length > 0 ? "choice" : "ending",
    title: node.chapter,
    text: node.text,
    historicalChoiceId: node.options.find((option) => option.isHistorical)?.optionId,
    options: node.options.map((option) => ({
      optionId: option.optionId,
      text: option.text,
      nextNodeId: option.nextNodeId,
      summary:
        option.summary ??
        (option.isHistorical ? "你沿着正史轨迹继续前行。" : "你踏入一条新的 IF 支流。"),
      isHistorical: option.isHistorical,
      effect: option.effect
    })),
    endingKey: node.endingKey,
    endingSubtitle: node.endingSubtitle,
    pathAppraisal: node.pathAppraisal,
    historicalRecord: node.historicalRecord,
    aiCharacterInsight: node.aiCharacterInsight,
    unlockAchievementId: node.unlockAchievementId
  }));
}

export const mockNodes: Node[] = buildNodesFromStoryTree(mockStory, caocaoStoryTree);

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
