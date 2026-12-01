import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { RosaryStep } from '../data/rosary';

export type RosaryMaterialFinish = 'olivewood' | 'lapis' | 'pearl' | 'rosewood';
export type RosaryCameraPreset = 'full' | 'active' | 'crucifix';

export const ROSARY_FINISH_OPTIONS: Array<{
  id: RosaryMaterialFinish;
  label: string;
  shortLabel: string;
  swatchHex: string;
}> = [
  { id: 'olivewood', label: 'Olivewood & Brass', shortLabel: 'Olivewood', swatchHex: '#8B5A2B' },
  { id: 'lapis', label: 'Lapis & Gold', shortLabel: 'Lapis', swatchHex: '#1D4ED8' },
  { id: 'pearl', label: 'Ivory Pearl & Silver', shortLabel: 'Pearl', swatchHex: '#E7E0D3' },
  { id: 'rosewood', label: 'Rosewood & Bronze', shortLabel: 'Rosewood', swatchHex: '#6B1D28' },
];

interface Rosary3DSceneProps {
  steps: RosaryStep[];
  activeStepIndex: number;
  finish: RosaryMaterialFinish;
  autoPray: boolean;
  reducedMotion: boolean;
  variant?: 'standalone' | 'docked';
  cameraPreset?: RosaryCameraPreset;
  hideCanvasControls?: boolean;
  onChangeFinish: (finish: RosaryMaterialFinish) => void;
  onSelectStep: (stepIndex: number) => void;
  onStepDelta: (delta: number) => void;
  onToggleAutoPray: () => void;
  onResetRosary: () => void;
}

const FINISH_PALETTES: Record<
  RosaryMaterialFinish,
  {
    label: string;
    aveHex: number;
    paterHex: number;
    metalHex: number;
    swatchHex: string;
    roughness: number;
    metalness: number;
  }
> = {
  olivewood: {
    label: 'Olivewood & Brass',
    aveHex: 0x8b5a2b,
    paterHex: 0x5c3614,
    metalHex: 0xd4a44a,
    swatchHex: '#8B5A2B',
    roughness: 0.48,
    metalness: 0.06,
  },
  lapis: {
    label: 'Lapis & Gold',
    aveHex: 0x1d4ed8,
    paterHex: 0x172554,
    metalHex: 0xeab308,
    swatchHex: '#1D4ED8',
    roughness: 0.24,
    metalness: 0.14,
  },
  pearl: {
    label: 'Ivory Pearl & Silver',
    aveHex: 0xf5efe6,
    paterHex: 0xd6cebe,
    metalHex: 0xd4d4d8,
    swatchHex: '#E7E0D3',
    roughness: 0.18,
    metalness: 0.08,
  },
  rosewood: {
    label: 'Rosewood & Bronze',
    aveHex: 0x6b1d28,
    paterHex: 0x450a0a,
    metalHex: 0xb47b44,
    swatchHex: '#6B1D28',
    roughness: 0.42,
    metalness: 0.08,
  },
};

// Reusable pre-allocated vectors to keep zero GC allocations inside animation tick
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _tempColor = new THREE.Color();
const _completedEmissive = new THREE.Color(0x78350f);
const _activeEmissive = new THREE.Color(0xd97706);
const _zeroEmissive = new THREE.Color(0x000000);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createLinenTableTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#25211E';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBeadGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EAE4DA';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, y, 128, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface BeadNodeRef {
  stepIndex: number;
  kind: 'crucifix' | 'pater' | 'ave' | 'medal';
  group: THREE.Group;
  basePos: THREE.Vector3;
  primaryMaterials: THREE.MeshStandardMaterial[];
}

/**
 * Computes physical world positions for all 61 steps:
 * - 0: Crucifix at bottom of pendant
 * - 1..5: Pendant beads rising vertically up to Medal
 * - 6..59: 54 loop beads (5 decades * 10 Ave + 4 Pater spacers) arranged around a graceful heart/teardrop loop
 * - 60: Centerpiece Medal joining the loop & pendant
 */
