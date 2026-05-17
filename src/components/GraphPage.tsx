"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Character, GraphData, TrajectoryEvent } from "@/types/story";

declare global {
  interface Window {
    THREE?: any;
  }
}

interface GraphPageProps {
  graphData: GraphData;
  characters: Character[];
  characterName?: string | null;
  realTrajectory?: TrajectoryEvent[] | null;
  onGoHome: () => void;
}

interface GraphCharacter {
  id: string;
  name: string;
  title: string;
  desc: string;
}

interface GraphRelationship {
  from: string;
  to: string;
  label: string;
}

const threeCdn = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

const fallbackTimeline: TrajectoryEvent[] = [
  {
    year: "历史起点",
    event: "人物登场",
    result: "关键人物进入时代现场，关系网络开始成形。"
  },
  {
    year: "关键抉择",
    event: "命运分岔",
    result: "选择推动联盟、对抗与信任关系发生变化。"
  },
  {
    year: "结局回望",
    event: "历史归卷",
    result: "从人物关系中回看真实历史与平行想象的差异。"
  }
];

function loadThreeScript() {
  if (window.THREE) {
    return Promise.resolve();
  }

  const existing = document.querySelector<HTMLScriptElement>("script[data-threejs='true']");
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }

      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("three load failed")), {
        once: true
      });
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = threeCdn;
    script.async = true;
    script.dataset.threejs = "true";
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true }
    );
    script.addEventListener("error", () => reject(new Error("three load failed")), {
      once: true
    });
    document.head.appendChild(script);
  });
}

function drawNodeCanvas(canvas: HTMLCanvasElement, char: GraphCharacter, selected = false) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  ctx.clearRect(0, 0, 256, 256);
  ctx.shadowColor = selected ? "rgba(180, 196, 198, 0.9)" : "rgba(180, 196, 198, 0.5)";
  ctx.shadowBlur = selected ? 40 : 20;
  ctx.beginPath();
  ctx.arc(128, 100, selected ? 65 : 60, 0, Math.PI * 2);
  ctx.fillStyle = selected ? "#C7BEB9" : "#B4C4C6";
  ctx.fill();
  ctx.strokeStyle = selected ? "#B4C4C6" : "#C7BEB9";
  ctx.lineWidth = selected ? 4 : 3;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `bold ${selected ? 52 : 48}px Noto Serif SC`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(char.name.charAt(0), 128, 100);
  ctx.fillStyle = "#3A3A3A";
  ctx.font = `bold ${selected ? 30 : 28}px Noto Serif SC`;
  ctx.fillText(char.name.slice(0, 4), 128, 200);
}

