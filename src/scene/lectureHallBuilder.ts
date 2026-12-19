import * as THREE from 'three';

export const HALL_DIMS = {
  widthM: 16.4, // x in [-8.20, +8.20]
  halfWidthM: 8.2,
  lengthM: 18.6, // z in [0, 18.60] (front screen wall at z=0, rear at z=18.60)
  heightM: 7.4, // y in [0, 7.40] (soaring drop-ceiling grid)
  wallThickness: 0.42, // Deep architectural reveals
  tierCount: 9,
  tierStartZ: 4.8,
  tierDepth: 1.38,
  tierRise: 0.34, // Rises cleanly from 0.00 up to 3.06 m at row 9!
  stageHeight: 0.0, // Continuous glossy pale ceramic floor at the front (NO raised wood stage!)
  stageDepth: 3.3,
  lowerSillY: 1.72,
  upperSillY: 3.7,
  upperBayAreaM2: 2.783, // Exact SIT single-pane fixed glass area!
};

// Exact SIT photo structural rhythm: 3 front bays | pilaster+speaker | 2 mid bays | pilaster+speaker | 2 rear bays
export const BAY_Z_CENTERS = [4.45, 6.2, 7.95, 10.15, 11.95, 14.25, 16.2];
export const PILASTER_Z_POSITIONS = [3.45, 9.05, 13.1, 17.85];
export const SPEAKER_PILASTER_Z = [3.45, 9.05, 13.1];

export type SunBiasId = 'both' | 'west' | 'east' | 'late-west';

