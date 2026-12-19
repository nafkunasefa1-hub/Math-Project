import * as THREE from 'three';
import { CLASSROOM_DATA } from '../data/classroomData';
import { getLayoutCenters, SUN_PRESETS, type LayoutPresetId, type SunPresetId } from '../math/daylightField3D';

export const WALL_THICKNESS = 0.26;

export interface ClassroomMaterials {
  plaster: THREE.MeshStandardMaterial;
  copingCap: THREE.MeshStandardMaterial;
  beamAccent: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  shade: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  notebookCover: THREE.MeshStandardMaterial;
  baseboard: THREE.MeshStandardMaterial;
  whiteboard: THREE.MeshStandardMaterial;
  sillStone: THREE.MeshStandardMaterial;
}

export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
  });
}

/**
 * Builds the West window wall at x = 0 (running z = 0..8.07 m, y = 0..4.19 m) with REAL
 * extruded rectangular cutouts so directional sunlight pours physically through the openings.
 * Includes composite aluminum frames, horizontal transoms, sill ledges, glazing panes,
 * movable lower glare shades (Benya 2001), and the top beam/clearance indicator band.
 */
export function buildWestWindowWall(
  heightM: number,
  layout: LayoutPresetId,
  shadeBottomRatio: number,
  clearanceM: number,
  mats: ClassroomMaterials
): THREE.Group {
  const c = CLASSROOM_DATA;
  const group = new THREE.Group();
  group.name = 'west-window-wall';

  const widthM = c.singleWindowAreaM2 / heightM;
  const sillM = c.sillHeightM;
  const topM = sillM + heightM;
  const centers = getLayoutCenters(layout);

  // Shape coordinates: shapeX = Z (0..8.07), shapeY = Y (0..4.19), extruded along +Z then rotated -90° around Y
  // Wait: if rotated by Math.PI/2 around Y, local +X becomes -Z! Better: rotate -Math.PI/2 around Y so local +X => +Z, local +Z => -X!
  const wallShape = new THREE.Shape();
  wallShape.moveTo(0, 0);
  wallShape.lineTo(c.widthM, 0);
  wallShape.lineTo(c.widthM, c.heightM);
  wallShape.lineTo(0, c.heightM);
  wallShape.closePath();

  centers.forEach((cz) => {
    const hole = new THREE.Path();
    const z0 = Math.max(0.08, cz - widthM / 2);
    const z1 = Math.min(c.widthM - 0.08, cz + widthM / 2);
    hole.moveTo(z0, sillM);
    hole.lineTo(z1, sillM);
    hole.lineTo(z1, Math.min(c.heightM - 0.08, topM));
    hole.lineTo(z0, Math.min(c.heightM - 0.08, topM));
    hole.closePath();
    wallShape.holes.push(hole);
  });

  const extrudeGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: WALL_THICKNESS,
    bevelEnabled: false,
    curveSegments: 1,
  });
  const wallMesh = new THREE.Mesh(extrudeGeo, mats.plaster);
  // Rotate so shape X runs along +Z (0..8.07 m), shape Y runs along +Y (0..4.19 m), extrusion sits at x in [-WALL_THICKNESS, 0]
  wallMesh.rotation.y = -Math.PI / 2;
  wallMesh.position.set(0, 0, 0);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  group.add(wallMesh);

  // Subtle architectural beam/lintel allowance strip on interior face (showing exact clearanceM)
  if (clearanceM > 0.02) {
    const beamGeo = new THREE.BoxGeometry(0.04, clearanceM, c.widthM);
    const beam = new THREE.Mesh(beamGeo, mats.beamAccent);
    beam.position.set(0.02, c.heightM - clearanceM / 2, c.widthM / 2);
    group.add(beam);
  }

  // Interior baseboard along bottom
  const baseboardGeo = new THREE.BoxGeometry(0.04, 0.14, c.widthM);
  const baseboard = new THREE.Mesh(baseboardGeo, mats.baseboard);
  baseboard.position.set(0.02, 0.07, c.widthM / 2);
  group.add(baseboard);

  // Dark slate section-cut coping cap along top edge for architectural cutaway clarity
  const capGeo = new THREE.BoxGeometry(WALL_THICKNESS + 0.02, 0.07, c.widthM);
  const cap = new THREE.Mesh(capGeo, mats.copingCap);
  cap.position.set(-WALL_THICKNESS / 2, c.heightM + 0.035, c.widthM / 2);
  group.add(cap);

  // Build composite window assemblies inside each hole
  const frameT = 0.055;
  const frameD = WALL_THICKNESS + 0.04;

  centers.forEach((cz, idx) => {
    const winGroup = new THREE.Group();
    winGroup.name = `window-unit-${idx + 1}`;
    const effTop = Math.min(c.heightM - 0.08, topM);
    const effH = effTop - sillM;

    // 1. Sill stone ledge
    const sillGeo = new THREE.BoxGeometry(WALL_THICKNESS + 0.12, 0.055, widthM + 0.14);
    const sill = new THREE.Mesh(sillGeo, mats.sillStone);
    sill.position.set(-WALL_THICKNESS / 2 + 0.02, sillM - 0.02, cz);
    sill.castShadow = true;
    sill.receiveShadow = true;
    winGroup.add(sill);

    // 2. Outer aluminum frame rails (top, bottom, left, right)
    const hRailGeo = new THREE.BoxGeometry(frameD, frameT, widthM);
    const topRail = new THREE.Mesh(hRailGeo, mats.aluminum);
    topRail.position.set(-WALL_THICKNESS / 2, effTop - frameT / 2, cz);
    topRail.castShadow = true;
    winGroup.add(topRail);

    const botRail = new THREE.Mesh(hRailGeo, mats.aluminum);
    botRail.position.set(-WALL_THICKNESS / 2, sillM + frameT / 2, cz);
    winGroup.add(botRail);

    const vRailGeo = new THREE.BoxGeometry(frameD, effH, frameT);
    const leftRail = new THREE.Mesh(vRailGeo, mats.aluminum);
    leftRail.position.set(-WALL_THICKNESS / 2, sillM + effH / 2, cz - widthM / 2 + frameT / 2);
    leftRail.castShadow = true;
    winGroup.add(leftRail);

    const rightRail = new THREE.Mesh(vRailGeo, mats.aluminum);
    rightRail.position.set(-WALL_THICKNESS / 2, sillM + effH / 2, cz + widthM / 2 - frameT / 2);
    rightRail.castShadow = true;
    winGroup.add(rightRail);

    // 3. Horizontal transom bar at 62% height (matches SIT lecture hall tall upper bay look!)
    const transomGeo = new THREE.BoxGeometry(frameD * 0.72, 0.04, widthM - frameT * 2);
    const transom = new THREE.Mesh(transomGeo, mats.aluminum);
    transom.position.set(-WALL_THICKNESS / 2, sillM + effH * 0.62, cz);
    transom.castShadow = true;
    winGroup.add(transom);

    // 4. Translucent glass pane (no shadow casting so direct sunlight floods in cleanly!)
    const paneGeo = new THREE.BoxGeometry(0.018, effH - frameT * 2, widthM - frameT * 2);
    const pane = new THREE.Mesh(paneGeo, mats.glass);
    pane.position.set(-WALL_THICKNESS / 2, sillM + effH / 2, cz);
    pane.renderOrder = 2;
    winGroup.add(pane);

    // 5. Optional lower glare shade (slides up from sill, leaves upper glass open — Benya 2001)
    if (shadeBottomRatio > 0.01) {
      const shadeH = Math.max(0.04, (effH - frameT * 2) * shadeBottomRatio);
      const shadeGeo = new THREE.BoxGeometry(0.032, shadeH, widthM - frameT * 2);
      const shade = new THREE.Mesh(shadeGeo, mats.shade);
      shade.position.set(0.015, sillM + frameT + shadeH / 2, cz);
      shade.castShadow = true;
      shade.receiveShadow = true;
      winGroup.add(shade);

      // Weighted bottom/top roller bar on the shade
      const barGeo = new THREE.BoxGeometry(0.048, 0.035, widthM - frameT * 2 + 0.02);
      const bar = new THREE.Mesh(barGeo, mats.aluminum);
      bar.position.set(0.02, sillM + frameT + shadeH, cz);
      winGroup.add(bar);
    }

    // 6. Subtle top lintel accent stripe on interior edge to highlight height h changes
    const lintelGeo = new THREE.BoxGeometry(0.06, 0.065, widthM + 0.06);
    const lintel = new THREE.Mesh(lintelGeo, mats.beamAccent);
    lintel.position.set(0.025, effTop + 0.03, cz);
    winGroup.add(lintel);

    group.add(winGroup);
  });

  return group;
}

