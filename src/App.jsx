import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { AudioLines, ChevronDown, Compass, Orbit } from 'lucide-react';

const REALMS = [
  { id: 'krythos', name: 'KRYTHOS', title: 'Realm of play', description: 'Games, adventures and strange little worlds.', colour: '#a66bff', angle: Math.PI / 2 },
  { id: 'soryn', name: 'SORYN', title: 'Realm of knowledge', description: 'Learning, discovery and skills.', colour: '#f2bd72', angle: 0 },
  { id: 'aegyra', name: 'AEGYRA', title: 'Realm of connection', description: 'Accessibility, inclusion and communication.', colour: '#55e3c1', angle: Math.PI / 2 },
  { id: 'vydran', name: 'VYDRAN', title: 'Realm of creation', description: 'Ideas, invention and things yet to exist.', colour: '#6abaff', angle: Math.PI },
];

function NeuralCore() {
  const group = useRef();
  const shell = useRef();
  const inner = useRef();
  const outer = useRef();
  const light = useRef();
  const pulse = useRef(0);

  const filaments = useMemo(() => {
    const paths = [];
    for (let i = 0; i < 22; i += 1) {
      const points = [];
      const a = i * 2.399963;
      const b = ((i * 7) % 19) / 19 * Math.PI - Math.PI / 2;
      const c = a + 1.1 + (i % 4) * 0.28;
      const d = -b + (i % 3 - 1) * 0.42;
      const point = (theta, phi, radius) => new THREE.Vector3(
        radius * Math.cos(phi) * Math.cos(theta),
        radius * Math.sin(phi),
        radius * Math.cos(phi) * Math.sin(theta)
      );
      points.push(point(a, b, 0.88), point((a + c) / 2, (b + d) / 2 + 0.16, 1.02), point(c, d, 0.88));
      const curve = new THREE.CatmullRomCurve3(points);
      paths.push(new THREE.TubeGeometry(curve, 18, 0.006, 5, false));
    }
    return paths;
  }, []);

  useFrame((state, delta) => {
    pulse.current += delta;
    const beat = 1 + Math.sin(pulse.current * 1.55) * 0.025 + Math.pow(Math.max(0, Math.sin(pulse.current * 0.72)), 10) * 0.075;
    if (group.current) group.current.scale.setScalar(beat);
    if (shell.current) {
      shell.current.rotation.y += delta * 0.045;
      shell.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.16) * 0.08;
    }
    if (inner.current) {
      inner.current.rotation.y -= delta * 0.075;
      inner.current.rotation.x += delta * 0.025;
    }
    if (outer.current) outer.current.rotation.y -= delta * 0.018;
    if (light.current) light.current.intensity = 2.2 + (beat - 1) * 20 + (Math.sin(pulse.current * 3.1) + 1) * 0.22;
  });

  return (
    <group ref={group}>
      <mesh ref={outer}>
        <icosahedronGeometry args={[1.31, 2]} />
        <meshBasicMaterial color="#4c9dff" wireframe transparent opacity={0.19} />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.16, 3]} />
        <meshBasicMaterial color="#9cecff" wireframe transparent opacity={0.78} />
      </mesh>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.88, 2]} />
        <meshBasicMaterial color="#c3aaff" wireframe transparent opacity={0.34} />
      </mesh>
      {filaments.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshBasicMaterial color={index % 3 === 0 ? '#ffffff' : '#75ddff'} transparent opacity={0.48 + (index % 4) * 0.1} />
        </mesh>
      ))}
      <points>
        <icosahedronGeometry args={[1.17, 3]} />
        <pointsMaterial color="#d7f8ff" size={0.025} sizeAttenuation transparent opacity={0.9} />
      </points>
      <mesh>
        <sphereGeometry args={[0.105, 24, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight ref={light} color="#a9eaff" intensity={2.5} distance={5} />
      <pointLight color="#7c8cff" intensity={0.7} distance={3.2} />
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.39, 0.009, 8, 140]} />
        <meshBasicMaterial color="#8be7ff" transparent opacity={0.68} />
      </mesh>
      <mesh rotation={[0.8, 0.4, 0.2]}>
        <torusGeometry args={[1.48, 0.004, 6, 140]} />
        <meshBasicMaterial color="#b99cff" transparent opacity={0.28} />
      </mesh>
      <Sparkles count={72} scale={2.7} size={1.7} speed={0.38} color="#b8efff" opacity={0.82} />
    </group>
  );
}