export interface HallMaterials {
  plaster: THREE.MeshStandardMaterial;
  pilaster: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  ledOff: THREE.MeshStandardMaterial;
  ledOn: THREE.MeshStandardMaterial;
  carpet: THREE.MeshStandardMaterial;
  tileFloor: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  glassFrostedLeft: THREE.MeshPhysicalMaterial;
  glassFrostedRight: THREE.MeshPhysicalMaterial;
  glassDoor: THREE.MeshPhysicalMaterial;
  shade: THREE.MeshStandardMaterial;
  navyFabric: THREE.MeshPhysicalMaterial;
  seatPlastic: THREE.MeshStandardMaterial;
  speakerBody: THREE.MeshStandardMaterial;
  speakerGrille: THREE.MeshStandardMaterial;
  screen: THREE.MeshStandardMaterial;
  screenFrame: THREE.MeshStandardMaterial;
  stepNosing: THREE.MeshStandardMaterial;
  corridorGlow: THREE.MeshBasicMaterial;
  laptopScreen: THREE.MeshBasicMaterial;
  stepLight: THREE.MeshBasicMaterial;
  glassPodium: THREE.MeshPhysicalMaterial;
  sitBadge: THREE.MeshStandardMaterial;
  plantPot: THREE.MeshStandardMaterial;
  plantLeaf: THREE.MeshStandardMaterial;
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
 * Returns the floor/tier surface height at a given hall depth Z (0 = stage, 18.6 = rear concourse).
 */
export function getTierElevationAtZ(z: number): number {
  if (z < HALL_DIMS.stageDepth) return HALL_DIMS.stageHeight;
  if (z < HALL_DIMS.tierStartZ) return 0;
  const idx = Math.floor((z - HALL_DIMS.tierStartZ) / HALL_DIMS.tierDepth);
  const clamped = Math.max(0, Math.min(HALL_DIMS.tierCount - 1, idx));
  return (clamped + 1) * HALL_DIMS.tierRise;
}

/**
 * Builds the entire static architectural shell of the SIT tiered lecture hall:
 * - Pale glossy terrazzo front pit floor
 * - Elevated walnut front stage + steps + professor podium w/ laptop & mic
 * - Huge wide Calculus I projection screen w/ crisp metallic frame
 * - 9 rising carpeted auditorium tiers + intermediate aisle stairs + aluminum step nosing
 * - Suspended 600×600 mm acoustic drop-ceiling grid with recessed LED troffers
 * - Front & rear architectural walls with wood acoustic accent slats
 */
export function buildHallShellAndTiers(mats: HallMaterials): THREE.Group {
  const d = HALL_DIMS;
  const group = new THREE.Group();
  group.name = 'lecture-hall-shell';

  // 1. Front pit floor (glossy terrazzo tiles reflecting the glowing windows!)
  const pitGeo = new THREE.PlaneGeometry(d.widthM, d.tierStartZ + 0.5);
  const pit = new THREE.Mesh(pitGeo, mats.tileFloor);
  pit.rotation.x = -Math.PI / 2;
  pit.position.set(0, 0.005, (d.tierStartZ + 0.5) / 2);
  pit.receiveShadow = true;
  group.add(pit);

  // Base floor slab underneath everything so zero light leaks
  const subFloor = new THREE.Mesh(
    new THREE.BoxGeometry(d.widthM + 2, 0.3, d.lengthM + 2),
    mats.carpet
  );
  subFloor.position.set(0, -0.15, d.lengthM / 2);
  group.add(subFloor);

  // 2. Seamless Front Ceramic Stage Floor (matches actual SIT photo: NO raised wood deck!)
  // Subtle recessed stainless expansion joint divider where the front stage meets the first seating tier
  const stageJoint = new THREE.Mesh(
    new THREE.BoxGeometry(d.widthM, 0.014, 0.045),
    mats.stepNosing
  );
  stageJoint.position.set(0, 0.009, d.stageDepth + 0.05);
  group.add(stageJoint);

  // Sleek minimalist clear glass / acrylic speaker lectern (exact match to SIT photo!)
  const podium = new THREE.Group();
  podium.position.set(1.15, 0.0, 2.05);
  // Brushed chrome weighted base plate
  const pBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.39, 0.032, 32),
    mats.stepNosing
  );
  pBase.position.set(0, 0.016, 0);
  pBase.receiveShadow = true;
  pBase.castShadow = true;
  podium.add(pBase);

  // Thin dark rubber foot rim underneath base
  const pFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.39, 0.012, 32),
    mats.seatPlastic
  );
  pFoot.position.set(0, 0.006, 0);
  podium.add(pFoot);

  // Twin slender chrome tubular upright posts + horizontal tie bar
  for (const px of [-0.17, 0.17]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.02, 1.04, 16),
      mats.chrome
    );
    post.position.set(px, 0.54, -0.02);
    post.castShadow = true;
    podium.add(post);
  }
  const crossBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.38, 12),
    mats.chrome
  );
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 0.72, 0.02);
  podium.add(crossBar);

  // Clear tempered-glass front modesty panel (speaker visible behind glass!)
  const pGlassFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.94, 0.018),
    mats.glassPodium
  );
  pGlassFront.position.set(0, 0.56, 0.065);
  podium.add(pGlassFront);

  // Circular dark SIT medallion emblem mounted on front glass panel
  const badgeDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.014, 32),
    mats.seatPlastic
  );
  badgeDisc.rotation.x = Math.PI / 2;
  badgeDisc.position.set(0, 0.73, 0.082);
  podium.add(badgeDisc);

  const badgeFace = new THREE.Mesh(new THREE.CircleGeometry(0.142, 32), mats.sitBadge);
  badgeFace.position.set(0, 0.73, 0.09);
  podium.add(badgeFace);

  // Slanted clear glass top reading deck + thin chrome note-stop rail
  const pGlassTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.018, 0.48),
    mats.glassPodium
  );
  pGlassTop.position.set(0, 1.07, 0.0);
  pGlassTop.rotation.x = -0.19;
  podium.add(pGlassTop);

  const lipRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.02, 0.014),
    mats.chrome
  );
  lipRail.position.set(0, 1.04, 0.228);
  lipRail.rotation.x = -0.19;
  podium.add(lipRail);

  // Sleek gooseneck condenser microphone
  const micBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.024, 12),
    mats.seatPlastic
  );
  micBase.position.set(-0.22, 1.095, 0.05);
  podium.add(micBase);

  const micStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.006, 0.34, 8),
    mats.chrome
  );
  micStem.position.set(-0.22, 1.24, 0.11);
  micStem.rotation.x = 0.34;
  podium.add(micStem);

  const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), mats.seatPlastic);
  micTip.position.set(-0.22, 1.4, 0.17);
  podium.add(micTip);
  group.add(podium);

  // Two subtle dark-ceramic potted floor plants flanking the LED screen (matching real SIT photo)
  for (const px of [-5.75, 5.75]) {
    const planter = new THREE.Group();
    planter.position.set(px, 0.0, 0.48);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.135, 0.36, 18),
      mats.plantPot
    );
    pot.position.set(0, 0.18, 0);
    pot.castShadow = true;
    pot.receiveShadow = true;
    planter.add(pot);

    for (let li = 0; li < 7; li++) {
      const ang = (li / 7) * Math.PI * 2;
      const blade = new THREE.Mesh(
        new THREE.ConeGeometry(0.045, 0.42 + (li % 2) * 0.12, 5),
        mats.plantLeaf
      );
      blade.position.set(Math.cos(ang) * 0.06, 0.48 + (li % 3) * 0.05, Math.sin(ang) * 0.06);
      blade.rotation.z = -Math.cos(ang) * 0.36;
      blade.rotation.x = Math.sin(ang) * 0.36;
      blade.castShadow = true;
      planter.add(blade);
    }
    group.add(planter);
  }

  // 3. Front Wall (z = 0) — Clean cream plaster wall straight to glossy ceramic floor (ZERO wood!)
  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(d.widthM + d.wallThickness * 2, d.heightM + 0.4, d.wallThickness),
    mats.plaster
  );
  frontWall.position.set(0, d.heightM / 2, -d.wallThickness / 2);
  frontWall.receiveShadow = true;
  group.add(frontWall);

  // Subtle pale slate-ceramic baseboard trim along front wall
  const frontBaseboard = new THREE.Mesh(
    new THREE.BoxGeometry(d.widthM, 0.14, 0.04),
    mats.aluminum
  );
  frontBaseboard.position.set(0, 0.07, 0.02);
  frontBaseboard.receiveShadow = true;
  group.add(frontBaseboard);

  // Huge frameless-feel 10.6 × 5.05 m LED wall projection screen matching the SIT auditorium!
  const scrW = 10.6;
  const scrH = 5.05;
  const scrY = 3.92;
  const frameOuter = new THREE.Mesh(
    new THREE.BoxGeometry(scrW + 0.18, scrH + 0.18, 0.12),
    mats.screenFrame
  );
  frameOuter.position.set(0, scrY, 0.06);
  frameOuter.castShadow = true;
  group.add(frameOuter);

  const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(scrW, scrH), mats.screen);
  scrMesh.position.set(0, scrY, 0.128);
  group.add(scrMesh);

  // 4. 9 Elevated Auditorium Tiers + Carpeting + Aluminum Step Nosings + Aisle Stair Treads
  for (let i = 0; i < d.tierCount; i++) {
    const tierY = (i + 1) * d.tierRise;
    const zStart = d.tierStartZ + i * d.tierDepth;
    const zCenter = zStart + d.tierDepth / 2;

    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(d.widthM, tierY, d.tierDepth + 0.01),
      mats.carpet
    );
    riser.position.set(0, tierY / 2, zCenter);
    riser.receiveShadow = true;
    riser.castShadow = true;
    group.add(riser);

    // Subtle brushed aluminum step edge nosing along each tier
    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(d.widthM, 0.025, 0.05),
      mats.stepNosing
    );
    nosing.position.set(0, tierY + 0.005, zStart + 0.025);
    group.add(nosing);

    // Intermediate half-height aisle stair steps on left & right aisles (x = -4.2 and +4.2)
    for (const ax of [-4.22, 4.22]) {
      const midStep = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, d.tierRise / 2, 0.42),
        mats.carpet
      );
      midStep.position.set(ax, tierY - d.tierRise * 0.75, zStart - 0.2);
      midStep.receiveShadow = true;
      group.add(midStep);

      const ledStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.016, 0.025),
        mats.stepLight
      );
      ledStrip.position.set(ax, tierY - 0.008, zStart + 0.01);
      group.add(ledStrip);
    }
  }

  // Rear concourse walkway at top of hall (z = 17.22..18.60)
  const rearY = d.tierCount * d.tierRise;
  const concourseDepth = d.lengthM - (d.tierStartZ + d.tierCount * d.tierDepth);
  const concourse = new THREE.Mesh(
    new THREE.BoxGeometry(d.widthM, rearY, concourseDepth + 0.04),
    mats.carpet
  );
  concourse.position.set(0, rearY / 2, d.lengthM - concourseDepth / 2);
  concourse.receiveShadow = true;
  group.add(concourse);

  // 5. Rear Back Wall (z = 18.60) with subtle vertical walnut acoustic slats (real MIT/Harvard finish!)
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(d.widthM + d.wallThickness * 2, d.heightM + 0.4, d.wallThickness),
    mats.plaster
  );
  backWall.position.set(0, d.heightM / 2, d.lengthM + d.wallThickness / 2);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Decorative vertical fluted walnut acoustic slats at rear upper wall (real MIT/Harvard finish!)
  const acousticBack = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 2.55, 0.04),
    mats.aluminum
  );
  acousticBack.position.set(0, rearY + 1.85, d.lengthM - 0.02);
  group.add(acousticBack);

  const slatGeo = new THREE.BoxGeometry(0.18, 2.48, 0.06);
  const slatCount = 34;
  const slatMesh = new THREE.InstancedMesh(slatGeo, mats.walnut, slatCount);
  const sDummy = new THREE.Object3D();
  for (let i = 0; i < slatCount; i++) {
    sDummy.position.set(-5.9 + i * (11.8 / (slatCount - 1)), rearY + 1.85, d.lengthM - 0.055);
    sDummy.updateMatrix();
    slatMesh.setMatrixAt(i, sDummy.matrix);
  }
  slatMesh.instanceMatrix.needsUpdate = true;
  slatMesh.computeBoundingSphere();
  group.add(slatMesh);

  // Subtle architectural wall clock above rear center slats
  const clockFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 20), mats.aluminum);
  clockFrame.rotation.x = Math.PI / 2;
  clockFrame.position.set(0, rearY + 3.55, d.lengthM - 0.04);
  group.add(clockFrame);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), mats.ledOff);
  clockFace.rotation.y = Math.PI;
  clockFace.position.set(0, rearY + 3.55, d.lengthM - 0.075);
  group.add(clockFace);

  // 6. Suspended Acoustic Drop-Ceiling Grid (y = 7.40 m) with 4×4 Recessed LED Panel Troffers
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(d.widthM + 0.4, d.lengthM + 0.4),
    mats.ceiling
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, d.heightM, d.lengthM / 2);
  ceiling.receiveShadow = true;
  group.add(ceiling);

  // Subtle recessed LED troffers (grid matches ceiling tile rhythm!)
  const ledXs = [-5.4, -1.8, 1.8, 5.4];
  const ledZs = [3.0, 7.2, 11.4, 15.6];
  const ledGeo = new THREE.PlaneGeometry(1.18, 0.58);
  const trofferBezelGeo = new THREE.BoxGeometry(1.24, 0.04, 0.64);
  const ledPanels: THREE.Mesh[] = [];
  ledXs.forEach((lx) => {
    ledZs.forEach((lz) => {
      const bezel = new THREE.Mesh(trofferBezelGeo, mats.stepNosing);
      bezel.position.set(lx, d.heightM - 0.015, lz);
      group.add(bezel);

      const panel = new THREE.Mesh(ledGeo, mats.ledOff);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(lx, d.heightM - 0.04, lz);
      panel.userData.isLedPanel = true;
      ledPanels.push(panel);
      group.add(panel);
    });
  });

  // Subtle ceiling perimeter cornice molding
  const moldingGeoX = new THREE.BoxGeometry(d.widthM, 0.14, 0.14);
  for (const mz of [0.07, d.lengthM - 0.07]) {
    const m = new THREE.Mesh(moldingGeoX, mats.pilaster);
    m.position.set(0, d.heightM - 0.07, mz);
    group.add(m);
  }
  const moldingGeoZ = new THREE.BoxGeometry(0.14, 0.14, d.lengthM);
  for (const mx of [-d.halfWidthM + 0.07, d.halfWidthM - 0.07]) {
    const m = new THREE.Mesh(moldingGeoZ, mats.pilaster);
    m.position.set(mx, d.heightM - 0.07, d.lengthM / 2);
    group.add(m);
  }

  return group;
}

