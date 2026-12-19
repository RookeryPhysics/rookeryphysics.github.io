let scene,
  camera,
  renderer,
  settingsMiniatureSceneSuper,
  settingsMiniatureCameraSuper,
  settingsMiniatureRendererSuper,
  settingsMiniatureSceneHyper,
  settingsMiniatureCameraHyper,
  settingsMiniatureRendererHyper,
  settingsMiniatureSceneHyper2,
  settingsMiniatureCameraHyper2,
  settingsMiniatureRendererHyper2,
  miniatureGroupSuper,
  miniatureGroupHyper,
  miniatureGroupHyper2,
  socket,
  modalScene,
  modalCamera,
  modalRenderer,
  modalCarGroup,
  raycaster = new THREE.Raycaster(),
  mouse = new THREE.Vector2(),
  otherPlayers = {},
  vehicleModalOpen = !1,
  holdTimer = null,
  isHolding = !1;
const HOLD_DURATION = 600,
  vehicleModal = document.getElementById("vehicle-modal"),
  vehicleModalClose = document.getElementById("vehicle-modal-close");
let pedModalScene,
  pedModalCamera,
  pedModalRenderer,
  pedModalPedGroup,
  pedestrianModalOpen = !1,
  tempPedColors = null;
const pedestrianModal = document.getElementById("pedestrian-modal"),
  pedestrianModalClose = document.getElementById("pedestrian-modal-close");
let isDraggingModalCar = !1,
  lastDragX = 0,
  selectedColor = 16711680;
const savedVehicleColors = localStorage.getItem("vehicleColors"),
  vehicleColors = savedVehicleColors
    ? JSON.parse(savedVehicleColors)
    : {
      supercar: { body: 16777215, spoiler: 0, windshield: 2241348 },
      hypercar: { body: 16766720, spoiler: 1118481, windshield: 2241348 },
      hypercar2: { body: 65535, spoiler: 2236962, windshield: 1122867 },
    };
(vehicleColors.supercar ||
  (vehicleColors.supercar = {
    body: 16777215,
    spoiler: 0,
    windshield: 2241348,
  }),
  vehicleColors.hypercar ||
  (vehicleColors.hypercar = {
    body: 16766720,
    spoiler: 1118481,
    windshield: 2241348,
  }),
  vehicleColors.hypercar2 ||
  (vehicleColors.hypercar2 = {
    body: 65535,
    spoiler: 2236962,
    windshield: 1122867,
  }),
  vehicleColors.supercar.windshield ||
  (vehicleColors.supercar.windshield = 2241348),
  vehicleColors.hypercar.windshield ||
  (vehicleColors.hypercar.windshield = 2241348),
  vehicleColors.hypercar2.windshield ||
  (vehicleColors.hypercar2.windshield = 1122867));
const savedPedColors = localStorage.getItem("pedestrianColors"),
  defaultPedestrianColors = savedPedColors
    ? JSON.parse(savedPedColors)
    : { shirt: 1118481, pants: 1118481, skin: 16764074, robe: 0, hat: 5592405 },
  paintColors = [
    16711680, 16744192, 16776960, 8388352, 65280, 65407, 65535, 32767, 255,
    8323327, 16711935, 16711807, 16777215, 13421772, 8947848, 4473924, 0,
    16716947, 139, 6266528, 4620980, 2142890, 32896, 35723,
  ],
  clothingColors = [
    16777215, 14540253, 11184810, 7829367, 3355443, 1118481, 2899536, 4876938,
    6122878, 3031123, 1976110, 5597999, 2245666, 9083483, 6697779, 8388640,
    7356948, 13808780, 10378093, 8281696, 4929586, 3944239, 16448, 4734347,
  ];
let player,
  ambientLight,
  sunLight,
  paintRaycaster = new THREE.Raycaster(),
  modalMouse = new THREE.Vector2(),
  isPaintClick = !1,
  isChatting = !1,
  initialSpawnX = 0,
  initialSpawnZ = 0,
  carType = "hypercar",
  currentCarMesh = null,
  isNightMode = !1,
  controlMode = "vehicle",
  userPedestrian = null,
  targetPos = null,
  targetCrosshair = null,
  score = 0,
  highScore = localStorage.getItem("highScore") || 0,
  bgMusic = null,
  musicPlaying = !1,
  musicInitialized = !1;
const scoreElement = document.getElementById("score-board"),
  fpsElement = document.getElementById("fps-counter"),
  allPedestrians = [],
  activeObstacles = [],
  particles = [],
  bullets = [],
  floatingTexts = [],
  particlePool = [],
  pedestrianPool = [],
  trafficPool = [],
  trafficVehicles = [],
  fallingObjects = [],
  debrisGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8),
  smokeBaseGeometry = new THREE.BoxGeometry(1, 1, 1),
  debrisMaterialCache = new Map();
let isMobile =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  ) || window.innerWidth < 768;
const PEDESTRIAN_UPDATE_INTERVAL = 1,
  TRAFFIC_UPDATE_INTERVAL = 1,
  COLLISION_CHECK_INTERVAL = 1,
  PARTICLE_UPDATE_INTERVAL = 1;
let snowSystem, snowGeo;
const snowCount = 500,
  snowRange = 320,
  materialCache = new Map(),
  buildingMaterialCache = new Map();
let dayGroundTexture,
  nightGroundTexture,
  lightSpotTexture,
  billboardTexture,
  lastChunkUpdatePos = new THREE.Vector3(99999, 99999, 99999),
  lastLightUpdatePos = new THREE.Vector3(99999, 99999, 99999);
const pedGeometries = {},
  buildingGeometries = {};
let groundGeometry,
  groundMaterial,
  roadTileGeometry,
  roadMaterial,
  lineTileGeometry,
  lineMaterial,
  lakeTileGeometry,
  lakeMaterial,
  grassGeometry,
  grassMaterial,
  poleGeometry,
  poleMaterial,
  lightBulbGeometry,
  lightBulbMaterial,
  poleBaseGeometry,
  billboardGeometry,
  billboardMaterial,
  billboardPostGeometry,
  billboardPostMaterial,
  lightSpotGeometry,
  lightSpotMaterial;
const treeGeometries = {};
let treeTrunkMaterial, treeLeavesMaterial;
const voxelScoreGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5),
  voxelScoreMaterial = new THREE.MeshBasicMaterial({ color: 16777215 }),
  CULL_DIST = 220,
  CULL_DIST_SQ = 48400,
  CHUNK_SIZE = 200,
  CHUNK_RENDER_DIST = 1,
  activeChunks = new Map(),
  ROAD_TILE_SIZE = 10,
  ROAD_WIDTH_THRESHOLD = 0.25;
let ACCELERATION = 0.15;
const FRICTION = 0.97,
  BRAKING_FRICTION = 0.9;
let MAX_SPEED = 2;
const PLAYER_BASE_Y = 0.05,
  GRAVITY = 0.02;
let isGameOver = !1,
  isAirborne = !1;
const velocity = new THREE.Vector3();
let moveInput = { x: 0, y: 0 },
  smoothedInputX = 0,
  smoothedInputY = 0;
const keysPressed = {};
let carPitch = 0,
  carRoll = 0,
  lastForwardVel = 0,
  cameraAngle = 0,
  cameraVerticalAngle = 0.5;
const CAMERA_DIST = 25;
let isManualCamera = !1,
  manualCamTimer = 0,
  moveTouchId = null,
  camTouchId = null,
  camLastPos = { x: 0, y: 0 };
const joystickRadius = 90;
let lastTapTime = 0,
  lastFireTime = 0,
  lastTargetTime = 0,
  isFiringMobile = !1,
  burstShotsRemaining = 0,
  lastTime = performance.now(),
  frameCount = 0,
  globalFrame = 0;
const stickKnob = document.getElementById("stick-knob"),
  headingArrow = document.getElementById("heading-arrow"),
  playerPointerArrow = document.getElementById("player-pointer-arrow"),
  movementZone = document.getElementById("movement-zone"),
  timeBtn = document.getElementById("time-btn"),
  musicBtn = document.getElementById("music-btn"),
  collapseBtn = document.getElementById("collapse-btn"),
  settingsBtn = document.getElementById("settings-btn"),
  settingsModal = document.getElementById("settings-modal"),
  settingsModalClose = document.getElementById("settings-modal-close"),
  shareBtn = document.getElementById("share-btn"),
  shareModal = document.getElementById("share-modal"),
  shareModalClose = document.getElementById("share-modal-close"),
  shareLinkInput = document.getElementById("share-link"),
  copyLinkBtn = document.getElementById("copy-link-btn"),
  snapShareDiv = document.querySelector(".snapchat-creative-kit-share"),
  snapFallbackLink = document.getElementById("snap-fallback-link"),
  multiplayerModal = document.getElementById("multiplayer-modal"),
  multiplayerModalClose = document.getElementById("multiplayer-modal-close"),
  connectBtn = document.getElementById("connect-btn");
