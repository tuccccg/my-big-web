import { NextResponse } from "next/server";
import { fallbackHistoricalAppraisal } from "@/lib/ai/historicalAppraisal";

interface HistoricalAppraisalRequestBody {
  userPath?: string;
  realPath?: string;
}

const fallbackResponse = {
  historicalAppraisal: fallbackHistoricalAppraisal,
  source: "fallback" as const
};

function buildPrompt(userPath: string, realPath: string) {
  return [
    "你是一位庄重、克制、尊重史实的历史评注者。",
    `用户的抉择路径：${userPath}`,
    `真实历史轨迹：${realPath}`,
    "请基于唯物史观，评估用户选择中的洞察与局限。",
    "要求：",
    "1. 只评价思维方式，不篡改正史。",
    "2. 既指出选择的合理价值，也指出脱离时代条件的风险。",
    "3. 语气温和、典雅、有判断力。",
    "4. 输出 120 到 180 字中文纯文本。",
    "5. 末尾必须附上一句以“金句总结：”开头的总结。"
  ].join("\n");
}

function normalizeBody(payload: unknown): HistoricalAppraisalRequestBody {
  if (!payload || typeof payload !== "object") {
    return {};
  }

  const record = payload as Record<string, unknown>;

  return {
    userPath: typeof record.userPath === "string" ? record.userPath : undefined,
    realPath: typeof record.realPath === "string" ? record.realPath : undefined
  };
}

export async function POST(request: Request) {
  try {
    const body = normalizeBody(await request.json().catch(() => null));
    const userPath = body.userPath?.trim() || "用户未提供抉择路径。";
    const realPath = body.realPath?.trim() || "用户未提供真实历史轨迹。";
    const apiKey = process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json(fallbackResponse);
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
              "你是历史评注者。只输出中文纯文本，不要标题，不要列表，不要 Markdown。"
          },
          {
            role: "user",
            content: buildPrompt(userPath, realPath)
          }
        ],
        temperature: 0.55,
        max_tokens: 260
      })
    });

    if (!response.ok) {
      return NextResponse.json({
        historicalAppraisal: fallbackHistoricalAppraisal,
        source: "deepseek-error",
        warning: "史学路径评测生成失败，已切换为保底史评。"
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

    const historicalAppraisal =
      payload?.choices?.[0]?.message?.content?.trim() || fallbackHistoricalAppraisal;

    return NextResponse.json({
      historicalAppraisal,
      source: "deepseek"
    });
  } catch {
    return NextResponse.json({
      historicalAppraisal:
        "你在决策前展现出先辨条件、后谈雄心的判断力，这比单纯追逐胜负更接近历史的真实逻辑。可取之处，在于你意识到军心、地利、疫病与补给会共同塑造战争走向；局限之处，则是再高明的个人抉择也难以彻底改写结构性的南北分势。历史启发我们的，从来不是任意改命，而是理解人在时代中的尺度。金句总结：看清局势的人，才配谈改变局势。",
      source: "fallback-error"
    });
  }
}