/**
 * Instanced 162 realistic upholstered dark-navy auditorium seats across 9 elevated rows!
 * Each seat has 5 distinct PBR sub-parts: curved backrest, bolster headrest, rounded cushion,
 * matte armrests, and brushed steel stanchions grounded firmly onto the carpeted tier.
 */
export function buildAuditoriumSeats(mats: HallMaterials): THREE.Group {
  const d = HALL_DIMS;
  const group = new THREE.Group();
  group.name = 'auditorium-seats';

  // Exact seat X coordinates: Left block (4) | Aisle | Center block (10) | Aisle | Right block (4) = 18/row
  const seatXs: number[] = [];
  for (let i = 0; i < 4; i++) seatXs.push(-7.05 + i * 0.66); // Left block (-7.05 .. -5.07)
  for (let i = 0; i < 10; i++) seatXs.push(-3.0 + i * 0.667); // Center block (-3.00 .. +3.00)
  for (let i = 0; i < 4; i++) seatXs.push(5.07 + i * 0.66); // Right block (5.07 .. 7.05)

  const totalSeats = d.tierCount * seatXs.length; // 162 seats

  // Curved backrest profile extruded nicely
  const backGeo = new THREE.BoxGeometry(0.54, 0.56, 0.09);
  const headGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.52, 10);
  headGeo.rotateZ(Math.PI / 2);
  const cushionGeo = new THREE.BoxGeometry(0.52, 0.09, 0.48);
  const armGeo = new THREE.BoxGeometry(0.065, 0.045, 0.42);
  const legGeo = new THREE.BoxGeometry(0.055, 0.44, 0.065);

  const backs = new THREE.InstancedMesh(backGeo, mats.navyFabric, totalSeats);
  const heads = new THREE.InstancedMesh(headGeo, mats.navyFabric, totalSeats);
  const cushions = new THREE.InstancedMesh(cushionGeo, mats.navyFabric, totalSeats);
  const arms = new THREE.InstancedMesh(armGeo, mats.seatPlastic, totalSeats * 2);
  const legs = new THREE.InstancedMesh(legGeo, mats.aluminum, totalSeats);

  backs.castShadow = true;
  backs.receiveShadow = true;
  heads.castShadow = true;
  cushions.castShadow = true;
  cushions.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const colorVar = new THREE.Color();
  let sIdx = 0;
  let aIdx = 0;

  for (let r = 0; r < d.tierCount; r++) {
    const tierY = (r + 1) * d.tierRise;
    const seatZ = d.tierStartZ + r * d.tierDepth + 0.78;

    for (let c = 0; c < seatXs.length; c++) {
      const sx = seatXs[c];
      // Subtle per-seat fabric shading variance so rows look real & textured, never cloned!
      const tone = 0.88 + ((r * 13 + c * 7) % 11) * 0.022;
      colorVar.setRGB(tone, tone, tone * 1.04);

      // Curved tilted backrest facing stage (-Z)
      dummy.position.set(sx, tierY + 0.69, seatZ + 0.2);
      dummy.rotation.set(0.14, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      backs.setMatrixAt(sIdx, dummy.matrix);
      backs.setColorAt(sIdx, colorVar);

      // Rounded bolster headrest along top edge of backrest
      dummy.position.set(sx, tierY + 0.96, seatZ + 0.24);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      heads.setMatrixAt(sIdx, dummy.matrix);
      heads.setColorAt(sIdx, colorVar);

      // Plush rounded seat cushion
      dummy.position.set(sx, tierY + 0.42, seatZ - 0.02);
      dummy.rotation.set(-0.04, 0, 0);
      dummy.updateMatrix();
      cushions.setMatrixAt(sIdx, dummy.matrix);
      cushions.setColorAt(sIdx, colorVar);

      // Steel stanchion support post bolted flush onto carpeted tier
      dummy.position.set(sx - 0.28, tierY + 0.22, seatZ + 0.08);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      legs.setMatrixAt(sIdx, dummy.matrix);

      // Molded polymer armrests (left + right)
      dummy.position.set(sx - 0.3, tierY + 0.6, seatZ - 0.01);
      dummy.rotation.set(0.05, 0, 0);
      dummy.updateMatrix();
      arms.setMatrixAt(aIdx++, dummy.matrix);

      dummy.position.set(sx + 0.3, tierY + 0.6, seatZ - 0.01);
      dummy.updateMatrix();
      arms.setMatrixAt(aIdx++, dummy.matrix);

      sIdx++;
    }

    // Elegant walnut end-aisle modesty cheek panels at aisle ends of each row!
    const aisleEnds = [-7.38, -4.74, -3.33, 3.33, 4.74, 7.38];
    const cheekGeo = new THREE.BoxGeometry(0.055, 0.54, 0.46);
    aisleEnds.forEach((ex) => {
      const cheek = new THREE.Mesh(cheekGeo, mats.walnut);
      cheek.position.set(ex, tierY + 0.32, seatZ + 0.02);
      cheek.castShadow = true;
      cheek.receiveShadow = true;
      group.add(cheek);
    });
  }

  [backs, heads, cushions, arms, legs].forEach((im) => {
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  });

  return group;
}

