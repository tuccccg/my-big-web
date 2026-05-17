import { NextResponse } from "next/server";

interface OpinionAppraisalRequestBody {
  characterName?: string;
  endingTitle?: string;
  endingStory?: string;
  userOpinion?: string;
  userPath?: string;
  realPath?: string;
}

const fallbackOpinionAppraisal =
  "优点：你的看法能抓住魔改结局中的关键转折，愿意从人物处境和时代压力两方面理解选择，不只是简单判断对错。\n缺点：论证还可以更具体一些，例如补充资源、地理、人心或制度条件，否则容易把历史变化理解成单个人的一念之间。\n综合评价：这是一种有历史想象力的判断，若能继续把个人选择放回时代结构中，会更有说服力。";

function normalizeBody(payload: unknown): OpinionAppraisalRequestBody {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  const record = payload as Record<string, unknown>;

  return {
    characterName:
      typeof record.characterName === "string" ? record.characterName : undefined,
    endingTitle:
      typeof record.endingTitle === "string" ? record.endingTitle : undefined,
    endingStory:
      typeof record.endingStory === "string" ? record.endingStory : undefined,
    userOpinion:
      typeof record.userOpinion === "string" ? record.userOpinion : undefined,
    userPath: typeof record.userPath === "string" ? record.userPath : undefined,
    realPath: typeof record.realPath === "string" ? record.realPath : undefined
  };
}

function buildPrompt(body: Required<OpinionAppraisalRequestBody>) {
  return [
    "你是一位历史思辨课老师，正在评价用户对一个历史人物 IF 魔改结局的看法。",
    `历史人物：${body.characterName}`,
    `结局标题：${body.endingTitle}`,
    `魔改结局：${body.endingStory}`,
    `用户选择路径：${body.userPath}`,
    `正史轨迹：${body.realPath}`,
    `用户看法：${body.userOpinion}`,
    "请评价用户看法本身，而不是重新创作结局。",
    "要求：",
    "1. 必须包含三段，并分别以“优点：”“缺点：”“综合评价：”开头。",
    "2. 优点要指出用户洞察到的历史逻辑或人物处境。",
    "3. 缺点要指出论证中忽略的时代条件、资源约束或因果跳跃。",
    "4. 语气温和、有判断力，不嘲讽用户。",
    "5. 输出 160 到 240 字中文纯文本，不要 Markdown。"
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const body = normalizeBody(await request.json().catch(() => null));
    const userOpinion = body.userOpinion?.trim() ?? "";

    if (userOpinion.length < 6) {
      return NextResponse.json(
        {
          opinionAppraisal:
            "先写下更完整的看法吧，至少说明你赞同或质疑这个魔改结局的原因。",
          source: "validation"
        },
        { status: 400 }
      );
    }

    const normalizedBody: Required<OpinionAppraisalRequestBody> = {
      characterName: body.characterName?.trim() || "历史人物",
      endingTitle: body.endingTitle?.trim() || "魔改人生",
      endingStory: body.endingStory?.trim() || "魔改结局暂未提供。",
      userOpinion,
      userPath: body.userPath?.trim() || "用户选择路径暂未提供。",
      realPath: body.realPath?.trim() || "正史轨迹暂未提供。"
    };
    const apiKey = process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        opinionAppraisal: fallbackOpinionAppraisal,
        source: "fallback",
        warning: "DeepSeek API 未配置，已使用本地保底评价。"
      });
    }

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
            content:
              "你是历史思辨课老师，只输出中文纯文本，评价必须包含优点、缺点、综合评价。"
          },
          {
            role: "user",
            content: buildPrompt(normalizedBody)
          }
        ],
        temperature: 0.6,
        max_tokens: 360
      })
    });

    if (!response.ok) {
      return NextResponse.json({
        opinionAppraisal: fallbackOpinionAppraisal,
        source: "deepseek-error",
        warning: "用户看法评价生成失败，已切换为保底评价。"
      });
    }

    const payload = (await response.json().catch(() => null)) as
      | {
          choices?: Array<{
            message?: {
              content?: string;
            };
          }>;
        }
      | null;

    return NextResponse.json({
      opinionAppraisal:
        payload?.choices?.[0]?.message?.content?.trim() || fallbackOpinionAppraisal,
      source: "deepseek"
    });
  } catch {
    return NextResponse.json({
      opinionAppraisal: fallbackOpinionAppraisal,
      source: "fallback-error",
      warning: "用户看法评价异常，已切换为保底评价。"
    });
  }
}
