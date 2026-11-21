import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { morph } from '../lib/progress';

const MODEL_URL = '/models/abhay-seated.glb';
const CLIP_NAME = 'HeroScroll';

function isWebGLSupported() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function AbhaySeatedModel({ onReady }) {
  const { scene, animations } = useGLTF(MODEL_URL);
  const lastSampledTimeRef = useRef(-1);

  const { mixer, action, clip } = useMemo(() => {
    const animMixer = new THREE.AnimationMixer(scene);
    const targetClip =
      THREE.AnimationClip.findByName(animations, CLIP_NAME) || animations[0] || null;

    let clipAction = null;
    if (targetClip) {
      clipAction = animMixer.clipAction(targetClip);
      clipAction.setLoop(THREE.LoopOnce, 1);
      clipAction.clampWhenFinished = true;
      clipAction.enabled = true;
      clipAction.play();
    }

    return { mixer: animMixer, action: clipAction, clip: targetClip };
  }, [scene, animations]);

  // Configure shadows/materials and sample exact initial pose (t = 0) before reveal
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material && child.material.map) {
          child.material.map.colorSpace = THREE.SRGBColorSpace;
          child.material.needsUpdate = true;
        }
      }
    });

    if (mixer && action && clip) {
      const initialProgress = THREE.MathUtils.clamp(morph?.v ?? 0, 0, 1);
      const initialTime = initialProgress * clip.duration;
      action.paused = false;
      mixer.setTime(initialTime);
      lastSampledTimeRef.current = initialTime;
    }

    if (onReady) {
      onReady();
    }

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(scene);
    };
  }, [scene, mixer, action, clip, onReady]);

  // Deterministic scrub driven strictly by morph.v (never delta)
  useFrame(() => {
    if (!mixer || !action || !clip) return;

    const progress = THREE.MathUtils.clamp(morph?.v ?? 0, 0, 1);
    const targetTime = progress * clip.duration;

    if (targetTime !== lastSampledTimeRef.current) {
      // Reset paused flag in case LoopOnce + clampWhenFinished paused at duration
      action.paused = false;
      action.enabled = true;
      mixer.setTime(targetTime);
      lastSampledTimeRef.current = targetTime;
    }
  });

  return <primitive object={scene} position={[0, 0, 0]} />;
}

export default function Character3D({
  illustrationSrc = '/images/abhay-hero.png',
  illustrationAlt = 'Abhay seated portrait illustration',
  className = '',
  children,
}) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setWebglAvailable(isWebGLSupported());

    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mq.matches);

      const handleChange = (event) => setPrefersReducedMotion(event.matches);
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
  }, []);

  const shouldRender3D = webglAvailable && !prefersReducedMotion && !loadFailed;

  return (
    <div
      className={`relative w-full h-full select-none ${className}`}
      data-character-mode={shouldRender3D && modelReady ? '3d' : 'illustration'}
    >
      {/* Existing illustration reveal layer: remains visible until 3D is ready, and acts as full fallback */}
      <div
        className="w-full h-full transition-opacity duration-500 ease-out"
        style={{
          opacity: shouldRender3D && modelReady ? 0 : 1,
          pointerEvents: shouldRender3D && modelReady ? 'none' : 'auto',
        }}
        aria-hidden={shouldRender3D && modelReady}
      >
        {children ? (
          children
        ) : (
          <img
            src={illustrationSrc}
            alt={illustrationAlt}
            className="w-full h-full object-contain object-bottom"
            draggable={false}
          />
        )}
      </div>

      {/* Interactive scroll-driven 3D portrait layer */}
      {shouldRender3D && (
        <div
          className="absolute inset-0 w-full h-full transition-opacity duration-500 ease-out"
          style={{ opacity: modelReady ? 1 : 0 }}
        >
          <ModelErrorBoundary onError={() => setLoadFailed(true)}>
            <Canvas
              dpr={[1, 2]}
              shadows
              camera={{ position: [0, 0.62, 1.72], fov: 35, near: 0.1, far: 20 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.05,
              }}
              onCreated={({ camera, gl }) => {
                camera.lookAt(0, 0.78, 0);
                gl.domElement.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                  setLoadFailed(true);
                });
              }}
            >
              {/* Warm studio lighting matching the cel-shaded palette */}
              <hemisphereLight args={['#fff4e6', '#4a433d', 1.15]} />
              <directionalLight
                position={[-1.6, 2.6, 2.2]}
                intensity={2.1}
                color="#fff1de"
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
                shadow-bias={-0.0004}
              />
              <directionalLight
                position={[1.8, 1.4, -1.5]}
                intensity={0.85}
                color="#ffd8b4"
              />

              <Suspense fallback={null}>
                <AbhaySeatedModel onReady={() => setModelReady(true)} />
              </Suspense>
            </Canvas>
          </ModelErrorBoundary>
        </div>
      )}
    </div>
  );
}