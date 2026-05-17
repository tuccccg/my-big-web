"use client";

export type DemoStoryKey = "caocao" | "liubei" | "zhugeliang";

interface DemoCard {
  key: DemoStoryKey;
  avatar: string;
  name: string;
  desc: string;
}

interface HomePageProps {
  urlValue?: string;
  onUrlChange?: (value: string) => void;
  onParse: () => void;
  onLoadDemo: (storyKey: DemoStoryKey) => void;
}

const demoCards: DemoCard[] = [
  {
    key: "caocao",
    avatar: "曹",
    name: "曹操",
    desc: "东汉末年权臣"
  },
  {
    key: "liubei",
    avatar: "刘",
    name: "刘备",
    desc: "蜀汉昭烈帝"
  },
  {
    key: "zhugeliang",
    avatar: "诸",
    name: "诸葛亮",
    desc: "蜀汉丞相"
  }
];

export function HomePage({
  urlValue = "",
  onUrlChange,
  onParse,
  onLoadDemo
}: HomePageProps) {
  return (
    <div className="page active" id="page-home">
      <div className="home-page">
        <div className="home-bg" />
        <div className="river-animation" />
        <div className="water-ripple" />
        <div className="water-ripple" />
        <div className="water-ripple" />

        <header className="header">
          <button className="user-btn" title="个人中心" type="button">
            个人
          </button>
        </header>

        <section className="hero">
          <h1 className="hero-title">织剧视界</h1>
          <p className="hero-subtitle">穿越历史 · 亲历人生</p>
        </section>

        <a className="scroll-indicator" href="#input-section" aria-label="向下探索">
          <span>向下探索</span>
          <span className="scroll-line" />
        </a>
      </div>

      <section className="input-section" id="input-section">
        <div className="input-container">
          <h2 className="input-title">开始你的历史之旅</h2>

          <div className="input-card">
            <label className="input-label" htmlFor="url-input">
              复制抖音视频链接
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                className="url-input"
                id="url-input"
                placeholder="https://v.douyin.com/xxxxx"
                value={urlValue}
                onChange={(event) => onUrlChange?.(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    onParse();
                  }
                }}
              />
              <button className="submit-btn" type="button" onClick={onParse}>
                解析
              </button>
            </div>
          </div>

          <div className="divider">
            <div className="divider-line" />
            <span className="divider-text">或选择历史人物</span>
            <div className="divider-line" />
          </div>

          <div className="demo-grid">
            {demoCards.map((card) => (
              <button
                className="demo-card"
                key={card.key}
                type="button"
                onClick={() => onLoadDemo(card.key)}
              >
                <span className="demo-avatar">{card.avatar}</span>
                <span className="demo-name">{card.name}</span>
                <span className="demo-desc">{card.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
