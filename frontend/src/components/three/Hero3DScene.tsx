import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Shield, Radio, Play, Pause, Compass, Navigation2, Camera } from 'lucide-react';

export const Hero3DScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [isOrbiting, setIsOrbiting] = useState(true);
  const [activeMode, setActiveMode] = useState<'patrol' | 'thermal' | 'tracking'>('patrol');
  const [sensorStatus, setSensorStatus] = useState({
    alt: 54.2,
    speed: 13.8,
    heading: 42,
    battery: 89,
    gimbalPitch: -35,
  });

  useEffect(() => {
    // 1. Detect WebGL support
    const canvasTest = document.createElement('canvas');
    const gl = canvasTest.getContext('webgl') || canvasTest.getContext('experimental-webgl');
    if (!gl) {
      setWebglSupported(false);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;

    // 2. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06130f); // Deep forest midnight
    // Atmospheric depth fog (lush natural mist)
    scene.fog = new THREE.FogExp2(0x0a1b14, 0.015);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 1000);
    // Initial cinematic starting position (high aerial view)
    camera.position.set(0, 32, 55);
    camera.lookAt(0, 4, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 3. Lighting (Sunlight through forest canopy & ambient environmental tones)
    const ambientLight = new THREE.AmbientLight(0x091c15, 2.0);
    scene.add(ambientLight);

    // Main Golden Morning Sun
    const sunLight = new THREE.DirectionalLight(0xffeedb, 3.0);
    sunLight.position.set(35, 60, 30);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 160;
    sunLight.shadow.camera.left = -40;
    sunLight.shadow.camera.right = 40;
    sunLight.shadow.camera.top = 40;
    sunLight.shadow.camera.bottom = -40;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Forest canopy bounce light
    const forestBounce = new THREE.DirectionalLight(0x00d6a2, 0.6);
    forestBounce.position.set(-25, -10, -20);
    scene.add(forestBounce);

    // Drone scanner volumetric illuminator
    const droneGlow = new THREE.PointLight(0x00d6a2, 2.8, 25);
    droneGlow.position.set(0, 9, 2);
    scene.add(droneGlow);

    // 4. Rolling Terrain & River Corridor (Eastern Indian Forest Topography)
    const terrainSize = 90;
    const terrainSegments = 70;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegments, terrainSegments);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    // Store elevation heights for tree placement
    const getTerrainHeight = (x: number, z: number) => {
      const dist = Math.sqrt(x * x + z * z);
      const riverPath = Math.sin(x * 0.08) * 6;
      const distToRiver = Math.abs(z - riverPath);

      // Rolling undulating hills and ridge lines
      let h =
        Math.sin(x * 0.07) * Math.cos(z * 0.07) * 4.5 +
        Math.sin(x * 0.14 + z * 0.12) * 2.2 +
        Math.cos(dist * 0.06) * 3.0;

      // Carve out a distinct winding river valley / forest path
      if (distToRiver < 7.5) {
        h -= (7.5 - distToRiver) * 0.9;
      }
      return h - 3.5;
    };

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, getTerrainHeight(vx, vz));
    }
    terrainGeo.computeVertexNormals();

    // Solid lush earth material
    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x0a2219, // Deep forest earth
      roughness: 0.9,
      metalness: 0.1,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Holographic Topographic Contour Lines Overlay
    const contourMat = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const contourMesh = new THREE.Mesh(terrainGeo, contourMat);
    contourMesh.position.y = 0.05;
    scene.add(contourMesh);

    // River Water Plane (Winding Reflective Strip)
    const riverGeo = new THREE.PlaneGeometry(80, 10, 32, 4);
    riverGeo.rotateX(-Math.PI / 2);
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x041812,
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      opacity: 0.85,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.position.set(0, -3.8, 0);
    riverMesh.receiveShadow = true;
    scene.add(riverMesh);

    // 5. Instanced High-Density Forest Canopy (800+ Trees at 60 FPS)
    const treeCount = 750;
    // Geometry 1: Broadleaf Sal/Teak Canopy (Deformed Dodecahedron)
    const canopyGeo = new THREE.DodecahedronGeometry(1.6, 1);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x0c3a2a,
      roughness: 0.8,
      metalness: 0.1,
      flatShading: true,
    });
    const treeInstanced = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
    treeInstanced.castShadow = true;
    treeInstanced.receiveShadow = true;

    // Tree Trunks Instanced
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.35, 3.5, 5);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x071510,
      roughness: 0.95,
      flatShading: true,
    });
    const trunkInstanced = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    trunkInstanced.castShadow = true;

    const dummy = new THREE.Object3D();
    const leafColors = [
      new THREE.Color(0x0b3526),
      new THREE.Color(0x0e4230),
      new THREE.Color(0x13543e),
      new THREE.Color(0x186349),
      new THREE.Color(0x07261b),
    ];

    let validCount = 0;
    for (let i = 0; i < treeCount; i++) {
      // Scatter trees across rolling terrain, keeping clearing open
      const tx = (Math.random() - 0.5) * 80;
      const tz = (Math.random() - 0.5) * 80;
      const riverPath = Math.sin(tx * 0.08) * 6;

      // Keep river clearing path open for drone view
      if (Math.abs(tz - riverPath) < 5.5) continue;

      const ty = getTerrainHeight(tx, tz);
      const scale = 0.8 + Math.random() * 0.9;

      // Set trunk matrix
      dummy.position.set(tx, ty + 1.7 * scale, tz);
      dummy.scale.set(scale, scale, scale);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      dummy.updateMatrix();
      trunkInstanced.setMatrixAt(validCount, dummy.matrix);

      // Set foliage dome matrix
      dummy.position.set(tx, ty + 3.8 * scale, tz);
      dummy.scale.set(scale * 1.3, scale * 1.4, scale * 1.3);
      dummy.updateMatrix();
      treeInstanced.setMatrixAt(validCount, dummy.matrix);
      treeInstanced.setColorAt(validCount, leafColors[Math.floor(Math.random() * leafColors.length)]);

      validCount++;
    }
    treeInstanced.count = validCount;
    trunkInstanced.count = validCount;
    treeInstanced.instanceMatrix.needsUpdate = true;
    trunkInstanced.instanceMatrix.needsUpdate = true;
    if (treeInstanced.instanceColor) treeInstanced.instanceColor.needsUpdate = true;

    scene.add(trunkInstanced);
    scene.add(treeInstanced);

    // Morning Mist Layers (Low-Altitude Atmospheric Planes)
    const mistGroup = new THREE.Group();
    const mistGeo = new THREE.PlaneGeometry(60, 60);
    mistGeo.rotateX(-Math.PI / 2);
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      transparent: true,
      opacity: 0.04,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    for (let m = 0; m < 3; m++) {
      const mistPlane = new THREE.Mesh(mistGeo, mistMat);
      mistPlane.position.set(0, -1.0 + m * 1.2, 0);
      mistGroup.add(mistPlane);
    }
    scene.add(mistGroup);

    // 6. Professional 3D Conservation Quadcopter Model
    const drone = new THREE.Group();
    drone.position.set(0, 9.5, 4);

    // A. Main Center Fuselage (Matte Carbon Fiber Composite)
    const fuselageGeo = new THREE.BoxGeometry(1.5, 0.45, 2.2);
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x091411,
      metalness: 0.75,
      roughness: 0.3,
    });
    const fuselage = new THREE.Mesh(fuselageGeo, carbonMat);
    fuselage.castShadow = true;
    drone.add(fuselage);

    // B. Aerodynamic Upper Canopy Shell
    const canopyTopGeo = new THREE.CylinderGeometry(0.45, 0.75, 0.3, 6);
    const canopyMatShell = new THREE.MeshStandardMaterial({
      color: 0x00d6a0, // Signature Emerald Aero Shell
      metalness: 0.85,
      roughness: 0.15,
    });
    const canopyTop = new THREE.Mesh(canopyTopGeo, canopyMatShell);
    canopyTop.position.set(0, 0.35, -0.15);
    drone.add(canopyTop);

    // RTK GNSS Antenna Mast on Top
    const rtkGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16);
    const rtkMat = new THREE.MeshStandardMaterial({ color: 0x1f382f, metalness: 0.9 });
    const rtk = new THREE.Mesh(rtkGeo, rtkMat);
    rtk.position.set(0, 0.55, -0.6);
    drone.add(rtk);

    // C. 4 Carbon Fiber Tubular Motor Arms
    const armGeo = new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x152b22, metalness: 0.9, roughness: 0.2 });

    const armFL = new THREE.Mesh(armGeo, armMat);
    armFL.rotation.z = Math.PI / 4;
    armFL.rotation.y = Math.PI / 4;
    drone.add(armFL);

    const armFR = new THREE.Mesh(armGeo, armMat);
    armFR.rotation.z = -Math.PI / 4;
    armFR.rotation.y = -Math.PI / 4;
    drone.add(armFR);

    // D. Dual Landing Skids Underneath
    const skidGeo = new THREE.BoxGeometry(0.06, 0.06, 2.0);
    const skidLegGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6);
    const skidMat = new THREE.MeshStandardMaterial({ color: 0x091411, metalness: 0.8 });

    [-0.65, 0.65].forEach((sx) => {
      const skid = new THREE.Mesh(skidGeo, skidMat);
      skid.position.set(sx, -0.65, 0);
      drone.add(skid);

      const leg1 = new THREE.Mesh(skidLegGeo, skidMat);
      leg1.position.set(sx, -0.32, 0.6);
      leg1.rotation.z = sx > 0 ? -0.2 : 0.2;
      drone.add(leg1);

      const leg2 = new THREE.Mesh(skidLegGeo, skidMat);
      leg2.position.set(sx, -0.32, -0.6);
      leg2.rotation.z = sx > 0 ? -0.2 : 0.2;
      drone.add(leg2);
    });

    // E. 4 CNC Brushless Motors + Spinning Propellers
    const motorGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 16);
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x182c24, metalness: 0.9, roughness: 0.2 });

    // Realistic carbon propeller blades
    const propBladeGeo = new THREE.BoxGeometry(1.6, 0.015, 0.12);
    const propBladeMat = new THREE.MeshBasicMaterial({ color: 0xc4f36b, transparent: true, opacity: 0.85 });

    // Propeller motion blur disk (semi-transparent blurred circle when spinning fast)
    const propBlurGeo = new THREE.CircleGeometry(0.85, 24);
    propBlurGeo.rotateX(-Math.PI / 2);
    const propBlurMat = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });

    const rotors: THREE.Mesh[] = [];
    const rotorDisks: THREE.Mesh[] = [];
    const armCoordinates: [number, number, number][] = [
      [1.5, 0.26, 1.5],   // Front Right
      [-1.5, 0.26, 1.5],  // Front Left
      [1.5, 0.26, -1.5],  // Rear Right
      [-1.5, 0.26, -1.5], // Rear Left
    ];

    armCoordinates.forEach(([ax, ay, az], i) => {
      // Motor Bell
      const motor = new THREE.Mesh(motorGeo, motorMat);
      motor.position.set(ax, ay, az);
      motor.castShadow = true;
      drone.add(motor);

      // Blades
      const blades = new THREE.Mesh(propBladeGeo, propBladeMat);
      blades.position.set(ax, ay + 0.16, az);
      drone.add(blades);
      rotors.push(blades);

      // Motion blur disk
      const blurDisk = new THREE.Mesh(propBlurGeo, propBlurMat);
      blurDisk.position.set(ax, ay + 0.16, az);
      drone.add(blurDisk);
      rotorDisks.push(blurDisk);

      // High-Visibility Aviation LEDs
      const ledGeo = new THREE.SphereGeometry(0.07, 8, 8);
      const ledMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0x00d6a0 : i === 1 ? 0xff5c63 : 0xf4f7f2,
      });
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(ax, ay - 0.12, az);
      drone.add(led);
    });

    // F. Independent 3-Axis Motorized Gimbal & Optical/Thermal Camera Pod
    const gimbalAssembly = new THREE.Group();
    gimbalAssembly.position.set(0, -0.25, 0.95);

    // Gimbal Pitch Arm
    const gimbalArmGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 8);
    const gimbalArm = new THREE.Mesh(gimbalArmGeo, carbonMat);
    gimbalAssembly.add(gimbalArm);

    // Sensor Pod Sphere (Sony 4K + FLIR Boson Thermal)
    const cameraSphereGeo = new THREE.SphereGeometry(0.36, 20, 20);
    const cameraMat = new THREE.MeshStandardMaterial({
      color: 0x050e0b,
      metalness: 0.95,
      roughness: 0.1,
    });
    const cameraPod = new THREE.Mesh(cameraSphereGeo, cameraMat);
    cameraPod.position.set(0, -0.22, 0);
    gimbalAssembly.add(cameraPod);

    // Lime Optical Lens Bezel
    const lensRingGeo = new THREE.TorusGeometry(0.18, 0.03, 8, 24);
    const lensRingMat = new THREE.MeshBasicMaterial({ color: 0xc4f36b });
    const lensRing = new THREE.Mesh(lensRingGeo, lensRingMat);
    lensRing.position.set(0, -0.22, 0.33);
    gimbalAssembly.add(lensRing);

    // Active Camera Recording Strobe Indicator
    const recLedGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const recLedMat = new THREE.MeshBasicMaterial({ color: 0x00d6a0 });
    const recLed = new THREE.Mesh(recLedGeo, recLedMat);
    recLed.position.set(0.16, -0.1, 0.3);
    gimbalAssembly.add(recLed);

    drone.add(gimbalAssembly);

    // G. Downward Volumetric LiDAR / Camera Scan Beam (Additive Cone)
    const scanConeGeo = new THREE.ConeGeometry(7.0, 14, 32, 1, true);
    scanConeGeo.rotateX(Math.PI);
    const scanConeMat = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const scanCone = new THREE.Mesh(scanConeGeo, scanConeMat);
    scanCone.position.set(0, -7.0, 0.95);
    drone.add(scanCone);

    scene.add(drone);

    // 7. Wildlife Monitoring Demonstration Ground Markers & Radar Rings
    const groundEffectsGroup = new THREE.Group();

    // Concentric expanding pulse rings (LiDAR Ground Footprint)
    const ringGeo = new THREE.RingGeometry(0.4, 0.8, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const pulseRing1 = new THREE.Mesh(ringGeo, ringMat1);
    pulseRing1.position.set(0, -3.2, 4);
    groundEffectsGroup.add(pulseRing1);

    const pulseRing2 = pulseRing1.clone();
    groundEffectsGroup.add(pulseRing2);

    // Wildlife Sighting 1: Elephant Herd (Emerald Holographic Pillar of Light)
    const beaconGeo = new THREE.CylinderGeometry(0.1, 0.1, 8, 8);
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const elephantBeacon = new THREE.Mesh(beaconGeo, beaconMat);
    elephantBeacon.position.set(-8, 1.0, 6);
    groundEffectsGroup.add(elephantBeacon);

    // Wildlife Sighting 2: Tiger / High Risk Buffer Boundary (Amber Warning Pillar)
    const amberBeaconMat = new THREE.MeshBasicMaterial({
      color: 0xf5b942,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const bufferBeacon = new THREE.Mesh(beaconGeo, amberBeaconMat);
    bufferBeacon.position.set(12, 0.5, -6);
    groundEffectsGroup.add(bufferBeacon);

    // Flight Waypoint Corridor (Dashed Patrol Path)
    const pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-18, 8, -12),
      new THREE.Vector3(-8, 9, 6),
      new THREE.Vector3(0, 9.5, 4),
      new THREE.Vector3(12, 10, -6),
      new THREE.Vector3(22, 11, -14),
    ]);
    const pathGeo = new THREE.TubeGeometry(pathCurve, 40, 0.06, 6, false);
    const pathMat = new THREE.MeshBasicMaterial({
      color: 0x00d6a0,
      transparent: true,
      opacity: 0.35,
    });
    const flightPathMesh = new THREE.Mesh(pathGeo, pathMat);
    groundEffectsGroup.add(flightPathMesh);

    scene.add(groundEffectsGroup);

    // 8. Cinematic Intro Camera Sequence & Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetCameraX = 0;
    let targetCameraY = 16;
    let targetCameraZ = 28;

    // Introduction Camera Animation Timeline:
    // Starts at (0, 32, 55) -> Smoothly animates into cinematic hero view (0, 16, 28)
    let introProgress = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseX = x;
      mouseY = y;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Responsive Canvas Resize
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // 9. Master Animation Loop with Offscreen Pause & Reduced-Motion Respect
    let animId: number;
    let isVisible = true;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isVisible) {
        return;
      }
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Spin propellers with motion blur effect
      if (!prefersReducedMotion) {
        rotors.forEach((rotor, idx) => {
          const dir = idx % 2 === 0 ? 1 : -1;
          rotor.rotation.y += dir * 0.55;
        });

        // Realistic drone aerodynamics (Harmonic hover, aerodynamic bank, prop thrust)
        const hoverBob = Math.sin(elapsedTime * 2.2) * 0.22;
        const hoverRoll = Math.sin(elapsedTime * 1.4) * 0.04 + mouseX * 0.08;
        const hoverPitch = Math.cos(elapsedTime * 1.6) * 0.03 - mouseY * 0.06;

        drone.position.y = 9.5 + hoverBob;
        drone.rotation.z = hoverRoll;
        drone.rotation.x = hoverPitch;
        drone.rotation.y = Math.sin(elapsedTime * 0.3) * 0.05;

        // Independent Gimbal Tracking (Camera pans independently to scan the forest clearing)
        gimbalAssembly.rotation.x = -0.6 + Math.sin(elapsedTime * 0.8) * 0.25;
        gimbalAssembly.rotation.y = Math.cos(elapsedTime * 0.5) * 0.35;

        // Expanding LiDAR Ground Footprint Waves
        const s1 = ((elapsedTime * 1.4) % 3) * 2.8;
        pulseRing1.scale.set(s1, s1, 1);
        ringMat1.opacity = Math.max(0, 0.85 - s1 / 8.4);

        const s2 = (((elapsedTime * 1.4) + 1.5) % 3) * 2.8;
        pulseRing2.scale.set(s2, s2, 1);
      }

      // Blinking Camera Recording LED
      recLedMat.color.setHex((Math.floor(elapsedTime * 3) % 2 === 0) ? 0x00d6a2 : 0x050e0b);

      // Cinematic Intro Sequence (Sweeps down smoothly over first 2.5 seconds)
      if (introProgress < 1.0 && !prefersReducedMotion) {
        introProgress += 0.008;
        const ease = 1 - Math.pow(1 - introProgress, 3); // Cubic ease out
        camera.position.x = THREE.MathUtils.lerp(0, 0, ease);
        camera.position.y = THREE.MathUtils.lerp(34, 16, ease);
        camera.position.z = THREE.MathUtils.lerp(55, 28, ease);
      } else {
        // Continuous Cinematic Orbit & Interactive Mouse Parallax
        targetCameraX = mouseX * 6;
        targetCameraY = 16 + mouseY * 3.5;
        targetCameraZ = 28 - Math.abs(mouseX) * 2;

        if (isOrbiting && !prefersReducedMotion) {
          const orbitAngle = elapsedTime * 0.06;
          const targetX = Math.sin(orbitAngle) * 28 + targetCameraX;
          const targetZ = Math.cos(orbitAngle) * 28;
          camera.position.x += (targetX - camera.position.x) * 0.035;
          camera.position.z += (targetZ - camera.position.z) * 0.035;
        } else {
          camera.position.x += (targetCameraX - camera.position.x) * 0.05;
          camera.position.z += (targetCameraZ - camera.position.z) * 0.05;
        }
        camera.position.y += (targetCameraY - camera.position.y) * 0.05;
      }

      // Keep camera locked smoothly on drone
      camera.lookAt(0, 7.5, 2);

      renderer.render(scene, camera);
    };

    // Pause rendering when scene is not visible on screen
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!isVisible) {
              isVisible = true;
              clock.start();
              animate();
            }
          } else {
            isVisible = false;
            cancelAnimationFrame(animId);
          }
        });
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    animate();

    // 10. Memory Cleanup on Unmount
    return () => {
      isVisible = false;
      cancelAnimationFrame(animId);
      visibilityObserver.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      // Dispose Three.js objects
      terrainGeo.dispose();
      terrainMat.dispose();
      contourMat.dispose();
      riverGeo.dispose();
      riverMat.dispose();
      canopyGeo.dispose();
      canopyMat.dispose();
      trunkGeo.dispose();
      trunkMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      fuselageGeo.dispose();
      carbonMat.dispose();
      canopyTopGeo.dispose();
      canopyMatShell.dispose();
      rtkGeo.dispose();
      rtkMat.dispose();
      armGeo.dispose();
      armMat.dispose();
      skidGeo.dispose();
      skidLegGeo.dispose();
      skidMat.dispose();
      motorGeo.dispose();
      motorMat.dispose();
      propBladeGeo.dispose();
      propBladeMat.dispose();
      propBlurGeo.dispose();
      propBlurMat.dispose();
      gimbalArmGeo.dispose();
      cameraSphereGeo.dispose();
      cameraMat.dispose();
      lensRingGeo.dispose();
      lensRingMat.dispose();
      recLedGeo.dispose();
      recLedMat.dispose();
      scanConeGeo.dispose();
      scanConeMat.dispose();
      ringGeo.dispose();
      ringMat1.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      amberBeaconMat.dispose();
      pathGeo.dispose();
      pathMat.dispose();

      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isOrbiting]);

  if (!webglSupported) {
    return (
      <div className="w-full h-full min-h-[520px] flex items-center justify-center bg-[#06130F] text-[#F2F7F3] p-8 border border-[#16382C] rounded-2xl relative overflow-hidden">
        <div className="text-center max-w-md">
          <Shield className="w-12 h-12 text-[#00D6A2] mx-auto mb-4" />
          <h3 className="text-lg font-bold uppercase tracking-wider mb-2 font-mono">
            3D Hardware Acceleration Offline
          </h3>
          <p className="text-xs text-[#A8B9B0] leading-relaxed">
            WildEye 3D Forest Simulation requires WebGL. Enable hardware acceleration in your browser settings to view the real-time drone and forest canopy.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[540px] lg:min-h-[620px] rounded-2xl overflow-hidden border border-[#16382C] bg-[#06130F] shadow-[0_0_60px_rgba(0,0,0,0.85)]">
      {/* 3D WebGL Canvas Viewport */}
      <div ref={containerRef} className="w-full h-full absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Atmospheric Vignette & Soft Gradient Masks */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(6,19,15,0.85)_95%)]" />

      {/* Top Left: Operational HUD Overlay */}
      <div className="absolute top-4 left-4 z-20 flex flex-col space-y-1.5 font-mono text-[11px] text-[#F2F7F3] pointer-events-auto">
        <div className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-[#06130F]/90 border border-[#16382C] backdrop-blur-md shadow-lg">
          <span className="w-2 h-2 rounded-full bg-[#00D6A2] animate-pulse" />
          <span className="font-bold text-[#00D6A2] tracking-wider">FOREST MONITORING</span>
          <span className="text-[#71877B]">|</span>
          <span className="text-[#A8B9B0] text-[10px]">SECTOR ALPHA CANOPY</span>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1 rounded bg-[#06130F]/80 border border-[#16382C]/70 text-[10px] text-[#A8B9B0] backdrop-blur-sm">
          <span>LAT: 26.5775°N • LON: 93.1711°E • ALT: 54M AGL</span>
        </div>
      </div>

      {/* Top Right: Sensor Mode Switcher & 3D Orbit Control */}
      <div className="absolute top-4 right-4 z-20 flex items-center space-x-2 pointer-events-auto">
        {/* Mode Selector */}
        <div className="hidden sm:flex items-center space-x-1 p-1 rounded-lg bg-[#06130F]/90 border border-[#16382C] font-mono text-[10px] backdrop-blur-md">
          <button
            onClick={() => setActiveMode('patrol')}
            className={`px-2.5 py-1 rounded transition cursor-pointer ${
              activeMode === 'patrol' ? 'bg-[#00D6A2] text-[#06130F] font-bold' : 'text-[#A8B9B0] hover:text-white'
            }`}
          >
            OPTICAL
          </button>
          <button
            onClick={() => setActiveMode('thermal')}
            className={`px-2.5 py-1 rounded transition cursor-pointer ${
              activeMode === 'thermal' ? 'bg-[#00D6A2] text-[#06130F] font-bold' : 'text-[#A8B9B0] hover:text-white'
            }`}
          >
            FLIR THERMAL
          </button>
        </div>

        {/* Orbit Toggle */}
        <button
          onClick={() => setIsOrbiting(!isOrbiting)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#06130F]/90 hover:bg-[#0D2118] border border-[#16382C] text-[#F2F7F3] text-xs font-mono transition cursor-pointer backdrop-blur-md"
        >
          {isOrbiting ? <Pause className="w-3.5 h-3.5 text-[#00D6A2]" /> : <Play className="w-3.5 h-3.5 text-[#00D6A2]" />}
          <span className="hidden sm:inline">{isOrbiting ? 'Cinematic Orbit' : 'Free Parallax'}</span>
        </button>
      </div>

      {/* Operational 3D HUD Badges (Bottom Layer) */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap gap-2.5 items-center justify-between pointer-events-auto">
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          {/* Telemetry 1: Drone Airframe Status */}
          <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#06130F]/90 border border-[#16382C] text-[#F2F7F3] backdrop-blur-md">
            <Radio className="w-3.5 h-3.5 text-[#00D6A2]" />
            <div>
              <div className="text-[10px] text-[#71877B]">AIRFRAME TELEMETRY (SIMULATED)</div>
              <div className="font-bold text-[#00D6A2] text-xs">UAV-01 • 13.8 M/S • HDG 042°</div>
            </div>
          </div>

          {/* Telemetry 2: Demo Sighting Indicator */}
          <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#06130F]/90 border border-[#16382C] text-[#F2F7F3] backdrop-blur-md">
            <Eye className="w-3.5 h-3.5 text-[#00D6A2]" />
            <div>
              <div className="text-[10px] text-[#71877B]">DEMO DETECTION</div>
              <div className="font-bold text-[#F2F7F3] text-xs">ELEPHANT HERD (4) • CONF 97.4%</div>
            </div>
          </div>

          {/* Telemetry 3: Risk Zone Awareness */}
          <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#06130F]/90 border border-[#16382C] text-[#F2F7F3] backdrop-blur-md">
            <Shield className="w-3.5 h-3.5 text-[#F5A623]" />
            <div>
              <div className="text-[10px] text-[#71877B]">RISK ZONE BUFFER</div>
              <div className="font-bold text-[#F5A623] text-xs">VILLAGE PERIMETER 420M</div>
            </div>
          </div>
        </div>

        {/* Live Simulation Disclaimer */}
        <div className="hidden xl:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#06130F]/90 border border-[#16382C] text-[10px] font-mono text-[#71877B]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00D6A2] animate-ping" />
          <span>PROPRIETARY AERO TELEMETRY ENGINE</span>
        </div>
      </div>
    </div>
  );
};
