import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";

const COUNT = 3200;

function ChromeSculpture({ morphProgress, targetRef, mode }) {
  const group = useRef(null);
  const chrome = useRef(null);
  const points = useRef(null);
  const dotsMaterial = useRef(null);
  const mouse = useRef(new THREE.Vector2());

  const data = useMemo(() => {
    const original = new THREE.TorusKnotGeometry(1, 0.36, 180, 24, 2, 3);
    const source = original.attributes.position;
    const start = new Float32Array(COUNT * 3);
    const end = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const blue = new THREE.Color("#438fff");
    const cyan = new THREE.Color("#b7efff");
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      const s = (i * 73) % source.count;
      start[j] = source.getX(s) * 1.55;
      start[j + 1] = source.getY(s) * 1.55;
      start[j + 2] = source.getZ(s) * 1.55;
      const y = 1 - 2 * (i + 0.5) / COUNT;
      const radius = Math.sqrt(1 - y * y);
      const angle = i * 2.399963229728653;
      end[j] = Math.cos(angle) * radius * 1.8;
      end[j + 1] = y * 1.8;
      end[j + 2] = Math.sin(angle) * radius * 1.8;
      const col = blue.clone().lerp(cyan, (Math.sin(i * 0.47) + 1) / 2);
      colors[j] = col.r;
      colors[j + 1] = col.g;
      colors[j + 2] = col.b;
    }
    original.dispose();
    return { start, end, colors, current: start.slice() };
  }, []);

  useEffect(() => {
    const move = (event) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      mouse.current.set(-y * 0.35, x * 0.45);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const p = THREE.MathUtils.clamp(morphProgress.current.value, 0, 1);
    const smooth = p * p * (3 - 2 * p);
    const travel = THREE.MathUtils.smoothstep(p, 0.54, 1);
    const mobile = state.size.width <= 768;

    // Keep the desktop camera unchanged. Pull back on small screens.
    const cameraZ = mobile ? 9.4 : 6.5;
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, cameraZ, 8, delta);
    state.camera.updateProjectionMatrix();

    const seconds = state.clock.elapsedTime;
    // On the portfolio page the *same* chrome object keeps swinging gently,
    // even when the mouse is idle. Homepage motion remains unchanged.
    const hubSwing = mode === "hub";
    const swingX = hubSwing ? Math.sin(seconds * 0.62) * 0.16 : 0;
    const swingY = hubSwing ? Math.cos(seconds * 0.48) * 0.22 : 0;
    const mouseStrength = hubSwing ? 0.45 : (1 - travel);
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x, mouse.current.x * mouseStrength + swingX, 2, delta
    );
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y, mouse.current.y * mouseStrength + swingY, 2, delta
    );
    group.current.rotation.z += delta * 0.09;
    group.current.rotation.y += delta * smooth * 0.2;

    // Project the second page's sculpture anchor into Three.js world space.
    let destX = 0;
    let destY = 0;
    let destScale = mobile ? 0.6 : 0.75;
    let inView = true;
    const element = targetRef.current;
    if (element) {
      const rect = element.getBoundingClientRect();
      const distance = Math.abs(state.camera.position.z);
      const fov = THREE.MathUtils.degToRad(state.camera.fov);
      const worldH = 2 * Math.tan(fov / 2) * distance;
      const worldW = worldH * state.size.width / state.size.height;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      destX = (centerX / state.size.width - 0.5) * worldW;
      destY = (0.5 - centerY / state.size.height) * worldH;
      const pixelsPerWorldUnit = state.size.height / worldH;
      destScale = Math.min(1.15, Math.min(rect.width, rect.height) * 0.82 / (4.3 * pixelsPerWorldUnit));
      inView = rect.bottom > 0 && rect.top < state.size.height;
    }

    group.current.position.x = THREE.MathUtils.lerp(0, destX, travel);
    group.current.position.y = THREE.MathUtils.lerp(0, destY, travel);
    group.current.scale.setScalar(THREE.MathUtils.lerp(mobile ? 0.92 : 1, destScale, travel));

    // ONE sculpture throughout: chrome → particles → the same chrome.
    // The chrome disappears around the middle of the path and reforms at the destination.
    const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.08, 0.49);
    const fadeIn = THREE.MathUtils.smoothstep(p, 0.70, 0.98);
    const visibility = mode === "hub" && !inView ? 0 : 1;
    if (chrome.current) {
      chrome.current.opacity = Math.max(fadeOut, fadeIn) * visibility;
      chrome.current.depthWrite = p < 0.10 || p > 0.90;
    }
    if (dotsMaterial.current) {
      const appear = THREE.MathUtils.smoothstep(p, 0.08, 0.42);
      const disappear = 1 - THREE.MathUtils.smoothstep(p, 0.66, 0.98);
      dotsMaterial.current.opacity = appear * disappear * 0.95 * visibility;
    }

    if (points.current && p > 0 && p < 1) {
      const attribute = points.current.geometry.attributes.position;
      const array = attribute.array;
      for (let i = 0; i < COUNT; i++) {
        const j = i * 3;
        const ripple = Math.sin(seconds * 3 + i * 0.12) * 0.14 * Math.sin(Math.PI * smooth);
        const drift = Math.sin(i * 0.37 + seconds * 1.4) * 0.035 * smooth;
        array[j] = THREE.MathUtils.lerp(data.start[j], data.end[j], smooth) + ripple;
        array[j + 1] = THREE.MathUtils.lerp(data.start[j + 1], data.end[j + 1], smooth) + drift;
        array[j + 2] = THREE.MathUtils.lerp(data.start[j + 2], data.end[j + 2], smooth) + ripple * 0.5;
      }
      attribute.needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.35}>
        <mesh scale={1.55}>
          <torusKnotGeometry args={[1, 0.36, 180, 24, 2, 3]} />
          <meshPhysicalMaterial
            ref={chrome}
            color="#d8dde0" metalness={1} roughness={0.07}
            clearcoat={1} clearcoatRoughness={0.04}
            envMapIntensity={2.5} transparent opacity={1}
          />
        </mesh>
        <points ref={points}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.current, 3]} usage={THREE.DynamicDrawUsage} />
            <bufferAttribute attach="attributes-color" args={[data.colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            ref={dotsMaterial} vertexColors size={0.035}
            sizeAttenuation transparent opacity={0} depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </Float>
    </group>
  );
}

export default function ChromeScene({ morphProgress, targetRef, mode }) {
  const changing = mode === "enter" || mode === "exit";
  const hidden = mode === "detail";
  return (
    <div
      className="chrome-scene"
      aria-hidden="true"
      style={{
        position: "fixed", inset: 0, width: "100%", height: "100dvh",
        zIndex: changing || mode === "hub" ? 30 : 0,
        opacity: hidden ? 0 : 1, pointerEvents: "none", background: "transparent",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent", pointerEvents: "none", touchAction: "auto" }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 5, 5]} intensity={4} color="#ffffff" />
        <pointLight position={[-4, 2, 3]} intensity={30} color="#b8ff65" />
        <pointLight position={[3, -3, 2]} intensity={18} color="#a1b7ff" />
        <Environment preset="studio" />
        <ChromeSculpture morphProgress={morphProgress} targetRef={targetRef} mode={mode} />
      </Canvas>
    </div>
  );
}