/**
 * Builds one bilateral side wall (Left = -1 at x = -8.20, Right = +1 at x = +8.20) with:
 * - REAL extruded double-tier window cutouts (7 upper tall bays + 7 lower casement bays!)
 * - Structural vertical concrete pilasters with angled matte-black PA speakers (exact SIT photo!)
 * - Horizontal concrete spandrel beam band between lower and upper tiers
 * - Frosted textured glazing with anodized dark aluminum 3-pane mullions & transoms
 * - One hinged tilted-open lower window panel (exact nod to the user's real SIT photo!)
 * - Optional front-right double glass entrance doors leading into a sunlit corridor!
 */
export function buildBilateralWindowWall(
  side: -1 | 1,
  upperH: number,
  lowerH: number,
  shadeRatio: number,
  mats: HallMaterials
): THREE.Group {
  const d = HALL_DIMS;
  const group = new THREE.Group();
  group.name = side === -1 ? 'left-window-wall' : 'right-window-wall';

  const innerX = side * d.halfWidthM;
  const glassMat = side === -1 ? mats.glassFrostedLeft : mats.glassFrostedRight;

  // Exact fixed-area coupling w = a / h for upper tall windows!
  const upperW = Math.max(0.76, Math.min(1.42, d.upperBayAreaM2 / upperH));
  const lowerW = 1.06;
  const upperTop = Math.min(d.heightM - 0.14, d.upperSillY + upperH);
  const effUpperH = upperTop - d.upperSillY;
  const lowerTop = Math.min(d.upperSillY - 0.42, d.lowerSillY + lowerH);
  const effLowerH = Math.max(0.45, lowerTop - d.lowerSillY);

  // Build wall shape in (z, y) coordinates!
  const wallShape = new THREE.Shape();
  wallShape.moveTo(0, 0);
  wallShape.lineTo(d.lengthM, 0);
  wallShape.lineTo(d.lengthM, d.heightM);
  wallShape.lineTo(0, d.heightM);
  wallShape.closePath();

  // Add 7 upper + 7 lower real rectangular cutouts
  BAY_Z_CENTERS.forEach((cz) => {
    const uHole = new THREE.Path();
    uHole.moveTo(cz - upperW / 2, d.upperSillY);
    uHole.lineTo(cz + upperW / 2, d.upperSillY);
    uHole.lineTo(cz + upperW / 2, upperTop);
    uHole.lineTo(cz - upperW / 2, upperTop);
    uHole.closePath();
    wallShape.holes.push(uHole);

    const lHole = new THREE.Path();
    lHole.moveTo(cz - lowerW / 2, d.lowerSillY);
    lHole.lineTo(cz + lowerW / 2, d.lowerSillY);
    lHole.lineTo(cz + lowerW / 2, lowerTop);
    lHole.lineTo(cz - lowerW / 2, lowerTop);
    lHole.closePath();
    wallShape.holes.push(lHole);
  });

  // Front-right corner double glass entrance door cutout (matching exact SIT photo!)
  if (side === 1) {
    const doorHole = new THREE.Path();
    doorHole.moveTo(1.15, 0.02);
    doorHole.lineTo(2.75, 0.02);
    doorHole.lineTo(2.75, 2.55);
    doorHole.lineTo(1.15, 2.55);
    doorHole.closePath();
    wallShape.holes.push(doorHole);
  }

  const extrudeGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: d.wallThickness,
    bevelEnabled: false,
    curveSegments: 1,
  });
  const wallMesh = new THREE.Mesh(extrudeGeo, mats.plaster);
  // Rotate -PI/2 around Y => local shape X -> +Z, local extrusion +Z -> -X!
  wallMesh.rotation.y = -Math.PI / 2;
  wallMesh.position.set(side === -1 ? -d.halfWidthM : d.halfWidthM + d.wallThickness, 0, 0);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  group.add(wallMesh);

  // Horizontal concrete spandrel band running along interior wall between lower & upper bays (exact photo detail!)
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, d.lengthM), mats.pilaster);
  band.position.set(innerX - side * 0.055, d.upperSillY - 0.22, d.lengthM / 2);
  band.receiveShadow = true;
  band.castShadow = true;
  group.add(band);

  // Structural vertical concrete pilasters + angled matte-black PA speakers bolted flush!
  PILASTER_Z_POSITIONS.forEach((pz) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, d.heightM, 0.36), mats.pilaster);
    pil.position.set(innerX - side * 0.14, d.heightM / 2, pz);
    pil.castShadow = true;
    pil.receiveShadow = true;
    group.add(pil);

    if (SPEAKER_PILASTER_Z.includes(pz)) {
      const spk = new THREE.Group();
      spk.position.set(innerX - side * 0.31, 4.35, pz);
      // Tilt slightly downward toward the seating rows!
      spk.rotation.z = side * 0.24;

      // Deep steel wall mount bracket anchored straight into concrete pilaster
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.16), mats.aluminum);
      bracket.position.set(side * 0.16, 0.05, 0);
      spk.add(bracket);

      // Matte-black PA enclosure
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.62, 0.34), mats.speakerBody);
      cab.castShadow = true;
      spk.add(cab);

      // Woven front grille facing inward
      const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.56), mats.speakerGrille);
      grille.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      grille.position.set(-side * 0.154, 0, 0);
      spk.add(grille);

      group.add(spk);
    }
  });

  // Composite anodized aluminum window assemblies inside every upper & lower opening!
  const midX = side * (d.halfWidthM + d.wallThickness * 0.55);
  const fT = 0.05;
  const fD = 0.14;

  BAY_Z_CENTERS.forEach((cz, idx) => {
    // --- UPPER TALL 3-PANE FROSTED WINDOW ---
    const uFrame = new THREE.Group();
    // Perimeter frame
    const uTopBar = new THREE.Mesh(new THREE.BoxGeometry(fD, fT, upperW), mats.aluminum);
    uTopBar.position.set(midX, upperTop - fT / 2, cz);
    uFrame.add(uTopBar);
    const uBotBar = new THREE.Mesh(new THREE.BoxGeometry(fD, fT, upperW), mats.aluminum);
    uBotBar.position.set(midX, d.upperSillY + fT / 2, cz);
    uFrame.add(uBotBar);
    const uLeftBar = new THREE.Mesh(new THREE.BoxGeometry(fD, effUpperH, fT), mats.aluminum);
    uLeftBar.position.set(midX, d.upperSillY + effUpperH / 2, cz - upperW / 2 + fT / 2);
    uFrame.add(uLeftBar);
    const uRightBar = new THREE.Mesh(new THREE.BoxGeometry(fD, effUpperH, fT), mats.aluminum);
    uRightBar.position.set(midX, d.upperSillY + effUpperH / 2, cz + upperW / 2 - fT / 2);
    uFrame.add(uRightBar);

    // 2 Horizontal transoms creating the iconic 3-pane stacked look from the SIT photo!
    for (const frac of [1 / 3, 2 / 3]) {
      const tr = new THREE.Mesh(new THREE.BoxGeometry(fD * 0.85, 0.042, upperW - fT * 2), mats.aluminum);
      tr.position.set(midX, d.upperSillY + effUpperH * frac, cz);
      uFrame.add(tr);
    }

    // Backlit textured frosted daylight glass pane
    const uPane = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, effUpperH - fT * 2, upperW - fT * 2),
      glassMat
    );
    uPane.position.set(midX + side * 0.04, d.upperSillY + effUpperH / 2, cz);
    uFrame.add(uPane);

    // Optional movable lower cream glare shade on upper window
    if (shadeRatio > 0.02) {
      const shH = Math.max(0.05, (effUpperH - fT * 2) * shadeRatio);
      const shade = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, shH, upperW - fT * 2),
        mats.shade
      );
      shade.position.set(innerX + side * 0.08, d.upperSillY + fT + shH / 2, cz);
      uFrame.add(shade);
    }

    group.add(uFrame);

    // --- LOWER CASEMENT WINDOW (Twin-pane + one tilted open matching the SIT photo!) ---
    const lFrame = new THREE.Group();
    const lTopBar = new THREE.Mesh(new THREE.BoxGeometry(fD, fT, lowerW), mats.aluminum);
    lTopBar.position.set(midX, lowerTop - fT / 2, cz);
    lFrame.add(lTopBar);
    const lBotBar = new THREE.Mesh(new THREE.BoxGeometry(fD, fT, lowerW), mats.aluminum);
    lBotBar.position.set(midX, d.lowerSillY + fT / 2, cz);
    lFrame.add(lBotBar);
    const lLeftBar = new THREE.Mesh(new THREE.BoxGeometry(fD, effLowerH, fT), mats.aluminum);
    lLeftBar.position.set(midX, d.lowerSillY + effLowerH / 2, cz - lowerW / 2 + fT / 2);
    lFrame.add(lLeftBar);
    const lRightBar = new THREE.Mesh(new THREE.BoxGeometry(fD, effLowerH, fT), mats.aluminum);
    lRightBar.position.set(midX, d.lowerSillY + effLowerH / 2, cz + lowerW / 2 - fT / 2);
    lFrame.add(lRightBar);

    // Center vertical mullion dividing lower window into twin casements
    const lMul = new THREE.Mesh(new THREE.BoxGeometry(fD * 0.85, effLowerH - fT * 2, 0.042), mats.aluminum);
    lMul.position.set(midX, d.lowerSillY + effLowerH / 2, cz);
    lFrame.add(lMul);

    // Slight interior sill ledge
    const lSill = new THREE.Mesh(new THREE.BoxGeometry(d.wallThickness + 0.08, 0.045, lowerW + 0.08), mats.pilaster);
    lSill.position.set(innerX + side * (d.wallThickness / 2 - 0.02), d.lowerSillY - 0.015, cz);
    lFrame.add(lSill);

    // Glass pane — leave bay index 2 tilted open on Right wall (exact charming real-photo detail!)
    if (side === 1 && idx === 1) {
      const staticHalf = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, effLowerH - fT * 2, (lowerW - fT * 3) / 2),
        glassMat
      );
      staticHalf.position.set(midX + side * 0.04, d.lowerSillY + effLowerH / 2, cz + lowerW / 4);
      lFrame.add(staticHalf);

      const swingPivot = new THREE.Group();
      swingPivot.position.set(midX - side * 0.05, d.lowerSillY + effLowerH / 2, cz - lowerW / 2 + fT);
      swingPivot.rotation.y = 0.42;
      const openPane = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, effLowerH - fT * 2, (lowerW - fT * 3) / 2),
        mats.glassDoor
      );
      openPane.position.set(0, 0, (lowerW - fT * 3) / 4);
      swingPivot.add(openPane);
      lFrame.add(swingPivot);
    } else {
      const lPane = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, effLowerH - fT * 2, lowerW - fT * 2),
        glassMat
      );
      lPane.position.set(midX + side * 0.04, d.lowerSillY + effLowerH / 2, cz);
      lFrame.add(lPane);
    }

    group.add(lFrame);
  });

  // Double glass entrance doors & sunlit corridor at front-right corner!
  if (side === 1) {
    const doorGroup = new THREE.Group();
    const dZ = 1.95;
    const dW = 1.6;
    const dH = 2.55;

    // Bright warm corridor box outside the glass doors
    const corridor = new THREE.Mesh(new THREE.BoxGeometry(2.6, dH + 0.4, dW + 1.0), mats.corridorGlow);
    corridor.position.set(d.halfWidthM + d.wallThickness + 1.32, dH / 2, dZ);
    doorGroup.add(corridor);

    // Door frame rails
    const dTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, dW), mats.aluminum);
    dTop.position.set(midX, dH - 0.035, dZ);
    doorGroup.add(dTop);
    const dCenter = new THREE.Mesh(new THREE.BoxGeometry(0.16, dH, 0.06), mats.aluminum);
    dCenter.position.set(midX, dH / 2, dZ);
    doorGroup.add(dCenter);
    for (const edgeZ of [dZ - dW / 2 + 0.035, dZ + dW / 2 - 0.035]) {
      const sidePost = new THREE.Mesh(new THREE.BoxGeometry(0.16, dH, 0.07), mats.aluminum);
      sidePost.position.set(midX, dH / 2, edgeZ);
      doorGroup.add(sidePost);
    }
    // Glass door panels + chrome handles
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, dH - 0.14, dW - 0.12), mats.glassDoor);
    doorGlass.position.set(midX, dH / 2, dZ);
    doorGroup.add(doorGlass);
    for (const hz of [dZ - 0.12, dZ + 0.12]) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.65, 10), mats.chrome);
      handle.position.set(innerX + 0.08, 1.08, hz);
      doorGroup.add(handle);
    }
    group.add(doorGroup);
  }

  return group;
}

