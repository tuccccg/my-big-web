import { NextResponse } from "next/server";

interface IfEndingRequestBody {
  character?: string;
  context?: string;
  fictionalChoice?: string;
}

const fallbackEnding =
  "他选择了另一条岔路，短暂避开了史书上的败局，却也失去原本命运中的确定性。新的结局并非全然胜利，而是在权衡、迟疑与代价中，开启一段更难被后人断言的平行人生。";

export async function POST(request: Request) {
  const body = (await request.json()) as IfEndingRequestBody;
  const character = body.character?.trim() || "该人物";
  const context = body.context?.trim() || "关键历史困境";
  const fictionalChoice = body.fictionalChoice?.trim() || "另一种选择";
  const apiKey = process.env.DEEPSEEK_API_KEY;

  const prompt = `如果${character}在${context}下选择了${fictionalChoice}，请给出一个 100 字左右的简短魔改结局。`;

  if (!apiKey) {
    return NextResponse.json({
      ending: fallbackEnding,
      source: "fallback"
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
            content:
              "你是历史向互动叙事游戏策划。输出中文纯文本，不要标题，不要列表，约100字。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 180
      })
    });

    if (!response.ok) {
      return NextResponse.json({
        ending: fallbackEnding,
        source: "deepseek-error"
      });
    }

    const payload = await response.json();
    const ending =
      payload?.choices?.[0]?.message?.content?.trim() || fallbackEnding;

    return NextResponse.json({
      ending,
      source: "deepseek"
    });
  } catch {
    return NextResponse.json({
      ending: fallbackEnding,
      source: "fallback-error"
    });
  }
}