function mergeGeometries(e) {
  let t = 0,
    a = 0,
    o = 0;
  for (let r of e)
    ((t += r.attributes.position.array.length),
      (a += r.attributes.normal.array.length),
      (o += r.attributes.uv.array.length));
  const r = new Float32Array(t),
    n = new Float32Array(a),
    s = new Float32Array(o);
  let i = 0,
    l = 0,
    d = 0;
  for (let t of e)
    (r.set(t.attributes.position.array, i),
      n.set(t.attributes.normal.array, l),
      s.set(t.attributes.uv.array, d),
      (i += t.attributes.position.array.length),
      (l += t.attributes.normal.array.length),
      (d += t.attributes.uv.array.length),
      t.dispose());
  const c = new THREE.BufferGeometry();
  return (
    c.setAttribute("position", new THREE.BufferAttribute(r, 3)),
    c.setAttribute("normal", new THREE.BufferAttribute(n, 3)),
    c.setAttribute("uv", new THREE.BufferAttribute(s, 2)),
    c
  );
}
function createVoxelTreeDatas() {
  const e = [],
    t = [];
  for (let t = 0; t < 6; t++)
    [-0.5, 0.5].forEach((a) => {
      [-0.5, 0.5].forEach((o) => {
        const r = new THREE.BoxGeometry(1, 1, 1);
        (r.translate(a, 1 * t + 0.5, o), e.push(r));
      });
    });
  for (let t = 6; t < 14; t++) {
    const a = new THREE.BoxGeometry(1, 1, 1);
    (a.translate(0, 1 * t + 0.5, 0), e.push(a));
  }
  for (let e = 0; e < 18; e++) {
    const a = 3.5 + 1.2 * e,
      o = e / 17,
      r = 7.5 * (1 - Math.pow(o, 0.9)),
      n = 2 * Math.PI * r,
      s = Math.ceil(n / 0.9);
    if (r < 0.6) {
      const e = new THREE.BoxGeometry(1, 1, 1);
      (e.translate(0, a, 0), t.push(e));
      continue;
    }
    for (let e = 0; e < s; e++) {
      const o = (e / s) * Math.PI * 2 + 0.5 * Math.random(),
        n = r + 1.5 * (Math.random() - 0.5);
      if (n < 0.8) continue;
      const i = Math.cos(o) * n,
        l = Math.sin(o) * n;
      if (Math.random() > 0.85) continue;
      const d = new THREE.BoxGeometry(1, 1, 1);
      (d.translate(i, a + 0.5 * (Math.random() - 0.5), l), t.push(d));
    }
  }
  return { trunk: mergeGeometries(e), leaves: mergeGeometries(t) };
}
function updateMusicButton(isPlaying) {
  if (musicBtn) {
    musicBtn.innerText = isPlaying ? "🔊" : "🔇";
  }
}
function toggleMusic(e) {
  if (e) {
    e.stopPropagation();
    e.preventDefault();
  }
  if (!bgMusic) {
    bgMusic = new Audio("sig.mp3");
    bgMusic.loop = true;
    bgMusic.volume = 0.4;
  }
  if (musicPlaying) {
    bgMusic.pause();
    musicPlaying = !1;
    localStorage.setItem("musicMuted", "true");
    updateMusicButton(!1);
  } else {
    bgMusic.play().then(() => {
      musicPlaying = !0;
      musicInitialized = !0;
      localStorage.setItem("musicMuted", "false");
      updateMusicButton(!0);
      removeInteractionListeners();
    }).catch(err => {
      console.error("Failed to play music:", err);
    });
  }
}
function startMusicOnInteraction(e) {
  if (musicInitialized) return;
  if (e && e.target && (e.target.id === "music-btn" || e.target.closest("#music-btn"))) {
    return;
  }
  const savedMute = localStorage.getItem("musicMuted") === "true";
  if (!bgMusic) {
    bgMusic = new Audio("sig.mp3");
    bgMusic.loop = true;
    bgMusic.volume = 0.4;
  }
  if (!savedMute) {
    bgMusic.play().then(() => {
      musicInitialized = !0;
      musicPlaying = !0;
      updateMusicButton(!0);
      removeInteractionListeners();
    }).catch(err => {
      console.log("Interaction play failed:", err);
    });
  } else {
    musicInitialized = !0;
    musicPlaying = !1;
    updateMusicButton(!1);
    removeInteractionListeners();
  }
}
function removeInteractionListeners() {
  document.removeEventListener("click", startMusicOnInteraction);
  document.removeEventListener("keydown", startMusicOnInteraction);
  document.removeEventListener("touchstart", startMusicOnInteraction);
  document.removeEventListener("mousedown", startMusicOnInteraction);
}
function init() {
  const e = document.getElementById("game-container"),
    t = new URL("/drive", window.location.origin).toString().replace(/\/$/, "");
  (shareLinkInput && (shareLinkInput.value = t),
    snapShareDiv &&
    (snapShareDiv.setAttribute("data-share-url", t),
      snapShareDiv.getAttribute("data-share-text") ||
      snapShareDiv.setAttribute(
        "data-share-text",
        "Come drive this voxel racer!",
      )),
    snapFallbackLink &&
    (snapFallbackLink.href =
      "https://www.snapchat.com/compose?attachmentUrl=" +
      encodeURIComponent(t)),
    (scene = new THREE.Scene()));
  targetCrosshair = createCrosshair();
  ((scene.background = new THREE.Color(8900331)), (scene.fog = new THREE.Fog(10541295, 50, 240)),
    (camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      800,
    )),
    (renderer = new THREE.WebGLRenderer({
      antialias: !1,
      powerPreference: "high-performance",
    })),
    renderer.setSize(window.innerWidth, window.innerHeight),
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5)),
    (renderer.shadowMap.enabled = !isMobile),
    (renderer.shadowMap.type = THREE.BasicShadowMap),
    (renderer.autoClear = !1),
    e.appendChild(renderer.domElement),
    (ambientLight = new THREE.AmbientLight(16777215, 0.6)),
    scene.add(ambientLight),
    (sunLight = new THREE.DirectionalLight(16777215, 0.8)),
    sunLight.position.set(50, 100, 50),
    (sunLight.castShadow = !isMobile),
    (sunLight.shadow.mapSize.width = 1024),
    (sunLight.shadow.mapSize.height = 1024),
    (sunLight.shadow.camera.near = 0.5),
    (sunLight.shadow.camera.far = 300));
  const a = 100;
  ((sunLight.shadow.camera.left = -a),
    (sunLight.shadow.camera.right = a),
    (sunLight.shadow.camera.top = a),
    (sunLight.shadow.camera.bottom = -a),
    scene.add(sunLight),
    (settingsMiniatureSceneSuper = new THREE.Scene()),
    (settingsMiniatureCameraSuper = new THREE.PerspectiveCamera(
      50,
      1,
      0.1,
      100,
    )),
    settingsMiniatureCameraSuper.position.set(0, 0, 3.5));
  const o = document.getElementById("settings-miniature-canvas-supercar");
  ((settingsMiniatureRendererSuper = new THREE.WebGLRenderer({
    canvas: o,
    alpha: !0,
    antialias: !0,
  })),
    settingsMiniatureRendererSuper.setSize(120, 120),
    settingsMiniatureRendererSuper.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2),
    ),
    settingsMiniatureRendererSuper.setClearColor(0, 0));
  const r = new THREE.AmbientLight(16777215, 0.8);
  settingsMiniatureSceneSuper.add(r);
  const n = new THREE.DirectionalLight(16777215, 1);
  (n.position.set(2, 5, 5),
    settingsMiniatureSceneSuper.add(n),
    (miniatureGroupSuper = new THREE.Group()),
    settingsMiniatureSceneSuper.add(miniatureGroupSuper),
    (settingsMiniatureSceneHyper = new THREE.Scene()),
    (settingsMiniatureCameraHyper = new THREE.PerspectiveCamera(
      50,
      1,
      0.1,
      100,
    )),
    settingsMiniatureCameraHyper.position.set(0, 0, 3.5));
  const s = document.getElementById("settings-miniature-canvas-hypercar");
  ((settingsMiniatureRendererHyper = new THREE.WebGLRenderer({
    canvas: s,
    alpha: !0,
    antialias: !0,
  })),
    settingsMiniatureRendererHyper.setSize(120, 120),
    settingsMiniatureRendererHyper.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2),
    ),
    settingsMiniatureRendererHyper.setClearColor(0, 0));
  const i = new THREE.AmbientLight(16777215, 0.8);
  settingsMiniatureSceneHyper.add(i);
  const l = new THREE.DirectionalLight(16777215, 1);
  (l.position.set(2, 5, 5),
    settingsMiniatureSceneHyper.add(l),
    (miniatureGroupHyper = new THREE.Group()),
    settingsMiniatureSceneHyper.add(miniatureGroupHyper));
  const d = document.getElementById("miniature-container-supercar");
  d &&
    (d.addEventListener("click", (e) => {
      (e.stopPropagation(), selectCarType("supercar"));
    }),
      d.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(), e.stopPropagation(), selectCarType("supercar"));
        },
        { passive: !1 },
      ));
  const c = document.getElementById("miniature-container-hypercar");
  (c &&
    (c.addEventListener("click", (e) => {
      (e.stopPropagation(), selectCarType("hypercar"));
    }),
      c.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(), e.stopPropagation(), selectCarType("hypercar"));
        },
        { passive: !1 },
      )),
    (settingsMiniatureSceneHyper2 = new THREE.Scene()),
    (settingsMiniatureCameraHyper2 = new THREE.PerspectiveCamera(
      50,
      1,
      0.1,
      100,
    )),
    settingsMiniatureCameraHyper2.position.set(0, 0, 3.5));
  const p = document.getElementById("settings-miniature-canvas-hypercar2");
  ((settingsMiniatureRendererHyper2 = new THREE.WebGLRenderer({
    canvas: p,
    alpha: !0,
    antialias: !0,
  })),
    settingsMiniatureRendererHyper2.setSize(120, 120),
    settingsMiniatureRendererHyper2.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2),
    ),
    settingsMiniatureRendererHyper2.setClearColor(0, 0));
  const h = new THREE.AmbientLight(16777215, 0.8);
  settingsMiniatureSceneHyper2.add(h);
  const u = new THREE.DirectionalLight(16777215, 1);
  (u.position.set(2, 5, 5),
    settingsMiniatureSceneHyper2.add(u),
    (miniatureGroupHyper2 = new THREE.Group()),
    settingsMiniatureSceneHyper2.add(miniatureGroupHyper2));
  const m = document.getElementById("miniature-container-hypercar2");
  (m &&
    (m.addEventListener("click", (e) => {
      (e.stopPropagation(), selectCarType("hypercar2"));
    }),
      m.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(), e.stopPropagation(), selectCarType("hypercar2"));
        },
        { passive: !1 },
      )),
    (dayGroundTexture = createGroundTexture(!1)),
    (nightGroundTexture = createGroundTexture(!0)),
    initPedestrianGeometries(),
    initWorldGeometries(),
    createPlayer(),
    updateMiniatureModels(),
    createSnow());
  for (let e = 0; e < 8; e++) createPedestrianData();
  (window.addEventListener("resize", onWindowResize),
    document.addEventListener("keydown", (e) => {
      if (null !== moveTouchId) return;
      const t = e.key;
      ([
        "w",
        "a",
        "s",
        "d",
        " ",
        "ArrowUp",
        "ArrowLeft",
        "ArrowDown",
        "ArrowRight",
      ].includes(t) ||
        ["W", "A", "S", "D"].includes(t)) &&
        ((keysPressed[t.toLowerCase()] = !0),
          t.startsWith("Arrow") && (keysPressed[t] = !0),
          updateMoveInputFromKeys());
    }),
    document.addEventListener("keyup", (e) => {
      const t = e.key;
      ([
        "w",
        "a",
        "s",
        "d",
        " ",
        "ArrowUp",
        "ArrowLeft",
        "ArrowDown",
        "ArrowRight",
      ].includes(t) ||
        ["W", "A", "S", "D"].includes(t)) &&
        ((keysPressed[t.toLowerCase()] = !1),
          t.startsWith("Arrow") && (keysPressed[t] = !1),
          null === moveTouchId && updateMoveInputFromKeys());
    }),
    document.addEventListener("touchstart", onTouchStart, { passive: !1 }),
    document.addEventListener("touchmove", onTouchMove, { passive: !1 }),
    document.addEventListener("touchend", onTouchEnd, { passive: !1 }),
    document.addEventListener("mousedown", onMouseDown),
    timeBtn.addEventListener("mousedown", (e) => {
      (e.stopPropagation(), toggleDayNight(), updateMiniatureModels());
    }),
    timeBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(),
          e.stopPropagation(),
          toggleDayNight(),
          updateMiniatureModels());
      },
      { passive: !1 },
    ));
  if (musicBtn) {
    const savedMute = localStorage.getItem("musicMuted") === "true";
    musicBtn.innerText = savedMute ? "🔇" : "🔊";
    musicBtn.addEventListener("mousedown", toggleMusic);
    musicBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), toggleMusic(e));
      },
      { passive: !1 }
    );
  }
  document.addEventListener("click", startMusicOnInteraction);
  document.addEventListener("keydown", startMusicOnInteraction);
  document.addEventListener("touchstart", startMusicOnInteraction);
  document.addEventListener("mousedown", startMusicOnInteraction);
  const g = document.getElementById("settings-pimp-btn");
  g &&
    (g.addEventListener("click", (e) => {
      (e.stopPropagation(), closeSettingsModal(), openVehicleModal());
    }),
      g.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(),
            e.stopPropagation(),
            closeSettingsModal(),
            openVehicleModal());
        },
        { passive: !1 },
      ));
  const y = document.getElementById("settings-pimp-ped-btn");
  y &&
    (y.addEventListener("click", (e) => {
      (e.stopPropagation(), closeSettingsModal(), openPedestrianModal());
    }),
      y.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(),
            e.stopPropagation(),
            closeSettingsModal(),
            openPedestrianModal());
        },
        { passive: !1 },
      ));
  const M = document.getElementById("res-slider");
  (M.addEventListener("input", (e) => {
    const t = parseFloat(e.target.value);
    if (
      ((document.getElementById("res-label").innerText =
        "RESOLUTION: " + t.toFixed(2)),
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, t)),
        modalRenderer &&
        modalRenderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, isMobile ? Math.min(t, 1) : t),
        ),
        sunLight && sunLight.shadow && sunLight.castShadow)
    ) {
      const e = Math.round(1024 * t);
      ((sunLight.shadow.mapSize.width = e),
        (sunLight.shadow.mapSize.height = e),
        sunLight.shadow.map &&
        (sunLight.shadow.map.dispose(), (sunLight.shadow.map = null)));
    }
  }),
    M.addEventListener("mousedown", (e) => e.stopPropagation()),
    M.addEventListener("touchstart", (e) => e.stopPropagation(), {
      passive: !1,
    }));
  const E = document.getElementById("toggle-fps-btn");
  if (E) {
    const e = () => {
      const e = document.getElementById("fps-counter");
      "none" === window.getComputedStyle(e).display
        ? ((e.style.display = "block"),
          (E.innerText = "Hide FPS"),
          (E.style.background = "rgba(255,255,255,0.3)"))
        : ((e.style.display = "none"),
          (E.innerText = "Show FPS"),
          (E.style.background = "rgba(255,255,255,0.1)"));
    };
    (E.addEventListener("click", (t) => {
      (t.stopPropagation(), e());
    }),
      E.addEventListener(
        "touchstart",
        (t) => {
          (t.preventDefault(), t.stopPropagation(), e());
        },
        { passive: !1 },
      ));
  }
  (collapseBtn.addEventListener("mousedown", (e) => {
    (e.stopPropagation(), toggleHUD());
  }),
    collapseBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), toggleHUD());
      },
      { passive: !1 },
    ),
    settingsBtn.addEventListener("mousedown", (e) => {
      (e.stopPropagation(), openSettingsModal());
    }),
    settingsBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), openSettingsModal());
      },
      { passive: !1 },
    ),
    window.addEventListener("mouseup", () => {
      isFiringMobile = !1;
    }),
    settingsModalClose.addEventListener("click", closeSettingsModal), settingsModal.addEventListener("click", (e) => {
      e.target === settingsModal && closeSettingsModal();
    }),
    settingsModalClose.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), closeSettingsModal());
      },
      { passive: !1 },
    ),
    settingsModal.addEventListener(
      "touchstart",
      (e) => {
        e.target === settingsModal &&
          (e.preventDefault(), e.stopPropagation(), closeSettingsModal());
      },
      { passive: !1 },
    ),

    multiplayerModalClose.addEventListener("click", closeMultiplayerModal),
    multiplayerModal.addEventListener("click", (e) => {
      e.target === multiplayerModal && closeMultiplayerModal();
    }),
    multiplayerModalClose.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), closeMultiplayerModal());
      },
      { passive: !1 },
    ),
    multiplayerModal.addEventListener(
      "touchstart",
      (e) => {
        e.target === multiplayerModal &&
          (e.preventDefault(), e.stopPropagation(), closeMultiplayerModal());
      },
      { passive: !1 },
    ),
    connectBtn.addEventListener("click", () => {
      window.location.href = "http://67.225.82.83:3000";
    }),
    connectBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), window.location.href = "http://67.225.82.83:3000");
      },
      { passive: !1 },
    ),
    shareBtn.addEventListener("mousedown", (e) => {
      (e.stopPropagation(), openShareModal());
    }),
    shareBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), openShareModal());
      },
      { passive: !1 },
    ),
    shareModalClose.addEventListener("click", closeShareModal),
    shareModal.addEventListener("click", (e) => {
      e.target === shareModal && closeShareModal();
    }),
    copyLinkBtn.addEventListener("click", copyShareLink),
    shareModalClose.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), closeShareModal());
      },
      { passive: !1 },
    ),
    shareModal.addEventListener(
      "touchstart",
      (e) => {
        e.target === shareModal &&
          (e.preventDefault(), e.stopPropagation(), closeShareModal());
      },
      { passive: !1 },
    ),
    copyLinkBtn.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), copyShareLink());
      },
      { passive: !1 },
    ));
  const v = document.getElementById("modal-canvas");
  (v.addEventListener("mousedown", onModalMouseDown, !1),
    v.addEventListener("mousemove", onModalMouseMove, !1),
    v.addEventListener("mouseup", onModalMouseUp, !1),
    v.addEventListener("mouseleave", onModalMouseUp, !1),
    v.addEventListener("touchstart", onModalTouchStart, { passive: !1 }),
    v.addEventListener("touchmove", onModalTouchMove, { passive: !1 }),
    v.addEventListener("touchend", onModalTouchEnd, { passive: !1 }),
    vehicleModalClose.addEventListener("click", closeVehicleModal),
    vehicleModalClose.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), closeVehicleModal());
      },
      { passive: !1 },
    ));
  const w = document.getElementById("vehicle-reset-btn");
  (w.addEventListener("mousedown", (e) => {
    (e.stopPropagation(), resetVehicleDefaults());
  }),
    w.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), resetVehicleDefaults());
      },
      { passive: !1 },
    ));
  const f = document.getElementById("pedestrian-reset-btn");
  (f.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    const t = document.getElementById("player-username");
    (t && t.blur(), resetPedestrianDefaults());
  }),
    f.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation());
        const t = document.getElementById("player-username");
        (t && t.blur(), resetPedestrianDefaults());
      },
      { passive: !1 },
    ));
  const T = document.getElementById("player-username");
  if (T) {
    const e = localStorage.getItem("playerUsername");
    (e && (T.value = e),
      T.addEventListener("input", (e) => {
        localStorage.setItem("playerUsername", e.target.value);
      }),
      T.addEventListener("mousedown", (e) => e.stopPropagation()),
      T.addEventListener("touchstart", (e) => e.stopPropagation(), {
        passive: !1,
      }),
      T.addEventListener("touchend", (e) => e.stopPropagation(), {
        passive: !1,
      }),
      T.addEventListener("keydown", (e) => e.stopPropagation()));
  }
  (initVehicleModal(),
    initColorPalette(),
    initPedestrianModal(),
    initPedestrianColorPalette(),
    initSocket());
  // setTimeout(() => {
  //   if (socket && !socket.connected) {
  //     openMultiplayerModal();
  //   }
  // }, 1000);
}
function initColorPalette() {
  const e = document.getElementById("color-palette");
  paintColors.forEach((t, a) => {
    const o = document.createElement("div");
    ((o.className = "color-swatch"),
      (o.style.backgroundColor = "#" + new THREE.Color(t).getHexString()),
      (o.dataset.color = t),
      0 === a && o.classList.add("selected"),
      o.addEventListener("click", (e) => {
        (e.stopPropagation(),
          document
            .querySelectorAll(".color-swatch")
            .forEach((e) => e.classList.remove("selected")),
          o.classList.add("selected"),
          (selectedColor = parseInt(o.dataset.color)));
      }),
      o.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(),
            e.stopPropagation(),
            document
              .querySelectorAll(".color-swatch")
              .forEach((e) => e.classList.remove("selected")),
            o.classList.add("selected"),
            (selectedColor = parseInt(o.dataset.color)));
        },
        { passive: !1 },
      ),
      e.appendChild(o));
  });
}
function onModalMouseDown(e) {
  e.target !== vehicleModalClose &&
    ((isDraggingModalCar = !0), (isPaintClick = !0), (lastDragX = e.clientX));
}
function onModalMouseMove(e) {
  if (!isDraggingModalCar) return;
  isPaintClick = !1;
  const t = e.clientX - lastDragX;
  ((modalCarGroup.rotation.y += 0.015 * t), (lastDragX = e.clientX));
}
function onModalMouseUp(e) {
  (isDraggingModalCar && isPaintClick && handlePaintClick(e.clientX, e.clientY),
    (isDraggingModalCar = !1));
}
function onModalTouchStart(e) {
  e.target !== vehicleModalClose &&
    ((isDraggingModalCar = !0),
      (isPaintClick = !0),
      (lastDragX = e.touches[0].clientX),
      e.preventDefault());
}
function onModalTouchMove(e) {
  if (!isDraggingModalCar) return;
  const t = e.touches[0].clientX;
  Math.abs(t - lastDragX) > 2 && (isPaintClick = !1);
  const a = t - lastDragX;
  ((modalCarGroup.rotation.y += 0.015 * a),
    (lastDragX = t),
    e.preventDefault());
}
function onModalTouchEnd(e) {
  if (isDraggingModalCar && isPaintClick) {
    const t = e.changedTouches[0];
    handlePaintClick(t.clientX, t.clientY);
  }
  ((isDraggingModalCar = !1), e.preventDefault());
}
function handlePaintClick(e, t) {
  if (!modalRenderer || !modalCamera) return;
  const a = modalRenderer.domElement.getBoundingClientRect();
  ((modalMouse.x = ((e - a.left) / a.width) * 2 - 1),
    (modalMouse.y = (-(t - a.top) / a.height) * 2 + 1),
    paintRaycaster.setFromCamera(modalMouse, modalCamera));
  const o = paintRaycaster.intersectObjects(modalCarGroup.children, !0);
  if (o.length > 0) {
    const e = o[0].object;
    if (e.isMesh) {
      if (
        !1 === e.userData.paintable ||
        "light" === e.userData.partGroup ||
        "non-paintable" === e.userData.partGroup
      )
        return;
      ("glass" === e.userData.partType
        ? ((e.material = new THREE.MeshStandardMaterial({
          color: selectedColor,
          transparent: !0,
          opacity: 0.6,
          metalness: 0.8,
          roughness: 0.1,
        })),
          (vehicleColors[carType].windshield = selectedColor))
        : "body" === e.userData.partGroup
          ? (e.material.color.setHex(selectedColor),
            (vehicleColors[carType].body = selectedColor))
          : "spoiler" === e.userData.partGroup &&
          (e.material.color.setHex(selectedColor),
            (vehicleColors[carType].spoiler = selectedColor)),
        e.material.emissive && e.material.emissive.getHex());
      const t = modalCarGroup.children[0];
      if (!t) return;
      let a = -1;
      for (let o = 0; o < t.children.length; o++)
        if (t.children[o] === e) {
          a = o;
          break;
        }
      if (-1 !== a && currentCarMesh) {
        const e = currentCarMesh.children[a];
        e &&
          e.isMesh &&
          ("glass" === e.userData.partType
            ? (e.material = new THREE.MeshStandardMaterial({
              color: selectedColor,
              transparent: !0,
              opacity: 0.6,
              metalness: 0.8,
              roughness: 0.1,
            }))
            : e.material.color.setHex(selectedColor));
      }
    }
    (localStorage.setItem("vehicleColors", JSON.stringify(vehicleColors)),
      socket &&
      socket.emit("updatePlayerDetails", { vehicleColors: vehicleColors }));
  }
}
function initVehicleModal() {
  ((modalScene = new THREE.Scene()),
    (modalCamera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    )),
    modalCamera.position.set(0, 1.25, 3.5),
    modalCamera.lookAt(0, -1.05, 0));
  const e = document.getElementById("modal-canvas");
  modalRenderer = new THREE.WebGLRenderer({
    canvas: e,
    alpha: !0,
    antialias: !0,
  });
  const t = document.getElementById("res-slider"),
    a = t ? parseFloat(t.value) : 1;
  (modalRenderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, isMobile ? Math.min(a, 1) : a),
  ),
    modalRenderer.setClearColor(0, 0));
  const o = new THREE.AmbientLight(16777215, 0.6);
  modalScene.add(o);
  const r = new THREE.DirectionalLight(16777215, 1);
  (r.position.set(5, 10, 5), modalScene.add(r));
  const n = new THREE.SpotLight(16777215, 0.8);
  (n.position.set(-5, 5, 5),
    modalScene.add(n),
    (modalCarGroup = new THREE.Group()),
    modalScene.add(modalCarGroup));
}
function openVehicleModal() {
  (vehicleModal.classList.add("active"), (vehicleModalOpen = !0));
  const e = vehicleModal.clientWidth,
    t = vehicleModal.clientHeight;
  for (
    modalRenderer.setSize(e, t, !1),
    modalCamera.aspect = e / t,
    modalCamera.updateProjectionMatrix();
    modalCarGroup.children.length > 0;
  )
    modalCarGroup.remove(modalCarGroup.children[0]);
  const a = createVehicle({
    type: carType,
    bodyColor: vehicleColors[carType].body,
    spoilerColor: vehicleColors[carType].spoiler,
    windshieldColor: vehicleColors[carType].windshield,
    addLights: !0,
    scale: 0.25,
  });
  modalCarGroup.add(a);
}
function closeVehicleModal() {
  (vehicleModal.classList.remove("active"), (vehicleModalOpen = !1));
}
function openMultiplayerModal() {
  multiplayerModal.classList.add("active");
}
function closeMultiplayerModal() {
  multiplayerModal.classList.remove("active");
}
function openSettingsModal() {
  settingsModal.classList.add("active");
}
function closeSettingsModal() {
  (settingsModal.classList.remove("active"), updatePlayerLabel());
}
function createUsernameLabel(e) {
  const t = document.createElement("canvas"),
    a = t.getContext("2d");
  a.font = "bold 48px sans-serif";
  const o = a.measureText(e).width + 40;
  ((t.width = o),
    (t.height = 88),
    (a.font = "bold 48px sans-serif"),
    (a.textAlign = "center"),
    (a.textBaseline = "middle"),
    (a.strokeStyle = "black"),
    (a.lineWidth = 6),
    (a.lineJoin = "round"),
    a.strokeText(e, o / 2, 44),
    (a.fillStyle = "white"),
    a.fillText(e, o / 2, 44));
  const r = new THREE.CanvasTexture(t),
    n = new THREE.SpriteMaterial({
      map: r,
      sizeAttenuation: !0,
      depthTest: !1,
      depthWrite: !1,
      transparent: !0,
      opacity: 0.7,
    }),
    s = new THREE.Sprite(n);
  return (
    s.scale.set(0.02 * t.width, 0.02 * t.height, 1),
    (s.renderOrder = 999),
    s
  );
}
function updatePlayerLabel() {
  const e = localStorage.getItem("playerUsername");
  if (currentCarMesh) {
    for (let e = currentCarMesh.children.length - 1; e >= 0; e--)
      currentCarMesh.children[e].userData.isNameLabel &&
        currentCarMesh.remove(currentCarMesh.children[e]);
    if ("vehicle" === controlMode && e && "" !== e.trim()) {
      const t = createUsernameLabel(e);
      (t.position.set(0, 3.5, 0),
        (t.userData.isNameLabel = !0),
        currentCarMesh.add(t));
    }
  }
  if (userPedestrian && userPedestrian.mesh) {
    for (let e = userPedestrian.mesh.children.length - 1; e >= 0; e--)
      userPedestrian.mesh.children[e].userData.isNameLabel &&
        userPedestrian.mesh.remove(userPedestrian.mesh.children[e]);
    if (e && "" !== e.trim()) {
      const t = createUsernameLabel(e);
      (t.position.set(0, 2.5, 0),
        (t.userData.isNameLabel = !0),
        userPedestrian.mesh.add(t));
    }
  }
}
function initPedestrianColorPalette() {
  const e = document.getElementById("ped-color-palette");
  clothingColors.forEach((t, a) => {
    const o = document.createElement("div");
    ((o.className = "color-swatch"),
      (o.style.backgroundColor = "#" + new THREE.Color(t).getHexString()),
      (o.dataset.color = t),
      0 === a && o.classList.add("selected"),
      o.addEventListener("click", (e) => {
        e.stopPropagation();
        const t = document.getElementById("player-username");
        (t && t.blur(),
          document
            .querySelectorAll("#ped-color-palette .color-swatch")
            .forEach((e) => e.classList.remove("selected")),
          o.classList.add("selected"),
          (selectedColor = parseInt(o.dataset.color)));
      }),
      o.addEventListener(
        "touchstart",
        (e) => {
          (e.preventDefault(), e.stopPropagation());
          const t = document.getElementById("player-username");
          (t && t.blur(),
            document
              .querySelectorAll("#ped-color-palette .color-swatch")
              .forEach((e) => e.classList.remove("selected")),
            o.classList.add("selected"),
            (selectedColor = parseInt(o.dataset.color)));
        },
        { passive: !1 },
      ),
      e.appendChild(o));
  });
}
function initPedestrianModal() {
  ((pedModalScene = new THREE.Scene()),
    (pedModalCamera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    )),
    pedModalCamera.position.set(0, 1, 5),
    pedModalCamera.lookAt(0, 0, 0));
  const e = document.getElementById("ped-modal-canvas");
  pedModalRenderer = new THREE.WebGLRenderer({
    canvas: e,
    alpha: !0,
    antialias: !0,
  });
  const t = document.getElementById("res-slider"),
    a = t ? parseFloat(t.value) : 1;
  (pedModalRenderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, isMobile ? Math.min(a, 1) : a),
  ),
    pedModalRenderer.setClearColor(0, 0));
  const o = new THREE.AmbientLight(16777215, 0.8);
  pedModalScene.add(o);
  const r = new THREE.DirectionalLight(16777215, 1);
  (r.position.set(5, 10, 5),
    pedModalScene.add(r),
    (pedModalPedGroup = new THREE.Group()),
    pedModalScene.add(pedModalPedGroup),
    e.addEventListener("mousedown", onPedModalMouseDown, !1),
    e.addEventListener("mousemove", onPedModalMouseMove, !1),
    e.addEventListener("mouseup", onPedModalMouseUp, !1),
    e.addEventListener("mouseleave", onPedModalMouseUp, !1),
    e.addEventListener("touchstart", onPedModalTouchStart, { passive: !1 }),
    e.addEventListener("touchmove", onPedModalTouchMove, { passive: !1 }),
    e.addEventListener("touchend", onPedModalTouchEnd, { passive: !1 }),
    pedestrianModalClose.addEventListener("click", closePedestrianModal),
    pedestrianModalClose.addEventListener(
      "touchstart",
      (e) => {
        (e.preventDefault(), e.stopPropagation(), closePedestrianModal());
      },
      { passive: !1 },
    ));
}
function openPedestrianModal() {
  const e = userPedestrian ? userPedestrian.colors : defaultPedestrianColors;
  ((tempPedColors = { ...e }),
    pedestrianModal.classList.add("active"),
    (pedestrianModalOpen = !0));
  const t = pedestrianModal.clientWidth,
    a = pedestrianModal.clientHeight;
  for (
    pedModalRenderer.setSize(t, a, !1),
    pedModalCamera.aspect = t / a,
    pedModalCamera.updateProjectionMatrix();
    pedModalPedGroup.children.length > 0;
  )
    pedModalPedGroup.remove(pedModalPedGroup.children[0]);
  const o = buildPedestrianMesh({
    isUser: !0,
    ...(userPedestrian || {}),
    colors: tempPedColors,
  });
  (o.scale.set(0.45, 0.45, 0.45),
    (o.position.y = 0.4),
    (o.position.x = -0.6),
    pedModalPedGroup.add(o));
  const r = new THREE.Group(),
    n = new THREE.Mesh(
      pedGeometries.leg,
      getCachedMaterial(tempPedColors.pants),
    );
  (n.position.set(-0.25, 0, 0), (n.userData.partGroup = "pants"));
  const s = new THREE.Mesh(
    pedGeometries.leg,
    getCachedMaterial(tempPedColors.pants),
  );
  (s.position.set(0.25, 0, 0),
    (s.userData.partGroup = "pants"),
    r.add(n, s),
    r.position.set(0.8, 0.2, 0),
    r.scale.set(0.45, 0.45, 0.45),
    pedModalPedGroup.add(r));
}
function closePedestrianModal() {
  const e = document.getElementById("player-username");
  if (
    (e && e.blur(),
      tempPedColors &&
      (userPedestrian &&
        ((userPedestrian.colors = { ...tempPedColors }),
          userPedestrian.mesh &&
          userPedestrian.mesh.traverse((e) => {
            if (e.isMesh && e.userData.partGroup) {
              const t = e.userData.partGroup;
              void 0 !== userPedestrian.colors[t] &&
                (e.material = getCachedMaterial(userPedestrian.colors[t]));
            }
          })),
        localStorage.setItem("pedestrianColors", JSON.stringify(tempPedColors)),
        Object.assign(defaultPedestrianColors, tempPedColors)),
      pedestrianModal.classList.remove("active"),
      (pedestrianModalOpen = !1),
      updatePlayerLabel(),
      socket)
  ) {
    const e = document.getElementById("player-username").value;
    socket.emit("updatePlayerDetails", {
      vehicleColors: vehicleColors,
      username: e,
      pedestrianColors: tempPedColors,
    });
  }
}
function onPedModalMouseDown(e) {
  const t = document.getElementById("player-username");
  (t && document.activeElement === t && t.blur(),
    (isDraggingModalCar = !0),
    (isPaintClick = !0),
    (lastDragX = e.clientX));
}
function onPedModalMouseMove(e) {
  if (!isDraggingModalCar) return;
  isPaintClick = !1;
  const t = e.clientX - lastDragX;
  ((pedModalPedGroup.rotation.y += 0.015 * t), (lastDragX = e.clientX));
}
function onPedModalMouseUp(e) {
  (isDraggingModalCar &&
    isPaintClick &&
    handlePedestrianPaintClick(e.clientX, e.clientY),
    (isDraggingModalCar = !1));
}
function onPedModalTouchStart(e) {
  const t = document.getElementById("player-username");
  (t && document.activeElement === t && t.blur(),
    (isDraggingModalCar = !0),
    (isPaintClick = !0),
    (lastDragX = e.touches[0].clientX),
    e.preventDefault());
}
function onPedModalTouchMove(e) {
  if (!isDraggingModalCar) return;
  const t = e.touches[0].clientX;
  Math.abs(t - lastDragX) > 2 && (isPaintClick = !1);
  const a = t - lastDragX;
  ((pedModalPedGroup.rotation.y += 0.015 * a),
    (lastDragX = t),
    e.preventDefault());
}
function onPedModalTouchEnd(e) {
  if (isDraggingModalCar && isPaintClick) {
    const t = e.changedTouches[0];
    handlePedestrianPaintClick(t.clientX, t.clientY);
  }
  ((isDraggingModalCar = !1), e.preventDefault());
}
function handlePedestrianPaintClick(e, t) {
  if (!pedModalRenderer || !pedModalCamera || !tempPedColors) return;
  const a = pedModalRenderer.domElement.getBoundingClientRect();
  ((modalMouse.x = ((e - a.left) / a.width) * 2 - 1),
    (modalMouse.y = (-(t - a.top) / a.height) * 2 + 1),
    paintRaycaster.setFromCamera(modalMouse, pedModalCamera));
  const o = paintRaycaster.intersectObjects(pedModalPedGroup.children, !0);
  if (o.length > 0) {
    const e = o[0].object;
    if (e.isMesh && e.userData.partGroup) {
      const t = e.userData.partGroup;
      if ("skin" === t) return;
      (void 0 !== tempPedColors[t] && (tempPedColors[t] = selectedColor),
        pedModalPedGroup.traverse((e) => {
          e.isMesh &&
            e.userData.partGroup === t &&
            (e.material = getCachedMaterial(selectedColor));
        }));
    }
  }
}
function resetVehicleDefaults() {
  (Object.assign(
    vehicleColors,
    JSON.parse(
      JSON.stringify({
        supercar: { body: 16777215, spoiler: 0, windshield: 2241348 },
        hypercar: { body: 16766720, spoiler: 1118481, windshield: 2241348 },
        hypercar2: { body: 65535, spoiler: 2236962, windshield: 1122867 },
      }),
    ),
  ),
    localStorage.setItem("vehicleColors", JSON.stringify(vehicleColors)),
    socket &&
    socket.emit("updatePlayerDetails", { vehicleColors: vehicleColors }),
    openVehicleModal(),
    loadCarModel(carType));
}
function resetPedestrianDefaults() {
  const e = {
    shirt: 1118481,
    pants: 1118481,
    skin: 16764074,
    robe: 0,
    hat: 5592405,
  };
  tempPedColors &&
    (Object.assign(tempPedColors, JSON.parse(JSON.stringify(e))),
      pedModalPedGroup.traverse((e) => {
        if (e.isMesh && e.userData.partGroup) {
          const t = e.userData.partGroup;
          void 0 !== tempPedColors[t] &&
            (e.material = getCachedMaterial(tempPedColors[t]));
        }
      }));
  const t = document.getElementById("player-username");
  t && ((t.value = ""), localStorage.removeItem("playerUsername"));
}
function openShareModal() {
  shareModal.classList.add("active");
}
function closeShareModal() {
  shareModal.classList.remove("active");
}
function copyShareLink() {
  const e = shareLinkInput.value,
    t = () => {
      ((copyLinkBtn.textContent = "Copied!"),
        setTimeout(() => {
          copyLinkBtn.textContent = "Copy";
        }, 1200));
    },
    a = () => {
      try {
        const a = document.createElement("textarea");
        ((a.value = e),
          a.setAttribute("readonly", ""),
          (a.style.position = "fixed"),
          (a.style.top = "-9999px"),
          document.body.appendChild(a),
          a.select(),
          document.execCommand("copy"),
          document.body.removeChild(a),
          t());
      } catch (e) {
        t();
      }
    };
  navigator.clipboard && navigator.clipboard.writeText
    ? navigator.clipboard.writeText(e).then(t).catch(a)
    : a();
}

