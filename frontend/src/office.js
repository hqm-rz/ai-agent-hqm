(() => {
  const canvas = document.getElementById("office");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  // Render ikut saiz sebenar di skrin, sekurang-kurangnya 2x supaya tajam
  canvas.style.imageRendering = "auto";
  function resize() {
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 2), 3));
    renderer.setSize(canvas.clientWidth, canvas.clientWidth * 0.625, false);
  }
  new ResizeObserver(resize).observe(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#080a14");
  const camera = new THREE.OrthographicCamera(-10.4, 10.4, 6.5, -6.5, 0.1, 100);
  camera.position.set(10, 11, 12);
  camera.lookAt(-2, 0.8, 0);
  scene.add(new THREE.HemisphereLight("#ffffff", "#b89bb0", 0.75));
  const sun = new THREE.DirectionalLight("#fff1dc", 0.55);
  sun.position.set(5, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
  scene.add(sun);

  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  function mesh(geo, color, x, y, z, parent = scene) {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const box = (w, h, d, c, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
  const ball = (r, c, x, y, z, p) => mesh(new THREE.SphereGeometry(r, 24, 18), c, x, y, z, p);
  const tube = (a, b, h, c, x, y, z, p) => mesh(new THREE.CylinderGeometry(a, b, h, 20), c, x, y, z, p);

  // Bilik
  const floor = box(16, 0.3, 10, "#262b40", -2, -0.15, 0);
  for (let x = -9; x < 6; x++) box(0.03, 0.01, 10, "#2a8f86", x, 0.006, 0);
  box(16.3, 3, 0.3, "#171d38", -2.15, 1.5, -5.15);
  box(0.3, 3, 10, "#1d1838", -10.15, 1.5, 0);
  // Tingkap dan papan chart
  [-4, 3.8].forEach(x => { box(2, 1.4, 0.1, "#ffffff", x, 1.8, -4.97); box(1.8, 1.2, 0.12, "#8fd3ff", x, 1.8, -4.96); });
  box(3, 1.6, 0.12, "#3b3f63", 0, 1.9, -4.95);
  [0.4, 0.7, 0.5, 0.9, 0.75, 1.1].forEach((h, i) =>
    box(0.18, h, 0.05, i % 3 === 2 ? "#ff8fa3" : "#7ee2b8", -1 + i * 0.4, 1.35 + h / 2, -4.87));

  const obstacles = [];
  function desk(x, z) {
    box(2.4, 0.16, 1.1, "#39415f", x, 0.85, z);
    [-1.05, 1.05].forEach(dx => [-0.4, 0.4].forEach(dz => tube(0.08, 0.06, 0.8, "#d4af37", x + dx, 0.4, z + dz)));
    box(0.95, 0.6, 0.08, "#3b3f63", x, 1.45, z - 0.2);
    box(0.83, 0.48, 0.1, "#8fe8d2", x, 1.45, z - 0.19);
    tube(0.04, 0.15, 0.25, "#3b3f63", x, 1.03, z - 0.2);
    tube(0.12, 0.1, 0.24, "#ff8fa3", x + 0.8, 1.05, z + 0.15);
    tube(0.4, 0.4, 0.18, "#8c9eea", x, 0.5, z + 1);
    ball(0.4, "#8c9eea", x, 0.95, z + 1.3).scale.set(1, 1, 0.35);
    tube(0.07, 0.25, 0.45, "#3b3f63", x, 0.22, z + 1);
    obstacles.push([x, z, 1.5, 0.85]);
  }
  desk(0, -3); desk(-3.6, 0); desk(3.6, 0);

  function plant(x, z) {
    tube(0.3, 0.22, 0.45, "#ffffff", x, 0.23, z);
    [[0, 0.75, 0], [0.22, 0.6, 0.05], [-0.2, 0.62, 0.1]].forEach(p => ball(0.28, "#66c48a", x + p[0], p[1], z + p[2]));
    obstacles.push([x, z, 0.4, 0.4]);
  }
  plant(-9.3, -4.3); plant(5.3, -4.3); plant(5.3, 4.2);

  // Sofa
  box(0.9, 0.4, 2.4, "#b9a4f0", -9.3, 0.35, 2.8);
  box(0.3, 1, 2.4, "#a58ee8", -9.75, 0.65, 2.8);
  [1.55, 4.05].forEach(z => tube(0.22, 0.22, 0.9, "#a58ee8", -9.3, 0.62, z).rotation.z = Math.PI / 2);
  obstacles.push([-9.3, 2.8, 0.7, 1.5]);

  function sign(w, h, x, y, z, bg = "#1d2442", color = "#f2cd6b") {
    const c = document.createElement("canvas");
    c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext("2d"), tex = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    m.position.set(x, y, z);
    scene.add(m);
    const write = (...lines) => {
      g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
      const size = Math.min(c.height / lines.length * 0.62, 56);
      g.font = `bold ${size}px sans-serif`;
      lines.forEach((t, i) => g.fillText(t, 256, c.height * (i + 0.5) / lines.length, 490));
      tex.needsUpdate = true;
    };
    return { m, write };
  }

  // Signboard dan papan nama
  sign(3.4, 0.42, 0, 2.82, -4.86).write("HQM TRADING DESK");
  [[-0.75, -3, "Marzuki"], [-3.6, 0, "Coming soon"], [3.6, 0, "Coming soon"]]
    .forEach(([x, z, n]) => sign(0.8, 0.22, x, 0.82, z + 0.57).write(n));

  // Partition kaca
  function glass(w, h, d, x, z) {
    const m = box(w, h, d, "#bfe8ff", x, h / 2, z);
    m.material.transparent = true;
    m.material.opacity = 0.28;
    m.castShadow = false;
    box(w + 0.04, 0.06, d + 0.04, "#d4af37", x, h, z);
    obstacles.push([x, z, w / 2 + 0.15, d / 2 + 0.15]);
  }
  [-1.6, 1.6].forEach(x => glass(0.08, 1.2, 1.7, x, -3));
  [-3.6, 3.6].forEach(x => glass(2.6, 1.1, 0.08, x, -0.9));

  // Bilik CEO
  glass(0.1, 1.8, 2.6, -6, -3.7);
  glass(4, 1.8, 0.1, -8, -1);
  box(3.4, 0.02, 2.8, "#7a2638", -8, 0.015, -3);
  box(2.4, 0.18, 1.1, "#5a3322", -8, 0.9, -3.1);
  box(2.2, 0.8, 0.9, "#4a2a1d", -8, 0.4, -3.1);
  box(0.9, 1.5, 0.22, "#22222c", -8, 1.05, -4.3);
  box(0.8, 0.18, 0.7, "#22222c", -8, 0.6, -4);
  box(0.8, 0.5, 0.07, "#22222c", -8.5, 1.3, -3.2);
  sign(0.9, 0.3, -7.6, 0.6, -2.63).write("KOMANDER");
  obstacles.push([-8, -3.5, 1.4, 1.1]);

  // Jam, papan news, rak fail, water dispenser, bekas makan kucing
  const clock = sign(1.2, 0.5, -9.98, 2.4, 0.2, "#111118", "#7ee2b8");
  const tick = () => clock.write(new Date().toLocaleTimeString("en-GB",
    { timeZone: "Asia/Kuala_Lumpur", hour: "2-digit", minute: "2-digit" }));
  const board = sign(3, 1.2, -9.98, 2, 2.8);
  clock.m.rotation.y = board.m.rotation.y = Math.PI / 2;
  async function loadBoard() {
    try {
      const res = await fetch("/api/news"), data = await res.json();
      if (!res.ok) throw new Error();
      const zone = { timeZone: "Asia/Kuala_Lumpur" };
      const today = new Date().toLocaleDateString("en-CA", zone);
      const high = data.filter(e => e.impact === "High" &&
        new Date(e.date).toLocaleDateString("en-CA", zone) === today);
      const next = high.filter(e => new Date(e.date) > new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
      scene.userData.high = high.length;
      board.write("HIGH IMPACT HARI NI: " + high.length, next
        ? "Seterusnya " + new Date(next.date).toLocaleTimeString("en-GB", { ...zone, hour: "2-digit", minute: "2-digit" }) + " " + next.country
        : "Tiada lagi selepas ini");
    } catch { board.write("News tak dapat diambil"); }
  }
  tick(); loadBoard();
  setInterval(tick, 15000);
  setInterval(loadBoard, 600000);
  box(1, 1.5, 0.5, "#8b93b5", -5.3, 0.75, -4.7);
  [0.4, 0.8, 1.2].forEach(y => box(0.8, 0.04, 0.05, "#3b3f63", -5.3, y, -4.43));
  box(0.5, 1, 0.5, "#ffffff", 5.5, 0.5, -2.2);
  tube(0.22, 0.22, 0.45, "#8fd3ff", 5.5, 1.22, -2.2);
  ["#ff8fa3", "#8fd3ff"].forEach((c, i) => tube(0.18, 0.22, 0.1, c, -4.8 + i * 0.5, 0.05, 4.4));
  obstacles.push([-5.3, -4.7, 0.6, 0.4], [5.5, -2.2, 0.4, 0.4]);

  // Neon dan meja hologram
  function neon(w, h, d, c, x, y, z, parent = scene) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c }));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  [0.25, 2.98].forEach((y, i) => {
    const c = i ? "#35f2ff" : "#9b6bff";
    neon(16, 0.05, 0.03, c, -2, y, -4.98);
    neon(0.03, 0.05, 10, c, -9.98, y, 0);
  });
  tube(0.9, 1.05, 0.5, "#39415f", 0, 0.25, 2.4);
  neon(1.3, 0.03, 1.3, "#1c6f78", 0, 0.52, 2.4);
  const holo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1),
    new THREE.MeshBasicMaterial({ color: "#35f2ff", wireframe: true }));
  holo.position.set(0, 1.35, 2.4);
  scene.add(holo);
  obstacles.push([0, 2.4, 1.2, 1.2]);

  // Dua kucing pejabat: oren dan calico
  function makeCat(base, spots, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    ball(0.32, base, 0, 0.34, 0, g).scale.set(1, 0.8, 1.3);
    ball(0.27, base, 0, 0.64, 0.32, g);
    [-0.15, 0.15].forEach((ex, i) => {
      mesh(new THREE.ConeGeometry(0.1, 0.18, 4), spots[i] || base, ex, 0.91, 0.32, g);
      ball(0.035, "#2b2b3a", ex * 0.7, 0.68, 0.57, g);
    });
    ball(0.035, "#ff8fa3", 0, 0.6, 0.59, g);
    if (spots.length) {
      ball(0.19, spots[0], 0.13, 0.47, 0.1, g).scale.set(1, 0.7, 1.1);
      ball(0.19, spots[1], -0.14, 0.45, -0.18, g).scale.set(1, 0.7, 1.1);
      ball(0.13, spots[0], 0.13, 0.78, 0.37, g);
      ball(0.13, spots[1], -0.14, 0.76, 0.34, g);
    }
    const legs = [[-0.17, 0.2], [0.17, 0.2], [-0.17, -0.22], [0.17, -0.22]]
      .map(([lx, lz]) => tube(0.065, 0.065, 0.2, base, lx, 0.1, lz, g));
    const tail = tube(0.06, 0.08, 0.6, spots[1] || base, 0, 0.62, -0.45, g);
    tail.rotation.x = -0.6;
    mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 20), "#14b88a", 0, 0.47, 0.29, g).rotation.x = Math.PI / 2;
    return { g, legs, tail, goal: null, wait: 0 };
  }
  const cats = [
    makeCat("#ffa342", [], 2.8, 3.2),
    makeCat("#fff7ec", ["#f29a38", "#35303a"], -2.5, 3)
  ];

  // Marzuki (chibi)
  const hero = new THREE.Group();
  hero.position.set(0, 0, 0.8);
  scene.add(hero);
  const legs = [-0.17, 0.17].map(x => tube(0.12, 0.12, 0.4, "#3b3f63", x, 0.2, 0, hero));
  tube(0.27, 0.4, 0.65, "#0f7a5a", 0, 0.7, 0, hero);
  const bolt = (y, z) => [[0.04, 0.09, -0.5], [0, 0, 0.9], [-0.04, -0.09, -0.5]].forEach(([x, dy, r]) =>
    box(0.06, 0.15, 0.05, "#ffd84a", x, y + dy, z, hero).rotation.z = r);
  bolt(0.78, 0.35); bolt(0.78, -0.35);
  tube(0.385, 0.4, 0.1, "#d4af37", 0, 0.44, 0, hero);
  [-0.33, 0.33].forEach(x => ball(0.17, "#d4af37", x, 0.99, 0, hero).scale.set(1.1, 0.7, 1));
  const arms = [-1, 1].map(s => {
    const a = tube(0.09, 0.09, 0.5, "#0f7a5a", s * 0.4, 0.75, 0, hero);
    a.rotation.z = s * 0.45;
    return a;
  });
  const head = new THREE.Group();
  head.position.y = 1.55;
  hero.add(head);
  ball(0.6, "#ffd9bd", 0, 0, 0, head);
  mesh(new THREE.SphereGeometry(0.64, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), "#dfe7f5", 0, 0.03, -0.04, head).rotation.x = -0.35;
  [[-0.35, 0.55, 0.15], [-0.12, 0.68, 0.2], [0.14, 0.7, 0.18], [0.37, 0.55, 0.12], [0, 0.66, -0.2], [-0.3, 0.52, -0.3], [0.3, 0.52, -0.3]]
    .forEach(([x, y, z]) => {
      const k = mesh(new THREE.ConeGeometry(0.16, 0.42, 6), "#dfe7f5", x, y, z, head);
      k.rotation.set(z * 0.8, 0, -x * 1.2);
    });
  const visor = box(0.68, 0.17, 0.06, "#35f2ff", 0, 0, 0.66, head);
  visor.material.emissive.set("#1497a8");
  visor.material.transparent = true;
  visor.material.opacity = 0.75;
  [-0.2, 0.2].forEach(x => {
    ball(0.085, "#2b2b3a", x, -0.02, 0.56, head);
    ball(0.028, "#ffffff", x + 0.03, 0.02, 0.64, head);
    ball(0.09, "#ff9fae", x * 1.8, -0.19, 0.47, head).scale.set(1, 0.6, 0.4);
  });
  box(0.16, 0.035, 0.04, "#b5525c", 0, -0.22, 0.56, head);

  function label(text, bg, width) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 112;
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, 512, 112);
    g.fillStyle = "#2b2b3a"; g.font = "bold 46px sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 256, 58);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    s.scale.set(width, width * 112 / 512, 1);
    return s;
  }
  const name = label("Marzuki Si Petir", "#ffe3a3", 2);
  name.position.y = 2.55;
  const bubble = label("Hai, boss!", "#ffffff", 1.8);
  bubble.position.y = 3.1;
  bubble.visible = false;
  hero.add(name, bubble);

  // ===== Tema pejabat =====
  const solid = [], neons = [];
  scene.traverse(o => {
    if (!o.isMesh) return;
    let p = o; while (p && p !== hero) p = p.parent;
    if (p) return; // baju Marzuki kekal
    if (o.material.isMeshLambertMaterial) { o.userData.base = "#" + o.material.color.getHexString(); solid.push(o); }
    else if (!o.material.map) neons.push(o);
  });
  const pent = new THREE.Group(), dojo = new THREE.Group(), sub = new THREE.Group();
  scene.add(pent, dojo, sub);
  const flat = (geo, color, x, y, z, parent) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const panel = (w, h, d, c, x, y, z, g) => flat(new THREE.BoxGeometry(w, h, d), c, x, y, z, g);
  [-4, 3.8].forEach(x => {
    // Penthouse: view bandar malam berbingkai emas
    panel(2.2, 1.6, 0.02, "#d4af37", x, 1.8, -4.9, pent);
    panel(2.06, 1.46, 0.02, "#101c46", x, 1.8, -4.88, pent);
    [0.6, 1, 0.75, 1.2, 0.85].forEach((h, i) => {
      const bx = x - 0.8 + i * 0.4;
      panel(0.34, h, 0.01, "#060a1a", bx, 1.1 + h / 2, -4.86, pent);
      for (let y = 1.22; y < 1.05 + h; y += 0.2) panel(0.07, 0.07, 0.01, "#ffd97a", bx, y, -4.85, pent);
    });
    // Dojo: pintu shoji
    panel(2.3, 2.5, 0.04, "#f7f0dc", x, 1.35, -4.86, dojo);
    [-1.15, -0.38, 0.38, 1.15].forEach(dx => panel(0.07, 2.5, 0.02, "#5a3a22", x + dx, 1.35, -4.83, dojo));
    [0.1, 0.72, 1.35, 1.98, 2.6].forEach(y => panel(2.36, 0.06, 0.02, "#5a3a22", x, y, -4.83, dojo));
    // Kapal selam: tingkap bulat
    flat(new THREE.CircleGeometry(0.78, 32), "#0b4a63", x, 1.8, -4.86, sub);
    flat(new THREE.TorusGeometry(0.8, 0.1, 8, 32), "#a8894f", x, 1.8, -4.84, sub);
  });
  // Patung bull emas
  box(0.9, 0.6, 0.9, "#111118", -9, 0.3, 0.1, pent);
  box(0.4, 0.38, 0.7, "#e6bd45", -9, 1, 0.1, pent);
  box(0.3, 0.3, 0.3, "#e6bd45", -9, 1.14, 0.55, pent);
  [-1, 1].forEach(k => {
    mesh(new THREE.ConeGeometry(0.06, 0.3, 8), "#e6bd45", -9 + k * 0.22, 1.36, 0.55, pent).rotation.z = -k * 0.8;
    [-0.24, 0.24].forEach(z => box(0.1, 0.25, 0.1, "#e6bd45", -9 + k * 0.13, 0.72, 0.1 + z, pent));
  });
  obstacles.push([-9, 0.1, 0.6, 0.6]);
  // Pokok sakura
  [[5.3, -4.3], [5.3, 4.2], [-9.3, 4.3]].forEach(([x, z]) => {
    tube(0.1, 0.18, 1.8, "#5a3a2e", x, 0.9, z, dojo);
    [[0, 2.1, 0], [0.4, 1.8, 0], [-0.4, 1.85, 0.1], [0, 1.8, 0.4], [-0.1, 1.9, -0.35]]
      .forEach(([dx, y, dz]) => ball(0.38, "#ffb3cd", x + dx, y, z + dz, dojo));
  });
  // Radar, lampu amaran dan papan amaran
  flat(new THREE.CircleGeometry(0.95, 40), "#052b1d", 0, 1.9, -4.83, sub);
  [0.32, 0.63, 0.93].forEach(r => flat(new THREE.TorusGeometry(r, 0.012, 6, 40), "#35e08f", 0, 1.9, -4.82, sub));
  const sweep = new THREE.Group();
  sweep.position.set(0, 1.9, -4.8);
  sub.add(sweep);
  panel(0.92, 0.035, 0.01, "#8dffc4", 0.46, 0, 0, sweep);
  const beacons = [-6, -2, 2, 5.5].map(x => flat(new THREE.SphereGeometry(0.14, 16, 12), "#ff3347", x, 2.85, -4.85, sub));
  const alarm = sign(3.6, 0.5, -4, 0.55, -4.8, "#3a0710", "#ff6b78");
  alarm.write("MENGIMBAS NEWS...");
  sub.add(alarm.m);

  const themes = {
    penthouse: { name: "Penthouse Malam", bg: "#0b0d14", group: pent, map: { "#262b40": "#2a2a33",
      "#2a8f86": "#a88c45", "#171d38": "#1b2238", "#1d1838": "#4a2d20", "#39415f": "#4a2a1d" } },
    dojo: { name: "Dojo Samurai", bg: "#3a2a24", group: dojo, map: { "#262b40": "#c9c07a",
      "#2a8f86": "#2f4a32", "#171d38": "#e9dcc0", "#1d1838": "#d9c7a3", "#39415f": "#6b4226", "#d4af37": "#8c2f2f" } },
    kapal: { name: "Kapal Selam", bg: "#02080c", group: sub, map: { "#262b40": "#25343a",
      "#2a8f86": "#46606a", "#171d38": "#17303a", "#1d1838": "#142730", "#39415f": "#3d5560", "#d4af37": "#a8894f" } }
  };
  const bar = document.createElement("div");
  bar.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px";
  canvas.parentElement.after(bar);
  const buttons = {};
  function setTheme(id) {
    if (!themes[id]) id = "penthouse";
    const th = themes[id];
    scene.background.set(th.bg);
    solid.forEach(o => o.material.color.set(th.map[o.userData.base] || o.userData.base));
    neons.forEach(o => o.visible = id === "kapal");
    Object.values(themes).forEach(v => v.group.visible = v === th);
    Object.entries(buttons).forEach(([k, b]) => b.style.background = k === id ? "#e8b96f" : "#e6e9f2");
    try { localStorage.setItem("tema", id); } catch {}
  }
  Object.entries(themes).forEach(([id, th]) => {
    const b = buttons[id] = document.createElement("button");
    b.type = "button";
    b.textContent = th.name;
    b.style.cssText = "border:0;border-radius:8px;padding:8px 14px;color:#1b2038;font-weight:700;cursor:pointer";
    b.onclick = () => setTheme(id);
    bar.appendChild(b);
  });
  let saved = "penthouse";
  try { saved = localStorage.getItem("tema") || saved; } catch {}
  setTheme(saved);

  const keys = {};
  let target = null, wave = 0, last = 0;
  const typing = e => e.target.matches("input, textarea");
  addEventListener("keydown", e => {
    if (typing(e) || !/^(Key[WASD]|Arrow)/.test(e.code)) return;
    keys[e.code] = true; target = null; e.preventDefault();
  });
  addEventListener("keyup", e => keys[e.code] = false);
  addEventListener("blur", () => Object.keys(keys).forEach(k => keys[k] = false));

  const ray = new THREE.Raycaster();
  canvas.addEventListener("click", e => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({
      x: (e.clientX - r.left - canvas.clientLeft) / canvas.clientWidth * 2 - 1,
      y: -(e.clientY - r.top - canvas.clientTop) / canvas.clientHeight * 2 + 1
    }, camera);
    if (ray.intersectObject(hero, true).some(h => h.object.isMesh)) {
      wave = 1.5; target = null;
      setTimeout(() => dispatchEvent(new Event("advisor-selected")), 600);
      return;
    }
    const hit = ray.intersectObject(floor)[0];
    if (hit) target = hit.point.setY(0);
  });

  const free = (x, z) => x > -9.5 && x < 5.5 && Math.abs(z) < 4.5 &&
    !obstacles.some(o => Math.abs(x - o[0]) < o[2] && Math.abs(z - o[1]) < o[3]);

  // Monitor Marzuki menyala (chart hiasan, bukan harga sebenar)
  const sc = document.createElement("canvas");
  sc.width = 162; sc.height = 92;
  const g = sc.getContext("2d"), tex = new THREE.CanvasTexture(sc);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.83, 0.48), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(0, 1.45, -3.132);
  scene.add(screen);
  box(0.7, 0.05, 0.25, "#3b3f63", 0, 0.955, -2.72);
  const candles = Array.from({ length: 16 }, () => Math.random());
  function drawScreen() {
    candles.shift(); candles.push(Math.random());
    g.fillStyle = "#0b1220"; g.fillRect(0, 0, 162, 92);
    candles.forEach((v, i) => {
      g.fillStyle = v > 0.45 ? "#4ade9f" : "#ff6b81";
      g.fillRect(6 + i * 10, 20 + (1 - v) * 40, 6, 10 + v * 18);
    });
    tex.needsUpdate = true;
  }
  drawScreen();
  setInterval(drawScreen, 700);

  // Cari laluan balik ke kerusi tanpa langgar perabot
  const SEAT = { x: 0, z: -2 };
  function pathToSeat() {
    const k = (x, z) => x + "," + z;
    const start = [Math.round(hero.position.x * 2), Math.round(hero.position.z * 2)];
    const queue = [start], from = { [k(...start)]: null };
    for (let i = 0; i < queue.length; i++) {
      const [x, z] = queue[i];
      if (x === SEAT.x * 2 && z === SEAT.z * 2) {
        const path = [];
        for (let n = queue[i]; n; n = from[k(...n)]) path.unshift({ x: n[0] / 2, z: n[1] / 2 });
        return path;
      }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => {
        const nx = x + dx, nz = z + dz;
        if (!(k(nx, nz) in from) && free(nx / 2, nz / 2)) { from[k(nx, nz)] = queue[i]; queue.push([nx, nz]); }
      });
    }
    return [SEAT];
  }

  let sitting = true, path = [], idleSince = 0;
  hero.position.set(SEAT.x, 0, SEAT.z);

  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05), t = now / 1000;
    last = now;
    const right = !!(keys.KeyD || keys.ArrowRight) - !!(keys.KeyA || keys.ArrowLeft);
    const down = !!(keys.KeyS || keys.ArrowDown) - !!(keys.KeyW || keys.ArrowUp);
    const manual = right || down || target;
    if (manual) { sitting = false; path = []; idleSince = now; }
    else if (!sitting && !path.length && wave === 0 && now - idleSince > 6000) path = pathToSeat();
    const goal = target || path[0];
    let dx = right + down, dz = down - right;
    if (goal && !right && !down) { dx = goal.x - hero.position.x; dz = goal.z - hero.position.z; }
    const dist = Math.hypot(dx, dz);
    let moving = !sitting && dist > 0.08;
    if (moving) {
      const step = Math.min(3 * dt, goal && !right && !down ? dist : 3 * dt) / dist;
      const nx = hero.position.x + dx * step, nz = hero.position.z + dz * step;
      if (path.length || free(nx, nz)) hero.position.set(nx, 0, nz);
      else { moving = false; target = null; }
      hero.rotation.y = Math.atan2(dx, dz);
    } else if (!sitting) {
      target = null;
      if (path.length) {
        path.shift();
        if (!path.length) { sitting = true; hero.position.set(SEAT.x, 0, SEAT.z); }
      }
      hero.rotation.y = Math.PI / 4;
    }
    wave = Math.max(0, wave - dt);
    bubble.visible = wave > 0;
    if (sitting) {
      hero.position.y = 0.25;
      hero.rotation.y = wave > 0 ? Math.PI / 4 : Math.PI; // pusing bila dipanggil
    }
    legs.forEach((l, i) => {
      l.rotation.x = sitting ? -Math.PI / 2 : 0;
      l.position.z = sitting ? 0.25 : 0;
      l.position.y = sitting ? 0.45 : 0.2 + (moving ? Math.max(0, Math.sin(t * 12 + i * Math.PI)) * 0.12 : 0);
    });
    arms.forEach((arm, i) => {
      const typingNow = sitting && wave === 0;
      arm.rotation.x = typingNow ? -1.3 + Math.sin(t * 14 + i * Math.PI) * 0.12 : 0;
      arm.rotation.z = typingNow ? (i ? 0.15 : -0.15) : (i ? 0.45 : -0.45);
    });
    if (wave > 0) arms[1].rotation.z = 2.4 + Math.sin(t * 14) * 0.3;
    head.position.y = 1.55 + Math.sin(t * 2.5) * 0.03;
    cats.forEach((c, n) => {
      c.tail.rotation.z = Math.sin(t * 2 + n * 2) * 0.4;
      const p = c.g.position;
      if (!c.goal && t > c.wait) {
        const x = Math.random() * 14 - 9, z = Math.random() * 8 - 4;
        let ok = true;
        for (let i = 1; i <= 60 && ok; i++) ok = free(p.x + (x - p.x) * i / 60, p.z + (z - p.z) * i / 60);
        if (ok) c.goal = { x, z };
      }
      let walking = false;
      if (c.goal) {
        const cx = c.goal.x - p.x, cz = c.goal.z - p.z, d = Math.hypot(cx, cz);
        if (d < 0.05) { c.goal = null; c.wait = t + 1 + Math.random() * 4; }
        else {
          const step = Math.min(d, 0.9 * dt) / d;
          p.x += cx * step; p.z += cz * step;
          c.g.rotation.y = Math.atan2(cx, cz);
          walking = true;
        }
      }
      c.legs.forEach((l, i) => l.position.y = 0.1 + (walking ? Math.max(0, Math.sin(t * 10 + (i % 3 ? Math.PI : 0))) * 0.07 : 0));
    });
    holo.rotation.y = t * 0.6;
    if (sub.visible) {
      sweep.rotation.z = -t * 2;
      const high = scene.userData.high || 0;
      const blink = high > 0 && Math.sin(t * 5) > 0;
      beacons.forEach(b => b.material.color.set(blink ? "#ff3347" : "#4a1218"));
      if (scene.userData.high !== undefined && scene.userData.shown !== high) {
        scene.userData.shown = high;
        alarm.write(high ? "AMARAN: " + high + " NEWS HIGH IMPACT" : "TIADA HIGH IMPACT DIKESAN");
      }
      alarm.m.visible = true;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();