/**
 * Ultra-subtle atmospheric volumetric light shafts pouring gently inward from the tall upper
 * bilateral windows — soft feathered edges, additive blending, NO harsh cartoon polygons!
 */
export function buildVolumetricShafts(
  upperH: number,
  shadeRatio: number,
  sunBias: SunBiasId,
  shaftTex: THREE.CanvasTexture
): THREE.Group {
  const d = HALL_DIMS;
  const group = new THREE.Group();
  group.name = 'volumetric-shafts';

  const upperW = Math.max(0.76, Math.min(1.42, d.upperBayAreaM2 / upperH));
  const upperTop = Math.min(d.heightM - 0.14, d.upperSillY + upperH);
  const startY = Math.min(upperTop - 0.2, d.upperSillY + upperH * shadeRatio);

  const makeShaftMat = (side: -1 | 1) => {
    const isStrong =
      (sunBias === 'west' && side === 1) ||
      (sunBias === 'late-west' && side === 1) ||
      (sunBias === 'east' && side === -1);
    const isWeak =
      (sunBias === 'west' && side === -1) ||
      (sunBias === 'late-west' && side === -1) ||
      (sunBias === 'east' && side === 1);
    return new THREE.MeshBasicMaterial({
      map: shaftTex,
      color: sunBias === 'late-west' && side === 1 ? 0xffd592 : 0xf4f8ff,
      transparent: true,
      opacity: isStrong ? 0.14 : isWeak ? 0.03 : 0.07,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  };

  const leftMat = makeShaftMat(-1);
  const rightMat = makeShaftMat(1);
  const beamLen = sunBias === 'late-west' ? 11.2 : 7.8;
  const tiltAngle = sunBias === 'late-west' ? 0.22 : 0.56; // Steeper midday, lower sweeping golden rays at 5:48 PM!

  const _basis = new THREE.Matrix4();
  const _u = new THREE.Vector3(0, 0, 1);
  const _v = new THREE.Vector3();
  const _n = new THREE.Vector3();

  BAY_Z_CENTERS.forEach((cz) => {
    for (const side of [-1, 1] as const) {
      const mat = side === -1 ? leftMat : rightMat;
      const geo = new THREE.PlaneGeometry(upperW * 1.08, beamLen);
      const beam = new THREE.Mesh(geo, mat);
      const midY = (startY + upperTop) / 2;
      beam.position.set(
        side * (d.halfWidthM - (Math.cos(tiltAngle) * beamLen) / 2),
        midY - (Math.sin(tiltAngle) * beamLen) / 2,
        cz
      );
      // v points UP-OUT toward the window opening so the bright top of the gradient sits right at the glass!
      _v.set(side * Math.cos(tiltAngle), Math.sin(tiltAngle), 0).normalize();
      _n.crossVectors(_u, _v).normalize();
      _basis.makeBasis(_u, _v, _n);
      beam.quaternion.setFromRotationMatrix(_basis);
      beam.renderOrder = 4;
      group.add(beam);
    }
  });

  return group;
}

/**
 * Optional sleek bilateral limiting ray overlays converging from BOTH Left & Right tall upper
 * window tops to the center-aisle desk height (OFF by default so first render is pure photorealism!).
 */
export function buildBilateralRayOverlays(upperH: number): THREE.Group {
  const d = HALL_DIMS;
  const group = new THREE.Group();
  group.name = 'bilateral-rays';

  const topY = Math.min(d.heightM - 0.14, d.upperSillY + upperH);
  const baseTopY = d.upperSillY + 2.3;
  const activeMat = new THREE.LineBasicMaterial({ color: 0xf4b24e, transparent: true, opacity: 0.92 });
  const baseMat = new THREE.LineBasicMaterial({ color: 0x7aa4cf, transparent: true, opacity: 0.55 });
  const wedgeMat = new THREE.MeshBasicMaterial({
    color: 0xf4b860,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  [6.2, 10.15, 14.25].forEach((cz) => {
    const deskY = getTierElevationAtZ(cz) + 0.92;
    for (const side of [-1, 1] as const) {
      const wx = side * d.halfWidthM;
      // Active upper ray
      group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(wx, topY, cz), new THREE.Vector3(0, deskY, cz)]),
          activeMat
        )
      );
      // Baseline 2.30 m reference ray
      group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(wx, baseTopY, cz),
            new THREE.Vector3(0, deskY, cz),
          ]),
          baseMat
        )
      );
      if (Math.abs(topY - baseTopY) > 0.02) {
        const verts = new Float32Array([wx, baseTopY, cz, wx, topY, cz, 0, deskY, cz]);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        const w = new THREE.Mesh(geo, wedgeMat);
        w.renderOrder = 5;
        group.add(w);
      }
    }
  });

  return group;
}

/**
 * Optional sloped heatmap ribbon following the 9 ascending seating tiers (OFF by default!).
 */
export function buildSlopedHeatmapPlane(heatmapTex: THREE.CanvasTexture): THREE.Mesh {
  const d = HALL_DIMS;
  const segZ = 18;
  const segX = 1;
  const totalLen = d.tierCount * d.tierDepth;
  const geo = new THREE.PlaneGeometry(d.widthM - 0.3, totalLen, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  // Slope vertices cleanly above every seating tier (+1.02 m above each row so seats peek beneath!)
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const localZ = pos.getZ(i);
    const worldZ = d.tierStartZ + totalLen / 2 + localZ;
    const t = Math.max(0, Math.min(1, (worldZ - d.tierStartZ) / totalLen));
    const slopedY = 0.34 + t * (d.tierCount - 1) * d.tierRise + 1.05;
    pos.setY(i, slopedY);
    pos.setZ(i, worldZ);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    map: heatmapTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 6;
  return mesh;
}
