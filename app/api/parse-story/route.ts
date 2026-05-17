import { NextResponse } from "next/server";
import { fallbackCaoCaoStory } from "@/lib/ai/fallbackStory";
import { fallbackHistoricalAppraisal } from "@/lib/ai/historicalAppraisal";
import { safeParseJSON } from "@/lib/ai/safeParseJSON";
import type { StoryData } from "@/types/story";

interface ParseStoryRequestBody {
  type?: "url" | "demo";
  value?: string;
}

const demoStoryCache = new Map<string, StoryData>([
  [
    "caocao",
    {
      character_name: "曹操",
      era: "东汉末年",
      historicalAppraisal: fallbackHistoricalAppraisal,
      real_trajectory: [
        {
          year: "建安十三年 (208年)",
          event: "曹操统一北方后率军南下",
          result: "顺利迫降荆州刘琮，声势达到顶峰。"
        },
        {
          year: "建安十三年冬 (208年)",
          event: "赤壁之战爆发",
          result: "孙刘联军用火攻大破曹军，曹操烧船退回北方。"
        },
        {
          year: "建安二十五年 (220年)",
          event: "曹操于洛阳逝世",
          result: "同年其子曹丕称帝，追尊曹操为武皇帝。"
        }
      ],
      key_nodes: [
        {
          order: 1,
          context:
            "建安十三年冬，曹操率大军压至赤壁。北方士卒不习水战，军中疫病暗生，荆州新降之众也未完全归心。眼前只要渡江击破孙刘，天下似乎便可一统，但江风、病气与人心都在提醒他：胜势之中已有裂缝。",
          historical_choice: "采纳连环船之策，将战船相连以稳定军心，准备正面决战。",
          fictional_choice: "暂缓渡江，拆散船阵，先整训水军并清理疫病营帐。",
          real_consequence:
            "连环船短期稳定了军心，却让火攻在赤壁形成连锁灾难，曹军水寨迅速崩溃。"
        },
        {
          order: 2,
          context:
            "黄盖遣书来降，言辞恳切，江东营中也传出不稳的消息。谋士有人提醒此事过于顺利，也有人认为孙刘联盟本就仓促，内部裂痕迟早会出现。曹操必须判断，这是胜利前的机会，还是敌人递来的火种。",
          historical_choice: "相信黄盖诈降并未成形，允许其船队接近江北水寨。",
          fictional_choice: "只准黄盖小船离队受检，主船队不得靠近连环大营。",
          real_consequence:
            "黄盖火船顺风冲入曹军水寨，赤壁火势由此爆发，北军阵脚大乱。"
        },
        {
          order: 3,
          context:
            "火光吞没江面后，败军沿华容道北撤。道路泥泞，士卒疲惫，追兵随时可能逼近。曹操必须在保住核心军政班底、收拢残部、还是冒险回头稳住南线之间作出最后选择。",
          historical_choice: "果断北撤，保全核心将领与北方根基。",
          fictional_choice: "命曹仁死守江陵，自己留在南线重整残军再战。",
          real_consequence:
            "曹操退回北方后保住基本盘，但统一南方的窗口关闭，三分格局逐渐形成。"
        }
      ]
    }
  ],
  [
    "liubei",
    {
      character_name: "刘备",
      era: "东汉末年",
      real_trajectory: [
        {
          year: "建安十三年 (208年)",
          event: "长坂坡败走",
          result: "刘备几乎失去立足之地，但仁义名声进一步强化。"
        },
        {
          year: "建安十三年冬 (208年)",
          event: "孙刘联盟赤壁破曹",
          result: "刘备获得荆州立足点，进入三分天下的牌局。"
        },
        {
          year: "章武元年 (221年)",
          event: "刘备于成都称帝",
          result: "蜀汉政权正式建立，延续汉室正统叙事。"
        }
      ],
      key_nodes: [
        {
          order: 1,
          context:
            "荆州风雨飘摇，刘表病逝后局势骤变。曹操南下，刘琮投降，刘备带着百姓与残军仓促南撤。身后是虎狼追兵，身边是哭号民众，他必须在仁义名声与军事生存之间做出艰难取舍。",
          historical_choice: "继续携民南撤，不忍弃百姓独自逃生。",
          fictional_choice: "精选轻骑先走，留下文书安民，迅速抢占江陵军资。",
          real_consequence:
            "刘备因携民而行军缓慢，长坂坡遭曹军追击，几乎失去立足之地。"
        },
        {
          order: 2,
          context:
            "长坂败后，刘备退至江夏，兵少地窄，曹操声势如日中天。诸葛亮请命赴东吴求盟，但孙权是否愿意抗曹仍是未知。刘备此刻必须决定，是继续押注联吴抗曹，还是向曹操低头换取喘息。",
          historical_choice: "派诸葛亮出使东吴，促成孙刘联盟抗曹。",
          fictional_choice: "向曹操请降称臣，换取宗室名义下的封地与兵权。",
          real_consequence:
            "孙刘联盟最终在赤壁击败曹操，刘备得以获得荆州立足点。"
        },
        {
          order: 3,
          context:
            "入蜀之后，刘备终于拥有益州根基，却也背负夺同宗之地的道义压力。荆州、益州与汉室旗号都需要一个新的政治叙事来整合。称王称帝，或继续以汉臣自居，每一步都关乎人心。",
          historical_choice: "在曹丕篡汉后称帝，建立蜀汉政权。",
          fictional_choice: "暂缓称帝，以汉中王身份联吴北伐，避免正统争议扩大。",
          real_consequence:
            "刘备称帝延续汉室旗号，但蜀汉也正式成为三国鼎立的一方政权。"
        }
      ]
    }
  ],
  [
    "zhugeliang",
    {
      character_name: "诸葛亮",
      era: "三国蜀汉",
      real_trajectory: [
        {
          year: "建安十二年 (207年)",
          event: "刘备三顾茅庐",
          result: "诸葛亮出山并提出隆中对，奠定蜀汉战略蓝图。"
        },
        {
          year: "建兴五年 (227年)",
          event: "诸葛亮上出师表北伐",
          result: "蜀汉以弱攻强，试图完成兴复汉室的政治理想。"
        },
        {
          year: "建兴十二年 (234年)",
          event: "诸葛亮病逝五丈原",
          result: "北伐失去核心统帅，蜀汉国势逐渐转入守势。"
        }
      ],
      key_nodes: [
        {
          order: 1,
          context:
            "刘备三顾茅庐，隆中草庐外春寒未尽。天下大势已乱，曹操挟天子而令诸侯，孙权据江东观望。诸葛亮若出山，便要把一生投入一个弱势宗室的复兴赌局。",
          historical_choice: "出山辅佐刘备，提出隆中对战略。",
          fictional_choice: "暂不出山，继续观察荆州与江东局势，等待更稳的入局时机。",
          real_consequence:
            "诸葛亮出山后帮助刘备确立联吴抗曹、据荆益而图中原的路线。"
        },
        {
          order: 2,
          context:
            "白帝城托孤，刘备病重，将幼主与蜀汉国运托付给诸葛亮。此时益州初定，夷陵新败，朝中人心未稳。诸葛亮必须决定以何种方式重新缝合这个脆弱国家。",
          historical_choice: "接受托孤，以丞相身份总揽政务，整顿法度。",
          fictional_choice: "主动分权给益州本土豪族，减少中央压力以换取短期稳定。",
          real_consequence:
            "诸葛亮以严密法度稳定蜀汉，但国家运转也高度依赖其个人能力。"
        },
        {
          order: 3,
          context:
            "五丈原秋风渐冷，北伐军粮道漫长，司马懿坚守不出。诸葛亮病势加重，却仍希望在有生之年撬动曹魏边防。退兵保国，还是强撑最后一击，已成为理想与国力的对峙。",
          historical_choice: "继续维持北伐态势，等待魏军露出破绽。",
          fictional_choice: "主动撤军休养，培养接班体系，十年后再图北伐。",
          real_consequence:
            "诸葛亮病逝五丈原，蜀汉北伐失去核心统帅，兴复汉室愈发渺茫。"
        }
      ]
    }
  ]
]);

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function buildSystemPrompt(input: string, randomSeed: string) {
  return `你是一位资深历史编辑兼游戏策划。你的任务是深度分析输入的传记文本或网页线索 ${input}。
本次生成随机种子：${randomSeed}。
请从中随机抽取或生成 3 到 5 个重大的历史抉择题。每个题目必须包含沉浸式背景、一个正史选项、一个魔改选项和正史后果。
如果输入只是视频链接、短链或标题线索，无法直接读取视频内容时，不要声称已经提取到字幕；请根据链接文本、人物线索或常见历史叙事生成可玩的历史抉择题。
题目和选项需要通过 DeepSeek 本次随机生成，同一人物也要避免每次都完全相同；但必须符合史实语境，严禁现代高科技乱入。
请严格按照以下 JSON 格式输出，不要包含任何 markdown 标记（如 \`\`\`json），确保可以被 JSON.parse() 直接解析：
{
  "character_name": "人物名",
  "era": "朝代/时代",
  "key_nodes": [
    {
      "order": 1,
      "context": "背景描述（时间、地点、面临的困境，要求语言有沉浸感）...",
      "historical_choice": "历史上他实际选择的行动",
      "fictional_choice": "一个合理的、且可能导致巨大分歧的虚构选项（必须符合当时的认知局限，严禁现代高科技乱入）",
      "real_consequence": "该选择导致的历史真实后果（一句话）"
    }
  ]
}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeStoryData(value: unknown): StoryData {
  if (!isRecord(value)) {
    return fallbackCaoCaoStory;
  }

  const keyNodes = Array.isArray(value.key_nodes) ? value.key_nodes : [];

  if (
    typeof value.character_name !== "string" ||
    typeof value.era !== "string" ||
    keyNodes.length === 0
  ) {
    return fallbackCaoCaoStory;
  }

  return {
    character_name: value.character_name,
    era: value.era,
    historicalAppraisal:
      typeof value.historicalAppraisal === "string"
        ? value.historicalAppraisal
        : fallbackHistoricalAppraisal,
    real_trajectory: Array.isArray(value.real_trajectory)
      ? value.real_trajectory.map((item) => {
          const record = isRecord(item) ? item : {};

          return {
            year: String(record.year ?? ""),
            event: String(record.event ?? ""),
            result: String(record.result ?? "")
          };
        })
      : fallbackCaoCaoStory.real_trajectory,
    key_nodes: keyNodes.slice(0, 5).map((node, index) => {
      const record = isRecord(node) ? node : {};

      return {
        order: Number(record.order) || index + 1,
        context: String(record.context ?? ""),
        historical_choice: String(record.historical_choice ?? ""),
        fictional_choice: String(record.fictional_choice ?? ""),
        real_consequence: String(record.real_consequence ?? "")
      };
    })
  };
}

function matchDemoStory(value: string) {
  const normalizedValue = value.trim().toLowerCase();

  if (normalizedValue.includes("liubei") || value.includes("刘备")) {
    return demoStoryCache.get("liubei");
  }

  if (normalizedValue.includes("zhugeliang") || value.includes("诸葛亮")) {
    return demoStoryCache.get("zhugeliang");
  }

  if (normalizedValue.includes("caocao") || value.includes("曹操")) {
    return demoStoryCache.get("caocao");
  }

  return demoStoryCache.get(normalizedValue) ?? demoStoryCache.get("caocao");
}

export async function POST(request: Request) {
  const body = (await request.json()) as ParseStoryRequestBody;
  const type = body.type;
  const value = (body.value ?? "").trim();

  if (!value) {
    return NextResponse.json(fallbackCaoCaoStory);
  }

  if (type === "demo") {
    await delay(2000);
    return NextResponse.json(matchDemoStory(value) ?? fallbackCaoCaoStory);
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  const truncatedInput = value.slice(0, 5000);
  const randomSeed = globalThis.crypto?.randomUUID?.() ?? String(Date.now());

  if (!apiKey) {
    return NextResponse.json(matchDemoStory(value) ?? fallbackCaoCaoStory);
  }

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(truncatedInput, randomSeed)
          },
          {
            role: "user",
            content:
              "请直接输出 JSON，不要解释。请让 key_nodes 像互动题目一样可选择，historical_choice 是正确正史选项，fictional_choice 是会触发魔改结局的错误选项。"
          }
        ],
        temperature: 0.85,
        max_tokens: 1800,
        response_format: {
          type: "json_object"
        }
      })
    });

    if (!response.ok) {
      return NextResponse.json(matchDemoStory(value) ?? fallbackCaoCaoStory);
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    const parsedResult = safeParseJSON<StoryData>(
      String(content ?? ""),
      matchDemoStory(value) ?? fallbackCaoCaoStory
    );

    return NextResponse.json(normalizeStoryData(parsedResult.data));
  } catch {
    return NextResponse.json(matchDemoStory(value) ?? fallbackCaoCaoStory);
  }
}