function computeRosaryPositions(): THREE.Vector3[] {
  const positions: THREE.Vector3[] = new Array(61);

  // Medal sits at (0, 0.08, 1.35)
  const medalPos = new THREE.Vector3(0, 0.08, 1.38);
  positions[60] = medalPos;

  // Pendant drops forward (+Z) from Medal down to Crucifix
  positions[5] = new THREE.Vector3(0, 0.06, 1.92); // 1st Decade Pater
  positions[4] = new THREE.Vector3(0, 0.05, 2.34); // Ave 3
  positions[3] = new THREE.Vector3(0, 0.05, 2.66); // Ave 2
  positions[2] = new THREE.Vector3(0, 0.05, 2.98); // Ave 1
  positions[1] = new THREE.Vector3(0, 0.06, 3.42); // Intro Pater
  positions[0] = new THREE.Vector3(0, 0.09, 4.18); // Crucifix center

  // Main 5-decade loop (steps 6..59 = 54 slots) sweeping clockwise in XZ plane
  // Indices 6..15 (Decade 1), 16 (Pater 2), 17..26 (Decade 2), 27 (Pater 3),
  // 28..37 (Decade 3), 38 (Pater 4), 39..48 (Decade 4), 49 (Pater 5), 50..59 (Decade 5)
  const loopSlots = 54;
  for (let i = 0; i < loopSlots; i++) {
    const stepIdx = 6 + i;
    const t = (i + 1) / (loopSlots + 1); // 0 -> 1 around loop from medal
    const angle = Math.PI * 0.5 - t * Math.PI * 2;
    const radiusX = 2.48 * (1 + 0.14 * Math.sin(angle));
    const radiusZ = 2.15;
    const x = -Math.cos(angle) * radiusX;
    const z = -0.82 + Math.sin(angle) * radiusZ - 0.18 * Math.cos(angle * 2);
    const y = 0.05 + 0.04 * Math.sin(t * Math.PI);
    positions[stepIdx] = new THREE.Vector3(x, y, z);
  }

  return positions;
}