/**
 * Multi-part classroom student desk & bench assembly, pivoted flush at floor level (y = 0).
 */
export function buildStudentDeskGroup(mats: ClassroomMaterials, addNotebook: boolean): THREE.Group {
  const g = new THREE.Group();
  const deskW = 1.12; // along Z
  const deskD = 0.56; // along X
  const deskH = 0.74;

  // Tabletop (beveled feel via crisp thickness)
  const topGeo = new THREE.BoxGeometry(deskD, 0.04, deskW);
  const top = new THREE.Mesh(topGeo, mats.oak);
  top.position.set(0, deskH - 0.02, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Front modesty panel
  const modGeo = new THREE.BoxGeometry(0.025, 0.24, deskW - 0.14);
  const mod = new THREE.Mesh(modGeo, mats.oak);
  mod.position.set(-deskD / 2 + 0.06, deskH - 0.17, 0);
  mod.castShadow = true;
  g.add(mod);

  // 4 steel legs
  const legGeo = new THREE.BoxGeometry(0.04, deskH - 0.04, 0.04);
  for (const lx of [-deskD / 2 + 0.06, deskD / 2 - 0.06]) {
    for (const lz of [-deskW / 2 + 0.07, deskW / 2 - 0.07]) {
      const leg = new THREE.Mesh(legGeo, mats.steel);
      leg.position.set(lx, (deskH - 0.04) / 2, lz);
      leg.castShadow = true;
      g.add(leg);
    }
  }

  // Attached bench seat
  const benchX = deskD / 2 + 0.34;
  const benchY = 0.44;
  const seatGeo = new THREE.BoxGeometry(0.32, 0.035, deskW);
  const seat = new THREE.Mesh(seatGeo, mats.oak);
  seat.position.set(benchX, benchY, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  const bLegGeo = new THREE.BoxGeometry(0.035, benchY, 0.035);
  for (const lx of [benchX - 0.11, benchX + 0.11]) {
    for (const lz of [-deskW / 2 + 0.09, deskW / 2 - 0.09]) {
      const leg = new THREE.Mesh(bLegGeo, mats.steel);
      leg.position.set(lx, benchY / 2, lz);
      leg.castShadow = true;
      g.add(leg);
    }
  }

  if (addNotebook) {
    const nbGeo = new THREE.BoxGeometry(0.24, 0.018, 0.31);
    const nb = new THREE.Mesh(nbGeo, mats.notebookCover);
    nb.position.set(0.02, deskH + 0.009, -0.14);
    nb.rotation.y = 0.14;
    nb.castShadow = true;
    g.add(nb);
  }

  return g;
}

/**
 * Builds limiting daylight ray wedges from the top edge of each West window to the rear desk
 * height (x = 11.80, y = 1.00 m), plus faint navy reference lines at baseline h = 2.30 m (11.03°).
 */
export function buildLimitingRayGroup(heightM: number, layout: LayoutPresetId): THREE.Group {
  const c = CLASSROOM_DATA;
  const group = new THREE.Group();
  group.name = 'limiting-rays';

  const centers = getLayoutCenters(layout);
  const rearX = c.lengthM - 0.12;
  const sillY = c.sillHeightM;
  const topY = sillY + heightM;
  const baseTopY = sillY + c.windowHeightM;

  const amberLineMat = new THREE.LineBasicMaterial({ color: 0xc77b1b, transparent: true, opacity: 0.92 });
  const refLineMat = new THREE.LineBasicMaterial({ color: 0x1e4068, transparent: true, opacity: 0.45 });
  const wedgeMat = new THREE.MeshBasicMaterial({
    color: 0xf4b860,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  centers.forEach((cz) => {
    // Active top ray
    const topPts = [new THREE.Vector3(0.02, topY, cz), new THREE.Vector3(rearX, sillY, cz)];
    const topLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(topPts), amberLineMat);
    group.add(topLine);

    // Baseline 2.30 m reference ray
    const basePts = [new THREE.Vector3(0.02, baseTopY, cz), new THREE.Vector3(rearX, sillY, cz)];
    const baseLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(basePts), refLineMat);
    group.add(baseLine);

    // Subtle vertical wedge between baseline ray and active ray
    if (Math.abs(topY - baseTopY) > 0.015) {
      const verts = new Float32Array([
        0.02, baseTopY, cz,
        0.02, topY, cz,
        rearX, sillY, cz,
      ]);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      const mesh = new THREE.Mesh(geo, wedgeMat);
      mesh.renderOrder = 4;
      group.add(mesh);
    }
  });

  return group;
}

/**
 * Places three subtle physical sensor markers at the exact Group 15 survey depths (0.45 m, 5.90 m, 11.45 m)
 * at sensor height y = 1.00 m, matching the 2:18 PM measurement line.
 */
export function buildSensorMarkers(mats: ClassroomMaterials): THREE.Group {
  const c = CLASSROOM_DATA;
  const g = new THREE.Group();
  const centerZ = c.widthM / 2;
  const depths = [0.55, 5.9, 11.35];

  const puckMat = new THREE.MeshStandardMaterial({
    color: 0xc77b1b,
    roughness: 0.3,
    metalness: 0.5,
  });

  depths.forEach((dx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, c.sillHeightM, 10), mats.steel);
    post.position.set(dx, c.sillHeightM / 2, centerZ);
    post.castShadow = true;
    g.add(post);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 14), mats.steel);
    base.position.set(dx, 0.015, centerZ);
    g.add(base);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), puckMat);
    head.position.set(dx, c.sillHeightM + 0.02, centerZ);
    g.add(head);
  });

  // Subtle horizontal line at y = 1.00 m linking the 3 field survey sensor positions
  const linePts = [
    new THREE.Vector3(0.55, c.sillHeightM, centerZ),
    new THREE.Vector3(11.35, c.sillHeightM, centerZ),
  ];
  const surveyLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(linePts),
    new THREE.LineDashedMaterial({ color: 0x334155, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: 0.55 })
  );
  surveyLine.computeLineDistances();
  g.add(surveyLine);

  return g;
}