function toggleHUD() {
  document.body.classList.toggle("hud-hidden");
  const e = document.body.classList.contains("hud-hidden"),
    t = document.getElementById("collapse-btn");
  t &&
    (t.innerHTML = e
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>');
}
function toggleDayNight() {
  if (((isNightMode = !isNightMode), isNightMode)) {
    const e = 1710638;
    (scene.background.setHex(e),
      scene.fog.color.setHex(e),
      (scene.fog.near = 30),
      (scene.fog.far = 180),
      (ambientLight.intensity = 0.55),
      sunLight.color.setHex(11193599),
      (sunLight.intensity = 0.6));
    const t = document.querySelector(".instructions");
    (t && (t.innerHTML = "Night Run<br>Left Stick: Drive"),
      (timeBtn.innerText = "☀️"),
      roadMaterial.color.setHex(2236962),
      lineMaterial.color.setHex(11175936),
      grassMaterial.color.setHex(3364147),
      (lightBulbMaterial.emissiveIntensity = 3),
      (lightSpotMaterial.opacity = 0.8),
      (billboardMaterial.emissiveIntensity = 0.8),
      (groundMaterial.map = nightGroundTexture));
  } else {
    const e = 8900331;
    (scene.background.setHex(e),
      scene.fog.color.setHex(10541295),
      (scene.fog.near = 50),
      (scene.fog.far = 240),
      (ambientLight.intensity = 0.6),
      sunLight.color.setHex(16777215),
      (sunLight.intensity = 0.8));
    const t = document.querySelector(".instructions");
    (t && (t.innerHTML = "Day Run<br>Left Stick: Drive"),
      (timeBtn.innerText = "🌙"),
      roadMaterial.color.setHex(3355443),
      lineMaterial.color.setHex(16763904),
      grassMaterial.color.setHex(4500036),
      (lightBulbMaterial.emissiveIntensity = 0.2),
      (lightSpotMaterial.opacity = 0),
      (billboardMaterial.emissiveIntensity = 0.1),
      (groundMaterial.map = dayGroundTexture));
  }
  (activeChunks.forEach((e) => {
    e.mesh.traverse((e) => {
      if (e.userData.isBuilding) {
        const t = e.userData.seed;
        e.material = getBuildingMaterial(t, isNightMode);
      }
    });
  }),
    trafficVehicles.forEach((e) => {
      e.mesh.traverse((e) => {
        e.isLight && (e.visible = isNightMode);
      });
    }),
    loadCarModel(carType));
}
function updateMiniatureModels() {
  for (; miniatureGroupSuper.children.length > 0;)
    miniatureGroupSuper.remove(miniatureGroupSuper.children[0]);
  const e = createVehicle({
    type: "supercar",
    color: vehicleColors.supercar,
    addLights: !1,
    scale: 0.4,
  });
  for (
    e.position.y = -0.5, miniatureGroupSuper.add(e);
    miniatureGroupHyper.children.length > 0;
  )
    miniatureGroupHyper.remove(miniatureGroupHyper.children[0]);
  const t = createVehicle({
    type: "hypercar",
    color: vehicleColors.hypercar,
    addLights: !1,
    scale: 0.35,
  });
  for (
    t.position.y = -0.5, miniatureGroupHyper.add(t);
    miniatureGroupHyper2.children.length > 0;
  )
    miniatureGroupHyper2.remove(miniatureGroupHyper2.children[0]);
  const a = createVehicle({
    type: "hypercar2",
    color: vehicleColors.hypercar2,
    addLights: !1,
    scale: 0.35,
  });
  ((a.position.y = -0.5), miniatureGroupHyper2.add(a));
  const o = document.getElementById("miniature-container-supercar"),
    r = document.getElementById("miniature-container-hypercar"),
    n = document.getElementById("miniature-container-hypercar2");
  if (o && r && n) {
    let e;
    ([o, r, n].forEach((e) => {
      ((e.style.borderColor = "rgba(255, 255, 255, 0.2)"),
        (e.style.boxShadow = "none"));
    }),
      "supercar" === carType
        ? (e = o)
        : "hypercar" === carType
          ? (e = r)
          : "hypercar2" === carType && (e = n),
      e &&
      ((e.style.borderColor = "rgba(255, 255, 255, 1.0)"),
        (e.style.boxShadow = "0 0 15px rgba(255, 255, 255, 0.5)")));
  }
}
function selectCarType(e) {
  carType !== e &&
    (loadCarModel(e),
      (velocity.y = 0.5),
      (isAirborne = !0),
      updateMiniatureModels());
}
function checkVehicleTap(e, t) {
  if (!player) return !1;
  ((mouse.x = (e / window.innerWidth) * 2 - 1),
    (mouse.y = (-t / window.innerHeight) * 2 + 1),
    raycaster.setFromCamera(mouse, camera));
  return raycaster.intersectObjects(player.children, !0).length > 0;
}
function checkPedestrianTap(e, t) {
  if ("pedestrian" !== controlMode || !userPedestrian || !userPedestrian.mesh)
    return !1;
  ((mouse.x = (e / window.innerWidth) * 2 - 1),
    (mouse.y = (-t / window.innerHeight) * 2 + 1),
    raycaster.setFromCamera(mouse, camera));
  return (
    raycaster.intersectObjects(userPedestrian.mesh.children, !0).length > 0
  );
}
function handleVehicleTap() {
  "vehicle" === controlMode
    ? (velocity.set(0, 0, 0), spawnPedestrianBesidePlayer())
    : "pedestrian" === controlMode && enterVehicle();
}
function handlePedestrianTap() {
  openPedestrianModal();
}
function updateUIForControlMode() {
}
function enterVehicle() {
  (userPedestrian &&
    (scene.remove(userPedestrian.mesh), (userPedestrian = null)),
    (isFiringMobile = !1),
    (burstShotsRemaining = 0),
    (controlMode = "vehicle"),
    updateUIForControlMode(),
    centerCamera(),
    updatePlayerLabel());
}
function spawnPedestrianBesidePlayer() {
  const e =
    player.rotation.y + (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2),
    t = new THREE.Vector3(
      player.position.x + 5 * Math.sin(e),
      2,
      player.position.z + 5 * Math.cos(e),
    ),
    a = { ...defaultPedestrianColors };
  ((userPedestrian = {
    position: t,
    velocity: new THREE.Vector3(0, 0, 0),
    rotation: Math.atan2(player.position.x - t.x, player.position.z - t.z),
    animPhase: 0,
    mesh: null,
    colors: a,
    isUser: !0,
  }),
    (userPedestrian.mesh = buildPedestrianMesh(userPedestrian)),
    userPedestrian.mesh.position.copy(userPedestrian.position),
    (userPedestrian.mesh.rotation.y = userPedestrian.rotation),
    (controlMode = "pedestrian"),
    updateUIForControlMode(),
    updatePlayerLabel(),
    scene.add(userPedestrian.mesh));
}
function createLightSpotTexture() {
  const e = document.createElement("canvas");
  ((e.width = 64), (e.height = 64));
  const t = e.getContext("2d"),
    a = t.createRadialGradient(32, 32, 0, 32, 32, 32);
  (a.addColorStop(0, "rgba(255, 255, 200, 0.8)"),
    a.addColorStop(0.3, "rgba(255, 255, 220, 0.3)"),
    a.addColorStop(1, "rgba(0, 0, 0, 0)"),
    (t.fillStyle = a),
    t.fillRect(0, 0, 64, 64));
  return new THREE.CanvasTexture(e);
}
function createBillboardTexture() {
  const e = document.createElement("canvas");
  ((e.width = 512), (e.height = 256));
  const t = e.getContext("2d"),
    a = t.createLinearGradient(0, 0, 0, 256);
  (a.addColorStop(0, "#1a1a2e"),
    a.addColorStop(1, "#16213e"),
    (t.fillStyle = a),
    t.fillRect(0, 0, 512, 256),
    (t.strokeStyle = "rgba(255, 255, 255, 0.05)"),
    (t.lineWidth = 1));
  for (let e = 0; e < 256; e += 4)
    (t.beginPath(), t.moveTo(0, e), t.lineTo(512, e), t.stroke());
  ((t.shadowBlur = 20),
    (t.shadowColor = "#00d2ff"),
    (t.strokeStyle = "#00d2ff"),
    (t.lineWidth = 12),
    t.strokeRect(30, 30, 452, 196));
  const o = t.createLinearGradient(0, 80, 0, 180);
  (o.addColorStop(0, "#ffffff"),
    o.addColorStop(1, "#00d2ff"),
    (t.fillStyle = o),
    (t.textAlign = "center"),
    (t.textBaseline = "middle"),
    (t.font = 'bold 54px "Segoe UI", Tahoma, sans-serif'),
    (t.shadowBlur = 25),
    (t.shadowColor = "#00d2ff"),
    t.fillText("YOUR AD HERE", 256, 105),
    (t.shadowBlur = 0),
    t.fillText("YOUR AD HERE", 256, 105),
    (t.font = 'bold 36px "Segoe UI", Tahoma, sans-serif'),
    (t.shadowBlur = 20),
    (t.shadowColor = "#00d2ff"),
    t.fillText("+1 306 250 4250", 256, 165),
    (t.shadowBlur = 0),
    t.fillText("+1 306 250 4250", 256, 165));
  const r = new THREE.CanvasTexture(e);
  return ((r.anisotropy = 4), r);
}
function initWorldGeometries() {
  ((groundGeometry = new THREE.PlaneGeometry(200, 200)),
    (groundMaterial = new THREE.MeshStandardMaterial({
      roughness: 0.9,
      metalness: 0.1,
      map: dayGroundTexture,
    })),
    (roadTileGeometry = new THREE.PlaneGeometry(10, 10)),
    (roadMaterial = new THREE.MeshStandardMaterial({
      color: 3355443,
      roughness: 0.4,
      metalness: 0.2,
    })),
    (lineTileGeometry = new THREE.PlaneGeometry(2, 6)),
    (lineMaterial = new THREE.MeshBasicMaterial({ color: 16763904 })),
    (lakeTileGeometry = new THREE.PlaneGeometry(10, 10)),
    (lakeMaterial = new THREE.MeshStandardMaterial({
      color: 8965375,
      roughness: 0,
      metalness: 0.1,
      opacity: 0.85,
      transparent: !0,
    })),
    (buildingGeometries.small = new THREE.BoxGeometry(10, 30, 10)),
    (buildingGeometries.tall = new THREE.BoxGeometry(15, 80, 15)),
    (buildingGeometries.wide = new THREE.BoxGeometry(30, 25, 20)),
    (grassGeometry = new THREE.PlaneGeometry(0.8, 2)),
    (grassMaterial = new THREE.MeshStandardMaterial({
      color: 4500036,
      roughness: 1,
      side: THREE.DoubleSide,
    })));
  const e = new THREE.CylinderGeometry(0.6, 0.7, 2.5, 8);
  (e.translate(0, 1.25, 0), (poleBaseGeometry = e));
  const t = new THREE.CylinderGeometry(0.2, 0.35, 10, 8);
  (t.translate(0, 7.5, 0),
    (poleGeometry = t),
    (poleMaterial = new THREE.MeshStandardMaterial({
      color: 1714970,
      roughness: 0.4,
      metalness: 0.3,
    })),
    (lightBulbGeometry = new THREE.SphereGeometry(0.65, 16, 16)),
    (lightBulbMaterial = new THREE.MeshStandardMaterial({
      color: 16776928,
      emissive: 16764074,
      emissiveIntensity: 0.8,
      roughness: 0.1,
    })),
    (lightSpotTexture = createLightSpotTexture()),
    (lightSpotGeometry = new THREE.PlaneGeometry(70, 70)),
    (lightSpotMaterial = new THREE.MeshBasicMaterial({
      map: lightSpotTexture,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })),
    (billboardGeometry = new THREE.BoxGeometry(10, 5, 0.4)),
    billboardGeometry.translate(0, 8.5, 0),
    (billboardPostGeometry = new THREE.BoxGeometry(0.3, 6, 0.3)),
    billboardPostGeometry.translate(0, 3, 0),
    (billboardTexture = createBillboardTexture()),
    (billboardMaterial = new THREE.MeshStandardMaterial({
      color: 16777215,
      map: billboardTexture,
      emissive: 16777215,
      emissiveMap: billboardTexture,
      emissiveIntensity: 0.1,
      roughness: 0.5,
      metalness: 0.1,
    })),
    (billboardPostMaterial = new THREE.MeshStandardMaterial({
      color: 8947848,
      roughness: 0.8,
      metalness: 0.2,
    })));
  const a = createVoxelTreeDatas();
  ((treeGeometries.trunk = a.trunk),
    (treeGeometries.leaves = a.leaves),
    (treeTrunkMaterial = new THREE.MeshStandardMaterial({
      color: 4865073,
      roughness: 0.9,
    })),
    (treeLeavesMaterial = new THREE.MeshStandardMaterial({
      color: 16777215,
      roughness: 0.9,
    })));
}
function createGroundTexture(e) {
  const t = document.createElement("canvas");
  ((t.width = 256), (t.height = 256));
  const a = t.getContext("2d");
  ((a.fillStyle = "#ffffff"),
    a.fillRect(0, 0, 256, 256),
    (a.strokeStyle = "#e0e0e0"),
    (a.lineWidth = 4));
  for (let e = 0; e <= 4; e++)
    (a.beginPath(),
      a.moveTo(64 * e, 0),
      a.lineTo(64 * e, 256),
      a.stroke(),
      a.beginPath(),
      a.moveTo(0, 64 * e),
      a.lineTo(256, 64 * e),
      a.stroke());
  a.fillStyle = e ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.05)";
  for (let e = 0; e < 50; e++) {
    const e = 256 * Math.random(),
      t = 256 * Math.random(),
      o = 10 * Math.random() + 2;
    a.fillRect(e, t, o, o);
  }
  const o = new THREE.CanvasTexture(t);
  return (
    (o.wrapS = THREE.RepeatWrapping),
    (o.wrapT = THREE.RepeatWrapping),
    o
  );
}
function createBuildingTexture(e, t) {
  const a = document.createElement("canvas");
  ((a.width = 128), (a.height = 128));
  const o = a.getContext("2d"),
    r = t ? (e > 0.5 ? "#111122" : "#050510") : e > 0.5 ? "#222222" : "#333333";
  ((o.fillStyle = r), o.fillRect(0, 0, 128, 128));
  const n = 128 / 6,
    s = 128 / 12,
    i = 1.5;
  for (let a = 0; a < 12; a++)
    for (let r = 0; r < 6; r++) {
      const l = r * n + i,
        d = a * s + i,
        c = n - 3,
        p = s - 3;
      let h;
      if ((o.clearRect(l, d, c, p), t)) {
        h =
          Math.random() > 0.3
            ? e > 0.5
              ? "rgba(77, 168, 255, 0.85)"
              : "rgba(0, 212, 255, 0.85)"
            : "rgba(0, 17, 51, 0.9)";
      } else
        h = e > 0.5 ? "rgba(68, 136, 255, 0.75)" : "rgba(51, 153, 255, 0.75)";
      const u = o.createLinearGradient(l, d, l + c, d + p);
      (u.addColorStop(0, h),
        u.addColorStop(1, "rgba(0,0,0,0.1)"),
        (o.fillStyle = u),
        o.fillRect(l, d, c, p),
        (o.strokeStyle = "rgba(255, 255, 255, 0.2)"),
        (o.lineWidth = 0.5),
        o.beginPath(),
        o.moveTo(l, d + 0.2 * p),
        o.lineTo(l + 0.8 * c, d),
        o.stroke());
    }
  const l = new THREE.CanvasTexture(a);
  return (
    (l.wrapS = THREE.RepeatWrapping),
    (l.wrapT = THREE.RepeatWrapping),
    l
  );
}
function pseudoRandom(e, t) {
  const a = 43758.5453 * Math.sin(12.9898 * e + 78.233 * t);
  return a - Math.floor(a);
}
function getRawRoadValue(e, t) {
  const a = 0.005;
  return (
    Math.sin(e * a) +
    Math.cos(t * a) +
    0.5 * Math.sin(e * a * 0.5 + t * a * 0.2)
  );
}
function getRoadValue(e, t) {
  return Math.abs(getRawRoadValue(e, t));
}
function getRoadTangent(e, t) {
  const a = 0.005,
    o = a * Math.cos(e * a) + 0.00125 * Math.cos(e * a * 0.5 + t * a * 0.2),
    r = -0.005 * Math.sin(t * a) + 5e-4 * Math.cos(e * a * 0.5 + t * a * 0.2),
    n = new THREE.Vector3(-r, 0, o);
  return (n.normalize(), n);
}
function isLake(e, t) {
  if (getRoadValue(e, t) < 0.4) return !1;
  const a = 0.008;
  return (
    Math.sin(e * a) +
    Math.cos(t * a * 1.3) +
    Math.sin(e * a * 0.5 + t * a * 0.5) >
    1.8
  );
}
function intersectOBB(e, t, a, o, r, n, s, i, l, d) {
  const c = n - e,
    p = s - t,
    h = Math.cos(r),
    u = Math.sin(r),
    m = Math.cos(d),
    g = Math.sin(d),
    y = [
      { x: h, z: -u },
      { x: u, z: h },
      { x: m, z: -g },
      { x: g, z: m },
    ];
  for (let e of y) {
    const t =
      Math.abs(a * (h * e.x - u * e.z)) + Math.abs(o * (u * e.x + h * e.z)),
      r = Math.abs(i * (m * e.x - g * e.z)) + Math.abs(l * (g * e.x + m * e.z));
    if (Math.abs(c * e.x + p * e.z) > t + r) return !1;
  }
  return !0;
}
function disposeChunk(e) {
  if (!e) return;
  const t = e.mesh;
  (t.traverse((e) => {
    e.isMesh;
  }),
    scene.remove(t));
}
function getActivePosition() {
  return "pedestrian" === controlMode && userPedestrian
    ? userPedestrian.position
    : player.position;
}
function updateChunks() {
  if (!player) return;
  const e = getActivePosition();
  if (e.distanceToSquared(lastChunkUpdatePos) < 2500) return;
  lastChunkUpdatePos.copy(e);
  const t = e.x,
    a = e.z,
    o = Math.floor(t / 200 + 0.5),
    r = Math.floor(a / 200 + 0.5),
    n = new Set();
  for (let e = -1; e <= 1; e++)
    for (let t = -1; t <= 1; t++) {
      const a = o + e,
        s = r + t,
        i = `${a},${s}`;
      (n.add(i), activeChunks.has(i) || createChunk(a, s));
    }
  for (const [e, t] of activeChunks)
    n.has(e) || (disposeChunk(t), activeChunks.delete(e));
}
function getBuildingMaterial(e, t) {
  let a = 0;
  a = e < 0.3 ? 1 : e < 0.6 ? 2 : 3;
  const o = `${a}_${t}`;
  if (!buildingMaterialCache.has(o)) {
    const a = createBuildingTexture(e, t),
      r = new THREE.MeshStandardMaterial({
        map: a,
        roughness: 0.1,
        metalness: 0.4,
        transparent: !0,
        opacity: 0.95,
      });
    (t &&
      ((r.emissive = new THREE.Color(2236962)),
        (r.emissiveMap = a),
        (r.emissiveIntensity = 0.5)),
      buildingMaterialCache.set(o, r));
  }
  return buildingMaterialCache.get(o);
}
function createChunk(e, t) {
  const a = new THREE.Group(),
    o = 200 * e,
    r = 200 * t;
  a.position.set(o, 0, r);
  const n = new THREE.Mesh(groundGeometry, groundMaterial);
  ((n.rotation.x = -Math.PI / 2),
    (n.receiveShadow = !0),
    (n.frustumCulled = !1),
    a.add(n));
  const s = [],
    i = [],
    l = [],
    d = [],
    c = [],
    p = [],
    h = [],
    u = [],
    m = [],
    g = [],
    y = [],
    M = new Set(),
    E = 100,
    v = new THREE.Object3D();
  for (let e = -100; e < E; e += 10)
    for (let t = -100; t < E; t += 10) {
      const a = o + e + 5,
        n = r + t + 5,
        u = getRawRoadValue(a, n),
        m = Math.abs(u);
      if (m < 0.25)
        (v.position.set(e + 5, 0.1, t + 5),
          (v.rotation.x = -Math.PI / 2),
          (v.rotation.y = 0),
          (v.rotation.z = 0),
          v.scale.set(1, 1, 1),
          v.updateMatrix(),
          s.push(v.matrix.clone()),
          M.add(`${e + 5},${t + 5}`),
          y.push({ x: a, z: n }),
          m < 0.03 &&
          (v.position.set(e + 5, 0.15, t + 5),
            v.updateMatrix(),
            i.push(v.matrix.clone())),
          m > 0.05 &&
          m < 0.2 &&
          Math.random() < 0.01 &&
          spawnTrafficCar(a, 0.5, n, u > 0));
      else if (isLake(a, n))
        (v.position.set(e + 5, 0.02, t + 5),
          (v.rotation.x = -Math.PI / 2),
          (v.rotation.y = 0),
          (v.rotation.z = 0),
          v.scale.set(1, 1, 1),
          v.updateMatrix(),
          l.push(v.matrix.clone()));
      else {
        const s = getRoadValue(a + 10, n),
          i = getRoadValue(a - 10, n),
          l = getRoadValue(a, n + 10),
          u = getRoadValue(a, n - 10);
        let m = !1,
          y = 0;
        const M = 60;
        if (
          ((Math.abs(a) + Math.abs(n)) % M < 10 &&
            (s < 0.25
              ? ((m = !0), (y = Math.PI / 2))
              : i < 0.25
                ? ((m = !0), (y = -Math.PI / 2))
                : l < 0.25
                  ? ((m = !0), (y = 0))
                  : u < 0.25 && ((m = !0), (y = Math.PI))),
            m)
        ) {
          const a = e + 5,
            n = t + 5;
          (v.position.set(a, 0, n),
            v.rotation.set(0, y, 0),
            v.scale.set(1, 1, 1),
            v.updateMatrix(),
            d.push(v.matrix.clone()),
            v.position.set(a, 0, n),
            v.rotation.set(0, y, 0),
            v.scale.set(1, 1, 1),
            v.updateMatrix(),
            c.push(v.matrix.clone()),
            v.position.set(a, 12.5, n),
            v.rotation.set(0, 0, 0),
            v.scale.set(1, 1, 1),
            v.updateMatrix(),
            p.push(v.matrix.clone()),
            v.position.set(a, 0.16, n),
            v.rotation.set(-Math.PI / 2, 0, 0),
            v.scale.set(1, 1, 1),
            v.updateMatrix(),
            h.push(v.matrix.clone()),
            g.push({
              x: o + a,
              z: r + n,
              radiusSq: 1,
              isLightpost: !0,
              height: 13,
              instanceIndex: d.length - 1,
              rotY: y,
            }));
        }
      }
    }
  if (s.length > 0) {
    const e = new THREE.InstancedMesh(roadTileGeometry, roadMaterial, s.length);
    e.receiveShadow = !0;
    for (let t = 0; t < s.length; t++) e.setMatrixAt(t, s[t]);
    a.add(e);
  }
  if (i.length > 0) {
    const e = new THREE.InstancedMesh(lineTileGeometry, lineMaterial, i.length);
    for (let t = 0; t < i.length; t++) e.setMatrixAt(t, i[t]);
    a.add(e);
  }
  if (l.length > 0) {
    const e = new THREE.InstancedMesh(lakeTileGeometry, lakeMaterial, l.length);
    e.receiveShadow = !0;
    for (let t = 0; t < l.length; t++) e.setMatrixAt(t, l[t]);
    a.add(e);
  }
  let w, f, T, R;
  if (d.length > 0) {
    ((w = new THREE.InstancedMesh(poleGeometry, poleMaterial, d.length)),
      (w.castShadow = !0));
    for (let e = 0; e < d.length; e++) w.setMatrixAt(e, d[e]);
    a.add(w);
  }
  if (p.length > 0) {
    f = new THREE.InstancedMesh(lightBulbGeometry, lightBulbMaterial, p.length);
    for (let e = 0; e < p.length; e++) f.setMatrixAt(e, p[e]);
    a.add(f);
  }
  if (c.length > 0) {
    ((T = new THREE.InstancedMesh(poleBaseGeometry, poleMaterial, c.length)),
      (T.receiveShadow = !0),
      (T.castShadow = !0));
    for (let e = 0; e < c.length; e++) T.setMatrixAt(e, c[e]);
    a.add(T);
  }
  if (h.length > 0) {
    R = new THREE.InstancedMesh(lightSpotGeometry, lightSpotMaterial, h.length);
    for (let e = 0; e < h.length; e++) R.setMatrixAt(e, h[e]);
    a.add(R);
  }
  let P = pseudoRandom(e, t);
  const C = P > 0.8 ? 15 : P > 0.4 ? 4 : 2;
  for (let e = 0; e < C; e++) {
    P = pseudoRandom(P, e);
    const t = 180 * (pseudoRandom(10 * P, e) - 0.5),
      n = 180 * (pseudoRandom(20 * P, e) - 0.5),
      s = 10 * Math.round(t / 10) + 5,
      i = 10 * Math.round(n / 10) + 5;
    let l,
      d,
      c,
      p,
      h,
      u = !1;
    if ((M.has(`${s},${i}`) && (u = !0), !u)) {
      getRoadValue(o + t, r + n) < 0.35 && (u = !0);
    }
    if (u) continue;
    P < 0.3
      ? ((l = buildingGeometries.small), (d = 8), (c = 30), (p = 10), (h = 10))
      : P < 0.6
        ? ((l = buildingGeometries.tall),
          (d = 10),
          (c = 80),
          (p = 15),
          (h = 15))
        : ((l = buildingGeometries.wide),
          (d = 15),
          (c = 25),
          (p = 30),
          (h = 20));
    const m = getBuildingMaterial(P, isNightMode),
      y = new THREE.Mesh(l, m),
      E = pseudoRandom(30 * P, e) * Math.PI * 4;
    (y.position.set(t, l.parameters.height / 2, n),
      (y.rotation.y = E),
      (y.castShadow = !0),
      (y.receiveShadow = !0),
      (y.matrixAutoUpdate = !1),
      y.updateMatrix(),
      (y.userData = { isBuilding: !0, seed: P }),
      a.add(y),
      g.push({
        x: o + t,
        z: r + n,
        radiusSq: d * d,
        isBuilding: !0,
        rotation: E,
        height: c,
        width: p,
        depth: h,
      }));
  }
  let b = pseudoRandom(e + 10.5, t + 20.7);
  const x = b > 0.6 ? 3 : 1;
  for (let e = 0; e < x; e++) {
    b = pseudoRandom(b, e + 50);
    const t = 140 * (pseudoRandom(1.5 * b, e) - 0.5),
      a = 140 * (pseudoRandom(2.5 * b, e) - 0.5),
      n = o + t,
      s = r + a,
      i = getRoadValue(n, s);
    if (i > 0.27 && i < 0.4) {
      const e = 0.005,
        o =
          e * Math.cos(n * e) + 0.25 * e * Math.cos(n * e * 0.5 + s * e * 0.2),
        r =
          -e * Math.sin(s * e) + 0.1 * e * Math.cos(n * e * 0.5 + s * e * 0.2),
        i = Math.atan2(-o, -r) + Math.PI / 2;
      (v.position.set(t, 0, a),
        v.rotation.set(0, i, 0),
        v.scale.set(1, 1, 1),
        v.updateMatrix(),
        u.push(v.matrix.clone()));
      const l = u.length - 1,
        d = new THREE.Vector3(-3.5, 0, 0).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          i,
        );
      (v.position.set(t + d.x, 0, a + d.z),
        v.rotation.set(0, i, 0),
        v.updateMatrix(),
        m.push(v.matrix.clone()));
      const c = new THREE.Vector3(3.5, 0, 0).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        i,
      );
      (v.position.set(t + c.x, 0, a + c.z),
        v.rotation.set(0, i, 0),
        v.updateMatrix(),
        m.push(v.matrix.clone()));
      const p = m.length - 2;
      g.push({
        x: n,
        z: s,
        isBillboard: !0,
        rotation: i,
        height: 11,
        width: 10,
        depth: 1,
        instanceIndex: l,
        postInstanceIndex: p,
      });
    }
  }
  let H = pseudoRandom(e + 42.1, t + 13.7);
  const S = 7 + Math.floor(12 * H);
  for (let e = 0; e < S; e++) {
    H = pseudoRandom(H, e + 200);
    const t = 190 * (pseudoRandom(1.7 * H, e) - 0.5),
      n = 190 * (pseudoRandom(1.9 * H, e) - 0.5),
      s = o + t,
      i = r + n;
    if (getRoadValue(s, i) < 0.35) continue;
    let l = !1;
    for (let e = 0; e < g.length; e++) {
      const t = g[e],
        a = s - t.x,
        o = i - t.z,
        r = a * a + o * o,
        n = 6 + Math.sqrt(t.radiusSq || 1);
      if (r < n * n) {
        l = !0;
        break;
      }
    }
    if (l) continue;
    const d = new THREE.Group();
    d.position.set(t, 0, n);
    const c = new THREE.Mesh(treeGeometries.trunk, treeTrunkMaterial);
    ((c.castShadow = !0), (c.receiveShadow = !0), d.add(c));
    const p = new THREE.Mesh(treeGeometries.leaves, treeLeavesMaterial);
    ((p.castShadow = !0), (p.receiveShadow = !0), d.add(p));
    const h = 0.8 + 0.5 * pseudoRandom(5 * H, e);
    (d.scale.set(h, h, h),
      (d.rotation.y = pseudoRandom(7 * H, e) * Math.PI * 2),
      (d.matrixAutoUpdate = !1),
      d.updateMatrix(),
      a.add(d),
      g.push({ x: s, z: i, radiusSq: 25, isTree: !0, height: 25, mesh: d }));
  }
  let G, L;
  if (u.length > 0) {
    ((G = new THREE.InstancedMesh(
      billboardGeometry,
      billboardMaterial,
      u.length,
    )),
      (G.castShadow = !0),
      (G.receiveShadow = !0));
    for (let e = 0; e < u.length; e++) G.setMatrixAt(e, u[e]);
    (a.add(G),
      (L = new THREE.InstancedMesh(
        billboardPostGeometry,
        billboardPostMaterial,
        m.length,
      )),
      (L.castShadow = !0),
      (L.receiveShadow = !0));
    for (let e = 0; e < m.length; e++) L.setMatrixAt(e, m[e]);
    a.add(L);
  }
  (scene.add(a),
    activeChunks.set(`${e},${t}`, {
      mesh: a,
      obstacles: g,
      roads: y,
      poleMesh: w,
      bulbMesh: f,
      armMesh: T,
      spotMesh: R,
      billboardMesh: G,
      billboardPostMesh: L,
    }));
}
function initPedestrianGeometries() {
  ((pedGeometries.head = new THREE.BoxGeometry(0.6, 0.6, 0.6)),
    (pedGeometries.body = new THREE.BoxGeometry(0.8, 1.2, 0.5)),
    (pedGeometries.arm = new THREE.BoxGeometry(0.25, 1, 0.25)),
    pedGeometries.arm.translate(0, -0.4, 0),
    (pedGeometries.leg = new THREE.BoxGeometry(0.3, 1.2, 0.3)),
    pedGeometries.leg.translate(0, -0.6, 0),
    (pedGeometries.robe = new THREE.BoxGeometry(0.9, 2.4, 0.6)),
    (pedGeometries.cape = new THREE.BoxGeometry(1, 2.2, 0.1)),
    (pedGeometries.turban = new THREE.BoxGeometry(0.68, 0.35, 0.68)));
}
function createPedestrianData() {
  const e = Math.random() * Math.PI * 2,
    t = 200 * Math.random() + 50,
    a = {
      position: new THREE.Vector3(Math.sin(e) * t, 2, Math.cos(e) * t),
      velocity: new THREE.Vector3(
        0.2 * (Math.random() - 0.5),
        0,
        0.2 * (Math.random() - 0.5),
      ),
      rotation: Math.random() * Math.PI * 2,
      animPhase: 100 * Math.random(),
      isActive: !1,
      mesh: null,
      colors: {
        shirt: 16777215 * Math.random(),
        pants: 16777215 * Math.random(),
        skin: 16764074,
      },
    };
  allPedestrians.push(a);
}
function getCachedMaterial(e) {
  const t = Math.floor(e);
  return (
    materialCache.has(t) ||
    materialCache.set(t, new THREE.MeshStandardMaterial({ color: t })),
    materialCache.get(t)
  );
}
function buildPedestrianMesh(e) {
  const t = new THREE.Group(),
    a = getCachedMaterial(e.colors.skin),
    o = getCachedMaterial(e.colors.shirt),
    r = getCachedMaterial(e.colors.pants),
    n = new THREE.Mesh(pedGeometries.head, a);
  ((n.position.y = 0.9), (n.castShadow = !0), t.add(n));
  const s = new THREE.Mesh(pedGeometries.body, o);
  ((s.position.y = 0), (s.castShadow = !0), t.add(s));
  const i = new THREE.Mesh(pedGeometries.arm, o);
  (i.position.set(-0.55, 0.4, 0), (i.castShadow = !0), t.add(i));
  const l = new THREE.Mesh(pedGeometries.arm, o);
  (l.position.set(0.55, 0.4, 0), (l.castShadow = !0), t.add(l));
  const d = new THREE.Mesh(pedGeometries.leg, r);
  (d.position.set(-0.25, -0.6, 0), (d.castShadow = !0), t.add(d));
  const c = new THREE.Mesh(pedGeometries.leg, r);
  if (
    (c.position.set(0.25, -0.6, 0), (c.castShadow = !0), t.add(c), e.isUser)
  ) {
    const a = getCachedMaterial(e.colors.robe || 0),
      o = new THREE.Mesh(pedGeometries.robe, a);
    ((o.position.y = -0.6),
      (o.castShadow = !0),
      (o.userData.partGroup = "robe"),
      t.add(o));
    const r = getCachedMaterial(e.colors.hat || 5592405),
      n = new THREE.Mesh(pedGeometries.turban, r);
    ((n.position.y = 1.35),
      (n.castShadow = !0),
      (n.userData.partGroup = "hat"),
      t.add(n));
    const rifle = createRifle();
    rifle.position.set(0.2, -0.6, 0.4);
    rifle.rotation.y = -Math.PI / 2;
    l.add(rifle);
    t.userData.rifle = rifle;
  }
  return (
    (n.userData.partGroup = "skin"),
    (s.userData.partGroup = "shirt"),
    (i.userData.partGroup = "shirt"),
    (l.userData.partGroup = "shirt"),
    (d.userData.partGroup = "pants"),
    (c.userData.partGroup = "pants"),
    t.userData || (t.userData = {}),
    (t.userData.limbs = {
      head: n,
      body: s,
      armL: i,
      armR: l,
      legL: d,
      legR: c,
    }),
    t
  );
}
function applyPedestrianColors(e, t) {
  const a = getCachedMaterial(t.skin),
    o = getCachedMaterial(t.shirt),
    r = getCachedMaterial(t.pants);
  e.userData.limbs &&
    ((e.userData.limbs.head.material = a),
      (e.userData.limbs.body.material = o),
      (e.userData.limbs.armL.material = o),
      (e.userData.limbs.armR.material = o),
      (e.userData.limbs.legL.material = r),
      (e.userData.limbs.legR.material = r));
}
function createHeadlights(e, t, a, o, r = 2) {
  const n = new THREE.SpotLight(16777181, r);
  (n.position.set(-t, a, o),
    (n.angle = Math.PI / 6),
    (n.penumbra = 0.3),
    (n.decay = 1.5),
    (n.distance = 60),
    (n.castShadow = !1),
    n.target.position.set(-t, 0, o + 20),
    (n.visible = isNightMode),
    (n.isLight = !0),
    e.add(n),
    e.add(n.target));
  const s = new THREE.SpotLight(16777181, r);
  (s.position.set(t, a, o),
    (s.angle = Math.PI / 6),
    (s.penumbra = 0.3),
    (s.decay = 1.5),
    (s.distance = 60),
    s.target.position.set(t, 0, o + 20),
    (s.visible = isNightMode),
    (s.isLight = !0),
    e.add(s),
    e.add(s.target));
}
function createVehicle(e) {
  const t = e.type || "supercar";
  let a = e.bodyColor,
    o = e.spoilerColor,
    r = e.windshieldColor;
  "number" == typeof e.color
    ? (a = e.color)
    : e.color &&
    "object" == typeof e.color &&
    (null == a && (a = e.color.body),
      null == o && (o = e.color.spoiler),
      null == r && (r = e.color.windshield));
  const n = null != a ? a : null,
    s = null != o ? o : null,
    i = null != r ? r : null,
    l = void 0 === e.addLights || e.addLights,
    d = e.scale || 1;
  let c;
  return (
    (c =
      "supercar" === t
        ? buildSupercarMesh(l, n, s, i)
        : "hypercar" === t
          ? buildHypercarMesh(l, n, s, i)
          : "hypercar2" === t
            ? buildHypercar2Mesh(l, n, s, i)
            : buildSupercarMesh(l, n, s, i)),
    1 !== d && c.scale.set(d, d, d),
    c
  );
}
function buildSupercarMesh(e = !0, t = null, a = null, o = null) {
  const r = new THREE.Group(),
    n = t || vehicleColors.supercar.body,
    s = a || vehicleColors.supercar.spoiler,
    i = o || vehicleColors.supercar.windshield,
    l = new THREE.MeshStandardMaterial({
      color: n,
      roughness: 0.3,
      metalness: 0.2,
    }),
    d = new THREE.MeshStandardMaterial({
      color: s,
      roughness: 0.3,
      metalness: 0.2,
    }),
    c = new THREE.MeshStandardMaterial({
      color: 0,
      roughness: 0.1,
      metalness: 0.6,
    }),
    p = new THREE.MeshStandardMaterial({
      color: i,
      roughness: 0.1,
      metalness: 0.7,
      transparent: !0,
      opacity: 0.7,
    }),
    h = new THREE.MeshStandardMaterial({
      color: 1118481,
      metalness: 0.9,
      roughness: 0.2,
    }),
    u = isNightMode ? 5 : 0.5,
    m = new THREE.MeshStandardMaterial({
      color: 16711680,
      emissive: 16711680,
      emissiveIntensity: 1.5 * u,
    }),
    g = new THREE.MeshStandardMaterial({
      color: 11193599,
      emissive: 11193599,
      emissiveIntensity: u,
    }),
    y = new THREE.BoxGeometry(2.1, 0.5, 3.6),
    M = new THREE.Mesh(y, l);
  (M.position.set(0, 0.5, -0.5), (M.userData.partGroup = "body"), r.add(M));
  const E = new THREE.BoxGeometry(0.2, 0.2, 3),
    v = new THREE.Mesh(E, d);
  (v.position.set(-1.15, 0.15, -0.5),
    (v.userData.partGroup = "spoiler"),
    r.add(v));
  const w = new THREE.Mesh(E, d);
  (w.position.set(1.15, 0.15, -0.5),
    (w.userData.partGroup = "spoiler"),
    r.add(w));
  const f = new THREE.BoxGeometry(2.1, 0.5, 1),
    T = new THREE.Mesh(f, l);
  (T.position.set(0, 0.5, 1.8), (T.userData.partGroup = "body"), r.add(T));
  const R = new THREE.BoxGeometry(1.3, 0.4, 2.2),
    P = new THREE.Mesh(R, p);
  (P.position.set(0, 0.9, 0.2),
    (P.userData = { partType: "glass", partGroup: "glass" }),
    r.add(P));
  const C = new THREE.BoxGeometry(0.6, 0.65, 1.2),
    b = new THREE.Mesh(C, l);
  (b.position.set(-1.1, 0.525, 1.6), (b.userData.partGroup = "body"), r.add(b));
  const x = new THREE.Mesh(C, l);
  (x.position.set(1.1, 0.525, 1.6), (x.userData.partGroup = "body"), r.add(x));
  const H = new THREE.BoxGeometry(0.7, 0.7, 1.4),
    S = new THREE.Mesh(H, l);
  (S.position.set(-1.15, 0.55, -1.4),
    (S.userData.partGroup = "body"),
    r.add(S));
  const G = new THREE.Mesh(H, l);
  (G.position.set(1.15, 0.55, -1.4), (G.userData.partGroup = "body"), r.add(G));
  const L = new THREE.BoxGeometry(0.1, 0.5, 0.5),
    D = new THREE.Mesh(L, d);
  (D.position.set(-0.6, 0.9, -2), (D.userData.partGroup = "spoiler"), r.add(D));
  const I = new THREE.Mesh(L, d);
  (I.position.set(0.6, 0.9, -2), (I.userData.partGroup = "spoiler"), r.add(I));
  const k = new THREE.BoxGeometry(2.8, 0.05, 0.8),
    B = new THREE.Mesh(k, d);
  (B.position.set(0, 1.15, -2.1), (B.userData.partGroup = "spoiler"), r.add(B));
  const A = new THREE.BoxGeometry(2, 0.1, 0.1),
    z = new THREE.Mesh(A, m);
  (z.position.set(0, 0.6, -2.35), (z.userData.partGroup = "light"), r.add(z));
  const V = new THREE.BoxGeometry(0.5, 0.05, 0.2),
    O = new THREE.Mesh(V, g);
  (O.position.set(-0.9, 0.5, 2.3),
    (O.rotation.y = 0.2),
    (O.userData.partGroup = "light"),
    r.add(O));
  const N = new THREE.Mesh(V, g);
  (N.position.set(0.9, 0.5, 2.3),
    (N.rotation.y = -0.2),
    (N.userData.partGroup = "light"),
    r.add(N));
  const X = new THREE.BoxGeometry(0.6, 0.8, 0.8);
  return (
    [
      { x: -1.15, z: 1.6 },
      { x: 1.15, z: 1.6 },
      { x: -1.25, z: -1.4 },
      { x: 1.25, z: -1.4 },
    ].forEach((e) => {
      const t = new THREE.Mesh(X, c);
      (t.position.set(e.x, 0.4, e.z),
        (t.userData = { paintable: !1 }),
        r.add(t));
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.5), h);
      (a.position.set(e.x + (e.x > 0 ? 0.26 : -0.26), 0.4, e.z),
        (a.userData = { paintable: !1 }),
        r.add(a));
    }),
    e && createHeadlights(r, 0.9, 0.5, 2.4, 12),
    r
  );
}
function buildHypercarMesh(e = !0, t = null, a = null, o = null) {
  const r = new THREE.Group(),
    n = t || vehicleColors.hypercar.body,
    s = a || vehicleColors.hypercar.spoiler,
    i = o || vehicleColors.hypercar.windshield,
    l = new THREE.MeshStandardMaterial({
      color: n,
      roughness: 0.2,
      metalness: 0.6,
    }),
    d = new THREE.MeshStandardMaterial({
      color: s,
      roughness: 0.5,
      metalness: 0.5,
    }),
    c = new THREE.MeshStandardMaterial({
      color: i,
      roughness: 0.1,
      metalness: 0.7,
      transparent: !0,
      opacity: 0.7,
    }),
    p = isNightMode ? 5 : 0.5,
    h = new THREE.MeshStandardMaterial({
      color: 16711680,
      emissive: 16711680,
      emissiveIntensity: p,
    }),
    u = new THREE.MeshStandardMaterial({
      color: 16777215,
      emissive: 16777215,
      emissiveIntensity: p,
    }),
    m = new THREE.MeshStandardMaterial({
      color: 8947967,
      metalness: 1,
      roughness: 0.2,
      emissive: 2237183,
      emissiveIntensity: isNightMode ? 2 : 0.5,
    }),
    g = new THREE.BoxGeometry(2, 0.5, 4.4),
    y = new THREE.Mesh(g, l);
  ((y.position.y = 0.5), (y.userData.partGroup = "body"), r.add(y));
  const M = new THREE.BoxGeometry(1.4, 0.5, 2),
    E = new THREE.Mesh(M, c);
  (E.position.set(0, 1, 0.2),
    (E.userData = { partType: "glass", partGroup: "glass" }),
    r.add(E));
  const v = new THREE.BoxGeometry(0.8, 0.65, 1.2),
    w = new THREE.BoxGeometry(0.9, 0.72, 1.4),
    f = new THREE.Mesh(v, l);
  (f.position.set(-1.2, 0.525, 1.4), (f.userData.partGroup = "body"), r.add(f));
  const T = new THREE.Mesh(v, l);
  (T.position.set(1.2, 0.525, 1.4), (T.userData.partGroup = "body"), r.add(T));
  const R = new THREE.Mesh(w, l);
  (R.position.set(-1.25, 0.6, -1.2), (R.userData.partGroup = "body"), r.add(R));
  const P = new THREE.Mesh(w, l);
  (P.position.set(1.25, 0.6, -1.2), (P.userData.partGroup = "body"), r.add(P));
  const C = new THREE.BoxGeometry(0.4, 0.2, 2),
    b = new THREE.Mesh(C, d);
  (b.position.set(-1.1, 0.3, 0.1),
    (b.userData.partGroup = "spoiler"),
    r.add(b));
  const x = new THREE.Mesh(C, d);
  (x.position.set(1.1, 0.3, 0.1), (x.userData.partGroup = "spoiler"), r.add(x));
  const H = new THREE.BoxGeometry(0.2, 0.6, 0.4),
    S = new THREE.Mesh(H, d);
  (S.position.set(-0.5, 0.8, -1.8),
    (S.userData.partGroup = "spoiler"),
    r.add(S));
  const G = new THREE.Mesh(H, d);
  (G.position.set(0.5, 0.8, -1.8),
    (G.userData.partGroup = "spoiler"),
    r.add(G));
  const L = new THREE.BoxGeometry(2.6, 0.1, 0.8),
    D = new THREE.Mesh(L, d);
  (D.position.set(0, 1.1, -1.9), (D.userData.partGroup = "spoiler"), r.add(D));
  const I = new THREE.BoxGeometry(0.6, 0.4, 0.1),
    k = new THREE.Mesh(I, d);
  (k.position.set(0, 0.6, -2.25), r.add(k));
  const B = new THREE.BoxGeometry(0.1, 0.1, 0.1);
  [
    [-0.15, 0.1],
    [0.15, 0.1],
    [-0.15, -0.1],
    [0.15, -0.1],
  ].forEach((e) => {
    const t = new THREE.Mesh(B, m);
    (t.position.set(e[0], 0.6 + e[1], -2.31), r.add(t));
  });
  const A = new THREE.BoxGeometry(0.1, 0.4, 0.1),
    z = new THREE.Mesh(A, h);
  (z.position.set(-1.4, 0.7, -1.9), r.add(z));
  const V = new THREE.Mesh(A, h);
  (V.position.set(1.4, 0.7, -1.9), r.add(V));
  const O = new THREE.BoxGeometry(0.6, 0.1, 0.2),
    N = new THREE.Mesh(O, u);
  (N.position.set(-1, 0.5, 2), r.add(N));
  const X = new THREE.Mesh(O, u);
  (X.position.set(1, 0.5, 2), r.add(X));
  const U = new THREE.BoxGeometry(0.9, 0.8, 0.8),
    F = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.9 }),
    W = new THREE.Mesh(U, F);
  (W.position.set(-1.25, 0.4, 1.4), (W.userData = { paintable: !1 }), r.add(W));
  const j = new THREE.Mesh(U, F);
  (j.position.set(1.25, 0.4, 1.4), (j.userData = { paintable: !1 }), r.add(j));
  const _ = new THREE.Mesh(U, F);
  (_.position.set(-1.35, 0.45, -1.2),
    (_.userData = { paintable: !1 }),
    r.add(_));
  const Y = new THREE.Mesh(U, F);
  return (
    Y.position.set(1.35, 0.45, -1.2),
    (Y.userData = { paintable: !1 }),
    r.add(Y),
    e && createHeadlights(r, 1, 0.5, 2, 10),
    r
  );
}
function buildHypercar2Mesh(e = !0, t = null, a = null, o = null) {
  const r = new THREE.Group(),
    n = t || vehicleColors.hypercar2.body,
    s = a || vehicleColors.hypercar2.spoiler,
    i = o || vehicleColors.hypercar2.windshield,
    l = new THREE.MeshStandardMaterial({
      color: n,
      roughness: 0.1,
      metalness: 0.8,
    }),
    d = new THREE.MeshStandardMaterial({
      color: s,
      roughness: 0.3,
      metalness: 0.7,
    }),
    c = new THREE.MeshStandardMaterial({
      color: i,
      roughness: 0.05,
      metalness: 0.9,
      transparent: !0,
      opacity: 0.6,
    }),
    p = isNightMode ? 6 : 0.8,
    h = new THREE.MeshStandardMaterial({
      color: 65535,
      emissive: 65535,
      emissiveIntensity: p,
    }),
    u = new THREE.MeshStandardMaterial({
      color: 16777215,
      emissive: 16777215,
      emissiveIntensity: p,
    }),
    m = new THREE.MeshStandardMaterial({
      color: 4473924,
      metalness: 1,
      roughness: 0.2,
    }),
    g = new THREE.BoxGeometry(2.2, 0.4, 4.8),
    y = new THREE.Mesh(g, l);
  ((y.position.y = 0.4), (y.userData.partGroup = "body"), r.add(y));
  const M = new THREE.BoxGeometry(0.1, 0.6, 2.5),
    E = new THREE.Mesh(M, d);
  (E.position.set(0, 1, -0.5), (E.userData.partGroup = "spoiler"), r.add(E));
  const v = new THREE.BoxGeometry(1.6, 0.45, 2.2),
    w = new THREE.Mesh(v, c);
  (w.position.set(0, 0.85, 0.3),
    (w.userData = { partType: "glass", partGroup: "glass" }),
    r.add(w));
  const f = new THREE.BoxGeometry(0.9, 0.6, 1.4),
    T = new THREE.Mesh(f, l);
  (T.position.set(-1.25, 0.5, 1.6), (T.userData.partGroup = "body"), r.add(T));
  const R = new THREE.Mesh(f, l);
  (R.position.set(1.25, 0.5, 1.6), (R.userData.partGroup = "body"), r.add(R));
  const P = new THREE.BoxGeometry(1, 0.75, 1.8),
    C = new THREE.Mesh(P, l);
  (C.position.set(-1.3, 0.55, -1.2), (C.userData.partGroup = "body"), r.add(C));
  const b = new THREE.Mesh(P, l);
  (b.position.set(1.3, 0.55, -1.2), (b.userData.partGroup = "body"), r.add(b));
  const x = new THREE.BoxGeometry(0.3, 0.3, 2.4),
    H = new THREE.Mesh(x, d);
  (H.position.set(-1.1, 0.3, 0.2),
    (H.userData.partGroup = "spoiler"),
    r.add(H));
  const S = new THREE.Mesh(x, d);
  (S.position.set(1.1, 0.3, 0.2), (S.userData.partGroup = "spoiler"), r.add(S));
  const G = new THREE.BoxGeometry(2.8, 0.08, 0.8),
    L = new THREE.Mesh(G, d);
  (L.position.set(0, 1.1, -2.1), (L.userData.partGroup = "spoiler"), r.add(L));
  const D = new THREE.BoxGeometry(0.05, 0.05, 4),
    I = new THREE.Mesh(D, h);
  (I.position.set(-0.6, 0.6, 0.4), r.add(I));
  const k = new THREE.Mesh(D, h);
  (k.position.set(0.6, 0.6, 0.4), r.add(k));
  const B = new THREE.BoxGeometry(2, 0.05, 0.1),
    A = new THREE.Mesh(
      B,
      new THREE.MeshStandardMaterial({
        color: 16711680,
        emissive: 16711680,
        emissiveIntensity: 2 * p,
      }),
    );
  (A.position.set(0, 0.6, -2.41), r.add(A));
  const z = new THREE.BoxGeometry(0.1, 0.4, 0.1),
    V = new THREE.Mesh(z, u);
  (V.position.set(-1, 0.6, 2.4), r.add(V));
  const O = new THREE.Mesh(z, u);
  (O.position.set(1, 0.6, 2.4), r.add(O));
  const N = new THREE.BoxGeometry(0.8, 0.4, 1.2),
    X = new THREE.Mesh(N, m);
  (X.position.set(0, 0.7, -0.8), r.add(X));
  const U = new THREE.BoxGeometry(1, 0.9, 0.9),
    F = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.9 }),
    W = new THREE.MeshStandardMaterial({
      color: 1118481,
      roughness: 0.2,
      metalness: 0.8,
    });
  return (
    [
      { x: -1.3, y: 0.45, z: 1.6 },
      { x: 1.3, y: 0.45, z: 1.6 },
      { x: -1.4, y: 0.5, z: -1.2 },
      { x: 1.4, y: 0.5, z: -1.2 },
    ].forEach((e) => {
      const t = new THREE.Mesh(U, F);
      (t.position.set(e.x, e.y, e.z),
        (t.userData = { paintable: !1 }),
        r.add(t));
      const a = new THREE.BoxGeometry(0.05, 0.6, 0.6),
        o = new THREE.Mesh(a, W);
      (o.position.set(e.x + (e.x > 0 ? 0.48 : -0.48), e.y, e.z), r.add(o));
    }),
    e && createHeadlights(r, 1, 0.6, 2.4, 15),
    r
  );
}
function spawnTrafficCar(e, t, a, o) {
  const r = [16711680, 65280, 255, 16755200, 11141290, 16777215, 2236962],
    n = r[Math.floor(Math.random() * r.length)];
  let s;
  (trafficPool.length > 0
    ? ((s = trafficPool.pop()),
      (s.visible = !0),
      s.traverse((e) => {
        !e.isMesh ||
          ("body" !== e.userData.partGroup &&
            "spoiler" !== e.userData.partGroup) ||
          e.material.color.setHex(n);
      }))
    : (s = createVehicle({
      type: "supercar",
      color: n,
      addLights: !0,
      scale: 1.6,
    })),
    s.position.set(e, t, a),
    scene.add(s),
    trafficVehicles.push({
      mesh: s,
      speed: 0.4 + 0.2 * Math.random(),
      laneDir: o ? 1 : -1,
      velocity: new THREE.Vector3(),
      pushedVelocity: new THREE.Vector3(),
      targetRawValue: getRawRoadValue(e, a),
      color: n,
    }));
}
const _trafficTmpVec = new THREE.Vector3();
function updateTraffic(e) {
  if (!player) return;
  const t = getActivePosition();
  for (let a = trafficVehicles.length - 1; a >= 0; a--) {
    const o = trafficVehicles[a],
      r = o.mesh,
      n = getRoadTangent(r.position.x, r.position.z);
    (o.laneDir < 0 && n.negate(), o.velocity.copy(n).multiplyScalar(o.speed));
    const s = 0.005,
      i = getRawRoadValue(r.position.x, r.position.z),
      l = o.targetRawValue - i,
      d =
        s * Math.cos(r.position.x * s) +
        0.25 * s * Math.cos(r.position.x * s * 0.5 + r.position.z * s * 0.2),
      c =
        -s * Math.sin(r.position.z * s) +
        0.1 * s * Math.cos(r.position.x * s * 0.5 + r.position.z * s * 0.2);
    ((o.velocity.x += d * l * 80),
      (o.velocity.z += c * l * 80),
      r.position.add(o.velocity),
      o.pushedVelocity &&
      (r.position.add(o.pushedVelocity),
        o.pushedVelocity.multiplyScalar(0.92)));
      _trafficTmpVec.copy(o.velocity);
      if (o.pushedVelocity) _trafficTmpVec.add(o.pushedVelocity);
      if (_trafficTmpVec.lengthSq() > 0.001) {
        const e = Math.atan2(_trafficTmpVec.x, _trafficTmpVec.z);
        r.rotation.y = e;
      }
      const h = e || performance.now();
      r.position.y = 0.05 + 0.03 * Math.sin(0.02 * h + a);
      const u = r.position.x - t.x,
        m = r.position.z - t.z;
      u * u + m * m > 72600 &&
        (scene.remove(r), trafficPool.push(r), trafficVehicles.splice(a, 1));
    }
  }
  function createPlayer() {
    player = new THREE.Group();
    let e = 0,
      t = 0;
    for (let a = 0; a < 5e3; a += 10) {
      if (getRoadValue(a, 0) < 0.1) {
        e = a;
        break;
      }
      if (getRoadValue(-a, 0) < 0.1) {
        e = -a;
        break;
      }
      if (getRoadValue(0, a) < 0.1) {
        t = a;
        break;
      }
      if (getRoadValue(0, -a) < 0.1) {
        t = -a;
        break;
      }
    }
    (player.position.set(e, 0.05, t),
      (initialSpawnX = e),
      (initialSpawnZ = t),
      scene.add(player),
      loadCarModel("hypercar"),
      centerCamera());
  }
  function loadCarModel(e) {
    (currentCarMesh && player.remove(currentCarMesh),
      (carType = e),
      (currentCarMesh = createVehicle({
        type: e,
        color: vehicleColors[e],
        addLights: !0,
        scale: 1.8,
      })),
      "supercar" === e
        ? ((ACCELERATION = 0.1), (MAX_SPEED = 3.2))
        : "hypercar" === e && ((ACCELERATION = 0.14), (MAX_SPEED = 4.2)),
      currentCarMesh.traverse((e) => {
        e.isMesh && ((e.castShadow = !0), (e.receiveShadow = !0));
      }),
      player.add(currentCarMesh),
      updatePlayerLabel());
  }
  function toggleCarModel() {
    let e;
    ((e =
      "supercar" === carType
        ? "hypercar"
        : "hypercar" === carType
          ? "hypercar2"
          : "supercar"),
      selectCarType(e));
  }
  function onMouseMoveCam(e) {
    (updateCameraAngle(e.clientX - camLastPos.x, e.clientY - camLastPos.y),
      (camLastPos = { x: e.clientX, y: e.clientY }));
  }
  function onMouseDown(e) {
    if (settingsModal.classList.contains("active")) {
      const t = settingsModal
        .querySelector(".modal-content")
        .getBoundingClientRect();
      if (
        e.clientX >= t.left &&
        e.clientX <= t.right &&
        e.clientY >= t.top &&
        e.clientY <= t.bottom
      )
        return;
    } else if (vehicleModalOpen || pedestrianModalOpen) return;
    if (checkVehicleTap(e.clientX, e.clientY)) return void handleVehicleTap();
    if (e.target === timeBtn || e.target === shareBtn) return;
    const t = Date.now();
    if (t - lastTapTime < 250) {
      handleDoubleTap(e.clientX, e.clientY);
    }
    (lastTapTime = t);
    if (e.clientX >= window.innerWidth / 2) {
      (isManualCamera = !0),
        (manualCamTimer = 120),
        (camLastPos = { x: e.clientX, y: e.clientY }),
        document.addEventListener("mousemove", onMouseMoveCam),
        document.addEventListener("mouseup", function cleanup() {
          document.removeEventListener("mousemove", onMouseMoveCam);
          document.removeEventListener("mouseup", cleanup);
        });
    }
  }
  function onTouchStart(e) {
    if (shareModal.classList.contains("active")) {
      if (e.target === shareModal) return void closeShareModal();
      if (e.target.closest && e.target.closest("#share-modal-content")) return;
    }
    if (
      "INPUT" === e.target.tagName ||
      "TEXTAREA" === e.target.tagName ||
      e.target.closest("#chat-input-container")
    )
      return;
    e.preventDefault();
    const t = e.changedTouches,
      a = movementZone.getBoundingClientRect(),
      o = { x: a.left + a.width / 2, y: a.top + a.height / 2 },
      r = Date.now();
    if (r - lastTapTime < 250) {
      handleDoubleTap(t[0].clientX, t[0].clientY);
    }
    (lastTapTime = r);
    for (let e = 0; e < t.length; e++) {
      const a = t[e];
      if (checkVehicleTap(a.clientX, a.clientY)) {
        handleVehicleTap();
        continue;
      }
      if (a.target === timeBtn) {
        toggleDayNight();
        continue;
      }
      if (a.target === shareBtn) {
        openShareModal();
        continue;
      }
      if (
        settingsModal.classList.contains("active") ||
        vehicleModalOpen ||
        pedestrianModalOpen ||
        shareModal.classList.contains("active")
      )
        continue;
      const r = a.clientX - o.x,
        n = a.clientY - o.y,
        s = Math.sqrt(r * r + n * n);
      null === moveTouchId && s < 135
        ? ((moveTouchId = a.identifier), updateJoystick(a.clientX, a.clientY, o))
        : null === camTouchId &&
        ((camTouchId = a.identifier),
          (isManualCamera = !0),
          (manualCamTimer = 120),
          (camLastPos = { x: a.clientX, y: a.clientY }));
    }
  }
  function onTouchMove(e) {
    if (
      "INPUT" === e.target.tagName ||
      "TEXTAREA" === e.target.tagName ||
      e.target.closest("#chat-input-container")
    )
      return;
    e.preventDefault();
    const t = e.changedTouches,
      a = movementZone.getBoundingClientRect(),
      o = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
    for (let e = 0; e < t.length; e++) {
      const a = t[e];
      if (a.identifier === moveTouchId) updateJoystick(a.clientX, a.clientY, o);
      else if (a.identifier === camTouchId) {
        (updateCameraAngle(a.clientX - camLastPos.x, a.clientY - camLastPos.y),
          (camLastPos = { x: a.clientX, y: a.clientY }),
          (isManualCamera = !0),
          (manualCamTimer = 120));
      }
    }
  }
  function onTouchEnd(e) {
    if (
      "INPUT" === e.target.tagName ||
      "TEXTAREA" === e.target.tagName ||
      e.target.closest("#chat-input-container")
    )
      return;
    (e.preventDefault(),
      (isHolding || holdTimer) &&
      (clearTimeout(holdTimer),
        isHolding && (toggleCarModel(), (isHolding = !1))));
    const t = e.changedTouches;
    for (let e = 0; e < t.length; e++)
      (t[e].identifier === moveTouchId &&
        ((moveTouchId = null), updateMoveInputFromKeys()),
        t[e].identifier === camTouchId && (camTouchId = null));
  }
  function updateJoystick(e, t, a) {
    let o = e - a.x,
      r = t - a.y;
    const n = Math.sqrt(o * o + r * r);
    if (n > 90) {
      const e = 90 / n;
      ((o *= e), (r *= e));
    }
    ((stickKnob.style.transform = `translate(calc(-50% + ${o}px), calc(-50% + ${r}px))`),
      (moveInput.x = o / 90),
      (moveInput.y = r / 90));
  }
  function updateCameraAngle(e, t) {
    ((cameraAngle -= 0.005 * e),
      (cameraVerticalAngle -= 0.005 * t),
      (cameraVerticalAngle = Math.max(
        0.1,
        Math.min(Math.PI / 2 - 0.1, cameraVerticalAngle),
      )));
  }
  function centerCamera() {
    player &&
      ((cameraAngle = player.rotation.y + Math.PI),
        (cameraVerticalAngle = 0.5),
        (isManualCamera = !1),
        (manualCamTimer = 0));
  }
  function updateHeadingIndicator() {
    if (!player) return;
    const e = player.rotation.y - cameraAngle,
      t = Math.sin(e),
      a = -Math.cos(e),
      o = Math.atan2(t, a) * (180 / Math.PI);
    headingArrow.style.transform = `rotate(${o}deg)`;
  }
  function updatePlayerPointerIndicator() {
    if (!player || !playerPointerArrow) return;
    const e = socket && socket.connected,
      t = Object.keys(otherPlayers);
    if (e && t.length > 0) {
      playerPointerArrow.style.display = "block";
      let e = null,
        a = Infinity;
      const o = getActivePosition();
      if (
        (t.forEach((t) => {
          const r = otherPlayers[t];
          if (r && r.mesh) {
            const t = o.distanceToSquared(r.mesh.position);
            t < a && ((a = t), (e = r));
          }
        }),
          e)
      ) {
        const t = e.mesh.position.x - o.x,
          a = e.mesh.position.z - o.z,
          r = Math.atan2(t, a) - cameraAngle,
          n = Math.sin(r),
          s = -Math.cos(r),
          i = Math.atan2(n, s) * (180 / Math.PI);
        playerPointerArrow.style.transform = `rotate(${i}deg)`;
      }
    } else playerPointerArrow.style.display = "none";
  }
  function shortestAngleDist(e, t) {
    let a = t - e;
    for (; a > Math.PI;) a -= 2 * Math.PI;
    for (; a < -Math.PI;) a += 2 * Math.PI;
    return a;
  }
  function updatePhysics() {
    if (isGameOver) return;
    if ("pedestrian" === controlMode && userPedestrian) {
      const e = 0.25,
        t = 0.15,
        a = moveInput.x,
        o = moveInput.y,
        r = new THREE.Vector3();
      (camera.getWorldDirection(r), (r.y = 0), r.normalize());
      const n = new THREE.Vector3();
      n.crossVectors(r, new THREE.Vector3(0, 1, 0));
      const s = new THREE.Vector3();
      if (
        (s.addScaledVector(r, -o), s.addScaledVector(n, a), s.lengthSq() > 0.01)
      ) {
        if (
          (s.normalize(), userPedestrian.position.addScaledVector(s, e), o <= 0.2)
        ) {
          const e = Math.atan2(s.x, s.z);
          let a = shortestAngleDist(userPedestrian.rotation, e);
          userPedestrian.rotation += a * t;
        }
        const a = o > 0.2 ? -0.4 : 0.4;
        userPedestrian.animPhase += a;
        const r = 0.6 * Math.sin(userPedestrian.animPhase);
        ((userPedestrian.mesh.userData.limbs.legL.rotation.x = r),
          (userPedestrian.mesh.userData.limbs.legR.rotation.x = -r),
          (userPedestrian.mesh.userData.limbs.armL.rotation.x = -r),
          (userPedestrian.mesh.userData.limbs.armR.rotation.x = r));
      } else
        ((userPedestrian.mesh.userData.limbs.legL.rotation.x = 0),
          (userPedestrian.mesh.userData.limbs.legR.rotation.x = 0),
          (userPedestrian.mesh.userData.limbs.armL.rotation.x = 0),
          (userPedestrian.mesh.userData.limbs.armR.rotation.x = 0));
      return (
        userPedestrian.mesh.position.copy(userPedestrian.position),
        (userPedestrian.mesh.rotation.y = userPedestrian.rotation),
        void velocity.set(0, 0, 0)
      );
    }
    ((smoothedInputX += 0.2 * (moveInput.x - smoothedInputX)),
      (smoothedInputY += 0.2 * (moveInput.y - smoothedInputY)));
    const e = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
    let t = 0.97;
    const a = isLake(player.position.x, player.position.z);
    if ((a && (t = 0.999), Math.abs(smoothedInputX) > 0.001)) {
      const t = "hypercar" === carType || "hypercar2" === carType ? 0.045 : 0.035,
        a = Math.max(0.25, 1 - (e / MAX_SPEED) * 0.5),
        o = 2,
        r =
          Math.pow(Math.abs(smoothedInputX), o) * Math.sign(smoothedInputX) * 1.1;
      ((player.rotation.y -= r * t * a),
        Math.abs(smoothedInputX) > 0.5 &&
        e > 1 &&
        Math.random() < 0.2 &&
        emitWheelSmoke());
    }
    const o = player.rotation.y,
      r = Math.sin(o),
      n = Math.cos(o),
      s = Math.cos(o),
      i = -Math.sin(o);
    let l = velocity.x * r + velocity.z * n,
      d = velocity.x * s + velocity.z * i;
    if (Math.abs(smoothedInputY) > 0.01) {
      const e = -smoothedInputY;
      (((l > 0.3 && e < -0.05) || (l < -0.3 && e > 0.05)) &&
        ((t = 0.9), Math.random() < 0.15 && emitWheelSmoke()),
        (l += e * ACCELERATION * (a ? 0.15 : 1)));
    }
    l *= t;
    let c = 0.3;
    if (a) c = 0.995;
    else if (
      Math.abs(smoothedInputX) > 0.6 &&
      (e > 0.5 || Math.abs(moveInput.y) > 0.1 || Math.abs(smoothedInputX) > 0.7)
    ) {
      ((c = 0.3 + 0.66 * Math.min(1, (Math.abs(smoothedInputX) - 0.6) / 0.4)),
        Math.abs(smoothedInputX) > 0.75 &&
        Math.random() < 0.4 &&
        emitWheelSmoke());
    } else 0.9 === t && Math.abs(smoothedInputX) > 0.2 && (c = 0.85);
    ((d *= c),
      (velocity.x = r * l + s * d),
      (velocity.z = n * l + i * d),
      (velocity.y -= 0.02));
    const p = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
    if (p > MAX_SPEED) {
      const e = MAX_SPEED / p;
      ((velocity.x *= e), (velocity.z *= e), (l *= e));
    }
    if (currentCarMesh) {
      ((carPitch += 0.1 * (-0.4 * (l - lastForwardVel) - carPitch)),
        (carRoll += 0.1 * (0.11 * (d + smoothedInputX * e * 0.1) - carRoll)),
        (currentCarMesh.rotation.x = carPitch),
        (currentCarMesh.rotation.z = carRoll));
    }
    ((lastForwardVel = l),
      player.position.add(velocity),
      player.position.y < 0.05
        ? ((player.position.y = 0.05), (velocity.y = 0), (isAirborne = !1))
        : (isAirborne = !0));
    const h =
      "supercar" === carType
        ? { hw: 1.45, hl: 2.3 }
        : "hypercar" === carType
          ? { hw: 1.8, hl: 2.2 }
          : { hw: 1.9, hl: 2.4 },
      u = player.rotation.y,
      m = Math.cos(u),
      g = Math.sin(u);
    for (const e of activeChunks.values())
      if (e.obstacles)
        for (let t = 0; t < e.obstacles.length; t++) {
          const a = e.obstacles[t];
          if (a.isFallen) continue;
          let o = !1;
          const r = a.x - player.position.x,
            n = a.z - player.position.z;
          if (a.isLightpost || a.isTree) {
            const e = r * m - n * g,
              t = r * g + n * m,
              s = (a.isTree, 1);
            o =
              (e - Math.max(-h.hw, Math.min(e, h.hw))) ** 2 +
              (t - Math.max(-h.hl, Math.min(t, h.hl))) ** 2 <
              s * s;
          } else if (
            (a.isBuilding || a.isBillboard) &&
            ((o = intersectOBB(
              player.position.x,
              player.position.z,
              h.hw,
              h.hl,
              u,
              a.x,
              a.z,
              a.width / 2,
              a.depth / 2,
              a.rotation,
            )),
              !o && a.isBillboard)
          ) {
            const e = Math.cos(a.rotation),
              t = Math.sin(a.rotation),
              r = [3.5, -3.5];
            for (let n of r) {
              const r = a.x + e * n,
                s = a.z - t * n,
                i = r - player.position.x,
                l = s - player.position.z,
                d = i * m - l * g,
                c = i * g + l * m,
                p = 0.6;
              if (
                (d - Math.max(-h.hw, Math.min(d, h.hw))) ** 2 +
                (c - Math.max(-h.hl, Math.min(c, h.hl))) ** 2 <
                p * p
              ) {
                o = !0;
                break;
              }
            }
          }
          if (o && player.position.y < a.height) {
            if (a.isLightpost || a.isBillboard) {
              toppleLightPost(a, e);
              continue;
            }
            if (a.isTree) {
              toppleTree(a, e);
              continue;
            }
            return (
              explode(player.position, 16729088),
              explode(player.position, 16772608),
              void triggerGameOver()
            );
          }
        }
    for (let e = 0; e < trafficVehicles.length; e++) {
      const t = trafficVehicles[e];
      if (!t.mesh.visible) continue;
      const a = t.mesh.rotation.y,
        o = 1.45,
        r = 2.3;
      if (
        intersectOBB(
          player.position.x,
          player.position.z,
          h.hw,
          h.hl,
          u,
          t.mesh.position.x,
          t.mesh.position.z,
          o,
          r,
          a,
        )
      ) {
        const e = velocity.length(),
          a = new THREE.Vector3().subVectors(t.mesh.position, player.position);
        if (((a.y = 0), a.normalize(), e > 0.1))
          (t.pushedVelocity.addScaledVector(a, 0.8 * e),
            velocity.multiplyScalar(0.95),
            e > 1 && explode(t.mesh.position, t.color));
        else {
          const e =
            t.velocity.length() +
            (t.pushedVelocity ? t.pushedVelocity.length() : 0);
          velocity.addScaledVector(a, 0.5 * -e);
        }
        const o = 0.2;
        (t.mesh.position.addScaledVector(a, o),
          player.position.addScaledVector(a, -o));
      }
    }
  }
  function triggerGameOver() {
    const deathPos = { x: player.position.x, y: player.position.y, z: player.position.z };
    const deathColor = vehicleColors[carType] ? vehicleColors[carType].body : 16711680;
    socket && socket.emit("playerDeath", { position: deathPos, color: deathColor });

    ((isGameOver = !0),
      (player.visible = !1),
      (isFiringMobile = !1),
      (burstShotsRemaining = 0),
      updateUIForControlMode(),
      velocity.set(0, 0, 0),
      score > highScore &&
      ((highScore = score), localStorage.setItem("highScore", highScore)));
    const e = document.getElementById("game-over-modal"),
      t = document.getElementById("go-top-score");
    e &&
      t &&
      ((t.innerText = "Top Score: " + highScore), e.classList.add("active"));
    const a = document.querySelector(".instructions");
    (a && (a.style.opacity = 0), setTimeout(() => resetGame(), 2e3));
  }
  function resetGame() {
    ((isGameOver = !1),
      "pedestrian" === controlMode &&
      (userPedestrian &&
        userPedestrian.mesh &&
        scene.remove(userPedestrian.mesh),
        (userPedestrian = null),
        (controlMode = "vehicle")),
      updateUIForControlMode(),
      (player.visible = !0), player.position.set(initialSpawnX, 0.05, initialSpawnZ),
      player.rotation.set(0, 0, 0),
      velocity.set(0, 0, 0),
      (moveInput = { x: 0, y: 0 }),
      (score = 0),
      (scoreElement.innerText = "Score: 0"),
      centerCamera(),
      lastChunkUpdatePos.set(99999, 99999, 99999));
    const e = document.getElementById("game-over-modal");
    (e && e.classList.remove("active"),
      trafficVehicles.forEach((e) => {
        (scene.remove(e.mesh), trafficPool.push(e.mesh));
      }),
      (trafficVehicles.length = 0));
    const t = document.querySelector(".instructions");
    t &&
      ((t.innerHTML = isNightMode
        ? "Night Run<br>Left Stick: Drive"
        : "Day Run<br>Left Stick: Drive"),
        (t.style.opacity = 1),
        (t.style.animation = "none"),
        t.offsetHeight,
        (t.style.animation = "fadeOut 5s forwards"),
        (t.style.animationDelay = "2s"));
  }
  function toppleLightPost(e, t) {
    if (e.isFallen) return;
    e.isFallen = !0;
    const a = new THREE.Matrix4().makeScale(0, 0, 0);
    if (e.isLightpost) {
      (t.poleMesh &&
        (t.poleMesh.setMatrixAt(e.instanceIndex, a),
          (t.poleMesh.instanceMatrix.needsUpdate = !0)),
        t.bulbMesh &&
        (t.bulbMesh.setMatrixAt(e.instanceIndex, a),
          (t.bulbMesh.instanceMatrix.needsUpdate = !0)),
        t.armMesh &&
        (t.armMesh.setMatrixAt(e.instanceIndex, a),
          (t.armMesh.instanceMatrix.needsUpdate = !0)),
        t.spotMesh &&
        (t.spotMesh.setMatrixAt(e.instanceIndex, a),
          (t.spotMesh.instanceMatrix.needsUpdate = !0)));
      const o = new THREE.Group();
      (o.position.set(e.x, 0, e.z),
        (o.rotation.y = e.rotY || 0),
        scene.add(o),
        o.add(new THREE.Mesh(poleGeometry, poleMaterial)),
        o.add(new THREE.Mesh(poleBaseGeometry, poleMaterial)));
      const r = new THREE.Mesh(lightBulbGeometry, lightBulbMaterial);
      (r.position.set(0, 12.5, 0), o.add(r), addFallingObject(o, 13));
    } else if (e.isBillboard) {
      (t.billboardMesh &&
        (t.billboardMesh.setMatrixAt(e.instanceIndex, a),
          (t.billboardMesh.instanceMatrix.needsUpdate = !0)),
        t.billboardPostMesh &&
        (t.billboardPostMesh.setMatrixAt(e.postInstanceIndex, a),
          t.billboardPostMesh.setMatrixAt(e.postInstanceIndex + 1, a),
          (t.billboardPostMesh.instanceMatrix.needsUpdate = !0)));
      const o = new THREE.Group();
      (o.position.set(e.x, 0, e.z),
        (o.rotation.y = e.rotation || 0),
        scene.add(o),
        o.add(new THREE.Mesh(billboardGeometry, billboardMaterial)));
      const r = new THREE.Mesh(billboardPostGeometry, billboardPostMaterial);
      (r.position.set(-3.5, 0, 0), (r.castShadow = !0), o.add(r));
      const n = new THREE.Mesh(billboardPostGeometry, billboardPostMaterial);
      (n.position.set(3.5, 0, 0),
        (n.castShadow = !0),
        o.add(n),
        addFallingObject(o, 11));
    }
  }
  function toppleTree(e, t) {
    e.isFallen ||
      ((e.isFallen = !0),
        e.mesh &&
        t.mesh &&
        (t.mesh.remove(e.mesh),
          scene.add(e.mesh),
          e.mesh.position.set(e.x, 0, e.z),
          (e.mesh.matrixAutoUpdate = !0),
          e.mesh.updateMatrix(),
          addFallingObject(e.mesh, e.height)));
  }
  function addFallingObject(e, t) {
    const a = new THREE.Vector3(velocity.z, 0, -velocity.x).normalize();
    (fallingObjects.push({
      mesh: e,
      axis: a,
      angle: 0,
      speed: Math.max(0.02, 0.15 * velocity.length()),
      life: 300,
    }),
      velocity.multiplyScalar(0.7),
      explode(new THREE.Vector3(e.position.x, 2, e.position.z), 8947848),
      (score += 1),
      (scoreElement.innerText = "Score: " + score),
      spawnVoxelScore(e.position));
  }
  function updateFallingObjects() {
    for (let e = fallingObjects.length - 1; e >= 0; e--) {
      const t = fallingObjects[e];
      t.angle < Math.PI / 2 - 0.1
        ? ((t.angle += t.speed),
          (t.speed *= 0.98),
          t.mesh.rotateOnWorldAxis(t.axis, t.speed))
        : (t.life--,
          t.life <= 0 && (scene.remove(t.mesh), fallingObjects.splice(e, 1)));
    }
  }
  function updatePedestrians() {
    if (isGameOver) return;
    const e = 0.005 * Date.now(),
      t = player.position,
      a = 250;
    let o, r, n, s, i, l;
    activeObstacles.length = 0;
    for (let d = 0; d < allPedestrians.length; d++)
      ((o = allPedestrians[d]),
        o.isStationary || o.position.add(o.velocity),
        o.position.x > t.x + a && (o.position.x -= 500),
        o.position.x < t.x - a && (o.position.x += 500),
        o.position.z > t.z + a && (o.position.z -= 500),
        o.position.z < t.z - a && (o.position.z += 500),
        (r = o.position.x - t.x),
        (n = o.position.z - t.z),
        (s = r * r + n * n),
        s < 48400
          ? (o.mesh ||
            (pedestrianPool.length > 0
              ? ((o.mesh = pedestrianPool.pop()),
                (o.mesh.visible = !0),
                applyPedestrianColors(o.mesh, o.colors))
              : (o.mesh = buildPedestrianMesh(o))),
            o.isActive || (scene.add(o.mesh), (o.isActive = !0)),
            o.mesh.position.copy(o.position),
            (o.mesh.rotation.y = o.rotation),
            o.isStationary
              ? ((o.mesh.userData.limbs.legL.rotation.x = 0),
                (o.mesh.userData.limbs.legR.rotation.x = 0),
                (o.mesh.userData.limbs.armL.rotation.x = 0),
                (o.mesh.userData.limbs.armR.rotation.x = 0))
              : ((i = e + o.animPhase),
                (l = 0.6 * Math.sin(i)),
                (o.mesh.userData.limbs.legL.rotation.x = l),
                (o.mesh.userData.limbs.legR.rotation.x = -l),
                (o.mesh.userData.limbs.armL.rotation.x = -l),
                (o.mesh.userData.limbs.armR.rotation.x = l)),
            activeObstacles.push(o))
          : o.isActive &&
          (scene.remove(o.mesh),
            (o.isActive = !1),
            o.mesh && (pedestrianPool.push(o.mesh), (o.mesh = null))));
  }
  function checkCollisions() {
    if (isGameOver) return;
    const e =
      "supercar" === carType
        ? { hw: 1.45, hl: 2.3 }
        : "hypercar" === carType
          ? { hw: 1.8, hl: 2.2 }
          : { hw: 1.9, hl: 2.4 },
      t = player.rotation.y,
      a = Math.cos(t),
      o = Math.sin(t);
    for (let t = activeObstacles.length - 1; t >= 0; t--) {
      const r = activeObstacles[t],
        n = 0.5,
        s = r.position.x - player.position.x,
        i = r.position.z - player.position.z,
        l = s * a - i * o,
        d = s * o + i * a;
      (l - Math.max(-e.hw, Math.min(l, e.hw))) ** 2 +
        (d - Math.max(-e.hl, Math.min(d, e.hl))) ** 2 <
        n * n &&
        (explode(r.position),
          spawnVoxelScore(r.position),
          (r.position.x = player.position.x + 300 * (Math.random() - 0.5)),
          (r.position.z = player.position.z + 300 * (Math.random() - 0.5)),
          r.isActive && (scene.remove(r.mesh), (r.isActive = !1)),
          score++,
          (scoreElement.innerText = "Score: " + score));
    }
  }
  function emitWheelSmoke() {
    if (!player) return;
    let e = [];
    e =
      "supercar" === carType
        ? [
          { x: -1.2, z: 1.6 },
          { x: 1.2, z: 1.6 },
          { x: -1.25, z: -1.4 },
          { x: 1.25, z: -1.4 },
        ]
        : "hypercar" === carType
          ? [
            { x: -1.32, z: 1.4 },
            { x: 1.32, z: 1.4 },
            { x: -1.38, z: -1.2 },
            { x: 1.38, z: -1.2 },
          ]
          : [
            { x: -1.35, z: 1.6 },
            { x: 1.35, z: 1.6 },
            { x: -1.45, z: -1.2 },
            { x: 1.45, z: -1.2 },
          ];
    const t = player.rotation.y,
      a = Math.cos(t),
      o = Math.sin(t);
    e.forEach((e) => {
      const t = e.x * a + e.z * o,
        r = -e.x * o + e.z * a;
      spawnSmokeParticle(
        new THREE.Vector3(
          player.position.x + t,
          player.position.y + 0.2,
          player.position.z + r,
        ),
      );
    });
  }
  function getDebrisMaterial(e) {
    return (
      debrisMaterialCache.has(e) ||
      debrisMaterialCache.set(e, new THREE.MeshBasicMaterial({ color: e })),
      debrisMaterialCache.get(e)
    );
  }
  function getParticleFromPool() {
    return particlePool.length > 0 ? particlePool.pop() : null;
  }
  function spawnSmokeParticle(e) {
    let t = getParticleFromPool();
    if (t)
      ((t.geometry = smokeBaseGeometry),
        t.userData &&
          "smoke" === t.userData.type &&
          t.material &&
          t.material.isMeshBasicMaterial
          ? ((t.material.opacity = 0.4), t.material.color.setHex(14540253))
          : (t.material = new THREE.MeshBasicMaterial({
            color: 14540253,
            transparent: !0,
            opacity: 0.4,
          })));
    else {
      const e = new THREE.MeshBasicMaterial({
        color: 14540253,
        transparent: !0,
        opacity: 0.4,
      });
      t = new THREE.Mesh(smokeBaseGeometry, e);
    }
    (t.scale.setScalar(0.4 * Math.random() + 0.2),
      t.position.copy(e),
      (t.position.x += 0.5 * (Math.random() - 0.5)),
      (t.position.z += 0.5 * (Math.random() - 0.5)),
      t.rotation.set(0, 0, 0),
      (t.userData = {
        type: "smoke",
        life: 1,
        velocity: new THREE.Vector3(
          0.05 * (Math.random() - 0.5),
          0.05 + 0.05 * Math.random(),
          0.05 * (Math.random() - 0.5),
        ),
      }),
      scene.add(t),
      particles.push(t));
  }
  function explode(e, t = 16711680, count = 3) {
    const a = getDebrisMaterial(t);
    for (let t = 0; t < count; t++) {
      let t = getParticleFromPool();
      (t
        ? ((t.geometry = debrisGeometry), (t.material = a))
        : (t = new THREE.Mesh(debrisGeometry, a)),
        t.scale.set(1, 1, 1),
        t.position.copy(e),
        (t.position.y += 1.5),
        t.rotation.set(0, 0, 0),
        (t.userData = {
          type: "debris",
          life: 1,
          velocity: new THREE.Vector3(
            1 * (Math.random() - 0.5),
            1 * Math.random() + 0.2,
            1 * (Math.random() - 0.5),
          ),
        }),
        scene.add(t),
        particles.push(t));
    }
  }
  function createSnow() {
    const e = [],
      t = [];
    const _snowParticles = isMobile ? 200 : 500;
    for (let a = 0; a < _snowParticles; a++)
      (e.push(
        320 * (Math.random() - 0.5),
        60 * Math.random() - 20,
        320 * (Math.random() - 0.5),
      ),
        t.push(
          2 * (Math.random() - 0.5),
          5 * -Math.random() - 2,
          2 * (Math.random() - 0.5),
        ));
    ((snowGeo = new THREE.BufferGeometry()),
      snowGeo.setAttribute("position", new THREE.Float32BufferAttribute(e, 3)),
      snowGeo.setAttribute("velocity", new THREE.Float32BufferAttribute(t, 3)));
    const a = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPlayerPos: { value: new THREE.Vector3() },
        uRange: { value: new THREE.Vector3(320, 80, 320) },
      },
      vertexShader:
        "\n                uniform float uTime;\n                uniform vec3 uPlayerPos;\n                uniform vec3 uRange;\n                \n                attribute vec3 velocity;\n                \n                void main() {\n                    // 1. Simulate continuous movement based on time\n                    vec3 movedPos = position + velocity * uTime;\n                    \n                    // 2. Relative position to player\n                    vec3 relPos = movedPos - uPlayerPos;\n                    \n                    // 3. Wrap around (Infinite box)\n                    vec3 halfRange = uRange * 0.5;\n                    vec3 wrapped = mod(relPos + halfRange, uRange);\n                    vec3 localPos = wrapped - halfRange;\n                    \n                    // 4. Final world position\n                    vec3 finalPos = uPlayerPos + localPos;\n                    \n                    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);\n                    \n                    // Size attenuation\n                    gl_PointSize = 120.0 / -mvPosition.z; \n                    gl_Position = projectionMatrix * mvPosition;\n                }\n            ",
      fragmentShader:
        "\n                void main() {\n                    // Simple circular particle\n                    vec2 coord = gl_PointCoord - vec2(0.5);\n                    if(length(coord) > 0.5) discard;\n                    gl_FragColor = vec4(1.0, 1.0, 1.0, 0.7);\n                }\n            ",
      transparent: !0,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
    });
    ((snowSystem = new THREE.Points(snowGeo, a)),
      (snowSystem.frustumCulled = !1),
      scene.add(snowSystem));
  }
  function updateSnow() {
    player &&
      snowSystem &&
      (snowSystem.material.uniforms.uPlayerPos.value.copy(getActivePosition()),
        (snowSystem.material.uniforms.uTime.value = 0.001 * performance.now()));
  }
  function updateParticles() {
    for (let e = particles.length - 1; e >= 0; e--) {
      const t = particles[e];
      (t.position.add(t.userData.velocity),
        "smoke" === t.userData.type
          ? ((t.rotation.x += 0.05),
            (t.rotation.y += 0.05),
            t.scale.addScalar(0.04),
            (t.userData.life -= 0.025),
            t.material.opacity > 0 &&
            (t.material.opacity = 0.4 * t.userData.life))
          : ((t.userData.velocity.y -= 0.03),
            (t.rotation.x += 0.1),
            (t.rotation.y += 0.1),
            t.position.y < 0 &&
            ((t.userData.velocity.y *= -0.5), (t.position.y = 0)),
            (t.userData.life -= 0.05),
            t.scale.setScalar(t.userData.life)),
        t.userData.life <= 0 &&
        (scene.remove(t),
          particles.splice(e, 1),
          particlePool.length < 100 && particlePool.push(t)));
    }
  }
  function spawnVoxelScore(e) {
    const t = new THREE.Group();
    ([
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 3, y: 1 },
      { x: 3, y: 0 },
      { x: 3, y: -1 },
      { x: 2.2, y: 0.8 },
    ].forEach((e) => {
      const a = new THREE.Mesh(voxelScoreGeometry, voxelScoreMaterial);
      (a.position.set(0.5 * e.x, 0.5 * e.y, 0), t.add(a));
    }),
      t.position.copy(e),
      (t.position.y += 3),
      t.lookAt(camera.position));
    const a = new THREE.Vector3();
    camera.getWorldPosition(a);
    const o = Math.atan2(a.x - e.x, a.z - e.z);
    (t.rotation.set(0, o, 0), scene.add(t));
    const r = e.x - player.position.x,
      n = e.z - player.position.z,
      s = Math.sqrt(r * r + n * n) || 1,
      i = new THREE.Vector3((r / s) * 0.3, 0.4, (n / s) * 0.3);
    floatingTexts.push({ type: "voxel", mesh: t, velocity: i, life: 1 });
  }
  function updateFloatingTexts() {
    for (let e = floatingTexts.length - 1; e >= 0; e--) {
      const t = floatingTexts[e];
      (t.mesh.position.add(t.velocity),
        (t.velocity.y -= 0.015),
        (t.life -= 0.015));
      const a = Math.max(0, t.life);
      (t.mesh.scale.setScalar(a),
        t.life <= 0 && (scene.remove(t.mesh), floatingTexts.splice(e, 1)));
    }
  }
  function updateCamera() {
    let e = player;
    if (
      ("pedestrian" === controlMode && userPedestrian && (e = userPedestrian),
        isManualCamera)
    )
      (manualCamTimer--, manualCamTimer <= 0 && (isManualCamera = !1));
    else if ("vehicle" === controlMode && velocity.length() > 0.1) {
      const e = player.rotation.y + Math.PI,
        t = shortestAngleDist(cameraAngle, e);
      cameraAngle += 0.05 * t;
      cameraVerticalAngle += 0.02 * (0.5 - cameraVerticalAngle);
    } else if ("pedestrian" === controlMode && userPedestrian) {
      if (moveInput.y <= 0.2) {
        const e = userPedestrian.rotation + Math.PI,
          t = shortestAngleDist(cameraAngle, e);
        cameraAngle += 0.1 * t;
      }
      cameraVerticalAngle += 0.02 * (0.4 - cameraVerticalAngle);
    }
    const t = 25 * Math.cos(cameraVerticalAngle),
      a = 25 * Math.sin(cameraVerticalAngle),
      o = t * Math.sin(cameraAngle),
      r = t * Math.cos(cameraAngle),
      n = new THREE.Vector3(e.position.x + o, e.position.y + a, e.position.z + r);
    (camera.position.lerp(n, 0.1), camera.lookAt(e.position));
  }
  function updateFPS() {
    frameCount++;
    const e = performance.now();
    e - lastTime >= 1e3 &&
      ((fpsElement.innerText = "FPS: " + frameCount),
        (frameCount = 0),
        (lastTime = e));
  }
  function createCrosshair() {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "white";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, 32);
    ctx.lineTo(54, 32);
    ctx.moveTo(32, 10);
    ctx.lineTo(32, 54);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      sizeAttenuation: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(0.04, 0.04, 1);
    sprite.renderOrder = 1000;
    sprite.visible = false;
    scene.add(sprite);
    return sprite;
  }

  function createRifle() {
    const group = new THREE.Group();
    const matDark = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.3, metalness: 0.7 });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.2, metalness: 0.9 });
    const matGlow = new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 2 });
    const matCarbon = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.8, metalness: 0.1 });

    const bodyGeo = new THREE.BoxGeometry(0.4, 0.08, 0.04);
    const body = new THREE.Mesh(bodyGeo, matDark);
    body.position.x = -0.05;
    group.add(body);

    const barrelGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.3, 8);
    barrelGeo.rotateZ(Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeo, matMetal);
    barrel.position.x = 0.25;
    barrel.position.y = 0.01;
    group.add(barrel);

    const muzzleGeo = new THREE.BoxGeometry(0.04, 0.03, 0.03);
    const muzzle = new THREE.Mesh(muzzleGeo, matDark);
    muzzle.position.x = 0.4;
    muzzle.position.y = 0.01;
    group.add(muzzle);

    const stockGeo = new THREE.BoxGeometry(0.12, 0.12, 0.045);
    const stock = new THREE.Mesh(stockGeo, matDark);
    stock.position.x = -0.28;
    stock.position.y = -0.01;
    group.add(stock);

    const buttGeo = new THREE.BoxGeometry(0.02, 0.13, 0.05);
    const butt = new THREE.Mesh(buttGeo, matCarbon);
    butt.position.x = -0.34;
    butt.position.y = -0.1;
    group.add(butt);

    const magGeo = new THREE.BoxGeometry(0.05, 0.12, 0.035);
    magGeo.rotateZ(0.2);
    const mag = new THREE.Mesh(magGeo, matDark);
    mag.position.x = -0.18;
    mag.position.y = -0.06;
    group.add(mag);

    const gripGeo = new THREE.BoxGeometry(0.04, 0.09, 0.035);
    gripGeo.rotateZ(-0.4);
    const grip = new THREE.Mesh(gripGeo, matCarbon);
    grip.position.x = 0.05;
    grip.position.y = -0.08;
    group.add(grip);

    const scopeGeo = new THREE.BoxGeometry(0.12, 0.04, 0.04);
    const scope = new THREE.Mesh(scopeGeo, matDark);
    scope.position.y = 0.08;
    scope.position.x = -0.05;
    group.add(scope);

    const neon1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.005, 0.042), matGlow);
    neon1.position.x = -0.05;
    neon1.position.y = 0.02;
    group.add(neon1);

    group.scale.set(4, 4, 4); // Scaled for pedestrian model
    return group;
  }
  const bulletGeo = new THREE.SphereGeometry(0.1, 8, 8);
  const bulletMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });

  function createBullet(position, direction, ownerId, inheritedVelocity = null) {
    const bullet = new THREE.Mesh(bulletGeo, bulletMat);
    bullet.position.copy(position);

    bullet.userData.velocity = direction.clone().multiplyScalar(2.0);
    if (inheritedVelocity) {
      bullet.userData.velocity.add(inheritedVelocity);
    }
    bullet.userData.life = 100;
    bullet.userData.ownerId = ownerId;
    scene.add(bullet);
    bullets.push(bullet);
  }

  function handleDoubleTap(e, t) {
    if (
      settingsModal.classList.contains("active") ||
      vehicleModalOpen ||
      pedestrianModalOpen ||
      shareModal.classList.contains("active")
    )
      return;
    (mouse.x = (e / window.innerWidth) * 2 - 1),
      (mouse.y = -(t / window.innerHeight) * 2 + 1),
      raycaster.setFromCamera(mouse, camera);
    const a = raycaster.intersectObjects(scene.children, !0);
    if (a.length > 0) {
      const e = a.find((e) => e.object !== targetCrosshair);
      if (e) {
        (targetPos = e.point.clone()),
          targetCrosshair.position.copy(targetPos),
          (targetCrosshair.visible = !0),
          (lastTargetTime = performance.now()),
          (burstShotsRemaining = 3);
      }
    }
  }

  function updateRecoil() {
    if (userPedestrian && userPedestrian.mesh && userPedestrian.mesh.userData.rifle) {
      const rifle = userPedestrian.mesh.userData.rifle;
      rifle.userData.recoil = (rifle.userData.recoil || 0) * 0.8;
      rifle.position.x = 0.2 - rifle.userData.recoil;
    }
    if (player && player.userData.carRifle) {
      const rifle = player.userData.carRifle;
      rifle.userData.recoil = (rifle.userData.recoil || 0) * 0.8;
      rifle.position.set(0.5 - rifle.userData.recoil, 2.0, 0.5);
    }
  }
  function shoot() {
    let worldMuzzlePos = new THREE.Vector3();
    let direction = new THREE.Vector3(0, 0, 1);
    let inheritedVel = null;

    if ("pedestrian" === controlMode && userPedestrian && userPedestrian.mesh) {
      const rifle = userPedestrian.mesh.userData.rifle;
      if (!rifle) return;
      rifle.userData.recoil = (rifle.userData.recoil || 0) + 0.3;
      worldMuzzlePos.set(0.4, 0, 0);
      rifle.localToWorld(worldMuzzlePos);
      if (targetPos && burstShotsRemaining > 0) {
        direction.subVectors(targetPos, worldMuzzlePos);
        direction.x += (Math.random() - 0.5) * 2;
        direction.z += (Math.random() - 0.5) * 2;
      } else {
        direction.applyQuaternion(userPedestrian.mesh.quaternion);
      }
    } else if ("vehicle" === controlMode && player) {
      // Position muzzle beside the driver window (slightly left and forward)
      worldMuzzlePos.set(-1.2, 1.2, 1.5);
      player.localToWorld(worldMuzzlePos);
      if (targetPos && burstShotsRemaining > 0) {
        direction.subVectors(targetPos, worldMuzzlePos);
        direction.x += (Math.random() - 0.5) * 4;
        direction.z += (Math.random() - 0.5) * 4;
      } else {
        direction.applyQuaternion(player.quaternion);
      }
      inheritedVel = velocity.clone();

      // Briefly show the rifle beside the car
      if (!player.userData.carRifle) {
        player.userData.carRifle = createRifle();
        player.add(player.userData.carRifle);
      }
      const carRifle = player.userData.carRifle;
      carRifle.userData.recoil = (carRifle.userData.recoil || 0) + 0.3;
      carRifle.position.set(0.5 - carRifle.userData.recoil, 2.0, 0.5);
      carRifle.rotation.set(0, -Math.PI / 2, 0);
      carRifle.visible = true;
      clearTimeout(player.userData.carRifleTimer);
      player.userData.carRifleTimer = setTimeout(() => {
        if (player.userData.carRifle) player.userData.carRifle.visible = false;
      }, 100);
    } else {
      return;
    }

    direction.y = 0;
    direction.normalize();

    createBullet(worldMuzzlePos, direction, socket ? socket.id : null, inheritedVel);

    if (socket && socket.connected) {
      socket.emit("playerShoot", {
        position: { x: worldMuzzlePos.x, y: worldMuzzlePos.y, z: worldMuzzlePos.z },
        direction: { x: direction.x, y: direction.y, z: direction.z },
        velocity: inheritedVel ? { x: inheritedVel.x, y: inheritedVel.y, z: inheritedVel.z } : null,
        isPedestrian: "pedestrian" === controlMode
      });
    }
  }
  function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.position.add(b.userData.velocity);
      b.userData.life--;

      // Collision check with pedestrians (activeObstacles)
      for (let j = activeObstacles.length - 1; j >= 0; j--) {
        const p = activeObstacles[j];
        const dx = b.position.x - p.position.x;
        const dz = b.position.z - p.position.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < 4) { // Hit radius
          explode(p.position);
          spawnVoxelScore(p.position);
          p.position.x = player.position.x + 300 * (Math.random() - 0.5);
          p.position.z = player.position.z + 300 * (Math.random() - 0.5);
          if (p.isActive) {
            scene.remove(p.mesh);
            p.isActive = false;
          }
          score++;
          scoreElement.innerText = "Score: " + score;
          b.userData.life = 0; // Destroy bullet
          break;
        }
      }

      if (b.userData.life <= 0) {
        scene.remove(b);
        bullets.splice(i, 1);
        continue;
      }

      // Collision check with other players
      for (const id in otherPlayers) {
        if (id === b.userData.ownerId) continue;
        const p = otherPlayers[id];
        if (!p.mesh) continue;
        const distSq = b.position.distanceToSquared(p.mesh.position);
        if (distSq < 4) {
          explode(p.mesh.position);
          if (b.userData.ownerId === (socket ? socket.id : null)) {
            spawnVoxelScore(p.mesh.position);
            score++;
            scoreElement.innerText = "Score: " + score;
          }
          b.userData.life = 0;
          break;
        }
      }

      if (b.userData.life <= 0) {
        scene.remove(b);
        bullets.splice(i, 1);
        continue;
      }

      // Collision check with local player
      if (b.userData.ownerId !== (socket ? socket.id : null)) {
        const myPos = ("pedestrian" === controlMode && userPedestrian && userPedestrian.mesh) ? userPedestrian.mesh.position : player.position;
        const distSq = b.position.distanceToSquared(myPos);
        if (distSq < 4) {
          explode(myPos);
          triggerGameOver();
          b.userData.life = 0;
        }
      }

      if (b.userData.life <= 0) {
        scene.remove(b);
        bullets.splice(i, 1);
      }
    }
  }
  function animate() {
    (requestAnimationFrame(animate), updateFPS(), globalFrame++);
    const e = performance.now();
    if (player && !vehicleModalOpen && !pedestrianModalOpen) {
      if (
        (updatePhysics(),
          updateRecoil(),
          globalFrame % 15 == 0 && updateChunks(),
          globalFrame % 1 == 0 && updatePedestrians(),
          globalFrame % 1 == 0 && updateBullets(),
          globalFrame % 1 == 0 && checkCollisions(),
          globalFrame % 1 == 0 && updateParticles(),
          updateFallingObjects(),
          updateFloatingTexts(),
          updateSnow(),
          updateCamera(),
          updateHeadingIndicator(),
          updatePlayerPointerIndicator(),
          globalFrame % 1 == 0 && updateTraffic(e),
          socket && player && globalFrame % 3 == 0)
      ) {
        const e = getActivePosition(),
          t =
            "pedestrian" === controlMode && userPedestrian
              ? userPedestrian.rotation
              : player.rotation.y;
        let a = null;
        ("pedestrian" === controlMode &&
          (a = {
            x: player.position.x,
            y: player.position.y,
            z: player.position.z,
            rotation: player.rotation.y,
            type: carType,
          }),
          socket.emit("playerMovement", {
            x: e.x,
            y: e.y,
            z: e.z,
            rotation: t,
            vehicleType: carType,
            isPedestrian: "pedestrian" === controlMode,
            vehicleData: a,
          }));
      }
      // Shooting logic (check every frame)
      if (burstShotsRemaining > 0 && e - lastFireTime > 100) {
        shoot();
        burstShotsRemaining--;
        lastFireTime = e;
      }
      if (targetCrosshair.visible && performance.now() - lastTargetTime > 1000) {
        targetCrosshair.visible = false;
      }
      updateRemotePlayers();
      const t = getActivePosition();
      if (
        (sunLight &&
          t.distanceToSquared(lastLightUpdatePos) > 1600 &&
          (lastLightUpdatePos.copy(t),
            sunLight.position.set(t.x + 50, 100, t.z + 50),
            sunLight.target.position.copy(t),
            sunLight.target.updateMatrixWorld()),
          !isAirborne)
      ) {
        if (Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z) > 0.01) {
          const t =
            "hypercar" === carType || "hypercar2" === carType ? 0.03 : 0.015,
            a = "hypercar" === carType || "hypercar2" === carType ? 0.02 : 0.05;
          player.position.y = 0.05 + Math.sin(e * t) * a;
        }
      }
    }
    (renderer.clear(),
      renderer.render(scene, camera),
      miniatureGroupSuper && (miniatureGroupSuper.rotation.y += 0.02),
      miniatureGroupHyper && (miniatureGroupHyper.rotation.y += 0.02),
      settingsModal.classList.contains("active") &&
      (settingsMiniatureRendererSuper &&
        settingsMiniatureRendererSuper.render(
          settingsMiniatureSceneSuper,
          settingsMiniatureCameraSuper,
        ),
        settingsMiniatureRendererHyper &&
        settingsMiniatureRendererHyper.render(
          settingsMiniatureSceneHyper,
          settingsMiniatureCameraHyper,
        ),
        settingsMiniatureRendererHyper2 &&
        settingsMiniatureRendererHyper2.render(
          settingsMiniatureSceneHyper2,
          settingsMiniatureCameraHyper2,
        )),
      miniatureGroupHyper2 && (miniatureGroupHyper2.rotation.y += 0.02),
      vehicleModalOpen && modalRenderer.render(modalScene, modalCamera),
      pedestrianModalOpen &&
      pedModalRenderer.render(pedModalScene, pedModalCamera));
  }
  function updateMoveInputFromKeys() {
    if (
      vehicleModalOpen ||
      pedestrianModalOpen ||
      settingsModal.classList.contains("active") ||
      shareModal.classList.contains("active") ||
      isChatting
    )
      return;
    let e = 0,
      t = 0;
    if (
      ((keysPressed.w || keysPressed.ArrowUp) && (t -= 1),
        (keysPressed.s || keysPressed.ArrowDown) && (t += 1),
        (keysPressed.a || keysPressed.ArrowLeft) && (e -= 1),
        (keysPressed.d || keysPressed.ArrowRight) && (e += 1),
        0 !== e || 0 !== t)
    ) {
      const a = Math.sqrt(e * e + t * t);
      ((e /= a), (t /= a));
    }
    ((moveInput.x = e), (moveInput.y = t));
    const a = 90 * e,
      o = 90 * t;
    stickKnob &&
      (stickKnob.style.transform = `translate(calc(-50% + ${a}px), calc(-50% + ${o}px))`);
  }
  function onWindowResize() {
    isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      ) || window.innerWidth < 768;
    updateUIForControlMode();
    if (
      ((camera.aspect = window.innerWidth / window.innerHeight),
        camera.updateProjectionMatrix(),
        renderer.setSize(window.innerWidth, window.innerHeight),
        vehicleModalOpen && modalRenderer)
    ) {
      const e = vehicleModal.clientWidth,
        t = vehicleModal.clientHeight;
      (modalRenderer.setSize(e, t, !1),
        (modalCamera.aspect = e / t),
        modalCamera.updateProjectionMatrix());
    }
    if (pedestrianModalOpen && pedModalRenderer) {
      const e = pedestrianModal.clientWidth,
        t = pedestrianModal.clientHeight;
      (pedModalRenderer.setSize(e, t, !1),
        (pedModalCamera.aspect = e / t),
        pedModalCamera.updateProjectionMatrix());
    }
  }
  function initSocket() {
    let e = localStorage.getItem("serverIP");
    if (e || "3000" !== window.location.port) {
      e || (e = "172.16.1.218");
      let t = e;
      (t.startsWith("http") || (t = "http://" + t),
        /:\d+$/.test(t) || t.startsWith("https") || (t += ":3000"),
        "https:" === location.protocol &&
        t.startsWith("http:") &&
        console.warn(
          "Mixed Content Warning: Connecting to HTTP server from HTTPS page.",
        ),
        console.log("Attempting to connect to:", t),
        (socket = io(t)));
    } else
      (console.log("Running on game server port, connecting to self."),
        (socket = io()),
        (e = window.location.hostname));
    (socket.on("connect", () => {
      console.log("Connected to server");
      closeMultiplayerModal();
      const e = document.getElementById("chat-container");
      e && (e.style.display = "flex");
      const t = localStorage.getItem("playerUsername") || "";
      socket.emit("updatePlayerDetails", {
        vehicleColors: vehicleColors,
        username: t,
        pedestrianColors: defaultPedestrianColors,
      });
    }),
      socket.on("connect_error", (e) => {
        console.error("Connection failed", e);
        const t = document.getElementById("chat-container");
        t && (t.style.display = "none");
        let a = `Could not connect to ${connectionUrl}.\n`;
        ("https:" === location.protocol && connectionUrl.startsWith("http:")
          ? (a +=
            '\nPOSSIBLE CAUSE: You are playing on HTTPS but the server is HTTP. Browsers block this ("Mixed Content").\nTry using ngrok to get an HTTPS url for your server, or play the game via HTTP (if possible).')
          : (a +=
            "\nCheck:\n1. Server is running (port 3000)\n2. Correct IP address (Public IP if over internet)\n3. Port Forwarding is set up correctly in your router.\n4. Windows Firewall is allowing Node.js connections."),
          window.hasAlertedError || (alert(a), (window.hasAlertedError = !0)));
      }),
      socket.on("disconnect", () => {
        const e = document.getElementById("chat-container");
        e && (e.style.display = "none");
      }),
      socket.on("currentPlayers", (e) => {
        Object.keys(e).forEach((t) => {
          t !== socket.id && addOtherPlayer(e[t]);
        });
      }),
      socket.on("newPlayer", (e) => {
        addOtherPlayer(e);
      }),
      socket.on("playerDisconnected", (e) => {
        removeOtherPlayer(e);
      }),
      socket.on("playerMoved", (e) => {
        if (otherPlayers[e.id]) {
          otherPlayers[e.id].targetPos = {
            x: e.x,
            y: e.y,
            z: e.z,
            rotation: e.rotation,
          };
          const t = otherPlayers[e.id].isPedestrian,
            a = e.isPedestrian;
          if (t !== a) return (removeOtherPlayer(e.id), void addOtherPlayer(e));
          !a &&
            e.vehicleType &&
            otherPlayers[e.id].vehicleType !== e.vehicleType &&
            (removeOtherPlayer(e.id), addOtherPlayer(e));
        } else addOtherPlayer(e);
      }),
      socket.on("playerDetailsUpdated", (e) => {
        otherPlayers[e.id] &&
          (e.vehicleColors &&
            ((otherPlayers[e.id].vehicleColors = e.vehicleColors),
              otherPlayers[e.id].isPedestrian || updateRemotePlayerVisuals(e.id)),
            e.pedestrianColors &&
            ((otherPlayers[e.id].pedestrianColors = e.pedestrianColors),
              otherPlayers[e.id].isPedestrian &&
              otherPlayers[e.id].mesh &&
              applyPedestrianColors(otherPlayers[e.id].mesh, e.pedestrianColors)),
            void 0 !== e.username &&
            ((otherPlayers[e.id].username = e.username),
              updateRemoteUsername(e.id, e.username)));
      }),
      socket.on("receiveChat", (e) => {
        addChatMessage(e.username, e.message);
      }),
      socket.on("playerShot", (data) => {
        const pos = new THREE.Vector3(data.position.x, data.position.y, data.position.z);
        const dir = new THREE.Vector3(data.direction.x, data.direction.y, data.direction.z);
        const vel = data.velocity ? new THREE.Vector3(data.velocity.x, data.velocity.y, data.velocity.z) : null;
        createBullet(pos, dir, data.id, vel);
      }),
      socket.on("playerExploded", (data) => {
        const pos = new THREE.Vector3(data.position.x, data.position.y, data.position.z);
        explode(pos, data.color || 16711680, 15);
        explode(pos, 16772608, 10); // Second orange explosion
      }));
  }
  function addOtherPlayer(e) {
    if (otherPlayers[e.id]) return;
    let t,
      a = null;
    if (e.isPedestrian) {
      if (
        ((t = buildPedestrianMesh({
          isUser: !0,
          colors: e.pedestrianColors || {
            shirt: 1118481,
            pants: 1118481,
            skin: 16764074,
            robe: 0,
            hat: 5592405,
          },
        })),
          e.vehicleData)
      ) {
        const t = e.vehicleData,
          o = t.type || "hypercar";
        let r = 16711680,
          n = 0,
          s = 2241348;
        (e.vehicleColors &&
          e.vehicleColors[o] &&
          ((r = e.vehicleColors[o].body),
            (n = e.vehicleColors[o].spoiler),
            (s = e.vehicleColors[o].windshield || 2241348)),
          (a = createVehicle({
            type: o,
            bodyColor: r,
            spoilerColor: n,
            windshieldColor: s,
            addLights: !1,
            scale: 1.8,
          })),
          a.traverse((e) => {
            e.isMesh && ((e.castShadow = !0), (e.receiveShadow = !0));
          }),
          a.position.set(t.x, t.y, t.z),
          (a.rotation.y = t.rotation),
          scene.add(a));
      }
    } else {
      const a = e.vehicleType || "hypercar";
      let o = 16711680,
        r = 0,
        n = 2241348;
      e.vehicleColors &&
        e.vehicleColors[a] &&
        ((o = e.vehicleColors[a].body),
          (r = e.vehicleColors[a].spoiler),
          (n = e.vehicleColors[a].windshield || 2241348));
      const s = createVehicle({
        type: a,
        bodyColor: o,
        spoilerColor: r,
        windshieldColor: n,
        addLights: !1,
        scale: 1.8,
      });
      (s.traverse((e) => {
        e.isMesh && ((e.castShadow = !0), (e.receiveShadow = !0));
      }),
        (t = new THREE.Group()),
        t.add(s));
    }
    (t.position.set(e.x, e.y, e.z),
      (t.rotation.y = e.rotation),
      (otherPlayers[e.id] = {
        mesh: t,
        parkedCar: a,
        targetPos: { x: e.x, y: e.y, z: e.z, rotation: e.rotation },
        vehicleType: e.vehicleType,
        vehicleColors: e.vehicleColors,
        username: e.username,
        isPedestrian: e.isPedestrian,
        pedestrianColors: e.pedestrianColors,
      }),
      e.username && updateRemoteUsername(e.id, e.username),
      scene.add(t));
  }
  function removeOtherPlayer(e) {
    otherPlayers[e] &&
      (scene.remove(otherPlayers[e].mesh),
        otherPlayers[e].parkedCar && scene.remove(otherPlayers[e].parkedCar),
        delete otherPlayers[e]);
  }
  function updateRemotePlayerVisuals(e) {
    const t = otherPlayers[e];
    if (!(t && t.mesh && t.vehicleColors && t.vehicleType)) return;
    const a = t.vehicleColors[t.vehicleType];
    if (!a) return;
    const o = t.mesh.children[0];
    o &&
      o.traverse((e) => {
        e.isMesh &&
          e.userData.partGroup &&
          ("body" === e.userData.partGroup
            ? e.material.color.setHex(a.body)
            : "spoiler" === e.userData.partGroup
              ? e.material.color.setHex(a.spoiler)
              : "glass" === e.userData.partGroup &&
              e.material.color &&
              e.material.color.setHex(a.windshield || 2241348));
      });
  }
  function updateRemotePlayers() {
    Object.keys(otherPlayers).forEach((e) => {
      const t = otherPlayers[e];
      t.targetPos &&
        (t.mesh.position.lerp(
          new THREE.Vector3(t.targetPos.x, t.targetPos.y, t.targetPos.z),
          0.2,
        ),
          (t.mesh.rotation.y += 0.2 * (t.targetPos.rotation - t.mesh.rotation.y)));
    });
  }
  function updateRemoteUsername(e, t) {
    const a = otherPlayers[e];
    if (!a || !a.mesh) return;
    const o = a.mesh.getObjectByName("usernameLabel");
    if ((o && a.mesh.remove(o), t && "" !== t.trim())) {
      const e = createUsernameLabel(t);
      ((e.name = "usernameLabel"), e.position.set(0, 3.5, 0), a.mesh.add(e));
    }
  }
  function initChat() {
    const e = document.getElementById("chat-input"),
      t = document.getElementById("chat-input-container");
    e &&
      (window.addEventListener("keydown", (a) => {
        if ("Enter" === a.key) {
          const a = document.getElementById("chat-container");
          if (!a || "none" === getComputedStyle(a).display) return;
          document.activeElement === e
            ? sendChat()
            : (e.focus(), (isChatting = !0), t && (t.style.opacity = "1"));
        }
      }),
        e.addEventListener("focus", () => {
          ((isChatting = !0), t && (t.style.opacity = "1"));
        }),
        e.addEventListener("blur", () => {
          ((isChatting = !1), t && (t.style.opacity = "0.5"));
        }));
  }
  function sendChat() {
    const e = document.getElementById("chat-input"),
      t = e.value.trim();
    (t && socket && (socket.emit("sendChat", t), (e.value = "")),
      e.blur(),
      (isChatting = !1));
  }
  function addChatMessage(e, t) {
    const a = document.getElementById("chat-messages");
    if (!a) return;
    const o = document.createElement("div");
    o.className = "chat-message";
    const r = e.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
      n = t.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    ((o.innerHTML = `<strong>${r}:</strong> ${n}`),
      a.appendChild(o),
      (a.scrollTop = a.scrollHeight),
      setTimeout(() => {
        ((o.style.opacity = "0"),
          setTimeout(() => {
            o.parentNode && o.parentNode.removeChild(o);
          }, 1e3));
      }, 8e3));
  }
  (init(),
    animate(),
    initChat(),
    (function (e, t, a) {
      var o,
        r = e.getElementsByTagName(t)[0];
      e.getElementById(a) ||
        (((o = e.createElement(t)).id = a),
          (o.src = "https://sdk.snapkit.com/js/v1/create.js"),
          r.parentNode.insertBefore(o, r),
          (o.onload = function () {
            setTimeout(function () {
              const e = document.querySelector(".snapchat-creative-kit-share");
              e &&
                ((e.style.touchAction = "auto"),
                  (e.style.webkitTouchCallout = "default"),
                  e.addEventListener(
                    "touchstart",
                    function (e) {
                      e.stopPropagation();
                    },
                    { passive: !0 },
                  ),
                  e.addEventListener(
                    "touchend",
                    function (t) {
                      (t.preventDefault(), t.stopPropagation());
                      const a = e.querySelector('button, a, [role="button"]');
                      a ? a.click() : e.click();
                    },
                    { passive: !1 },
                  ));
            }, 500);
          }));
    })(document, "script", "snapkit-creative-kit-sdk"));