export const Rosary3DScene: React.FC<Rosary3DSceneProps> = ({
  steps,
  activeStepIndex,
  finish,
  autoPray,
  reducedMotion,
  variant = 'standalone',
  cameraPreset: controlledCameraPreset,
  hideCanvasControls = false,
  onChangeFinish,
  onSelectStep,
  onStepDelta,
  onToggleAutoPray,
  onResetRosary,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [internalCameraPreset, setInternalCameraPreset] = useState<RosaryCameraPreset>('full');
  const cameraPreset = controlledCameraPreset ?? internalCameraPreset;
  const setCameraPreset = setInternalCameraPreset;
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Mutable refs for Three.js animation loop (prevents rebuilding scene on UI state updates)
  const activeStepRef = useRef<number>(activeStepIndex);
  const finishRef = useRef<RosaryMaterialFinish>(finish);
  const cameraPresetRef = useRef<RosaryCameraPreset>(cameraPreset);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const onSelectStepRef = useRef(onSelectStep);
  const cameraTransitioningRef = useRef<boolean>(false);
  const travelerProgressRef = useRef<number>(1);
  const prevStepRef = useRef<number>(activeStepIndex);

  useEffect(() => {
    if (prevStepRef.current !== activeStepIndex) {
      travelerProgressRef.current = 0;
      prevStepRef.current = activeStepIndex;
    }
    activeStepRef.current = activeStepIndex;
    if (cameraPresetRef.current === 'active') {
      cameraTransitioningRef.current = true;
    }
  }, [activeStepIndex]);

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    cameraPresetRef.current = cameraPreset;
    cameraTransitioningRef.current = true;
  }, [cameraPreset]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    onSelectStepRef.current = onSelectStep;
  }, [onSelectStep]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('3D Rosary view is unavailable on this browser context.');
      return;
    }

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 220);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1b1917);
    scene.fog = new THREE.FogExp2(0x1b1917, 0.042);

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(
      initialAspect < 1.05 ? 48 : 42,
      initialAspect,
      0.1,
      60
    );
    camera.position.set(0, 6.2, 5.4);

    // Mandatory studio environment map for metallic & pearl reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting Rig (<= 3 shadow casters)
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(4.5, 7.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b2f26, 0.72);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xfde68a, 0.85);
    rimLight.position.set(-4.5, 3.8, -5.0);
    scene.add(rimLight);

    let areaLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      areaLight = new THREE.RectAreaLight(0xfff4de, 2.2, 5, 3);
      areaLight.position.set(0, 5.2, 1.0);
      areaLight.lookAt(0, 0, 0.5);
      scene.add(areaLight);
    }

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const linenTexture = createLinenTableTexture(maxAnisotropy);
    const beadGrainTexture = createBeadGrainTexture(maxAnisotropy);

    // Sanctuary linen surface (Y = -0.14 so beads sit flush cleanly with contact grounding)
    const tableGeo = new THREE.CylinderGeometry(7.8, 7.8, 0.2, 64);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x2a2521,
      map: linenTexture,
      roughness: 0.92,
      metalness: 0.02,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.set(0, -0.22, 0.45);
    tableMesh.receiveShadow = !isSoftwareGl;
    scene.add(tableMesh);

    const disposableGeos: THREE.BufferGeometry[] = [tableGeo];
    const disposableMats: THREE.Material[] = [tableMat];

    const positions = computeRosaryPositions();
    const initialPal = FINISH_PALETTES[finishRef.current];

    // Shared geometries
    const aveGeo = new THREE.SphereGeometry(0.095, 22, 16);
    const paterGeo = new THREE.SphereGeometry(0.145, 26, 20);
    const collarGeo = new THREE.TorusGeometry(0.088, 0.017, 10, 24);
    const linkRingGeo = new THREE.TorusGeometry(0.036, 0.01, 8, 16);
    disposableGeos.push(aveGeo, paterGeo, collarGeo, linkRingGeo);

    const metalMat = new THREE.MeshStandardMaterial({
      color: initialPal.metalHex,
      metalness: 0.88,
      roughness: 0.22,
    });
    disposableMats.push(metalMat);

    // Metallic chain curves (Loop + Pendant)
    const loopCurvePoints = [
      positions[60],
      ...positions.slice(6, 60),
      positions[60],
    ];
    const loopCurve = new THREE.CatmullRomCurve3(loopCurvePoints, true);
    const loopChainGeo = new THREE.TubeGeometry(loopCurve, 220, 0.016, 8, true);
    const loopChainMesh = new THREE.Mesh(loopChainGeo, metalMat);
    loopChainMesh.castShadow = !isSoftwareGl;
    scene.add(loopChainMesh);
    disposableGeos.push(loopChainGeo);

    const pendantCurvePoints = [
      positions[0],
      positions[1],
      positions[2],
      positions[3],
      positions[4],
      positions[5],
      positions[60],
    ];
    const pendantCurve = new THREE.CatmullRomCurve3(pendantCurvePoints, false);
    const pendantChainGeo = new THREE.TubeGeometry(pendantCurve, 72, 0.016, 8, false);
    const pendantChainMesh = new THREE.Mesh(pendantChainGeo, metalMat);
    pendantChainMesh.castShadow = !isSoftwareGl;
    scene.add(pendantChainMesh);
    disposableGeos.push(pendantChainGeo);

    // Build 61 composite interactive Rosary nodes
    const beadNodes: BeadNodeRef[] = [];
    const clickableMeshes: THREE.Object3D[] = [];

    const createBeadMaterial = (
      baseColor: number,
      roughness: number,
      metalness: number
    ) => {
      const mat = isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: baseColor,
            map: beadGrainTexture,
            roughness,
            metalness,
          })
        : new THREE.MeshPhysicalMaterial({
            color: baseColor,
            map: beadGrainTexture,
            roughness,
            metalness,
            clearcoat: 0.55,
            clearcoatRoughness: 0.25,
          });
      disposableMats.push(mat);
      return mat;
    };

    // Helper: Build multi-part Crucifix Group (step 0)
    const buildCrucifixGroup = (pos: THREE.Vector3): BeadNodeRef => {
      const group = new THREE.Group();
      group.position.copy(pos);

      const woodMat = createBeadMaterial(initialPal.paterHex, 0.45, 0.08);
      const corpusMat = new THREE.MeshStandardMaterial({
        color: 0xe6c88a,
        metalness: 0.85,
        roughness: 0.26,
      });
      disposableMats.push(corpusMat);

      // Vertical & horizontal beveled cross bars
      const vBarGeo = new THREE.BoxGeometry(0.14, 0.09, 0.86);
      const hBarGeo = new THREE.BoxGeometry(0.54, 0.09, 0.14);
      const trimGeo = new THREE.BoxGeometry(0.05, 0.098, 0.78);
      const trimCrossGeo = new THREE.BoxGeometry(0.46, 0.098, 0.05);
      const inriGeo = new THREE.BoxGeometry(0.16, 0.03, 0.06);
      const corpusTorsoGeo = new THREE.CapsuleGeometry(0.035, 0.22, 6, 12);
      const corpusArmsGeo = new THREE.CapsuleGeometry(0.022, 0.34, 6, 10);
      const corpusHeadGeo = new THREE.SphereGeometry(0.042, 14, 12);
      const topRingGeo = new THREE.TorusGeometry(0.055, 0.014, 10, 20);
      disposableGeos.push(
        vBarGeo,
        hBarGeo,
        trimGeo,
        trimCrossGeo,
        inriGeo,
        corpusTorsoGeo,
        corpusArmsGeo,
        corpusHeadGeo,
        topRingGeo
      );

      const vBar = new THREE.Mesh(vBarGeo, woodMat);
      vBar.castShadow = !isSoftwareGl;
      const hBar = new THREE.Mesh(hBarGeo, woodMat);
      hBar.position.set(0, 0, -0.16);
      hBar.castShadow = !isSoftwareGl;

      const vTrim = new THREE.Mesh(trimGeo, metalMat);
      const hTrim = new THREE.Mesh(trimCrossGeo, metalMat);
      hTrim.position.set(0, 0, -0.16);

      const inri = new THREE.Mesh(inriGeo, corpusMat);
      inri.position.set(0, 0.055, -0.34);

      const torso = new THREE.Mesh(corpusTorsoGeo, corpusMat);
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, 0.065, -0.04);

      const arms = new THREE.Mesh(corpusArmsGeo, corpusMat);
      arms.rotation.z = Math.PI / 2;
      arms.position.set(0, 0.065, -0.16);

      const head = new THREE.Mesh(corpusHeadGeo, corpusMat);
      head.position.set(0, 0.08, -0.22);

      const topRing = new THREE.Mesh(topRingGeo, metalMat);
      topRing.position.set(0, 0, -0.45);

      group.add(vBar, hBar, vTrim, hTrim, inri, torso, arms, head, topRing);
      group.traverse((obj) => {
        obj.userData.stepIndex = 0;
      });
      clickableMeshes.push(vBar, hBar);
      scene.add(group);

      return {
        stepIndex: 0,
        kind: 'crucifix',
        group,
        basePos: pos.clone(),
        primaryMaterials: [woodMat],
      };
    };

    // Helper: Build multi-part Marian Centerpiece Medal (step 60)
    const buildMedalGroup = (pos: THREE.Vector3): BeadNodeRef => {
      const group = new THREE.Group();
      group.position.copy(pos);

      const enamelMat = createBeadMaterial(0x1e3a8a, 0.22, 0.15);
      const bezelGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.055, 24);
      const faceGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.064, 24);
      const mBarVGeo = new THREE.BoxGeometry(0.024, 0.074, 0.15);
      const mBarHGeo = new THREE.BoxGeometry(0.11, 0.074, 0.024);
      const eyeletGeo = new THREE.TorusGeometry(0.04, 0.011, 8, 16);
      disposableGeos.push(bezelGeo, faceGeo, mBarVGeo, mBarHGeo, eyeletGeo);

      const bezel = new THREE.Mesh(bezelGeo, metalMat);
      bezel.scale.set(0.88, 1, 1.15);
      bezel.castShadow = !isSoftwareGl;

      const face = new THREE.Mesh(faceGeo, enamelMat);
      face.scale.set(0.88, 1, 1.15);

      const crossV = new THREE.Mesh(mBarVGeo, metalMat);
      const crossH = new THREE.Mesh(mBarHGeo, metalMat);
      crossH.position.set(0, 0, -0.025);

      const eyeLeft = new THREE.Mesh(eyeletGeo, metalMat);
      eyeLeft.position.set(-0.16, 0, -0.08);
      const eyeRight = new THREE.Mesh(eyeletGeo, metalMat);
      eyeRight.position.set(0.16, 0, -0.08);
      const eyeBottom = new THREE.Mesh(eyeletGeo, metalMat);
      eyeBottom.position.set(0, 0, 0.22);

      group.add(bezel, face, crossV, crossH, eyeLeft, eyeRight, eyeBottom);
      group.traverse((obj) => {
        obj.userData.stepIndex = 60;
      });
      clickableMeshes.push(bezel, face);
      scene.add(group);

      return {
        stepIndex: 60,
        kind: 'medal',
        group,
        basePos: pos.clone(),
        primaryMaterials: [enamelMat],
      };
    };

    for (let s = 0; s < 61; s++) {
      const pos = positions[s];
      if (s === 0) {
        beadNodes.push(buildCrucifixGroup(pos));
        continue;
      }
      if (s === 60) {
        beadNodes.push(buildMedalGroup(pos));
        continue;
      }

      const isPater = s === 1 || s === 5 || s === 16 || s === 27 || s === 38 || s === 49;
      const group = new THREE.Group();
      group.position.copy(pos);

      const beadMat = createBeadMaterial(
        isPater ? initialPal.paterHex : initialPal.aveHex,
        initialPal.roughness,
        initialPal.metalness
      );
      const sphere = new THREE.Mesh(isPater ? paterGeo : aveGeo, beadMat);
      sphere.castShadow = !isSoftwareGl;
      sphere.receiveShadow = !isSoftwareGl;
      sphere.userData.stepIndex = s;
      group.add(sphere);
      clickableMeshes.push(sphere);

      if (isPater) {
        const capTop = new THREE.Mesh(collarGeo, metalMat);
        capTop.position.set(0, 0.085, 0);
        capTop.rotation.x = Math.PI / 2;
        const capBot = new THREE.Mesh(collarGeo, metalMat);
        capBot.position.set(0, -0.085, 0);
        capBot.rotation.x = Math.PI / 2;
        group.add(capTop, capBot);
      } else if (s % 2 === 0) {
        const ring = new THREE.Mesh(linkRingGeo, metalMat);
        ring.position.set(0, 0, 0.11);
        group.add(ring);
      }

      scene.add(group);
      beadNodes.push({
        stepIndex: s,
        kind: isPater ? 'pater' : 'ave',
        group,
        basePos: pos.clone(),
        primaryMaterials: [beadMat],
      });
    }

    // Active Bead Golden Halo Ring
    const haloGeo = new THREE.TorusGeometry(0.24, 0.018, 12, 48);
    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.9,
    });
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.rotation.x = Math.PI / 2;
    scene.add(haloRing);
    disposableGeos.push(haloGeo);
    disposableMats.push(haloMat);

    // Traveler Spark Orb gliding between beads on step transition
    const sparkGeo = new THREE.SphereGeometry(0.055, 16, 12);
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.0,
      roughness: 0.1,
    });
    const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
    sparkMesh.visible = false;
    scene.add(sparkMesh);
    disposableGeos.push(sparkGeo);
    disposableMats.push(sparkMat);

    const activeSpotLight = new THREE.PointLight(0xfbbf24, 1.35, 3.2, 2);
    scene.add(activeSpotLight);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.9;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.target.set(0, 0, 0.5);

    const onControlsStart = () => {
      cameraTransitioningRef.current = false;
    };
    controls.addEventListener('start', onControlsStart);

    // Raycaster & pointer interaction
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updateMouse = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 7) return; // Ignore orbit drag
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.stepIndex;
        if (typeof hitIdx === 'number') {
          onSelectStepRef.current(hitIdx);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 60) return;
      lastHoverCheck = now;
      updateMouse(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // WebGL context loss/restore safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D viewport paused due to WebGL context interruption.');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // ResizeObserver for crisp responsive sizing
    const handleResize = () => {
      if (!container) return;
      const nextW = Math.max(container.clientWidth, 240);
      const nextH = Math.max(container.clientHeight, 220);
      const nextAspect = nextW / nextH;
      camera.fov = nextAspect < 1.05 ? 48 : 42;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop with Software WebGL pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lastAppliedFinish: RosaryMaterialFinish = finishRef.current;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const curStep = activeStepRef.current;
      const curFinish = finishRef.current;
      const pal = FINISH_PALETTES[curFinish];
      const isReduced = reducedMotionRef.current;

      // Update material palette on finish switch
      if (curFinish !== lastAppliedFinish) {
        metalMat.color.setHex(pal.metalHex);
        for (const node of beadNodes) {
          if (node.kind === 'pater' || node.kind === 'crucifix') {
            node.primaryMaterials.forEach((m) => {
              m.color.setHex(pal.paterHex);
              m.roughness = pal.roughness;
              m.metalness = pal.metalness;
            });
          } else if (node.kind === 'ave') {
            node.primaryMaterials.forEach((m) => {
              m.color.setHex(pal.aveHex);
              m.roughness = pal.roughness;
              m.metalness = pal.metalness;
            });
          }
        }
        lastAppliedFinish = curFinish;
      }

      // Smoothly damp each bead's elevation, scale, and luminous state
      for (let i = 0; i < beadNodes.length; i++) {
        const node = beadNodes[i];
        const isActive = i === curStep;
        const isCompleted = i < curStep;

        const targetY = node.basePos.y + (isActive ? 0.18 : 0);
        const targetScale = isActive ? (node.kind === 'crucifix' || node.kind === 'medal' ? 1.12 : 1.28) : 1.0;

        if (isReduced) {
          node.group.position.y = targetY;
          node.group.scale.setScalar(targetScale);
        } else {
          node.group.position.y = THREE.MathUtils.damp(node.group.position.y, targetY, 8, dt);
          const s = THREE.MathUtils.damp(node.group.scale.x, targetScale, 8, dt);
          node.group.scale.setScalar(s);
        }

        const targetEmissive = isActive
          ? _activeEmissive
          : isCompleted
          ? _completedEmissive
          : _zeroEmissive;
        const targetIntensity = isActive ? 0.55 : isCompleted ? 0.14 : 0;

        for (const mat of node.primaryMaterials) {
          if (isReduced) {
            mat.emissive.copy(targetEmissive);
            mat.emissiveIntensity = targetIntensity;
          } else {
            _tempColor.copy(mat.emissive).lerp(targetEmissive, Math.min(1, dt * 8));
            mat.emissive.copy(_tempColor);
            mat.emissiveIntensity = THREE.MathUtils.damp(
              mat.emissiveIntensity,
              targetIntensity,
              8,
              dt
            );
          }
        }
      }

      // Active halo ring & light
      const activeNode = beadNodes[curStep] ?? beadNodes[0];
      if (isReduced) {
        haloRing.position.set(activeNode.basePos.x, activeNode.group.position.y, activeNode.basePos.z);
      } else {
        haloRing.position.x = THREE.MathUtils.damp(haloRing.position.x, activeNode.basePos.x, 10, dt);
        haloRing.position.y = THREE.MathUtils.damp(haloRing.position.y, activeNode.group.position.y, 10, dt);
        haloRing.position.z = THREE.MathUtils.damp(haloRing.position.z, activeNode.basePos.z, 10, dt);
        haloRing.rotation.z += dt * 0.9;
      }
      const haloScale = activeNode.kind === 'crucifix' ? 2.1 : activeNode.kind === 'medal' ? 1.45 : activeNode.kind === 'pater' ? 1.25 : 0.95;
      haloRing.scale.setScalar(haloScale);
      activeSpotLight.position.set(haloRing.position.x, haloRing.position.y + 0.65, haloRing.position.z);

      // Traveler spark animation when stepping forward
      if (!isReduced && travelerProgressRef.current < 1 && curStep > 0) {
        travelerProgressRef.current = Math.min(1, travelerProgressRef.current + dt * 2.4);
        const fromPos = positions[Math.max(0, curStep - 1)];
        const toPos = positions[curStep];
        sparkMesh.visible = true;
        sparkMesh.position.lerpVectors(fromPos, toPos, travelerProgressRef.current);
        sparkMesh.position.y += Math.sin(travelerProgressRef.current * Math.PI) * 0.25 + 0.08;
      } else {
        sparkMesh.visible = false;
      }

      // Smooth damped camera preset transitions
      if (cameraTransitioningRef.current) {
        const preset = cameraPresetRef.current;
        if (preset === 'full') {
          _camGoalPos.set(0, 6.2, 5.4);
          _camGoalTarget.set(0, 0, 0.55);
        } else if (preset === 'crucifix') {
          _camGoalPos.set(1.2, 2.4, 5.1);
          _camGoalTarget.set(0, 0.05, 3.0);
        } else {
          _camGoalPos.set(
            activeNode.basePos.x * 0.85,
            2.35,
            activeNode.basePos.z + 2.25
          );
          _camGoalTarget.copy(activeNode.basePos);
        }

        if (isReduced) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          cameraTransitioningRef.current = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 5.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 5.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 5.5, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 5.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 5.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 5.5, dt);
          if (camera.position.distanceTo(_camGoalPos) < 0.03) {
            cameraTransitioningRef.current = false;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      linenTexture.dispose();
      beadGrainTexture.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const currentStep = steps[activeStepIndex] ?? steps[0];
  const isDocked = variant === 'docked';

  return (
    <div
      className={`relative w-full select-none overflow-hidden bg-[#1B1917] ${
        isDocked
          ? 'h-[clamp(250px,42dvh,320px)] sm:h-[380px] lg:h-[430px] border-b border-[#E3DBCE]'
          : 'h-[clamp(300px,55dvh,460px)] sm:h-[520px] rounded-xl border border-[#E3DBCE]'
      }`}
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={canvasMountRef}
        className="w-full h-full"
        aria-label="Interactive 3D Holy Rosary canvas"
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-[#1B1917] text-[#FBF9F5]">
          <div className="max-w-sm space-y-2">
            <p className="font-display text-2xl font-semibold">3D Canvas Unavailable</p>
            <p className="text-xs text-[#D6CEBE]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Bead Readout (No backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 max-w-[78%] rounded-lg bg-[#1C1917]/90 border border-white/15 px-3 py-1.5 text-[#FBF9F5]">
        <p className="text-[10px] uppercase tracking-[0.14em] text-[#FDE68A] font-medium tabular-nums">
          Step {activeStepIndex + 1} of {steps.length} · {currentStep.shortCountLabel}
        </p>
        <p className="text-xs text-[#E7E5E4] mt-0.5 truncate">
          {currentStep.sectionLabel}
        </p>
      </div>

      {/* When canvas controls are moved to the centralized dashboard, keep the 3D scene completely uncluttered */}
      {!hideCanvasControls && (isDocked ? (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1 bg-[#1C1917]/90 p-1 rounded-lg border border-white/15">
            {(
              [
                { id: 'full', label: 'Full Rosary' },
                { id: 'active', label: 'Focus Bead' },
                { id: 'crucifix', label: 'Crucifix' },
              ] as Array<{ id: RosaryCameraPreset; label: string }>
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraPreset(preset.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                  cameraPreset === preset.id
                    ? 'bg-[#FBF9F5] text-[#1C1917]'
                    : 'text-[#D6CEBE] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div
            className="pointer-events-auto inline-flex items-center gap-1.5 bg-[#1C1917]/90 px-2.5 py-1.5 rounded-lg border border-white/15"
            aria-label="Rosary bead material"
          >
            {(Object.keys(FINISH_PALETTES) as RosaryMaterialFinish[]).map((key) => {
              const pal = FINISH_PALETTES[key];
              const isSelected = finish === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeFinish(key)}
                  title={pal.label}
                  aria-label={pal.label}
                  aria-pressed={isSelected}
                  className={`w-5 h-5 rounded-full border-2 transition-transform ${
                    isSelected
                      ? 'border-[#FDE68A] scale-110'
                      : 'border-white/30 hover:border-white/70'
                  }`}
                  style={{ backgroundColor: pal.swatchHex }}
                />
              );
            })}
          </div>
        </div>
      ) : (
        /* Standalone Floating Dock */
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[780px] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#1C1917]/95 border border-b-0 border-white/15 text-[11px] font-medium text-[#FBF9F5] hover:bg-[#292524] transition-colors"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="w-full rounded-xl bg-[#1C1917]/95 border border-white/15 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-[#FBF9F5]">
              {/* Bead Stepper + Auto-Pray */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onStepDelta(-1)}
                  disabled={activeStepIndex <= 0}
                  aria-label="Previous bead"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-35 text-xs font-medium transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStepDelta(1)}
                  disabled={activeStepIndex >= steps.length - 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] disabled:opacity-35 text-xs font-medium text-[#FBF9F5] transition-colors whitespace-nowrap"
                >
                  <span>Next Bead</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onToggleAutoPray}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    autoPray
                      ? 'bg-[#FDE68A] text-[#1C1917] border-[#FDE68A]'
                      : 'bg-white/5 text-[#FBF9F5] border-white/15 hover:bg-white/10'
                  }`}
                >
                  {autoPray ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Auto-Pray</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onResetRosary}
                  aria-label="Restart rosary from Crucifix"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[#E7E5E4] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Camera Views */}
              <div className="inline-flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10">
                {(
                  [
                    { id: 'full', label: 'Full Rosary' },
                    { id: 'active', label: 'Active Bead' },
                    { id: 'crucifix', label: 'Crucifix' },
                  ] as Array<{ id: RosaryCameraPreset; label: string }>
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCameraPreset(preset.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                      cameraPreset === preset.id
                        ? 'bg-[#FBF9F5] text-[#1C1917]'
                        : 'text-[#D6CEBE] hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Material Finish Swatches */}
              <div className="flex items-center gap-1.5" aria-label="Rosary bead material">
                {(Object.keys(FINISH_PALETTES) as RosaryMaterialFinish[]).map((key) => {
                  const pal = FINISH_PALETTES[key];
                  const isSelected = finish === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onChangeFinish(key)}
                      title={pal.label}
                      aria-label={pal.label}
                      aria-pressed={isSelected}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        isSelected
                          ? 'border-[#FDE68A] scale-110'
                          : 'border-white/30 hover:border-white/70'
                      }`}
                      style={{ backgroundColor: pal.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