/**
 * Projects soft golden window shafts onto the floor or opposite East wall depending on
 * the sun elevation preset (directly illustrating Group 15's 4:00 PM & 5:48 PM observations!).
 */
export function buildSunPatchGroup(
  heightM: number,
  layout: LayoutPresetId,
  sunPreset: SunPresetId,
  shadeBottomRatio: number,
  sunPatchTex: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'sun-patches';
  if (sunPreset === 'uniform') return group;

  const c = CLASSROOM_DATA;
  const cfg = SUN_PRESETS[sunPreset];
  const elevRad = (cfg.elevationDeg * Math.PI) / 180;
  const azRad = (cfg.azimuthDeg * Math.PI) / 180;
  const tanEl = Math.tan(elevRad);
  const tanAz = Math.tan(azRad);

  const widthM = c.singleWindowAreaM2 / heightM;
  const sillEff = c.sillHeightM + heightM * shadeBottomRatio;
  const topY = Math.min(c.heightM - 0.08, c.sillHeightM + heightM);
  const centers = getLayoutCenters(layout);

  const isLowSun = sunPreset === '1748';
  const patchMat = new THREE.MeshBasicMaterial({
    map: sunPatchTex,
    color: isLowSun ? 0xffc86b : sunPreset === '1600' ? 0xffe09c : 0xfff0c2,
    transparent: true,
    opacity: isLowSun ? 0.62 : sunPreset === '1600' ? 0.42 : 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const shaftMat = new THREE.MeshBasicMaterial({
    color: isLowSun ? 0xffcf77 : 0xffe9b5,
    transparent: true,
    opacity: isLowSun ? 0.11 : 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  centers.forEach((cz) => {
    const xBottom = sillEff / tanEl;
    const xTop = topY / tanEl;

    if (xTop >= c.lengthM) {
      // Sun hits the opposite East wall directly! Project soft glowing window patch onto x = 11.77 m
      const yBotWall = Math.max(0.08, sillEff - c.lengthM * tanEl);
      const yTopWall = Math.min(c.heightM - 0.12, topY - c.lengthM * tanEl);
      if (yTopWall > yBotWall) {
        const patchH = Math.max(0.5, yTopWall - yBotWall);
        const zShift = c.lengthM * tanAz;
        const patchZ = Math.max(0.55, Math.min(c.widthM - 0.55, cz - zShift * 0.4));
        const patch = new THREE.Mesh(new THREE.PlaneGeometry(widthM * 1.45, patchH * 1.35), patchMat);
        patch.rotation.y = -Math.PI / 2;
        patch.position.set(c.lengthM - 0.025, yBotWall + patchH / 2, patchZ);
        patch.renderOrder = 3;
        group.add(patch);

        // Subtle translucent sunbeam volume ribbon from window top to opposite wall
        const verts = new Float32Array([
          0.02, topY, cz,
          0.02, sillEff, cz,
          c.lengthM - 0.04, yBotWall, patchZ,
          0.02, topY, cz,
          c.lengthM - 0.04, yBotWall, patchZ,
          c.lengthM - 0.04, yTopWall, patchZ,
        ]);
        const beamGeo = new THREE.BufferGeometry();
        beamGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        const beamMesh = new THREE.Mesh(beamGeo, shaftMat);
        beamMesh.renderOrder = 2;
        group.add(beamMesh);
      }
    } else {
      // Sun lands cleanly across the classroom floor (2:18 PM / 4:00 PM)
      const lenX = Math.max(0.5, Math.min(c.lengthM - 0.3, xTop) - Math.max(0.1, xBottom));
      const midX = Math.min(c.lengthM - 0.5, (Math.max(0.1, xBottom) + Math.min(c.lengthM - 0.3, xTop)) / 2);
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(lenX * 1.28, widthM * 1.28), patchMat);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(midX, 0.036, cz - midX * tanAz * 0.25);
      patch.renderOrder = 3;
      group.add(patch);
    }
  });

  return group;
}
