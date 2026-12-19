import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  buildAuditoriumSeats,
  buildBilateralRayOverlays,
  buildBilateralWindowWall,
  buildHallShellAndTiers,
  buildSlopedHeatmapPlane,
  buildVolumetricShafts,
  disposeObjectTree,
  HALL_DIMS,
  type HallMaterials,
  type SunBiasId,
} from '../scene/lectureHallBuilder';
import {
  createAcousticCeilingTextures,
  createCarpetTextures,
  createFrostedGlassTextures,
  createHallFloorTileTextures,
  createLectureScreenTexture,
  createNavyFabricTextures,
  createSitBadgeTexture,
  createSpeakerGrilleTexture,
  createVolumetricShaftTexture,
  createWallPlasterTextures,
  createWalnutWoodTexture,
  updateBilateralHeatmapCanvas,
} from '../scene/lectureHallTextures';

type CameraPresetId = 'hero' | 'stage' | 'windows' | 'rear';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  // Mirrors the user's real SIT lecture hall diagonal: rising navy rows, right 2-tier windows, pilasters, speakers, screen & glass doors!
  hero: { pos: [-5.6, 5.05, 16.2], target: [1.5, 2.85, 2.4], label: 'Hall View' },
  // MIT/Harvard professor POV looking straight up the 9 elevated auditorium tiers with BOTH bilateral window walls!
  stage: { pos: [0.0, 2.25, 2.3], target: [0.0, 3.1, 14.5], label: 'Stage View' },
  // Crisp side look across the center aisle at the frosted 3-pane upper windows, concrete spandrel, speaker & open casement!
  windows: { pos: [-4.6, 3.7, 11.4], target: [8.2, 3.4, 10.6], label: 'Window Bay' },
  // Opposite diagonal showing the LEFT bilateral window wall + huge front Calculus I projection screen!
  rear: { pos: [5.6, 5.15, 16.4], target: [-1.4, 2.85, 2.6], label: 'Left Wall' },
};

const SUN_OPTIONS: { id: SunBiasId; label: string; desc: string }[] = [
  {
    id: 'both',
    label: 'Even Sky',
    desc: 'Balanced overcast bilateral daylight from both right & left tall window walls.',
  },
  {
    id: 'west',
    label: '2:18 PM West',
    desc: 'Bright afternoon sun against the right-side West wall (survey drop: 390 → 110 → 40 lux).',
  },
  {
    id: 'east',
    label: 'Morning East',
    desc: 'Crisp morning sun entering through the left-side East windows across the center block.',
  },
  {
    id: 'late-west',
    label: '5:48 PM Gold',
    desc: 'Low golden late-afternoon West rays reaching deeply across the elevated auditorium tiers.',
  },
];

// Reusable module-level math helpers (zero per-frame GC allocation)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Bilateral radiant-strip calculus metrics using the exact unified SIT formula:
 * P(d, h) = [a / (2d)] * [h / (d² + h²)],  f'(h) = (d² - h²) / (d² + h²)² > 0 (d > h)
 * Evaluated at the center aisle (d = halfWidthM = 8.20 m) across both Left & Right walls.
 */
function computeBilateralStats(upperH: number, lowerH: number, shadeRatio: number) {
  const d = HALL_DIMS.halfWidthM;
  const a = HALL_DIMS.upperBayAreaM2;
  const wUpper = Math.max(0.76, Math.min(1.42, a / upperH));
  const f = (h: number) => h / (d * d + h * h);
  const fPrime = (h: number) => (d * d - h * h) / Math.pow(d * d + h * h, 2);

  // Effective open upper height factoring optional lower glare shade
  const hBase = 2.3;
  const hEff = upperH * (1 - shadeRatio * 0.45);
  const centerGainPct = ((f(hEff) - f(hBase)) / f(hBase)) * 100;
  const limitingAngleDeg = (Math.atan(upperH / d) * 180) / Math.PI;
  const framePerim14Bays = 14 * 2 * (wUpper + upperH);
  const totalGlazingM2 = 14 * (wUpper * upperH + 1.06 * lowerH);

  return {
    widthM: wUpper,
    limitingAngleDeg,
    centerGainPct,
    derivAtCenter: fPrime(upperH),
    framePerim14Bays,
    totalGlazingM2,
  };
}

