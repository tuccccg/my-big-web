"use client";

import type { FavoriteHistoricalBackground } from "@/types/story";

export type DemoStoryKey = "caocao" | "liubei" | "zhugeliang";

interface DemoCard {
  key: DemoStoryKey;
  avatar: string;
  name: string;
  desc: string;
}

interface HomePageProps {
  urlValue?: string;
  favorites?: FavoriteHistoricalBackground[];
  selectedFavorite?: FavoriteHistoricalBackground | null;
  isFavoritesOpen?: boolean;
  onUrlChange?: (value: string) => void;
  onParse: () => void;
  onLoadDemo: (storyKey: DemoStoryKey) => void;
  onOpenFavorites?: () => void;
  onCloseFavorites?: () => void;
  onSelectFavorite?: (favoriteId: string) => void;
  onRemoveFavorite?: (favoriteId: string) => void;
  onUpdateFavoriteNote?: (favoriteId: string, note: string) => void;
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

const homeCoverImage = "/home-cover.png";

function formatFavoriteDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "刚刚收藏";
  }

  return date.toLocaleDateString("zh-CN", {
    month: "2-digit",
    day: "2-digit"
  });
}

export function HomePage({
  urlValue = "",
  favorites = [],
  selectedFavorite = null,
  isFavoritesOpen = false,
  onUrlChange,
  onParse,
  onLoadDemo,
  onOpenFavorites,
  onCloseFavorites,
  onSelectFavorite,
  onRemoveFavorite,
  onUpdateFavoriteNote
}: HomePageProps) {
  const activeFavorite = selectedFavorite ?? favorites[0] ?? null;

  return (
    <div className="page active" id="page-home">
      <div className="home-page">
        <div
          className="home-bg"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(245, 242, 237, 0.08) 0%, rgba(245, 242, 237, 0.28) 100%), url(${homeCoverImage})`,
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover"
          }}
        />
        <div className="river-animation" />
        <div className="water-ripple" />
        <div className="water-ripple" />
        <div className="water-ripple" />

        <header className="header">
          <button
            className="user-btn"
            title="个人收藏"
            type="button"
            onClick={onOpenFavorites}
          >
            个人
          </button>
        </header>

        <section className="hero">
          <h1 className="hero-title">如果</h1>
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

      {isFavoritesOpen && (
        <div className="favorites-overlay" role="dialog" aria-modal="true" aria-label="个人收藏">
          <button
            aria-label="关闭个人收藏"
            className="favorites-backdrop"
            type="button"
            onClick={onCloseFavorites}
          />
          <aside className="favorites-panel">
            <div className="favorites-header">
              <div>
                <p className="favorites-kicker">个人笔记</p>
                <h2 className="favorites-title">历史背景收藏</h2>
              </div>
              <button
                aria-label="关闭个人收藏"
                className="favorites-close"
                type="button"
                onClick={onCloseFavorites}
              >
                ×
              </button>
            </div>

            <div className="favorites-body">
              <div className="favorites-list" aria-label="收藏列表">
                {favorites.length ? (
                  favorites.map((favorite) => {
                    const isActive = activeFavorite?.id === favorite.id;

                    return (
                      <div
                        className={`favorite-list-item ${isActive ? "active" : ""}`}
                        key={favorite.id}
                      >
                        <button
                          className="favorite-select"
                          type="button"
                          onClick={() => onSelectFavorite?.(favorite.id)}
                        >
                          <span className="favorite-item-title">{favorite.title}</span>
                          <span className="favorite-item-meta">
                            {favorite.characterName} · {favorite.era || "时代未定"} · {formatFavoriteDate(favorite.createdAt)}
                          </span>
                          <span className="favorite-item-excerpt">
                            {favorite.background}
                          </span>
                        </button>
                        <button
                          className="favorite-remove"
                          title="删除收藏"
                          type="button"
                          onClick={() => onRemoveFavorite?.(favorite.id)}
                        >
                          删除
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="favorites-empty">
                    <p>还没有收藏的历史背景。</p>
                    <p>完成一次视频解析后，在模拟器或结局页收藏你想继续创作的素材。</p>
                  </div>
                )}
              </div>

              <article className="favorite-detail">
                {activeFavorite ? (
                  <>
                    <div className="favorite-detail-head">
                      <p className="favorites-kicker">{activeFavorite.characterName}</p>
                      <h3>{activeFavorite.title}</h3>
                      <p>
                        {activeFavorite.era || "时代未定"}
                        {activeFavorite.sourceTitle ? ` · ${activeFavorite.sourceTitle}` : ""}
                      </p>
                    </div>

                    <section className="favorite-section">
                      <h4>历史背景</h4>
                      <p>{activeFavorite.background}</p>
                    </section>

                    {(activeFavorite.historicalChoice ||
                      activeFavorite.realConsequence ||
                      activeFavorite.historicalRecord) && (
                      <section className="favorite-section">
                        <h4>正史线索</h4>
                        {activeFavorite.historicalChoice && (
                          <p>{activeFavorite.historicalChoice}</p>
                        )}
                        {activeFavorite.realConsequence && (
                          <p>{activeFavorite.realConsequence}</p>
                        )}
                        {activeFavorite.historicalRecord && (
                          <p>{activeFavorite.historicalRecord}</p>
                        )}
                      </section>
                    )}

                    {(activeFavorite.fictionalPrompt ||
                      activeFavorite.pathSimulation ||
                      activeFavorite.pathAppraisal) && (
                      <section className="favorite-section">
                        <h4>短篇创作素材</h4>
                        {activeFavorite.fictionalPrompt && (
                          <p>{activeFavorite.fictionalPrompt}</p>
                        )}
                        {activeFavorite.pathSimulation && (
                          <p>{activeFavorite.pathSimulation}</p>
                        )}
                        {activeFavorite.pathAppraisal && (
                          <p>{activeFavorite.pathAppraisal}</p>
                        )}
                      </section>
                    )}

                    {activeFavorite.historicalInsight && (
                      <section className="favorite-section">
                        <h4>人物心境</h4>
                        <p>{activeFavorite.historicalInsight}</p>
                      </section>
                    )}

                    <section className="favorite-section favorite-note-section">
                      <label htmlFor="favorite-note">我的创作笔记</label>
                      <textarea
                        id="favorite-note"
                        className="favorite-note"
                        value={activeFavorite.note ?? ""}
                        onChange={(event) =>
                          onUpdateFavoriteNote?.(activeFavorite.id, event.target.value)
                        }
                        placeholder="写下这个历史背景里最想延展的冲突、人物关系或短篇开头。"
                        rows={4}
                      />
                    </section>
                  </>
                ) : (
                  <div className="favorite-detail-empty">
                    选择一条收藏后，可以在这里查看完整背景并继续写笔记。
                  </div>
                )}
              </article>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
