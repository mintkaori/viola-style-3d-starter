import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment, Html } from "@react-three/drei";

// -------------------- Audio --------------------
function useSynth({ volume = 0.2, attack = 0.01, release = 0.25 } = {}) {
  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    return () => {
      try { ctxRef.current?.close?.(); } catch (_) {}
    };
  }, []);

  const ensureCtx = () => {
    if (!ctxRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
    }
    return ctxRef.current;
  };

  const play = (freq = 220, duration = 0.25) => {
    if (muted) return;
    const ctx = ensureCtx();
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    filt.type = "lowpass";
    filt.frequency.value = Math.min(2000, freq * 6);

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + Math.max(attack + 0.03, duration + release));

    osc.connect(filt);
    filt.connect(gain);
    gain.connect(masterGainRef.current);

    osc.start();
    osc.stop(ctx.currentTime + Math.max(attack + 0.03, duration + release));
  };

  return { play, muted, setMuted };
}

const scaleFreqs = (root = 220) => [0, 3, 5, 7, 10].map(s => root * Math.pow(2, s / 12));

function Bird({ onTone, hoverable = true }) {
  const group = useRef();
  const leftWing = useRef();
  const rightWing = useRef();
  const beak = useRef();
  const [hovered, setHovered] = useState(false);
  const { viewport } = useThree();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const flap = Math.sin(t * 4) * 0.5 + 0.5;
    if (leftWing.current && rightWing.current) {
      leftWing.current.rotation.z = 0.6 + flap * 0.6;
      rightWing.current.rotation.z = -0.6 - flap * 0.6;
    }
    if (group.current) {
      group.current.rotation.y += 0.0025;
      group.current.position.y = Math.sin(t * 1.6) * 0.05 + 0.6;
    }
    if (beak.current) {
      beak.current.rotation.x = Math.sin(t * 6) * 0.05;
    }
  });

  const lastToneTime = useRef(0);
  const onPointerMove = (e) => {
    if (!hoverable) return;
    e.stopPropagation();
    const now = performance.now();
    if (now - lastToneTime.current < 100) return;
    lastToneTime.current = now;
    const x = e.uv?.x ?? 0.5;
    const y = e.uv?.y ?? 0.5;
    const base = scaleFreqs(196);
    const deg = Math.floor(x * base.length);
    const freq = base[deg] * Math.pow(2, Math.floor((1 - y) * 2));
    onTone?.(freq, 0.18);
  };

  return (
    <group ref={group}>
      <mesh castShadow receiveShadow position={[0, 0.6, 0]} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} onPointerMove={onPointerMove}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial roughness={0.7} metalness={0.05} color={hovered ? "#ffd166" : "#fca311"} />
      </mesh>

      <mesh castShadow position={[0, 0.45, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.22, 32]} />
        <meshStandardMaterial color="#fff7e6" />
      </mesh>

      <group position={[0, 0.6, 0]}>
        <group ref={leftWing} position={[-0.35, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.08, 0.28, 0.02]} />
            <meshStandardMaterial color="#e76f51" />
          </mesh>
          <mesh castShadow position={[0, -0.18, 0]} rotation={[0, 0, 0.3]}>
            <boxGeometry args={[0.07, 0.2, 0.02]} />
            <meshStandardMaterial color="#e76f51" />
          </mesh>
        </group>
        <group ref={rightWing} position={[0.35, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.08, 0.28, 0.02]} />
            <meshStandardMaterial color="#e76f51" />
          </mesh>
          <mesh castShadow position={[0, -0.18, 0]} rotation={[0, 0, -0.3]}>
            <boxGeometry args={[0.07, 0.2, 0.02]} />
            <meshStandardMaterial color="#e76f51" />
          </mesh>
        </group>
      </group>

      <mesh castShadow position={[-0.12, 0.72, 0.33]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#1b1b1b" />
      </mesh>
      <mesh castShadow position={[0.12, 0.72, 0.33]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color="#1b1b1b" />
      </mesh>

      <mesh ref={beak} castShadow position={[0, 0.6, 0.42]} rotation={[0.2, 0, 0]}>
        <coneGeometry args={[0.08, 0.16, 16]} />
        <meshStandardMaterial color="#f4a261" />
      </mesh>

      <mesh castShadow position={[-0.12, 0.28, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
        <meshStandardMaterial color="#7a4f1b" />
      </mesh>
      <mesh castShadow position={[0.12, 0.28, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
        <meshStandardMaterial color="#7a4f1b" />
      </mesh>
    </group>
  );
}

function Pads({ onTone }) {
  const notes = useMemo(() => {
    const root = 196;
    const degrees = [0, 3, 5, 7, 10, 12, 15, 17];
    return degrees.map(d => Math.round(root * Math.pow(2, d / 12)));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const idx = parseInt(e.key, 10) - 1;
      if (!Number.isNaN(idx) && idx >= 0 && idx < notes.length) onTone(notes[idx], 0.22);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notes, onTone]);

  return (
    <div className="grid grid-cols-4 gap-2">
      {notes.map((n, i) => (
        <button
          key={n}
          onClick={() => onTone(n, 0.22)}
          className="px-3 py-2 rounded-2xl shadow bg-white/70 hover:bg-white backdrop-blur border border-white/40 text-sm"
          title={`Key ${i + 1}`}
        >{`Pad ${i + 1}`}</button>
      ))}
    </div>
  );
}

function HUD({ muted, setMuted }) {
  return (
    <div className="pointer-events-auto flex items-center gap-2">
      <button onClick={() => setMuted(m => !m)} className="px-3 py-2 rounded-2xl shadow bg-white/80 hover:bg-white backdrop-blur border border-white/40 text-sm">
        {muted ? "🔇 Unmute" : "🔊 Mute"}
      </button>
      <a href="#readme" className="px-3 py-2 rounded-2xl shadow bg-white/80 hover:bg-white backdrop-blur border border-white/40 text-sm">How it works</a>
    </div>
  );
}

function Stage() {
  const { play, muted, setMuted } = useSynth({ volume: 0.17 });
  const onTone = (f, d) => play(f, d);

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 2]} intensity={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <Environment preset="sunset" />
      <Bird onTone={onTone} />
      <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={5} blur={2} far={2} />

      <Html position={[0, 1.1, 0]} center distanceFactor={10} wrapperClass="select-none">
        <div className="px-3 py-2 rounded-full bg-white/80 border border-white/40 shadow text-xs">
          Drag / Orbit, hover to play ♪
        </div>
      </Html>

      <OrbitControls enableDamping enablePan={false} minDistance={1.8} maxDistance={4.2} maxPolarAngle={Math.PI * 0.6} />

      <Html transform={false} prepend>
        <div className="fixed inset-0 pointer-events-none p-4 flex flex-col">
          <div className="flex justify-between items-center">
            <div className="pointer-events-auto">
              <h1 className="text-2xl font-semibold mb-1">Viola-style Bird Demo</h1>
              <p className="text-sm text-black/70">Hover the bird or press keys 1–8 to play tones.</p>
            </div>
            <HUD muted={muted} setMuted={setMuted} />
          </div>

          <div className="mt-auto pointer-events-auto">
            <Pads onTone={onTone} />
          </div>
        </div>
      </Html>
    </>
  );
}

export default function App() {
  return (
    <div className="w-full h-full min-h-[70vh]">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.2, 3.2], fov: 45 }}>
        <Stage />
      </Canvas>

      <section id="readme" className="max-w-3xl mx-auto p-6 space-y-3">
        <h2 className="text-xl font-semibold">How this works</h2>
        <ul className="list-disc pl-6 text-sm leading-relaxed">
          <li><strong>3D:</strong> Built with <code>@react-three/fiber</code> (three.js) and <code>@react-three/drei</code>. The bird is made from primitive meshes and simple wing animations.</li>
          <li><strong>Interaction:</strong> Pointer hover on the bird triggers Web Audio tones mapped to a pentatonic scale. Keys <code>1–8</code> and the on-screen pads play notes.</li>
          <li><strong>Audio:</strong> Pure Web Audio API (no samples). A sawtooth oscillator through a lowpass filter + envelope for a cello-like vibe. Toggle mute in the top-right.</li>
          <li><strong>Mobile:</strong> OrbitControls with damping and touch rotation. Audio context is created lazily on first interaction.</li>
          <li><strong>Next:</strong> Replace the procedural bird with your glTF rig + baked animations, add stateful scenes, and hook gestures to character actions.</li>
        </ul>

        <h3 className="text-lg font-semibold mt-4">Swap in your own glTF model</h3>
        <pre className="text-xs bg-black/5 p-3 rounded-xl overflow-auto"><code>{`import { useGLTF, useAnimations } from '@react-three/drei';
function MyCharacter({ onTone }) {
  const { scene, animations } = useGLTF('/character.glb');
  const group = useRef();
  const { actions } = useAnimations(animations, group);
  useEffect(() => { actions?.Idle?.play(); }, [actions]);
  return <primitive ref={group} object={scene} onPointerMove={(e) => onTone(220 + e.point.y * 80, 0.2)} />
}`}</code></pre>
      </section>
    </div>
  );
}