export const Classroom3DLab: React.FC = () => {
  const [upperH, setUpperH] = useState(2.69); // Default near optimal tall upper panes matching SIT photo!
  const [lowerH, setLowerH] = useState(1.0); // Matches Telegram field measurement (0.81 / 1.00 / 1.22 m)
  const [shadeRatio, setShadeRatio] = useState(0);
  const [sunBias, setSunBias] = useState<SunBiasId>('west');
  const [showHeatmap, setShowHeatmap] = useState(false); // OFF by default: pure photorealistic lecture hall first!
  const [showRays, setShowRays] = useState(false); // OFF by default: toggle Calculus I rays on demand!
  const [ceilingLightsOn, setCeilingLightsOn] = useState(false); // Off by default so daylight dominates
  const [activeCam, setActiveCam] = useState<CameraPresetId>('hero');
  const [dockOpen, setDockOpen] = useState(true);
  const [isAnimatingOpt, setIsAnimatingOpt] = useState(false);

  const stats = useMemo(
    () => computeBilateralStats(upperH, lowerH, shadeRatio),
    [upperH, lowerH, shadeRatio]
  );
  const sunCfg = SUN_OPTIONS.find((s) => s.id === sunBias) ?? SUN_OPTIONS[0];

  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRefs = useRef<{
    scene?: THREE.Scene;
    renderer?: THREE.WebGLRenderer;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    sunLight?: THREE.DirectionalLight;
    leftFill?: THREE.PointLight;
    rightFill?: THREE.PointLight;
    centerFill?: THREE.PointLight;
    hemiLight?: THREE.HemisphereLight;
    shellGroup?: THREE.Group;
    leftWallSlot?: THREE.Group;
    rightWallSlot?: THREE.Group;
    shaftSlot?: THREE.Group;
    raySlot?: THREE.Group;
    heatmapMesh?: THREE.Mesh;
    heatmapCanvas?: HTMLCanvasElement;
    heatmapTex?: THREE.CanvasTexture;
    shaftTex?: THREE.CanvasTexture;
    mats?: HallMaterials;
    requestRender?: () => void;
    transitionCam?: (preset: CameraPresetId) => void;
  }>({});

  const stateRef = useRef({
    upperH,
    lowerH,
    shadeRatio,
    sunBias,
    showHeatmap,
    showRays,
    ceilingLightsOn,
  });
  stateRef.current = { upperH, lowerH, shadeRatio, sunBias, showHeatmap, showRays, ceilingLightsOn };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') setDockOpen((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Initialize Three.js WebGL photorealistic lecture hall ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 660;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D5DEE8');
    scene.fog = new THREE.Fog('#E8E4DB', 22, 46);

    // Mandatory studio environment map, tuned lower so matte plaster walls retain rich DSLR shadow depth!
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.34;
    pmrem.dispose();

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(initialAspect < 1 ? 68 : 50, initialAspect, 0.12, 85);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 19.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.update();

    // Physically grounded interior lighting rig (rich architectural shadow contrast, NO flat over-exposure!)
    const hemiLight = new THREE.HemisphereLight('#D4E2F2', '#2C2722', 0.46);
    hemiLight.position.set(0, 7.2, 9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFEACC', 1.85);
    sunLight.position.set(18, 12, 10);
    sunLight.target.position.set(0, 1.8, 9.5);
    scene.add(sunLight.target);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.camera.left = -14;
    sunLight.shadow.camera.right = 14;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    // Bilateral window bounce PointLights (physical inverse-square falloff naturally darkens center seats!)
    const rightFill = new THREE.PointLight('#FFEFD4', 24, 19, 1.5);
    rightFill.position.set(HALL_DIMS.halfWidthM - 1.4, 4.9, 10.2);
    scene.add(rightFill);

    const leftFill = new THREE.PointLight('#D6E6F8', 11, 19, 1.5);
    leftFill.position.set(-HALL_DIMS.halfWidthM + 1.4, 4.9, 10.2);
    scene.add(leftFill);

    // Soft ambient overhead bounce (boosts cleanly when ceiling LEDs are toggled ON)
    const centerFill = new THREE.PointLight('#FFF7E8', 6, 26, 1.3);
    centerFill.position.set(0, 6.2, 8.8);
    scene.add(centerFill);

    // Soft stage screen wash so front screen and walnut podium read crisply
    const stageWash = new THREE.PointLight('#CBE0F6', 10, 15, 1.4);
    stageWash.position.set(0, 4.2, 3.8);
    scene.add(stageWash);

    // High-resolution procedural PBR texture set
    const ceilTex = createAcousticCeilingTextures(maxAniso);
    const plasterTex = createWallPlasterTextures(maxAniso);
    const frostedTex = createFrostedGlassTextures(maxAniso);
    const navyTex = createNavyFabricTextures(maxAniso);
    const carpetTex = createCarpetTextures(maxAniso);
    const tileTex = createHallFloorTileTextures(maxAniso);
    const walnutTex = createWalnutWoodTexture(maxAniso);
    const screenTex = createLectureScreenTexture(maxAniso);
    const sitBadgeTex = createSitBadgeTexture(maxAniso);
    const speakerTex = createSpeakerGrilleTexture(maxAniso);
    const shaftTex = createVolumetricShaftTexture();

    const mats: HallMaterials = {
      plaster: new THREE.MeshStandardMaterial({
        map: plasterTex.map,
        bumpMap: plasterTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.88,
        metalness: 0.02,
      }),
      pilaster: new THREE.MeshStandardMaterial({
        color: '#D5CCBC',
        bumpMap: plasterTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.86,
        metalness: 0.02,
      }),
      ceiling: new THREE.MeshStandardMaterial({
        map: ceilTex.map,
        bumpMap: ceilTex.bumpMap,
        bumpScale: 0.032,
        roughness: 0.92,
        metalness: 0.02,
      }),
      ledOff: new THREE.MeshStandardMaterial({
        color: '#C8CCD3',
        roughness: 0.42,
        metalness: 0.06,
        emissive: '#FFFFFF',
        emissiveIntensity: 0.04,
      }),
      ledOn: new THREE.MeshStandardMaterial({
        color: '#FFFFFF',
        roughness: 0.2,
        emissive: '#FFF7E8',
        emissiveIntensity: 1.5,
      }),
      carpet: new THREE.MeshStandardMaterial({
        map: carpetTex.map,
        bumpMap: carpetTex.bumpMap,
        bumpScale: 0.028,
        roughness: 0.95,
        metalness: 0.0,
      }),
      tileFloor: new THREE.MeshStandardMaterial({
        map: tileTex.map,
        roughnessMap: tileTex.roughnessMap,
        roughness: 0.36,
        metalness: 0.06,
      }),
      walnut: new THREE.MeshStandardMaterial({
        map: walnutTex,
        roughness: 0.56,
        metalness: 0.05,
      }),
      aluminum: new THREE.MeshStandardMaterial({
        color: '#343A44',
        roughness: 0.38,
        metalness: 0.72,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: '#C8D0DA',
        roughness: 0.16,
        metalness: 0.95,
      }),
      // Pebbled frosted daylight glass with realistic daylight sky emission (exact look of SIT photo!)
      glassFrostedLeft: new THREE.MeshPhysicalMaterial({
        map: frostedTex.map,
        bumpMap: frostedTex.bumpMap,
        bumpScale: 0.025,
        color: '#EEF5FF',
        roughness: 0.36,
        metalness: 0.0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        emissive: '#DCE9FA',
        emissiveIntensity: 0.85,
      }),
      glassFrostedRight: new THREE.MeshPhysicalMaterial({
        map: frostedTex.map,
        bumpMap: frostedTex.bumpMap,
        bumpScale: 0.025,
        color: '#FFF8EE',
        roughness: 0.36,
        metalness: 0.0,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        emissive: '#FFF1D6',
        emissiveIntensity: 1.25,
      }),
      glassDoor: new THREE.MeshPhysicalMaterial({
        color: '#E5F0FA',
        roughness: 0.08,
        metalness: 0.0,
        transmission: isSoftwareGl ? 0 : 0.78,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 0.94,
        ior: 1.5,
        thickness: 0.08,
        clearcoat: 1.0,
      }),
      shade: new THREE.MeshStandardMaterial({
        color: '#DDD3BE',
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
      // Plush dark navy auditorium seat fabric w/ sheen (MIT/Harvard + SIT photo!)
      navyFabric: new THREE.MeshPhysicalMaterial({
        map: navyTex.map,
        bumpMap: navyTex.bumpMap,
        bumpScale: 0.032,
        color: '#FFFFFF', // Multiplied cleanly by instanceColor jitter!
        roughness: 0.88,
        metalness: 0.0,
        sheen: 0.65,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#34588A'),
      }),
      seatPlastic: new THREE.MeshStandardMaterial({
        color: '#1A1E24',
        roughness: 0.5,
        metalness: 0.08,
      }),
      speakerBody: new THREE.MeshStandardMaterial({
        color: '#17191D',
        roughness: 0.52,
        metalness: 0.18,
      }),
      speakerGrille: new THREE.MeshStandardMaterial({
        map: speakerTex,
        roughness: 0.68,
        metalness: 0.42,
      }),
      screen: new THREE.MeshStandardMaterial({
        map: screenTex,
        roughness: 0.28,
        metalness: 0.04,
        emissiveMap: screenTex,
        emissive: new THREE.Color('#FFFFFF'),
        emissiveIntensity: 0.65,
      }),
      screenFrame: new THREE.MeshStandardMaterial({
        color: '#15181C',
        roughness: 0.35,
        metalness: 0.72,
      }),
      stepNosing: new THREE.MeshStandardMaterial({
        color: '#A7B0BA',
        roughness: 0.3,
        metalness: 0.85,
      }),
      corridorGlow: new THREE.MeshBasicMaterial({
        color: '#F3EEE4',
        side: THREE.BackSide,
      }),
      laptopScreen: new THREE.MeshBasicMaterial({
        color: '#9EC5F2',
      }),
      stepLight: new THREE.MeshBasicMaterial({
        color: '#FFD99E',
      }),
      // Crystal-clear tempered glass for the speaker lectern (exact match to SIT photo!)
      glassPodium: new THREE.MeshPhysicalMaterial({
        color: '#CBE4F5',
        roughness: 0.06,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.38 : 0.42,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      sitBadge: new THREE.MeshStandardMaterial({
        map: sitBadgeTex,
        roughness: 0.32,
        metalness: 0.25,
      }),
      plantPot: new THREE.MeshStandardMaterial({
        color: '#2B2F34',
        roughness: 0.62,
        metalness: 0.08,
      }),
      plantLeaf: new THREE.MeshStandardMaterial({
        color: '#3A5E36',
        roughness: 0.58,
        metalness: 0.02,
      }),
    };

    // Build static hall shell, stage, huge projection screen, 9 elevated tiers & 162 seats!
    const shellGroup = buildHallShellAndTiers(mats);
    scene.add(shellGroup);
    scene.add(buildAuditoriumSeats(mats));

    // Dynamic bilateral window walls & light/math overlays
    const leftWallSlot = new THREE.Group();
    const rightWallSlot = new THREE.Group();
    const shaftSlot = new THREE.Group();
    const raySlot = new THREE.Group();
    scene.add(leftWallSlot, rightWallSlot, shaftSlot, raySlot);

    // Optional sloped daylight heatmap plane following all 9 elevated rows (high-res crisp contours!)
    const heatmapCanvas = document.createElement('canvas');
    heatmapCanvas.width = 384;
    heatmapCanvas.height = 256;
    const heatmapTex = new THREE.CanvasTexture(heatmapCanvas);
    heatmapTex.colorSpace = THREE.SRGBColorSpace;
    heatmapTex.anisotropy = maxAniso;
    const heatmapMesh = buildSlopedHeatmapPlane(heatmapTex);
    heatmapMesh.visible = stateRef.current.showHeatmap;
    scene.add(heatmapMesh);

    // Populate initial dynamic window walls & shafts
    leftWallSlot.add(
      buildBilateralWindowWall(-1, stateRef.current.upperH, stateRef.current.lowerH, stateRef.current.shadeRatio, mats)
    );
    rightWallSlot.add(
      buildBilateralWindowWall(1, stateRef.current.upperH, stateRef.current.lowerH, stateRef.current.shadeRatio, mats)
    );
    shaftSlot.add(
      buildVolumetricShafts(stateRef.current.upperH, stateRef.current.shadeRatio, stateRef.current.sunBias, shaftTex)
    );
    raySlot.add(buildBilateralRayOverlays(stateRef.current.upperH));
    raySlot.visible = stateRef.current.showRays;
    updateBilateralHeatmapCanvas(
      heatmapCanvas,
      stateRef.current.upperH,
      stateRef.current.lowerH,
      stateRef.current.shadeRatio,
      stateRef.current.sunBias,
      HALL_DIMS.widthM
    );
    heatmapTex.needsUpdate = true;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced on-demand renderer with smooth damped interior camera presets
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let camAnimating = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (camAnimating) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 6.0, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 6.0, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 6.0, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, 6.0, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, 6.0, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, 6.0, dt);
          if (
            camera.position.distanceTo(_camTargetPos) < 0.05 &&
            controls.target.distanceTo(_camTargetLook) < 0.05
          ) {
            camera.position.copy(_camTargetPos);
            controls.target.copy(_camTargetLook);
            camAnimating = false;
          } else {
            renderDirty = true;
          }
        }

        // Keep orbiting softly inside the real architectural hall walls
        camera.position.x = Math.max(-7.5, Math.min(7.5, camera.position.x));
        camera.position.y = Math.max(0.85, Math.min(6.95, camera.position.y));
        camera.position.z = Math.max(0.9, Math.min(17.9, camera.position.z));

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const transitionCam = (preset: CameraPresetId) => {
      const cfg = CAMERA_PRESETS[preset];
      _camTargetPos.set(...cfg.pos);
      _camTargetLook.set(...cfg.target);
      if (isSoftwareGl) {
        camera.position.copy(_camTargetPos);
        controls.target.copy(_camTargetLook);
        camAnimating = false;
      } else {
        camAnimating = true;
      }
      requestRender();
    };

    const onControlsStart = () => {
      camAnimating = false;
    };
    const onControlsChange = () => requestRender();
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? 68 : 50;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneRefs.current = {
      scene,
      renderer,
      camera,
      controls,
      sunLight,
      leftFill,
      rightFill,
      centerFill,
      hemiLight,
      shellGroup,
      leftWallSlot,
      rightWallSlot,
      shaftSlot,
      raySlot,
      heatmapMesh,
      heatmapCanvas,
      heatmapTex,
      shaftTex,
      mats,
      requestRender,
      transitionCam,
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      disposeObjectTree(scene);
      Object.values(mats).forEach((m) => m.dispose());
      [
        ceilTex.map,
        ceilTex.bumpMap,
        plasterTex.map,
        plasterTex.bumpMap,
        frostedTex.map,
        frostedTex.bumpMap,
        navyTex.map,
        navyTex.bumpMap,
        carpetTex.map,
        carpetTex.bumpMap,
        tileTex.map,
        tileTex.roughnessMap,
        walnutTex,
        screenTex,
        sitBadgeTex,
        speakerTex,
        shaftTex,
        heatmapTex,
        envTex,
      ].forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  // Reactively rebuild bilateral upper/lower window cutouts, shafts & math overlays
  useEffect(() => {
    const r = sceneRefs.current;
    if (!r.leftWallSlot || !r.rightWallSlot || !r.shaftSlot || !r.raySlot || !r.mats || !r.shaftTex || !r.heatmapCanvas || !r.heatmapTex || !r.heatmapMesh || !r.requestRender) {
      return;
    }

    while (r.leftWallSlot.children.length > 0) disposeObjectTree(r.leftWallSlot.children.pop()!);
    while (r.rightWallSlot.children.length > 0) disposeObjectTree(r.rightWallSlot.children.pop()!);
    while (r.shaftSlot.children.length > 0) disposeObjectTree(r.shaftSlot.children.pop()!);
    while (r.raySlot.children.length > 0) disposeObjectTree(r.raySlot.children.pop()!);

    r.leftWallSlot.add(buildBilateralWindowWall(-1, upperH, lowerH, shadeRatio, r.mats));
    r.rightWallSlot.add(buildBilateralWindowWall(1, upperH, lowerH, shadeRatio, r.mats));
    r.shaftSlot.add(buildVolumetricShafts(upperH, shadeRatio, sunBias, r.shaftTex));
    r.raySlot.add(buildBilateralRayOverlays(upperH));
    r.raySlot.visible = showRays;

    updateBilateralHeatmapCanvas(r.heatmapCanvas, upperH, lowerH, shadeRatio, sunBias, HALL_DIMS.widthM);
    r.heatmapTex.needsUpdate = true;
    r.heatmapMesh.visible = showHeatmap;

    // Subtle real-time light scaling as windows grow taller & brighter!
    const hGain = upperH / 2.69;
    const openFactor = 1 - shadeRatio * 0.3;
    if (r.rightFill && r.leftFill) {
      const rBase = sunBias === 'late-west' ? 38 : sunBias === 'west' ? 28 : sunBias === 'east' ? 10 : 19;
      const lBase = sunBias === 'east' ? 28 : sunBias === 'west' || sunBias === 'late-west' ? 9 : 19;
      r.rightFill.intensity = rBase * hGain * openFactor;
      r.leftFill.intensity = lBase * hGain * openFactor;
    }

    r.requestRender();
  }, [upperH, lowerH, shadeRatio, sunBias, showHeatmap, showRays]);

  // Sync sun bias glass emissive glow, key direction & ceiling LED fixtures
  useEffect(() => {
    const r = sceneRefs.current;
    if (!r.mats || !r.sunLight || !r.hemiLight || !r.centerFill || !r.shellGroup || !r.requestRender) return;

    if (sunBias === 'both') {
      r.mats.glassFrostedLeft.emissive.set('#DCEAF8');
      r.mats.glassFrostedLeft.emissiveIntensity = 1.05;
      r.mats.glassFrostedRight.emissive.set('#DCEAF8');
      r.mats.glassFrostedRight.emissiveIntensity = 1.05;
      r.sunLight.position.set(0, 18, 10);
      r.sunLight.color.set('#F5F8FF');
      r.sunLight.intensity = 1.05;
      r.hemiLight.intensity = 0.56;
    } else if (sunBias === 'west') {
      r.mats.glassFrostedLeft.emissive.set('#C9DDF4');
      r.mats.glassFrostedLeft.emissiveIntensity = 0.68;
      r.mats.glassFrostedRight.emissive.set('#FFF2D6');
      r.mats.glassFrostedRight.emissiveIntensity = 1.45;
      r.sunLight.position.set(20, 13, 10);
      r.sunLight.color.set('#FFEBCA');
      r.sunLight.intensity = 1.85;
      r.hemiLight.intensity = 0.46;
    } else if (sunBias === 'east') {
      r.mats.glassFrostedLeft.emissive.set('#FFF2D6');
      r.mats.glassFrostedLeft.emissiveIntensity = 1.45;
      r.mats.glassFrostedRight.emissive.set('#C9DDF4');
      r.mats.glassFrostedRight.emissiveIntensity = 0.68;
      r.sunLight.position.set(-20, 13, 10);
      r.sunLight.color.set('#FFEBCA');
      r.sunLight.intensity = 1.85;
      r.hemiLight.intensity = 0.46;
    } else {
      // 5:48 PM Golden low West afternoon sun pouring right across the elevated seats!
      r.mats.glassFrostedLeft.emissive.set('#A8C0DC');
      r.mats.glassFrostedLeft.emissiveIntensity = 0.5;
      r.mats.glassFrostedRight.emissive.set('#FFC36E');
      r.mats.glassFrostedRight.emissiveIntensity = 1.85;
      r.sunLight.position.set(22, 6.0, 10.5);
      r.sunLight.color.set('#FFC16A');
      r.sunLight.intensity = 2.45;
      r.hemiLight.intensity = 0.36;
    }

    r.centerFill.intensity = ceilingLightsOn ? 46 : 6;
    r.shellGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).userData?.isLedPanel) {
        (obj as THREE.Mesh).material = ceilingLightsOn ? r.mats!.ledOn : r.mats!.ledOff;
      }
    });

    r.requestRender();
  }, [sunBias, ceilingLightsOn]);

  // Animated derivative optimization sweep (h: 1.95 -> 3.40 m while f'(h) > 0)
  useEffect(() => {
    if (!isAnimatingOpt) return;
    let raf = 0;
    const startH = upperH >= 3.35 ? 1.9 : upperH;
    const targetH = 3.4;
    const startTime = performance.now();
    const durationMs = 1500;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextH = Math.round((startH + (targetH - startH) * eased) * 100) / 100;
      setUpperH(nextH);
      if (t < 1) raf = requestAnimationFrame(step);
      else setIsAnimatingOpt(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAnimatingOpt]);

  const handleCamPreset = (preset: CameraPresetId) => {
    setActiveCam(preset);
    sceneRefs.current.transitionCam?.(preset);
  };

  const handleReset = () => {
    setIsAnimatingOpt(false);
    setUpperH(2.69);
    setLowerH(1.0);
    setShadeRatio(0);
    setSunBias('west');
    setShowHeatmap(false);
    setShowRays(false);
    setCeilingLightsOn(false);
    handleCamPreset('hero');
  };

  return (
    <div className="space-y-4 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#9E5E0E] mb-0.5">
            Interactive Interior Simulation · SIT Tiered Lecture Hall (14 Bilateral Window Bays)
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#181E29]">
            3D Lecture Hall Daylight Lab
          </h1>
          <p className="text-xs text-[#5A6475] mt-0.5">{sunCfg.desc}</p>
        </div>
        <p className="text-xs text-[#5A6475] shrink-0">
          Drag to look around · Scroll to zoom · Press <span className="font-mono font-semibold text-[#181E29]">H</span> to hide controls
        </p>
      </div>

      {/* Main Photorealistic 3D Viewport — clean interior framing, responsive HUD */}
      <div className="flex flex-col lg:block lg:relative w-full rounded-2xl overflow-hidden border border-[#CBD1DC] bg-[#D5DEE8] shadow-sm">
        {/* Compact Top-Left Spec Bar (sits cleanly above the screen edge on desktop, stacks on mobile) */}
        <div className="order-1 lg:pointer-events-none lg:absolute lg:top-3 lg:left-3 lg:z-10 bg-[#FFFFFF]/96 lg:bg-[#10243C]/90 lg:text-white border-b lg:border lg:border-white/20 border-[#CBD1DC] lg:rounded-lg px-3.5 py-2 lg:shadow-md">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
            <span className="font-semibold uppercase tracking-wide text-[#1E4068] lg:text-[#F4BD6C]">
              7×2 Bays
            </span>
            <span className="font-mono tabular-nums text-[#181E29] lg:text-white">
              Upper <strong>{stats.widthM.toFixed(2)}×{upperH.toFixed(2)}m</strong>
            </span>
            <span className="font-mono tabular-nums text-[#9E5E0E] lg:text-[#F4BD6C]">
              θ = <strong>{stats.limitingAngleDeg.toFixed(1)}°</strong>
            </span>
            <span className="font-mono tabular-nums text-[#1E6B4F] lg:text-[#7FE3B2]">
              {stats.centerGainPct >= 0 ? '+' : ''}
              {stats.centerGainPct.toFixed(1)}% · f′(h) &gt; 0
            </span>
          </div>
        </div>

        {/* Dedicated Isolated WebGL Canvas */}
        <div
          ref={mountRef}
          className="order-2 w-full h-[380px] sm:h-[460px] lg:h-[680px] cursor-grab active:cursor-grabbing"
          aria-label="Photorealistic 3D simulation of the SIT tiered lecture hall with bilateral two-tier windows"
        />

        {/* Compact Heatmap Scale (shows only when Daylight Map overlay is toggled ON) */}
        {showHeatmap && (
          <div className="pointer-events-none hidden lg:flex absolute top-4 right-4 z-10 items-center gap-2 bg-[#132944]/88 text-white border border-white/20 rounded-lg px-3 py-1.5 text-[10.5px]">
            <span className="font-mono">Dim</span>
            <span
              className="w-24 h-2.5 rounded-sm border border-white/20"
              style={{
                background: 'linear-gradient(90deg, #132944 0%, #225880 28%, #2A8A91 54%, #C78F34 78%, #FFE28A 100%)',
              }}
            />
            <span className="font-mono">Bright</span>
          </div>
        )}

        {/* Unified Collapsible Bottom Control Dock */}
        <div className="order-3 lg:absolute lg:bottom-3 lg:left-1/2 lg:-translate-x-1/2 lg:w-[min(980px,96%)] flex flex-col items-center bg-[#F8FAFC] lg:bg-transparent border-t lg:border-t-0 border-[#CBD1DC]">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-[#181E29] bg-[#FFFFFF]/95 lg:border border-b-0 border-[#CBD1DC] lg:rounded-t-lg hover:bg-[#F7F8FA] cursor-pointer w-full lg:w-auto justify-center"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            {dockOpen ? 'Hide Controls' : 'Show Controls'}
          </button>

          {dockOpen && (
            <div className="w-full bg-[#FFFFFF]/96 lg:border border-[#CBD1DC] lg:rounded-xl lg:shadow-lg px-4 py-3 space-y-2.5">
              {/* Row 1: Sliders + Optimize Action */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-3 space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-[#181E29]">Upper Height h</span>
                    <span className="font-mono font-semibold text-[#9E5E0E] tabular-nums">
                      {upperH.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    aria-label="Upper window height h"
                    type="range"
                    min={1.8}
                    max={3.4}
                    step={0.01}
                    value={upperH}
                    onChange={(e) => {
                      setIsAnimatingOpt(false);
                      setUpperH(parseFloat(e.target.value));
                    }}
                    className="w-full"
                  />
                </div>

                <div className="sm:col-span-3 space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-[#181E29]">Lower Window</span>
                    <span className="font-mono font-semibold text-[#1E4068] tabular-nums">
                      {lowerH.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    aria-label="Lower window height"
                    type="range"
                    min={0.72}
                    max={1.25}
                    step={0.01}
                    value={lowerH}
                    onChange={(e) => setLowerH(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="sm:col-span-3 space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-[#181E29]">Glare Shade</span>
                    <span className="font-mono font-semibold text-[#5A6475] tabular-nums">
                      {Math.round(shadeRatio * 100)}%
                    </span>
                  </div>
                  <input
                    aria-label="Lower glare shade"
                    type="range"
                    min={0}
                    max={0.5}
                    step={0.05}
                    value={shadeRatio}
                    onChange={(e) => setShadeRatio(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsAnimatingOpt(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1E4068] rounded-lg hover:bg-[#163050] whitespace-nowrap cursor-pointer"
                  >
                    {isAnimatingOpt ? <Play className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                    Optimize
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset 3D lecture hall"
                    className="p-1.5 text-[#5A6475] bg-[#F1F5F9] border border-[#CBD1DC] rounded-lg hover:text-[#181E29] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Row 2: Sun Hour, Overlays, Ceiling Lights, Camera Presets */}
              <div className="pt-2 border-t border-[#E2E5EC] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {/* Sun Direction */}
                <div className="inline-flex flex-wrap items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-[#C77B1B] mr-0.5 shrink-0" />
                  {SUN_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSunBias(opt.id)}
                      className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                        sunBias === opt.id
                          ? 'bg-[#C77B1B] text-white'
                          : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Analysis Overlays */}
                <div className="inline-flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowHeatmap((v) => !v)}
                    className={`px-2 py-1 rounded-md font-medium border cursor-pointer ${
                      showHeatmap
                        ? 'bg-[#EDF2F8] border-[#1E4068] text-[#1E4068]'
                        : 'bg-white border-[#CBD1DC] text-[#5A6475]'
                    }`}
                  >
                    Daylight Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRays((v) => !v)}
                    className={`px-2 py-1 rounded-md font-medium border cursor-pointer ${
                      showRays
                        ? 'bg-[#FDF5E9] border-[#C77B1B] text-[#9E5E0E]'
                        : 'bg-white border-[#CBD1DC] text-[#5A6475]'
                    }`}
                  >
                    Rays
                  </button>
                  <button
                    type="button"
                    onClick={() => setCeilingLightsOn((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium border cursor-pointer ${
                      ceilingLightsOn
                        ? 'bg-[#FFF8E6] border-[#C77B1B] text-[#9E5E0E]'
                        : 'bg-white border-[#CBD1DC] text-[#5A6475]'
                    }`}
                  >
                    <Lightbulb className="w-3 h-3" />
                    LEDs
                  </button>
                </div>

                {/* Camera Presets */}
                <div className="inline-flex flex-wrap items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-[#5A6475] mr-0.5 shrink-0" />
                  {(['hero', 'stage', 'windows', 'rear'] as const).map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => handleCamPreset(cid)}
                      className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                        activeCam === cid
                          ? 'bg-[#132944] text-white'
                          : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {CAMERA_PRESETS[cid].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compact Bilateral Hall Calculus Strip Below Viewport */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="bg-white border border-[#E2E5EC] rounded-xl p-4">
          <p className="text-[#5A6475]">Hall structure &amp; seating</p>
          <p className="font-mono text-base font-semibold text-[#181E29] mt-0.5 tabular-nums">
            9 Tiers · 162 Seats
          </p>
        </div>
        <div className="bg-white border border-[#E2E5EC] rounded-xl p-4">
          <p className="text-[#5A6475]">Total bilateral glazing (14 bays)</p>
          <p className="font-mono text-base font-semibold text-[#1E4068] mt-0.5 tabular-nums">
            {stats.totalGlazingM2.toFixed(1)} m²
          </p>
        </div>
        <div className="bg-white border border-[#E2E5EC] rounded-xl p-4">
          <p className="text-[#5A6475]">Center-aisle gain vs h = 2.30 m</p>
          <p className="font-mono text-base font-semibold text-[#1E6B4F] mt-0.5 tabular-nums">
            {stats.centerGainPct >= 0 ? '+' : ''}
            {stats.centerGainPct.toFixed(2)}%
          </p>
        </div>
        <div className="bg-white border border-[#E2E5EC] rounded-xl p-4">
          <p className="text-[#5A6475]">Derivative at center (d = 8.20 m)</p>
          <p className="font-mono text-base font-semibold text-[#9E5E0E] mt-0.5 tabular-nums">
            f′({upperH.toFixed(2)}) = +{stats.derivAtCenter.toFixed(5)} &gt; 0
          </p>
        </div>
      </section>
    </div>
  );
};
