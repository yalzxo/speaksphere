import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AudienceReactionState, EnvironmentId, AudienceSizeCount } from '../../types';

interface AudienceCanvasProps {
  environment: EnvironmentId;
  audienceSize: AudienceSizeCount;
  reactionState: AudienceReactionState;
  isSpeechActive: boolean;
}

export const AudienceCanvas: React.FC<AudienceCanvasProps> = ({
  environment,
  audienceSize,
  reactionState,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const avatarsGroupRef = useRef<THREE.Group | null>(null);

  const reactionStateRef = useRef<AudienceReactionState>(reactionState);
  reactionStateRef.current = reactionState;

  useEffect(() => {
    if (!mountRef.current) return;
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene setup with realistic ambient background
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Warm realistic interior lighting environment background
    const bgHex = '#0F172A'; // Dark slate room back-wall
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.015);

    // 2. Camera (Presenter Perspective Looking at Audience)
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 2.0, 0);
    camera.lookAt(0, 1.3, -8);
    cameraRef.current = camera;

    // 3. WebGL Renderer with Realistic Shadows
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Realistic Indoor Lighting (3000K warm incandescent ceiling lights & soft ambient fill)
    const ambientLight = new THREE.AmbientLight(0xfff7ed, 0.65); // Warm ambient light
    scene.add(ambientLight);

    const overheadLight = new THREE.DirectionalLight(0xffedd5, 1.2); // Warm ceiling spotlight
    overheadLight.position.set(0, 7, -4);
    overheadLight.castShadow = true;
    overheadLight.shadow.mapSize.width = 1024;
    overheadLight.shadow.mapSize.height = 1024;
    scene.add(overheadLight);

    const sideFillLight = new THREE.DirectionalLight(0xe2e8f0, 0.4); // Cool window fill
    sideFillLight.position.set(-8, 5, -2);
    scene.add(sideFillLight);

    // 5. Create Realistic Room Environment Geometry (Wood Floor, Plaster Walls, Conference Tables)
    createRealisticVenue(scene, environment);

    // 6. Generate Realistic Human Audience
    const avatarsGroup = new THREE.Group();
    scene.add(avatarsGroup);
    avatarsGroupRef.current = avatarsGroup;

    generateRealisticHumanAudience(avatarsGroup, audienceSize);

    // 7. Render Loop with Independent, Asynchronous Human Micro-Movements
    let clock = new THREE.Clock();
    let animFrameId: number;

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();

      if (avatarsGroupRef.current) {
        avatarsGroupRef.current.children.forEach((avatar, idx) => {
          const head = avatar.getObjectByName('head');
          const torso = avatar.getObjectByName('torso');
          const armL = avatar.getObjectByName('armL');
          const armR = avatar.getObjectByName('armR');
          const notepad = avatar.getObjectByName('notepad');
          const phone = avatar.getObjectByName('phone');

          const userData = (avatar as any).userData || {};
          const phaseOffset = userData.phaseOffset || (idx * 0.47);
          const personalitySeed = userData.personalitySeed || (idx % 5);
          const currentReact = reactionStateRef.current;

          // Realistic micro-movements: Independent breathing & subtle head shifts
          const breathY = Math.sin(elapsedTime * (1.2 + personalitySeed * 0.1) + phaseOffset) * 0.008;
          const idleHeadX = Math.sin(elapsedTime * (0.4 + personalitySeed * 0.05) + phaseOffset) * 0.025;
          const idleHeadY = Math.cos(elapsedTime * (0.3 + personalitySeed * 0.05) + phaseOffset) * 0.03;

          // Only a subset (2-3 members) react strongly at any given moment (Realistic Reaction Rule)
          const isPrimaryReactor = (idx % 4) === 0 || (idx % 7) === 0;

          if (head) {
            head.position.y = (userData.baseHeadY || 1.48) + breathY;

            if (currentReact === 'engaged_nodding' && isPrimaryReactor) {
              // Staggered subtle nodding
              head.rotation.x = Math.sin(elapsedTime * (2.8 + personalitySeed * 0.2) + phaseOffset) * 0.08;
              head.rotation.y = idleHeadY * 0.5;
            } else if (currentReact === 'leaning_forward' && isPrimaryReactor) {
              head.rotation.x = 0.08 + Math.sin(elapsedTime * 1.0 + phaseOffset) * 0.02;
            } else if (currentReact === 'taking_notes' && (idx % 3 === 0)) {
              head.rotation.x = 0.28 + Math.sin(elapsedTime * 2.5 + phaseOffset) * 0.04;
              head.rotation.y = -0.05;
            } else if (currentReact === 'phone_checking' && (idx % 5 === 0)) {
              head.rotation.x = 0.42; // Looking down at phone
            } else if (currentReact === 'whispering' && (idx % 2 === 0)) {
              head.rotation.y = (idx % 4 === 0 ? 0.35 : -0.35) + Math.sin(elapsedTime * 1.5 + phaseOffset) * 0.04;
            } else {
              head.rotation.x = idleHeadX;
              head.rotation.y = idleHeadY;
              head.rotation.z = 0;
            }
          }

          if (torso) {
            torso.position.y = (userData.baseTorsoY || 0.96) + breathY * 0.5;
            if (currentReact === 'leaning_forward' && isPrimaryReactor) {
              torso.rotation.x = 0.12 + Math.sin(elapsedTime * 0.6 + phaseOffset) * 0.01;
            } else {
              torso.rotation.x = Math.sin(elapsedTime * 0.3 + phaseOffset) * 0.01;
            }
          }

          if (armL && armR) {
            if (currentReact === 'applauding') {
              armL.rotation.x = -1.1 + Math.sin(elapsedTime * (7 + personalitySeed) + phaseOffset) * 0.18;
              armR.rotation.x = -1.1 + Math.cos(elapsedTime * (7 + personalitySeed) + phaseOffset) * 0.18;
            } else if (currentReact === 'taking_notes' && (idx % 3 === 0)) {
              armL.rotation.x = -0.5;
              armR.rotation.x = -0.6 + Math.sin(elapsedTime * 4 + phaseOffset) * 0.08;
            } else {
              armL.rotation.x = 0;
              armR.rotation.x = 0;
            }
          }

          if (notepad) notepad.visible = currentReact === 'taking_notes' && (idx % 3 === 0);
          if (phone) phone.visible = currentReact === 'phone_checking' && (idx % 5 === 0);
        });
      }

      // Very subtle camera micro-movement (Simulating a natural human presenter looking around)
      if (cameraRef.current) {
        cameraRef.current.position.x = Math.sin(elapsedTime * 0.15) * 0.08;
        cameraRef.current.position.y = 2.0 + Math.cos(elapsedTime * 0.2) * 0.03;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      animFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animFrameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, [environment, audienceSize]);

  return (
    <div className="relative w-full h-full min-h-[440px] rounded-2xl overflow-hidden bg-[#0F172A] shadow-inner">
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

// Helper: Build realistic indoor venue room
function createRealisticVenue(scene: THREE.Scene, env: EnvironmentId) {
  // Wood / Carpet Floor
  const floorGeo = new THREE.PlaneGeometry(32, 32);
  const floorMat = new THREE.MeshStandardMaterial({
    color: env === 'boardroom' || env === 'interview_room' ? 0x27272a : 0x1e293b,
    roughness: 0.6,
    metalness: 0.1,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Audience Seating Tiers (Realistic conference or lecture hall steps)
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const rowDepth = -3.2 - r * 2.3;
    const height = (r + 1) * 0.42;
    const tierGeo = new THREE.BoxGeometry(22 + r * 2, 0.4, 2.1);
    const tierMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const tier = new THREE.Mesh(tierGeo, tierMat);
    tier.position.set(0, height / 2, rowDepth);
    tier.receiveShadow = true;
    scene.add(tier);
  }

  // Room Back Wall (Realistic paint texture)
  const wallGeo = new THREE.PlaneGeometry(36, 18);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.9,
  });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.set(0, 9, -20);
  scene.add(wall);
}

// Helper: Generate realistic human avatars with diverse characteristics
function generateRealisticHumanAudience(group: THREE.Group, count: AudienceSizeCount) {
  const displayCount = Math.min(count, 45);

  // Natural human skin tones (Fitzpatrick scale representation)
  const skinTones = [
    0xf8fafc, // Fair Caucasian
    0xfde68a, // Warm Asian / Olive
    0xf59e0b, // Warm Tan / Hispanic
    0xd97706, // Deep Olive
    0x92400e, // Rich Brown / South Asian
    0x78350f, // Deep Brown / African
    0x451a03, // Dark Ebony
  ];

  // Natural clothing colors (suits, sweaters, casual professional shirts)
  const clothingColors = [
    0x1e293b, // Slate Navy Blazer
    0x334155, // Charcoal Suit
    0x475569, // Medium Slate Sweater
    0x2563eb, // Oxford Blue Shirt
    0x047857, // Forest Green Sweater
    0xb91c1c, // Burgundy Cardigan
    0x431407, // Brown Leather Jacket
    0x52525b, // Zinc Gray Jacket
  ];

  // Natural hair tones
  const hairColors = [
    0x0f172a, // Black
    0x451a03, // Dark Brown
    0x78350f, // Medium Brown
    0xd97706, // Chestnut / Auburn
    0xca8a04, // Blonde
    0x94a3b8, // Silver / Gray
  ];

  const rows = 4;
  const avatarsPerRow = Math.ceil(displayCount / rows);

  let avatarIndex = 0;
  for (let r = 0; r < rows; r++) {
    const zPos = -3.5 - r * 2.3;
    const yPos = (r + 1) * 0.42;
    const xSpacing = 1.65;

    for (let c = 0; c < avatarsPerRow; c++) {
      if (avatarIndex >= displayCount) break;

      const xPos = (c - avatarsPerRow / 2 + 0.5) * xSpacing;
      const isFemale = avatarIndex % 2 === 1;

      const avatarGroup = new THREE.Group();
      avatarGroup.position.set(xPos, yPos, zPos);
      (avatarGroup as any).userData = {
        phaseOffset: avatarIndex * 0.47,
        personalitySeed: avatarIndex % 5,
        baseHeadY: 1.48,
        baseTorsoY: 0.96,
      };

      // 1. Realistic Chair Structure (Executive Conference Seat)
      const chairBaseGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
      const chairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
      const chair = new THREE.Mesh(chairBaseGeo, chairMat);
      chair.position.set(0, 0.35, 0);
      avatarGroup.add(chair);

      // 2. Realistic Human Torso (Shirt / Suit / Sweater)
      const clothColor = clothingColors[avatarIndex % clothingColors.length];
      const torsoWidthTop = isFemale ? 0.25 : 0.30;
      const torsoWidthBottom = isFemale ? 0.24 : 0.27;
      const torsoGeo = new THREE.CylinderGeometry(torsoWidthTop, torsoWidthBottom, 0.72, 16);
      const torsoMat = new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.7, metalness: 0.05 });
      const torso = new THREE.Mesh(torsoGeo, torsoMat);
      torso.name = 'torso';
      torso.position.set(0, 0.96, 0);
      torso.castShadow = true;
      avatarGroup.add(torso);

      // 3. Human Head & Facial Skin Texture
      const skinColor = skinTones[avatarIndex % skinTones.length];
      const headRadius = isFemale ? 0.18 : 0.20;
      const headGeo = new THREE.SphereGeometry(headRadius, 24, 24);
      const headMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 });
      const head = new THREE.Mesh(headGeo, headMat);
      head.name = 'head';
      head.position.set(0, 1.48, 0);
      head.castShadow = true;
      avatarGroup.add(head);

      // 4. Natural Hair Style
      const hairColor = hairColors[avatarIndex % hairColors.length];
      const hairGeo = isFemale
        ? new THREE.ConeGeometry(0.21, 0.36, 16)
        : new THREE.SphereGeometry(0.21, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9 });
      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.name = 'hair';
      hair.position.set(0, isFemale ? 1.58 : 1.51, 0);
      avatarGroup.add(hair);

      // 5. Left & Right Arms
      const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.52, 12);
      const armMat = new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.7 });

      const armL = new THREE.Mesh(armGeo, armMat);
      armL.name = 'armL';
      armL.position.set(-0.33, 0.96, 0);
      avatarGroup.add(armL);

      const armR = new THREE.Mesh(armGeo, armMat);
      armR.name = 'armR';
      armR.position.set(0.33, 0.96, 0);
      avatarGroup.add(armR);

      // 6. Realistic Accessories (Notepad, Pen, Phone)
      const notepadGeo = new THREE.BoxGeometry(0.24, 0.02, 0.3);
      const notepadMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
      const notepad = new THREE.Mesh(notepadGeo, notepadMat);
      notepad.name = 'notepad';
      notepad.position.set(0, 0.72, 0.28);
      notepad.visible = false;
      avatarGroup.add(notepad);

      const phoneGeo = new THREE.BoxGeometry(0.1, 0.18, 0.015);
      const phoneMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.2 });
      const phone = new THREE.Mesh(phoneGeo, phoneMat);
      phone.name = 'phone';
      phone.position.set(0, 0.8, 0.26);
      phone.visible = false;
      avatarGroup.add(phone);

      avatarGroup.lookAt(0, 1.8, 0);
      group.add(avatarGroup);
      avatarIndex++;
    }
  }
}
