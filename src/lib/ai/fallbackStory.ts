import type { ExtractedStoryData } from "@/types/story";

export const fallbackCaoCaoStory: ExtractedStoryData = {
  character_name: "曹操",
  era: "东汉末年",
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
        "赤壁前夜，江北大营潮气沉沉。北方士卒不习水战，疫病的阴影在军中蔓延，曹操必须在速战求统与稳军避险之间作出决断。",
      historical_choice: "采纳连环船之策，先稳住军心，再图决战。",
      fictional_choice: "暂缓渡江，拆分船阵并集中时间操练水军。",
      real_consequence: "连环船短期稳定了军心，却也让火攻在赤壁形成连锁崩溃。"
    },
    {
      order: 2,
      context:
        "东风忽起，斥候回报江东船队异动。有人主张只是虚张声势，有人则惊觉火攻将至，曹操需要立即判断真伪。",
      historical_choice: "维持现有阵型，相信兵力优势足以压制敌军。",
      fictional_choice: "连夜拆索，各船拉开距离，改以分散防御迎敌。",
      real_consequence: "曹军错失最后调整机会，赤壁火势迅速吞没船阵与士气。"
    },
    {
      order: 3,
      context:
        "大败之后，退路拥塞，人心浮动。曹操必须决定是尽快北撤保住根基，还是留下精锐重整江南战局。",
      historical_choice: "果断北撤，收拢残部，保住北方统治基础。",
      fictional_choice: "留精锐扼守江陵，试图在南线再组织一轮反击。",
      real_consequence: "曹操退守北方后得以恢复元气，而天下也逐步走向三分定型。"
    }
  ]
};
