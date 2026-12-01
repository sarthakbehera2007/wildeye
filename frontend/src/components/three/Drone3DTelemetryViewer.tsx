import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Plane, Compass, ArrowUp, RefreshCw, Layers } from 'lucide-react';

interface Drone3DTelemetryViewerProps {
  droneIdentifier?: string;
  altitudeM?: number;
  speedMps?: number;
  headingDeg?: number;
  batteryPct?: number;
  status?: string;
  className?: string;
}

export const Drone3DTelemetryViewer: React.FC<Drone3DTelemetryViewerProps> = ({
  droneIdentifier = 'DRONE-01',
  altitudeM = 45,
  speedMps = 12.4,
  headingDeg = 42,
  batteryPct = 88,
  status = 'active',
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [pitch, setPitch] = useState(2.4);
  const [roll, setRoll] = useState(-1.8);
  const [isRotating, setIsRotating] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Three.js Scene Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07110f); // Midnight

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 5.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lights
    const ambLight = new THREE.AmbientLight(0x0b241c, 2.5);
    scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0xf4f7f2, 2.5);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const emeraldGlow = new THREE.PointLight(0x00d6a0, 3, 15);
    emeraldGlow.position.set(0, -1, 1);
    scene.add(emeraldGlow);

    // 3D Drone Model Assembly
    const drone = new THREE.Group();

    // Central Carbon Body
    const bodyGeo = new THREE.BoxGeometry(1.4, 0.4, 1.8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x091814,
      metalness: 0.85,
      roughness: 0.25,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    drone.add(body);

    // Top Aerodynamic Shell
    const shellGeo = new THREE.CylinderGeometry(0.4, 0.7, 0.25, 6);
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0x00d6a0,
      metalness: 0.7,
      roughness: 0.2,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.position.y = 0.26;
    drone.add(shell);

    // Camera Sensor Dome
    const camGeo = new THREE.SphereGeometry(0.32, 16, 16);
    const camMat = new THREE.MeshStandardMaterial({ color: 0x050e0c, metalness: 0.95 });
    const cam = new THREE.Mesh(camGeo, camMat);
    cam.position.set(0, -0.22, 0.7);
    drone.add(cam);

    // Gimbal Lens Ring
    const ringGeo = new THREE.TorusGeometry(0.16, 0.03, 8, 20);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc4f36b });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, -0.22, 0.95);
    drone.add(ring);

    // Motor Arms
    const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x183c30, metalness: 0.7 });

    const arm1 = new THREE.Mesh(armGeo, armMat);
    arm1.rotation.z = Math.PI / 4;
    arm1.rotation.y = Math.PI / 4;
    drone.add(arm1);

    const arm2 = new THREE.Mesh(armGeo, armMat);
    arm2.rotation.z = -Math.PI / 4;
    arm2.rotation.y = -Math.PI / 4;
    drone.add(arm2);

    // 4 Rotors
    const motorGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.22, 12);
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x07110f });
    const bladeGeo = new THREE.BoxGeometry(1.2, 0.015, 0.12);
    const bladeMat = new THREE.MeshBasicMaterial({ color: 0x9bafa7, transparent: true, opacity: 0.75 });

    const rotors: THREE.Mesh[] = [];
    const offsets = [
      [1.1, 0.2, 1.1],
      [-1.1, 0.2, 1.1],
      [1.1, 0.2, -1.1],
      [-1.1, 0.2, -1.1],
    ];

    offsets.forEach(([ox, oy, oz], i) => {
      const motor = new THREE.Mesh(motorGeo, motorMat);
      motor.position.set(ox, oy, oz);
      drone.add(motor);

      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set(ox, oy + 0.12, oz);
      drone.add(blade);
      rotors.push(blade);

      // LED position light
      const ledGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const ledMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00d6a0 : 0xff5c63 });
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(ox, oy - 0.1, oz);
      drone.add(led);
    });

    // Pitch / Roll Reference Rings
    const refRingGeo = new THREE.RingGeometry(2.4, 2.45, 48);
    const refRingMat = new THREE.MeshBasicMaterial({
      color: 0x183c30,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.4,
    });
    const refRing = new THREE.Mesh(refRingGeo, refRingMat);
    refRing.rotation.x = Math.PI / 2;
    drone.add(refRing);

    scene.add(drone);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Spin rotors
      rotors.forEach((r, idx) => {
        r.rotation.y += (idx % 2 === 0 ? 1 : -1) * 0.45;
      });

      // Subtle dynamic attitude oscillation
      if (isRotating) {
        drone.rotation.y += delta * 0.5;
        drone.rotation.x = Math.sin(elapsed * 1.5) * 0.08 + (pitch * Math.PI) / 180;
        drone.rotation.z = Math.cos(elapsed * 1.8) * 0.06 + (roll * Math.PI) / 180;
      }

      renderer.render(scene, camera);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      bodyGeo.dispose();
      bodyMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      camGeo.dispose();
      camMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      armGeo.dispose();
      armMat.dispose();
      motorGeo.dispose();
      motorMat.dispose();
      bladeGeo.dispose();
      bladeMat.dispose();
      refRingGeo.dispose();
      refRingMat.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pitch, roll, isRotating]);

  return (
    <div className={`command-card p-4 flex flex-col space-y-3 relative overflow-hidden ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#183C30]">
        <div className="flex items-center space-x-2">
          <Plane className="w-4 h-4 text-[#00D6A0]" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F4F7F2]">
            3D UAV Attitude & Telemetry
          </h3>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00D6A0]/15 text-[#00D6A0] font-mono border border-[#00D6A0]/30">
            {droneIdentifier}
          </span>
        </div>

        <button
          onClick={() => setIsRotating(!isRotating)}
          title="Toggle rotation"
          className="p-1 rounded bg-[#07110F] hover:bg-[#183C30] text-[#9BAFA7] hover:text-[#00D6A0] transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'text-[#00D6A0]' : ''}`} />
        </button>
      </div>

      {/* 3D Canvas Box */}
      <div className="relative w-full h-48 sm:h-56 rounded-lg bg-[#07110F] border border-[#183C30] overflow-hidden">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* HUD Pitch/Roll Overlay */}
        <div className="absolute top-2 left-2 z-10 flex flex-col space-y-1 font-mono text-[9px] text-[#9BAFA7] bg-[#07110F]/80 p-1.5 rounded border border-[#183C30]/60 backdrop-blur-sm">
          <div>PITCH: <span className="text-[#00D6A0]">+{pitch.toFixed(1)}°</span></div>
          <div>ROLL: <span className="text-[#00D6A0]">{roll.toFixed(1)}°</span></div>
          <div>HDG: <span className="text-[#C4F36B]">{headingDeg}°</span></div>
        </div>

        <div className="absolute bottom-2 right-2 z-10 font-mono text-[9px] text-[#9BAFA7] bg-[#07110F]/80 px-2 py-1 rounded border border-[#183C30]/60 backdrop-blur-sm">
          <span>ALT: <span className="text-[#00D6A0] font-bold">{altitudeM}M</span></span>
          <span className="mx-1.5 text-slate-600">|</span>
          <span>SPD: <span className="text-[#00D6A0] font-bold">{speedMps} M/S</span></span>
        </div>
      </div>

      {/* Telemetry Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs pt-1">
        <div className="p-2 rounded bg-[#07110F]/60 border border-[#183C30]">
          <span className="text-[10px] text-[#9BAFA7] block">Gimbal Tilt</span>
          <span className="text-[#00D6A0] font-bold">-45.0°</span>
        </div>
        <div className="p-2 rounded bg-[#07110F]/60 border border-[#183C30]">
          <span className="text-[10px] text-[#9BAFA7] block">Battery</span>
          <span className="text-[#C4F36B] font-bold">{batteryPct}%</span>
        </div>
        <div className="p-2 rounded bg-[#07110F]/60 border border-[#183C30]">
          <span className="text-[10px] text-[#9BAFA7] block">RF Link</span>
          <span className="text-[#00D6A0] font-bold">98% OPT</span>
        </div>
      </div>
    </div>
  );
};
