interface GenerateEndingRequestBody {
  character_name?: string;
  character?: string;
  context?: string;
  fictional_choice?: string;
  fictionalChoice?: string;
}

const fallbackEnding =
  "他踏入另一条命运支流，短暂改写了败局，却也让史书从此多出一段无人敢断言的异闻。";

function textResponse(text: string) {
  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache"
    }
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as GenerateEndingRequestBody;
  const character =
    body.character_name?.trim() || body.character?.trim() || "该人物";
  const context = body.context?.trim() || "关键历史困境";
  const fictionalChoice =
    body.fictional_choice?.trim() || body.fictionalChoice?.trim() || "另一种选择";
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return textResponse(fallbackEnding);
  }

  const prompt = `如果${character}在${context}下选择了${fictionalChoice}，请给出一个 100 字左右的简短魔改结局。`;

  try {
    const deepseekResponse = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        stream: true,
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

    if (!deepseekResponse.ok || !deepseekResponse.body) {
      return textResponse(fallbackEnding);
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    let buffer = "";

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const reader = deepseekResponse.body?.getReader();

        if (!reader) {
          controller.enqueue(encoder.encode(fallbackEnding));
          controller.close();
          return;
        }

        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";

            for (const line of lines) {
              const trimmedLine = line.trim();

              if (!trimmedLine.startsWith("data:")) {
                continue;
              }

              const data = trimmedLine.replace(/^data:\s*/, "");

              if (data === "[DONE]") {
                controller.close();
                return;
              }

              try {
                const payload = JSON.parse(data) as {
                  choices?: Array<{ delta?: { content?: string } }>;
                };
                const content = payload.choices?.[0]?.delta?.content;

                if (content) {
                  controller.enqueue(encoder.encode(content));
                }
              } catch {
                // Ignore malformed SSE fragments and keep consuming the stream.
              }
            }
          }

          controller.close();
        } catch {
          controller.enqueue(encoder.encode(fallbackEnding));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache"
      }
    });
  } catch {
    return textResponse(fallbackEnding);
  }
}
