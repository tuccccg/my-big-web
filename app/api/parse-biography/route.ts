import { NextResponse } from "next/server";
import { fallbackCaoCaoStory } from "@/lib/ai/fallbackStory";
import { safeParseJSON } from "@/lib/ai/safeParseJSON";
import type { ExtractedStoryData } from "@/types/story";

interface ParseBiographyRequestBody {
  biography?: string;
}

function buildSystemPrompt(biography: string) {
  return `你是一位资深历史编辑兼游戏策划。你的任务是深度分析输入的传记文本 ${biography}。
请从中提取出 3 到 5 个重大的历史抉择节点，并严格按照以下 JSON 格式输出，不要包含任何 markdown 标记（如 \`\`\`json），确保可以被 JSON.parse() 直接解析：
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

function normalizeExtractedResult(value: unknown): ExtractedStoryData {
  if (!isRecord(value)) {
    return fallbackCaoCaoStory;
  }

  const keyNodes = value.key_nodes;

  if (
    typeof value.character_name !== "string" ||
    typeof value.era !== "string" ||
    !Array.isArray(keyNodes) ||
    keyNodes.length < 3
  ) {
    return fallbackCaoCaoStory;
  }

  return {
    character_name: value.character_name,
    era: value.era,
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

export async function POST(request: Request) {
  const body = (await request.json()) as ParseBiographyRequestBody;
  const biography = (body.biography ?? "").trim();
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (biography.length < 500) {
    return NextResponse.json(
      {
        error: "Biography is too short",
        message: "内容不足500字，请手动粘贴更详细的人物生平"
      },
      { status: 400 }
    );
  }

  const truncatedBiography = biography.slice(0, 5000);
  const systemPrompt = buildSystemPrompt(truncatedBiography);

  if (!apiKey) {
    return NextResponse.json({
      data: fallbackCaoCaoStory,
      source: "fallback",
      truncated: biography.length > 5000,
      warning: "DeepSeek API 未配置，已自动切换为保底剧本。"
    });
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
            content: systemPrompt
          },
          {
            role: "user",
            content: "请直接输出 JSON。"
          }
        ],
        temperature: 0.45,
        max_tokens: 1800,
        response_format: {
          type: "json_object"
        }
      })
    });

    if (!response.ok) {
      return NextResponse.json({
        data: fallbackCaoCaoStory,
        source: "deepseek-error",
        truncated: biography.length > 5000,
        warning: "AI 剧本生成失败，已自动切换为保底剧本。"
      });
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    const parsedResult = safeParseJSON<ExtractedStoryData>(
      String(content ?? ""),
      fallbackCaoCaoStory
    );

    return NextResponse.json({
      data: normalizeExtractedResult(parsedResult.data),
      source: "deepseek",
      truncated: biography.length > 5000,
      warning: parsedResult.warning
    });
  } catch {
    return NextResponse.json({
      data: fallbackCaoCaoStory,
      source: "fallback-error",
      truncated: biography.length > 5000,
      warning: "AI 返回异常，已自动切换为保底剧本。"
    });
  }
}
