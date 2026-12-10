import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Line, Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Sparkles, Cpu, Layers, Zap, Info, ShieldAlert, Globe } from 'lucide-react';

const API_URL = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

const INITIAL_GRAPH = {
  title: "Agentic RAG & MCP Orchestration Core",
  summary: "Distributed semantic reasoning architecture with adaptive memory routing and zero-trust tool execution.",
  nodes: [
    { id: "n1", label: "Adaption Core Engine", category: "Core", x: 0, y: 0, z: 0, risk: "Low", detail: "Central neural planner powered by qwen3.5-397b decomposing multi-step intents into deterministic sub-tasks." },
    { id: "n2", label: "MCP Tool Gateway", category: "Connector", x: 3.5, y: 1.5, z: 1.2, risk: "Medium", detail: "Sandboxed Model Context Protocol bridge executing live API and database queries." },
    { id: "n3", label: "Adaptive Vector Memory", category: "Data", x: -3.2, y: 1.8, z: -1.5, risk: "Low", detail: "Self-pruning episodic memory graph updating weights based on user feedback loops." },
    { id: "n4", label: "Hallucination Guardrail", category: "Security", x: 2.2, y: -1.1, z: -2.0, risk: "Low", detail: "Real-time semantic verifier cross-checking outputs against grounded web_search citations." },
    { id: "n5", label: "3D Spatial Telemetry", category: "Output", x: -2.5, y: -2.0, z: 2.5, risk: "Low", detail: "Live state serializer streaming structural topology to WebGL clients." }
  ],
  links: [
    { source: "n1", target: "n2" },
    { source: "n1", target: "n3" },
    { source: "n1", target: "n4" },
    { source: "n1", target: "n5" },
    { source: "n2", target: "n4" },
    { source: "n3", target: "n5" }
  ]
};

const CATEGORY_COLORS = {
  Core: "#38bdf8",
  Connector: "#a855f7",
  Data: "#10b981",
  Security: "#f43f5e",
  Output: "#f59e0b"
};

function GraphNode({ node, isSelected, onSelect }) {
  const meshRef = useRef();
  const color = CATEGORY_COLORS[node.category] || "#38bdf8";

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      const scale = isSelected ? 1.35 + Math.sin(state.clock.elapsedTime * 4) * 0.1 : 1;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
      <group position={[node.x, node.y, node.z]}>
        <mesh
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(node);
          }}
        >
          <icosahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isSelected ? 1.8 : 0.7}
            roughness={0.2}
            metalness={0.8}
            wireframe={node.category === "Core"}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.78, 32]} />
          <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.45} />
        </mesh>

        <Html distanceFactor={10} position={[0, 0.95, 0]} center zIndexRange={[1, 0]}>
          <div
            onClick={() => onSelect(node)}
            style={{
              background: isSelected ? color : "rgba(15, 23, 42, 0.85)",
              color: isSelected ? "#03050a" : "#f8fafc",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: "700",
              whiteSpace: "nowrap",
              border: `1px solid ${color}`,
              cursor: "pointer",
              boxShadow: `0 0 12px ${color}66`
            }}
          >
            {node.label}
          </div>
        </Html>
      </group>
    </Float>
  );
}

function SpatialScene({ graph, selectedNode, onSelectNode }) {
  const nodeMap = useMemo(() => {
    const map = {};
    graph.nodes.forEach((n) => (map[n.id] = n));
    return map;
  }, [graph]);

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#38bdf8" />
      <pointLight position={[-10, -10, -10]} intensity={1} color="#a855f7" />
      <Stars radius={60} depth={50} count={3500} factor={4} saturation={0.5} fade speed={1} />

      {graph.links.map((link, idx) => {
        const s = nodeMap[link.source];
        const t = nodeMap[link.target];
        if (!s || !t) return null;
        return (
          <Line
            key={idx}
            points={[[s.x, s.y, s.z], [t.x, t.y, t.z]]}
            color="#38bdf8"
            lineWidth={1.5}
            transparent
            opacity={0.35}
          />
        );
      })}

      {graph.nodes.map((node) => (
        <GraphNode
          key={node.id}
          node={node}
          isSelected={selectedNode?.id === node.id}
          onSelect={onSelectNode}
        />
      ))}

      <OrbitControls enableDamping dampingFactor={0.05} autoRotate={!selectedNode} autoRotateSpeed={0.6} />
    </>
  );
}

