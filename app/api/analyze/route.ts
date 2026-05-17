import { NextResponse } from "next/server";
import type { ChoiceRecord } from "@/types/story";

interface AnalyzeRequestBody {
  storyTitle?: string;
  choices?: ChoiceRecord[];
}

const fallbackAnalysis =
  "这条故事线里的曹操从急于统一转向更细腻的风险判断。他仍保持强烈的进取心，但每一次选择都让他更清楚地感到：江东水战、疫病和孙刘联盟，会把胜负从兵力优势拉回到人心与时势。";

function buildDeepSeekPrompt(storyTitle: string, choices: ChoiceRecord[]) {
  const choiceLines = choices
    .map(
      (choice, index) =>
        `${index + 1}. 节点 ${choice.nodeId}，选择「${choice.optionText}」，进入 ${choice.nextNodeId}`
    )
    .join("\n");

  return `你是一位严谨但有叙事能力的历史学家。
用户正在体验《${storyTitle}》的平行时空模拟器。
请根据用户的选择记录，用约 100 字解读该历史人物在这条平行故事线中的心境变化。

要求：
- 只输出中文分析文本。
- 不要使用列表。
- 语气克制，有历史感。
- 聚焦人物心境，不要复述完整剧情。

用户选择记录：
${choiceLines || "用户尚未做出选择。"}`;
}

export async function POST(request: Request) {
  const body = (await request.json()) as AnalyzeRequestBody;
  const choices = body.choices ?? [];
  const storyTitle = body.storyTitle ?? "历史人物模拟器";
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const prompt = buildDeepSeekPrompt(storyTitle, choices);

  if (!apiKey) {
    return NextResponse.json({
      analysis: fallbackAnalysis,
      source: "fallback",
      prompt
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
            "你是历史学家，擅长从选择记录中分析历史人物的心理变化。"
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 220
    })
  });

  if (!response.ok) {
    return NextResponse.json({
      analysis: fallbackAnalysis,
      source: "deepseek-error"
    });
  }

  const data = await response.json();
  const analysis =
    data?.choices?.[0]?.message?.content?.trim() || fallbackAnalysis;

  return NextResponse.json({
    analysis,
    source: "deepseek"
  });
}
