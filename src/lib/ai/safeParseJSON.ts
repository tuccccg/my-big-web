import { fallbackCaoCaoStory } from "@/lib/ai/fallbackStory";

export interface SafeParseJSONResult<T> {
  data: T;
  usedFallback: boolean;
  warning?: string;
}

export function safeParseJSON<T>(
  rawString: string,
  fallbackData: T = fallbackCaoCaoStory as T
): SafeParseJSONResult<T> {
  const cleanedString = rawString
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .replace(/^\s+|\s+$/g, "")
    .replace(/^\n+|\n+$/g, "");

  try {
    return {
      data: JSON.parse(cleanedString) as T,
      usedFallback: false
    };
  } catch {
    return {
      data: fallbackData,
      usedFallback: true,
      warning: "AI 返回格式异常，已自动切换为保底剧本。"
    };
  }
}