function RealmOrbit({ rotation, reducedMotion }) {
  const orbit = useRef();
  const lastRotation = useRef(rotation);
  useFrame((_, delta) => {
    if (!orbit.current) return;
    const change = rotation - lastRotation.current;
    lastRotation.current = rotation;
    orbit.current.rotation.y += change;
    if (!reducedMotion) orbit.current.rotation.y += delta * 0.055;
  });

  return (
    <group ref={orbit} rotation={[Math.PI * 0.29, 0, Math.PI * 0.10]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.55, 0.018, 8, 180]} />
        <meshBasicMaterial color="#579bff" transparent opacity={0.42} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.68, 0.006, 6, 180]} />
        <meshBasicMaterial color="#b57bff" transparent opacity={0.22} />
      </mesh>
      {REALMS.map((realm, index) => {
        const a = realm.angle;
        const x = Math.cos(a) * 2.55;
        const z = Math.sin(a) * 2.55;
        return (
          <group key={realm.id} position={[x, 0, z]}>
            <mesh>
              <sphereGeometry args={[index === 0 ? 0.14 : 0.11, 18, 18]} />
              <meshBasicMaterial color={realm.colour} />
            </mesh>
            <pointLight color={realm.colour} intensity={0.8} distance={1.5} />
            <mesh>
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshBasicMaterial color={realm.colour} wireframe transparent opacity={0.34} />
            </mesh>
          </group>
        );
      })}
      <Sparkles count={70} scale={[5.8, 0.25, 5.8]} size={1.6} speed={0.12} color="#8bbcff" opacity={0.5} />
    </group>
  );
}

function SpaceScene({ rotation, reducedMotion }) {
  return (
    <>
      <color attach="background" args={['#030611']} />
      <fog attach="fog" args={['#030611', 8, 17]} />
      <ambientLight intensity={0.35} />
      <Stars radius={85} depth={45} count={reducedMotion ? 650 : 1150} factor={3} saturation={0.25} fade speed={reducedMotion ? 0 : 0.12} />
      <NeuralCore />
      <RealmOrbit rotation={rotation} reducedMotion={reducedMotion} />
    </>
  );
}

export default function App() {
  const [rotation, setRotation] = useState(0);
  const [selected, setSelected] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  const drag = useRef(null);
  const velocity = useRef(0);
  const current = REALMS[selected];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(query.matches);
    const updateNetwork = () => setOnline(navigator.onLine);
    updateMotion();
    window.addEventListener('online', updateNetwork);
    window.addEventListener('offline', updateNetwork);
    query.addEventListener?.('change', updateMotion);
    return () => {
      window.removeEventListener('online', updateNetwork);
      window.removeEventListener('offline', updateNetwork);
      query.removeEventListener?.('change', updateMotion);
    };
  }, []);

  const finishSwipe = useCallback((event) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    if (Math.abs(dx) > 12) {
      const direction = dx < 0 ? -1 : 1;
      const delta = direction * (Math.PI / 2) + dx * 0.001;
      setRotation((value) => value + delta);
      velocity.current = dx * 0.00035;
      const next = (selected + (dx < 0 ? 1 : REALMS.length - 1)) % REALMS.length;
      setSelected(next);
    }
    drag.current = null;
  }, [selected]);

  useEffect(() => {
    if (reducedMotion) return undefined;
    let frame;
    const tick = () => {
      if (Math.abs(velocity.current) > 0.0005) {
        setRotation((value) => value + velocity.current);
        velocity.current *= 0.965;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  const chooseRealm = (index) => {
    setSelected(index);
    setRotation((value) => value - (index - selected) * (Math.PI / 2));
  };

  return (
    <main className="landing">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <div className="brand"><span className="brand-mark">N</span><div><strong>NEXUS</strong><small>THE MULTIVERSE</small></div></div>
        <div className={online ? 'clive-status' : 'clive-status offline'} role="status" aria-live="polite">
          <span className="status-dot" /><AudioLines size={15} /> CLIVE {online ? 'ONLINE' : 'OFFLINE'}
        </div>
      </header>

      <section
        className="universe-stage"
        aria-label="Interactive Nexus galaxy. Swipe horizontally to rotate between realms."
        onPointerDown={(event) => { drag.current = { x: event.clientX }; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerUp={finishSwipe}
        onPointerCancel={() => { drag.current = null; }}
      >
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.25, 7.6], fov: 43 }} gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}>
          <SpaceScene rotation={rotation} reducedMotion={reducedMotion} />
        </Canvas>
        <div className="core-caption"><span className="caption-line" /> CENTRAL INTELLIGENCE <span className="caption-line" /></div>
        <div className="swipe-hint"><Orbit size={14} /> SWIPE TO EXPLORE</div>
      </section>

      <section className="realm-panel" aria-live="polite">
        <div className="realm-kicker">REALM IN VIEW</div>
        <div className="realm-title-row">
          <span className="realm-orb" style={{ '--realm-colour': current.colour }} />
          <h1 style={{ color: current.colour }}>{current.name}</h1>
        </div>
        <h2>{current.title}</h2>
        <p>{current.description}</p>
        <div className="realm-pagination">
          {REALMS.map((realm, index) => (
            <button key={realm.id} className={index === selected ? 'realm-dot active' : 'realm-dot'} style={{ '--realm-colour': realm.colour }} onClick={() => chooseRealm(index)} aria-label={`Select ${realm.name}`} />
          ))}
        </div>
      </section>

      <footer className="bottom-bar">
        <button className="quiet-button" onClick={() => { setRotation(0); setSelected(0); }}><Compass size={16} /> RE-CENTRE</button>
        <span>ONE COSMOS · MANY WORLDS</span>
        <button className="quiet-button" onClick={() => setReducedMotion((value) => !value)}><ChevronDown size={16} /> {reducedMotion ? 'MOTION OFF' : 'MOTION ON'}</button>
      </footer>
    </main>
  );
}