export default function App() {
  const [graph, setGraph] = useState(INITIAL_GRAPH);
  const [selectedNode, setSelectedNode] = useState(INITIAL_GRAPH.nodes[0]);
  const [prompt, setPrompt] = useState("");
  const [useWebSearch, setUseWebSearch] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const synthesize3DGraph = async (customPrompt) => {
    const query = customPrompt || prompt;
    if (!query.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/synthesize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: query, use_web_search: useWebSearch })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Synthesis failed");

      setGraph(data);
      setSelectedNode(data.nodes[0]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <Canvas camera={{ position: [0, 1.5, 9.5], fov: 50 }}>
        <SpatialScene graph={graph} selectedNode={selectedNode} onSelectNode={setSelectedNode} />
      </Canvas>

      {/* Top Header HUD */}
      <div
        className="hud-panel"
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          right: 20,
          padding: "14px 22px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          zIndex: 10
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Cpu size={26} color="#38bdf8" />
          <div>
            <h1 style={{ fontSize: "18px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              AETHERGRAPH <span style={{ color: "#38bdf8" }}>3D</span>
            </h1>
            <p style={{ fontSize: "12px", color: "#94a3b8" }}>
              Spatial AI Architecture Synthesizer • Powered by Adaption (qwen3.5-397b)
            </p>
          </div>
        </div>

        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "12px", color: "#cbd5e1", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={useWebSearch}
            onChange={(e) => setUseWebSearch(e.target.checked)}
          />
          <Globe size={14} color="#38bdf8" /> Ground with Adaption Web Search
        </label>
      </div>

      {/* Left Inspector Card */}
      <div
        className="hud-panel"
        style={{
          position: "absolute",
          top: 105,
          left: 20,
          width: 330,
          padding: 20,
          zIndex: 10
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Layers size={16} color="#38bdf8" />
          <span style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#38bdf8", fontWeight: 700 }}>
            Active 3D Topology
          </span>
        </div>
        <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: 6 }}>{graph.title}</h2>
        <p style={{ fontSize: "12.5px", color: "#cbd5e1", lineHeight: 1.5, marginBottom: 16 }}>
          {graph.summary}
        </p>

        {selectedNode && (
          <div
            style={{
              background: "rgba(2, 6, 23, 0.65)",
              borderRadius: 12,
              padding: 14,
              borderLeft: `3px solid ${CATEGORY_COLORS[selectedNode.category] || "#38bdf8"}`
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: CATEGORY_COLORS[selectedNode.category] }}>
                {selectedNode.category.toUpperCase()} NODE
              </span>
              <span style={{ fontSize: "11px", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                <ShieldAlert size={12} /> Risk: {selectedNode.risk}
              </span>
            </div>
            <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: 6 }}>{selectedNode.label}</h3>
            <p style={{ fontSize: "12.5px", color: "#e2e8f0", lineHeight: 1.5 }}>{selectedNode.detail}</p>
          </div>
        )}

        <p style={{ fontSize: "11px", color: "#64748b", marginTop: 14, display: "flex", alignItems: "center", gap: 6 }}>
          <Info size={13} /> Drag to orbit • Scroll to zoom • Click any 3D node
        </p>
      </div>

      {/* Bottom Prompt & Quick-Preset Bar */}
      <div
        className="hud-panel"
        style={{
          position: "absolute",
          bottom: 22,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(760px, calc(100vw - 40px))",
          padding: 16,
          zIndex: 10
        }}
      >
        {error && (
          <div style={{ color: "#fb7185", fontSize: "12px", marginBottom: 8, fontWeight: 600 }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <input
            type="text"
            placeholder="Describe any AI system, startup architecture, or complex topic to render in 3D..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && synthesize3DGraph()}
            style={{
              flex: 1,
              background: "rgba(2, 6, 23, 0.85)",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              borderRadius: 12,
              padding: "12px 16px",
              color: "#fff",
              fontSize: "13.5px",
              outline: "none"
            }}
          />
          <button
            className="glow-btn"
            disabled={loading}
            onClick={() => synthesize3DGraph()}
            style={{
              padding: "0 20px",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: "13.5px"
            }}
          >
            <Sparkles size={16} />
            {loading ? "Synthesizing..." : "Generate 3D"}
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "11px", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
            <Zap size={12} color="#f59e0b" /> Instant Presets:
          </span>
          {[
            "Autonomous Drone Swarm Mesh Network",
            "Real-Time Fraud Detection AI Pipeline",
            "Quantum-Resistant Zero-Trust Cloud"
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setPrompt(preset);
                synthesize3DGraph(preset);
              }}
              style={{
                background: "rgba(56, 189, 248, 0.12)",
                border: "1px solid rgba(56, 189, 248, 0.3)",
                color: "#bae6fd",
                fontSize: "11px",
                padding: "4px 10px",
                borderRadius: 999,
                cursor: "pointer"
              }}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}