export function GraphPage({
  graphData,
  characters,
  characterName,
  realTrajectory,
  onGoHome
}: GraphPageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [engineReady, setEngineReady] = useState(false);
  const [engineFailed, setEngineFailed] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<GraphCharacter | null>(null);

  const graph = useMemo(() => {
    const characterById = new Map(characters.map((item) => [item.characterId, item]));
    const graphCharacters =
      graphData.nodes.length > 0
        ? graphData.nodes.map<GraphCharacter>((node) => {
            const sourceCharacter = characterById.get(node.characterId);
            return {
              id: node.characterId,
              name: node.label,
              title: sourceCharacter?.role || node.role || "历史人物",
              desc:
                sourceCharacter?.description ||
                `${node.label} 是这段历史叙事中的关键人物，关系图谱展示了其与其他人物的互动。`
            };
          })
        : [
            {
              id: "fallback-main",
              name: characterName?.trim() || "历史人物",
              title: "核心人物",
              desc: "完成一次解析后，这里会呈现更完整的人物关系知识图谱。"
            }
          ];

    const validIds = new Set(graphCharacters.map((item) => item.id));
    const relationships = graphData.edges
      .filter((edge) => validIds.has(edge.source) && validIds.has(edge.target))
      .map<GraphRelationship>((edge) => ({
        from: edge.source,
        to: edge.target,
        label: edge.label
      }));

    return { characters: graphCharacters, relationships };
  }, [characterName, characters, graphData.edges, graphData.nodes]);

  const timeline = useMemo(() => {
    const safeTimeline = Array.isArray(realTrajectory)
      ? realTrajectory.filter((item): item is TrajectoryEvent => Boolean(item))
      : [];
    return safeTimeline.length > 0 ? safeTimeline : fallbackTimeline;
  }, [realTrajectory]);

  useEffect(() => {
    let isMounted = true;

    loadThreeScript()
      .then(() => {
        if (isMounted) {
          setEngineReady(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setEngineFailed(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const THREE = window.THREE;

    if (!engineReady || !container || !THREE) {
      return;
    }

    container.innerHTML = "";

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 600;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f2ed);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 0, 400);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const graphNodes: any[] = [];
    const nodeObjects = new Map<string, any>();
    const radius = graph.characters.length > 1 ? 150 : 0;

    graph.characters.forEach((char, index) => {
      const angle = (index / Math.max(graph.characters.length, 1)) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const z = (index % 2 === 0 ? 1 : -1) * 40;
      const canvas = document.createElement("canvas");

      canvas.width = 256;
      canvas.height = 256;
      drawNodeCanvas(canvas, char);

      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true
      });
      const sprite = new THREE.Sprite(material);

      sprite.position.set(x, y, z);
      sprite.scale.set(80, 80, 1);
      sprite.userData = { ...char, canvas, texture };
      scene.add(sprite);
      nodeObjects.set(char.id, sprite);
      graphNodes.push(sprite);
    });

    graph.relationships.forEach((rel) => {
      const fromNode = nodeObjects.get(rel.from);
      const toNode = nodeObjects.get(rel.to);

      if (!fromNode || !toNode) {
        return;
      }

      const geometry = new THREE.BufferGeometry().setFromPoints([
        fromNode.position.clone(),
        toNode.position.clone()
      ]);
      const material = new THREE.LineBasicMaterial({
        color: 0xc7beb9,
        transparent: true,
        opacity: 0.5
      });
      const line = new THREE.Line(geometry, material);
      scene.add(line);
    });

    let animationFrame = 0;
    let selectedNode: any = null;
    let targetRotation = { x: 0, y: 0 };
    let currentRotation = { x: 0, y: 0 };
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const focusOnNode = (node: any) => {
      if (selectedNode) {
        drawNodeCanvas(selectedNode.userData.canvas, selectedNode.userData, false);
        selectedNode.userData.texture.needsUpdate = true;
        selectedNode.scale.set(80, 80, 1);
      }

      selectedNode = node;
      drawNodeCanvas(node.userData.canvas, node.userData, true);
      node.userData.texture.needsUpdate = true;
      node.scale.set(100, 100, 1);
      setSelectedCharacter({
        id: node.userData.id,
        name: node.userData.name,
        title: node.userData.title,
        desc: node.userData.desc
      });
    };

    const handleMouseDown = (event: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: event.offsetX, y: event.offsetY };
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging) {
        return;
      }

      const deltaX = event.offsetX - previousMousePosition.x;
      const deltaY = event.offsetY - previousMousePosition.y;
      targetRotation.y += deltaX * 0.005;
      targetRotation.x += deltaY * 0.005;
      targetRotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotation.x));
      previousMousePosition = { x: event.offsetX, y: event.offsetY };
    };

    const stopDragging = () => {
      isDragging = false;
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      camera.position.z += event.deltaY * 0.5;
      camera.position.z = Math.max(200, Math.min(800, camera.position.z));
    };

    const handleClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const intersects = raycaster.intersectObjects(graphNodes);
      if (intersects.length > 0) {
        focusOnNode(intersects[0].object);
      }
    };

    const handleResize = () => {
      const nextWidth = container.clientWidth || width;
      const nextHeight = container.clientHeight || height;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    };

    renderer.domElement.addEventListener("mousedown", handleMouseDown);
    renderer.domElement.addEventListener("mousemove", handleMouseMove);
    renderer.domElement.addEventListener("mouseup", stopDragging);
    renderer.domElement.addEventListener("mouseleave", stopDragging);
    renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
    renderer.domElement.addEventListener("click", handleClick);
    window.addEventListener("resize", handleResize);

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate);
      currentRotation.x += (targetRotation.x - currentRotation.x) * 0.1;
      currentRotation.y += (targetRotation.y - currentRotation.y) * 0.1;
      scene.rotation.x = currentRotation.x;
      scene.rotation.y = currentRotation.y;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("mousedown", handleMouseDown);
      renderer.domElement.removeEventListener("mousemove", handleMouseMove);
      renderer.domElement.removeEventListener("mouseup", stopDragging);
      renderer.domElement.removeEventListener("mouseleave", stopDragging);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      renderer.domElement.removeEventListener("click", handleClick);
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [engineReady, graph.characters, graph.relationships]);

  return (
    <div className="graph-page page active" id="page-graph">
      <header className="graph-header">
        <h1 className="graph-title">人物关系知识图谱</h1>
        <button className="btn btn-secondary" type="button" onClick={onGoHome}>
          返回首页
        </button>
      </header>

      <main className="graph-main">
        <div className="graph-canvas-container">
          <div className="graph-hint">拖拽旋转 · 滚轮缩放 · 点击人物查看详情</div>
          {!engineReady && !engineFailed && (
            <div className="graph-loading">知识图谱引擎加载中...</div>
          )}
          {engineFailed ? (
            <div className="graph-fallback">
              {graph.characters.map((char) => (
                <button
                  className="graph-fallback-node"
                  key={char.id}
                  type="button"
                  onClick={() => setSelectedCharacter(char)}
                >
                  <span>{char.name.charAt(0)}</span>
                  <strong>{char.name}</strong>
                  <small>{char.title}</small>
                </button>
              ))}
            </div>
          ) : (
            <div id="three-container" ref={containerRef} />
          )}
        </div>

        <div className={`graph-detail-panel ${selectedCharacter ? "active" : ""}`} id="graph-detail-panel">
          {selectedCharacter && (
            <>
              <div className="detail-header">
                <div className="detail-avatar" id="detail-avatar">
                  {selectedCharacter.name.charAt(0)}
                </div>
                <div className="detail-info">
                  <h3 id="detail-name">{selectedCharacter.name}</h3>
                  <p id="detail-title">{selectedCharacter.title}</p>
                </div>
              </div>
              <p className="detail-desc" id="detail-desc">
                {selectedCharacter.desc}
              </p>
              <div className="detail-timeline" id="detail-timeline">
                {timeline.map((item, index) => (
                  <div className="timeline-item" key={`${item.year}-${item.event}-${index}`}>
                    <div className="timeline-item-title">
                      {item.year} · {item.event}
                    </div>
                    <div className="timeline-item-desc">{item.result}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
