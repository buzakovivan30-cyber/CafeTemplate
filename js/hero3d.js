window.addEventListener('error', e => console.error('HERO 3D ERROR:', e.message));
console.log('HERO 3D MODULE STARTED');





const THREE_URL = String.fromCharCode(104,116,116,112,115,58,47,47) +
  "cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const ENV_URL = String.fromCharCode(104,116,116,112,115,58,47,47) +
  "cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js";

let THREE;
let RoomEnvironment;

try {
  THREE = await import(THREE_URL);
  console.log('THREE.JS LOADED');
  const environmentModule = await import(ENV_URL);
  RoomEnvironment = environmentModule.RoomEnvironment;
  console.log('3D INITIALIZING');
} catch (error) {
  console.error('3D ERROR:', error.message);
  
  console.error('THREE LOAD ERROR:', error);
  throw error;
}

const hero = document.querySelector('.hero');
console.log('HERO FOUND:', !!hero);
console.log('WEBGL AVAILABLE:', (() => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
})());

if (hero) {
  const image = hero.querySelector('.hero-image');
  if (image) image.style.display = 'none';

  const canvas = document.createElement('canvas');
  canvas.id = 'hero3d-canvas';
  canvas.setAttribute('aria-label', 'Интерактивная 3D-модель стеклянной чашки кофе');
  hero.prepend(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x21150f);

  const isMobileViewport = () => window.matchMedia('(max-width: 650px)').matches;

  const camera = new THREE.PerspectiveCamera(
    isMobileViewport() ? 42 : 38,
    hero.clientWidth / Math.max(hero.clientHeight, 1),
    0.1,
    100
  );

  function applyResponsiveCamera() {
    if (isMobileViewport()) {
      camera.fov = 42;
      camera.position.set(1.38, 2.05, 10.5);
      camera.lookAt(1.38, 0.95, 0);
    } else {
      camera.fov = 38;
      camera.position.set(0.55, 2.05, 8.5);
      camera.lookAt(0.55, 0.95, 0);
    }
    camera.aspect = hero.clientWidth / Math.max(hero.clientHeight, 1);
    camera.updateProjectionMatrix();
  }

  applyResponsiveCamera();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setSize(hero.clientWidth, hero.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  scene.environment = pmrem.fromScene(environment).texture;
  environment.dispose();
  pmrem.dispose();

  // Cinematic lighting
  scene.add(new THREE.AmbientLight(0xffd9b5, 0.65));

  function areaLight(color, intensity, position, size) {
    const light = new THREE.PointLight(color, intensity, 20, 2);
    light.position.set(...position);
    scene.add(light);
    return light;
  }

  areaLight(0xffbd83, 95, [-3, 4, 3]);
  areaLight(0xffffff, 75, [3, 3, 1]);
  areaLight(0xc87942, 110, [0, 2, -3]);

  const cup = new THREE.Group();
  cup.scale.setScalar(0.94);
  cup.position.x = 2.18;
  scene.add(cup);

  // Crystal glass: smooth outer wall, rounded rim and inner wall
  const profile = [
    new THREE.Vector2(0.39, 0.065),
    new THREE.Vector2(0.43, 0.065),
    new THREE.Vector2(0.47, 0.085),
    new THREE.Vector2(0.51, 0.125),
    new THREE.Vector2(0.55, 0.19),
    new THREE.Vector2(0.585, 0.30),
    new THREE.Vector2(0.615, 0.48),
    new THREE.Vector2(0.642, 0.70),
    new THREE.Vector2(0.663, 0.94),
    new THREE.Vector2(0.678, 1.17),
    new THREE.Vector2(0.690, 1.36),
    new THREE.Vector2(0.700, 1.46),
    new THREE.Vector2(0.696, 1.505),
    new THREE.Vector2(0.680, 1.525),
    new THREE.Vector2(0.654, 1.525),
    new THREE.Vector2(0.637, 1.505),
    new THREE.Vector2(0.635, 1.475),
    new THREE.Vector2(0.625, 1.36),
    new THREE.Vector2(0.613, 1.18),
    new THREE.Vector2(0.598, 0.96),
    new THREE.Vector2(0.575, 0.72),
    new THREE.Vector2(0.548, 0.49),
    new THREE.Vector2(0.520, 0.31),
    new THREE.Vector2(0.485, 0.22),
    new THREE.Vector2(0.445, 0.17),
    new THREE.Vector2(0.395, 0.16)
  ];

  const glassGeometry = new THREE.LatheGeometry(profile, 160);
  glassGeometry.computeVertexNormals();

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.035,
    transmission: 1,
    thickness: 0.12,
    ior: 1.5,
    transparent: false,
    opacity: 1,
    side: THREE.FrontSide,
    envMapIntensity: 1.35,
    clearcoat: 1,
    clearcoatRoughness: 0.025,
    attenuationColor: 0xf5f8ff,
    attenuationDistance: 10.0
  });

  const glass = new THREE.Mesh(glassGeometry, glassMaterial);
  cup.add(glass);

  // Thick glass base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 0.085, 96),
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f6ff,
      metalness: 0,
      roughness: 0.035,
      transmission: 0.92,
      thickness: 0.42,
      ior: 1.52,
      envMapIntensity: 1.25,
      clearcoat: 1,
      clearcoatRoughness: 0.025,
      attenuationColor: 0xeaf3ff,
      attenuationDistance: 3.5
    })
  );
  base.position.y = 0.12;
  cup.add(base);

  // Glass handle
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.065, 24, 96, Math.PI * 2),
    glassMaterial
  );
  handle.position.set(0.72, 0.88, 0);
  handle.scale.set(1, 1.12, 0.85);
  cup.add(handle);


  // Deep espresso body
  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.595, 0.55, 0.32, 128, 1, false),
    new THREE.MeshPhysicalMaterial({
      color: 0x160802,
      roughness: 0.19,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12
    })
  );
  coffee.position.y = 1.225;
  cup.add(coffee);

  // Procedural crema texture
  const cremaCanvas = document.createElement('canvas');
  cremaCanvas.width = 512;
  cremaCanvas.height = 512;

  const ctx = cremaCanvas.getContext('2d');

  const cremaGradient = ctx.createRadialGradient(
    245, 220, 12,
    256, 256, 290
  );

  cremaGradient.addColorStop(0, '#e8bd7d');
  cremaGradient.addColorStop(0.35, '#c88a4b');
  cremaGradient.addColorStop(0.72, '#a96330');
  cremaGradient.addColorStop(1, '#713719');

  ctx.fillStyle = cremaGradient;
  ctx.fillRect(0, 0, 512, 512);

  // Natural caramel crema swirls
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.399;
    const radius = 35 + (i % 5) * 35;
    const x = 256 + Math.cos(angle) * radius;
    const y = 256 + Math.sin(angle) * radius;

    const gradient = ctx.createRadialGradient(x, y, 1, x, y, 55);
    gradient.addColorStop(0, 'rgba(255,224,166,0.32)');
    gradient.addColorStop(1, 'rgba(255,224,166,0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, 55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine crema bubbles and pores
  for (let i = 0; i < 650; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * 245;
    const x = 256 + Math.cos(angle) * radius;
    const y = 256 + Math.sin(angle) * radius;
    const size = 0.5 + Math.random() * 2.2;

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = Math.random() > 0.5
      ? 'rgba(255,229,184,0.28)'
      : 'rgba(76,35,15,0.17)';
    ctx.fill();
  }

  const cremaTexture = new THREE.CanvasTexture(cremaCanvas);
  cremaTexture.colorSpace = THREE.SRGBColorSpace;
  cremaTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const crema = new THREE.Mesh(
    new THREE.CircleGeometry(0.585, 128),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: cremaTexture,
      roughness: 0.24,
      metalness: 0,
      clearcoat: 0.65,
      clearcoatRoughness: 0.12
    })
  );

  crema.rotation.x = -Math.PI / 2;
  crema.position.y = 1.389;
  cup.add(crema);

  // Subtle crema surface bubbles
  const bubbleCount = 42;
  const bubbleGeometry = new THREE.SphereGeometry(0.006, 8, 8);
  const bubbleMaterial = new THREE.MeshBasicMaterial({
    color: 0xffdba8,
    transparent: true,
    opacity: 0.48
  });

  const bubbles = new THREE.InstancedMesh(
    bubbleGeometry,
    bubbleMaterial,
    bubbleCount
  );

  const bubbleDummy = new THREE.Object3D();

  for (let i = 0; i < bubbleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * 0.53;

    bubbleDummy.position.set(
      Math.cos(angle) * radius,
      1.397,
      Math.sin(angle) * radius
    );

    const scale = 0.5 + Math.random() * 1.2;
    bubbleDummy.scale.setScalar(scale);
    bubbleDummy.updateMatrix();
    bubbles.setMatrixAt(i, bubbleDummy.matrix);
  }

  cup.add(bubbles);

  // Subtle reflections following the front surface of the glass
  const reflectionCurves = [
    [
      [-0.43, 0.28, 0.42],
      [-0.48, 0.58, 0.43],
      [-0.51, 0.92, 0.43],
      [-0.49, 1.24, 0.45],
      [-0.45, 1.43, 0.47]
    ],
    [
      [0.48, 0.42, 0.37],
      [0.51, 0.70, 0.39],
      [0.50, 0.98, 0.42],
      [0.46, 1.25, 0.45]
    ]
  ];

  reflectionCurves.forEach((path, i) => {
    const curve = new THREE.CatmullRomCurve3(
      path.map(point => new THREE.Vector3(...point))
    );

    const material = new THREE.MeshBasicMaterial({
      color: 0xfff8ef,
      transparent: true,
      opacity: i === 0 ? 0.20 : 0.11,
      depthWrite: false,
      toneMapped: false
    });

    const reflection = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, i === 0 ? 0.009 : 0.006, 6, false),
      material
    );

    cup.add(reflection);
  });

  // Crystal rim highlight — subtle front arc
  const rimPoints = [];
  for (let i = 0; i <= 48; i++) {
    const angle = Math.PI * 0.12 + (Math.PI * 0.76 * i / 48);
    rimPoints.push(new THREE.Vector3(
      Math.cos(angle) * 0.675,
      1.535,
      Math.sin(angle) * 0.675
    ));
  }

  const rimCurve = new THREE.CatmullRomCurve3(rimPoints);
  const rimHighlight = new THREE.Mesh(
    new THREE.TubeGeometry(rimCurve, 64, 0.006, 6, false),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      toneMapped: false
    })
  );
  cup.add(rimHighlight);

  // Fine side reflections on the crystal wall
  const sideHighlightPaths = [
    [
      [-0.57, 0.30, 0.30],
      [-0.61, 0.58, 0.29],
      [-0.64, 0.91, 0.24],
      [-0.65, 1.20, 0.18],
      [-0.64, 1.40, 0.13]
    ],
    [
      [0.59, 0.38, 0.31],
      [0.63, 0.66, 0.25],
      [0.65, 0.94, 0.19],
      [0.64, 1.20, 0.14]
    ]
  ];

  sideHighlightPaths.forEach((path, i) => {
    const curve = new THREE.CatmullRomCurve3(
      path.map(point => new THREE.Vector3(...point))
    );

    const highlight = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 48, 0.0045, 6, false),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: i === 0 ? 0.13 : 0.09,
        depthWrite: false,
        toneMapped: false
      })
    );

    cup.add(highlight);
  });

  // Delicate highlight following the glass handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.78, 1.17, 0.055),
    new THREE.Vector3(0.94, 1.12, 0.055),
    new THREE.Vector3(1.035, 0.98, 0.055),
    new THREE.Vector3(1.045, 0.78, 0.055),
    new THREE.Vector3(0.96, 0.62, 0.055),
    new THREE.Vector3(0.79, 0.59, 0.055)
  ]);

  const handleHighlight = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 64, 0.005, 6, false),
    new THREE.MeshBasicMaterial({
      color: 0xfff8ef,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      toneMapped: false
    })
  );
  cup.add(handleHighlight);

  // Dynamic glass highlight controller
  const glassHighlightMaterials = [];

  cup.traverse(object => {
    if (
      object.isMesh &&
      object.material &&
      object.material.transparent &&
      object.material.toneMapped === false
    ) {
      object.material.userData.baseOpacity = object.material.opacity;
      glassHighlightMaterials.push(object.material);
    }
  });

  // Ground and soft shadow
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(4, 96),
    new THREE.MeshStandardMaterial({
      color: 0x21150f,
      roughness: 0.8
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.visible = false;
  scene.add(ground);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.35, 64),
    new THREE.MeshBasicMaterial({
      color: 0x080504,
      transparent: true,
      opacity: 0.42
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.85, 0.38, 1);
  shadow.position.set(2.00, -0.025, 0);
  scene.add(shadow);


  // Organic cinematic steam
  const steamWisps = [];

  const steamPaths = [
    [
      [-0.20, 1.53, 0.02],
      [-0.29, 1.86, 0.04],
      [-0.12, 2.18, 0.02],
      [-0.22, 2.53, 0.01],
      [-0.05, 2.91, 0]
    ],
    [
      [0.02, 1.54, 0.03],
      [0.13, 1.88, 0.01],
      [0.00, 2.22, 0.03],
      [0.19, 2.57, 0.02],
      [0.10, 2.98, 0]
    ],
    [
      [0.20, 1.53, 0.01],
      [0.30, 1.82, 0.02],
      [0.18, 2.12, 0.01],
      [0.34, 2.43, 0],
      [0.25, 2.76, 0]
    ],
    [
      [-0.04, 1.55, -0.02],
      [-0.13, 1.78, -0.03],
      [-0.02, 2.03, -0.02],
      [-0.16, 2.30, -0.01],
      [-0.08, 2.54, 0]
    ]
  ];

  steamPaths.forEach((path, i) => {
    const points = path.map(
      point => new THREE.Vector3(point[0], point[1], point[2])
    );

    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(
      curve,
      72,
      0.008 + i * 0.0015,
      6,
      false
    );

    const material = new THREE.MeshBasicMaterial({
      color: 0xf8e9dc,
      transparent: true,
      opacity: 0.16 - i * 0.018,
      depthWrite: false,
      blending: THREE.NormalBlending,
      toneMapped: false
    });

    const wisp = new THREE.Mesh(geometry, material);
    cup.add(wisp);
    steamWisps.push(wisp);
  });

  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  function movePointer(event) {
    const rect = hero.getBoundingClientRect();
    target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.8;
    target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3;
  }

  hero.addEventListener('pointermove', movePointer, { passive: true });

  let animationId;
  const clock = new THREE.Clock();

  function animate() {
    animationId = requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    pointer.x += (target.x - pointer.x) * 0.025;
    pointer.y += (target.y - pointer.y) * 0.025;

    cup.rotation.y = Math.sin(time * 0.3) * 0.16 + pointer.x;
    cup.rotation.x = pointer.y;
    cup.position.y = 0.12 + Math.sin(time * 0.8) * 0.045;

    const reflectionStrength = Math.min(
      1.3,
      0.78 +
      Math.abs(Math.sin(cup.rotation.y)) * 0.42 +
      Math.abs(cup.rotation.x) * 0.35
    );

    glassHighlightMaterials.forEach(material => {
      material.opacity =
        material.userData.baseOpacity * reflectionStrength;
    });

    steamWisps.forEach((wisp, i) => {
      wisp.rotation.z = Math.sin(time * 0.42 + i * 1.8) * 0.035;
      wisp.position.x = Math.sin(time * 0.55 + i * 1.6) * 0.035;
      wisp.position.y = Math.sin(time * 0.7 + i) * 0.025;
    });

    renderer.render(scene, camera);
  }

  animate();

  function resize() {
    const width = Math.max(hero.clientWidth, 1);
    const height = Math.max(hero.clientHeight, 1);

    applyResponsiveCamera();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.35 : 1.7));
    renderer.setSize(width, height);
  }

  window.addEventListener('resize', resize);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      clock.start();
      animate();
    }
  });
}
