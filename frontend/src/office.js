(() => {
  const canvas = document.getElementById("office");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  canvas.style.imageRendering = "auto";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#141a33");
  const camera = new THREE.OrthographicCamera(-11, 11, 7, -7, 0.1, 100);
  camera.position.set(12, 11.5, 12);
  camera.lookAt(0, 0.8, 0);
  function resize() {
    const w = canvas.clientWidth, a = 1.6;
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 2), 3));
    renderer.setSize(w, w / a, false);
  }
  new ResizeObserver(resize).observe(canvas);
  camera.left = -11; camera.right = 11; camera.top = 6.9; camera.bottom = -6.9;
  camera.updateProjectionMatrix();
  scene.add(new THREE.HemisphereLight("#fff6e8", "#7a6a80", 0.75));
  const sun = new THREE.DirectionalLight("#ffdca8", 0.55);
  sun.position.set(5, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 });
  scene.add(sun);

  function mesh(geo, c, x, y, z, p = scene) {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    p.add(m);
    return m;
  }
  const box = (w, h, d, c, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
  const ball = (r, c, x, y, z, p) => mesh(new THREE.SphereGeometry(r, 18, 14), c, x, y, z, p);
  const tube = (a, b, h, c, x, y, z, p) => mesh(new THREE.CylinderGeometry(a, b, h, 18), c, x, y, z, p);

  function sign(w, h, x, y, z, bg, color) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext("2d"), tex = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    m.position.set(x, y, z);
    scene.add(m);
    const write = (...lines) => {
      g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = `bold ${Math.min(c.height / lines.length * 0.62, 60)}px sans-serif`;
      lines.forEach((t, i) => g.fillText(t, 256, c.height * (i + 0.5) / lines.length, 490));
      tex.needsUpdate = true;
    };
    return { m, write };
  }

  // Lantai jubin dan dinding
  const floor = box(16, 0.3, 12, "#d9cdb8", 0, -0.15, 0);
  for (let x = -7; x < 8; x++) box(0.025, 0.01, 12, "#b9ab95", x, 0.006, 0);
  for (let z = -5; z < 6; z++) box(16, 0.01, 0.025, "#b9ab95", 0, 0.007, z);
  box(16.3, 3.2, 0.3, "#2f8f6b", -0.15, 1.6, -6.15);
  box(0.3, 3.2, 12, "#f2e2b6", -8.15, 1.6, 0);
  sign(6.5, 0.7, -2.5, 2.75, -5.98, "#ffd23f", "#8a1c1c").write("RESTORAN MAMAK HQM MAJU");
  sign(2.4, 1.2, 5, 2.2, -5.98, "#20241f", "#f5f5ec").write("Teh Tarik", "Roti Canai", "Nasi Kandar");
  for (let i = 0; i < 22; i++)
    ball(0.07, ["#ffd23f", "#ff6b6b", "#6fe3ff"][i % 3], -7.6 + i * 0.73, 3.3 - Math.sin(i * 0.9) * 0.08, -5.9)
      .material.emissive.set("#806020");

  // Orang
  function person(shirt, x, z, ry, sit, opt = {}) {
    const g = new THREE.Group();
    g.position.set(x, sit ? 0.25 : 0, z);
    g.rotation.y = ry;
    scene.add(g);
    const legs = [-0.17, 0.17].map(lx => {
      const l = tube(0.11, 0.11, 0.4, "#2e3346", lx, sit ? 0.45 : 0.2, sit ? 0.24 : 0, g);
      l.rotation.x = sit ? -Math.PI / 2 : 0;
      return l;
    });
    tube(0.26, 0.38, 0.65, shirt, 0, 0.7, 0, g);
    const arms = [-1, 1].map(k => {
      const a = tube(0.085, 0.085, 0.5, shirt, k * 0.38, 0.75, 0.1, g);
      a.rotation.set(-1.1, 0, k * 0.2);
      return a;
    });
    const head = new THREE.Group();
    head.position.y = 1.5;
    g.add(head);
    ball(0.52, opt.skin || "#f0c09a", 0, 0, 0, head);
    const hair = opt.hair || "#1d1a1f";
    mesh(new THREE.SphereGeometry(0.56, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, 0.02, -0.04, head).rotation.x = -0.35;
    if (opt.long) box(0.82, 0.7, 0.2, hair, 0, -0.22, -0.43, head);
    [-0.18, 0.18].forEach(ex => {
      ball(0.065, "#24222c", ex, -0.02, 0.49, head);
      if (opt.glasses) mesh(new THREE.TorusGeometry(0.12, 0.013, 8, 20), "#2b2e35", ex, -0.02, 0.57, head);
    });
    box(0.14, 0.03, 0.03, "#a84c55", 0, -0.19, 0.49, head);
    return { g, legs, arms, head, sit };
  }

  // Meja bulat, bangku plastik
  const obstacles = [];
  function table(x, z) {
    tube(0.95, 0.95, 0.08, "#c7ccd4", x, 0.85, z);
    tube(0.09, 0.3, 0.82, "#777e8a", x, 0.41, z);
    obstacles.push([x, z, 1.05, 1.05]);
  }
  const stool = (x, z, c) => tube(0.28, 0.34, 0.52, c, x, 0.26, z);
  function laptop(x, z) {
    box(0.7, 0.04, 0.46, "#3a3f4b", x, 0.92, z - 0.35);
    box(0.7, 0.42, 0.04, "#3a3f4b", x, 1.13, z - 0.08);
    box(0.62, 0.34, 0.01, "#7ff0c8", x, 1.13, z - 0.105).material.emissive.set("#2a8066");
    tube(0.11, 0.09, 0.24, "#d98c3f", x + 0.58, 1.01, z - 0.2);
  }
  table(0, 0.3); stool(0, -1, "#d8403a"); laptop(0, 0.3);
  table(4.5, -0.6); stool(4.5, -1.9, "#d8403a"); laptop(4.5, -0.6);

  // Pelanggan tengah makan
  const eaters = [];
  [[-4.8, -0.8], [-4.5, 3.3], [0.6, 3.8], [5, 3]].forEach(([x, z], t) => {
    table(x, z);
    [-1, 1].forEach((k, i) => {
      stool(x + k * 1.25, z, t % 2 ? "#d8403a" : "#2f8f6b");
      eaters.push(person(["#e86f51", "#4a7bd0", "#8d5fb8", "#e3a93c", "#3fa79a", "#d65a86", "#6b7a8f", "#b5543f"][t * 2 + i],
        x + k * 1.25, z, -k * Math.PI / 2, true,
        { long: (t + i) % 3 === 0, skin: (t + i) % 2 ? "#c98e68" : "#f0c09a" }));
      tube(0.3, 0.24, 0.05, "#ffffff", x + k * 0.45, 0.92, z);
      ball(0.14, "#d9a441", x + k * 0.45, 0.97, z).scale.y = 0.5;
      tube(0.09, 0.07, 0.22, "#d98c3f", x + k * 0.45, 1.0, z + 0.45);
    });
  });

  // Dapur: kuali berapi, roti canai, teh tarik
  box(9, 1, 0.9, "#aeb5bf", -2.8, 0.5, -4.4);
  box(9.1, 0.08, 1, "#dfe3e8", -2.8, 1.04, -4.4);
  obstacles.push([-2.8, -4.9, 4.7, 1.2], [5, -4.9, 2, 1.2]);
  const wok = person("#ffffff", -5.6, -5.2, 0, false, { skin: "#c98e68" });
  tube(0.48, 0.25, 0.22, "#2a2a30", -5.6, 1.2, -4.4);
  const flames = [-0.2, 0, 0.2].map(dx => mesh(new THREE.ConeGeometry(0.11, 0.35, 8), "#ff7a1a", -5.6 + dx, 1.12, -4.05));
  flames.forEach(f => f.material.emissive.set("#c24a00"));
  const roti = person("#ffffff", -2.8, -5.2, 0, false, {});
  tube(0.6, 0.6, 0.07, "#33343a", -2.8, 1.12, -4.4);
  const dough = tube(0.32, 0.32, 0.05, "#f1dca0", -2.8, 1.2, -4.4);
  const teh = person("#d8403a", 0.2, -5.2, 0, false, { skin: "#b77d57" });
  const cupA = tube(0.13, 0.11, 0.26, "#c9ced8", -0.12, 1.9, -4.6);
  const cupB = tube(0.13, 0.11, 0.26, "#c9ced8", 0.52, 1.25, -4.6);
  const pour = tube(0.035, 0.035, 1, "#c47a3a", 0.2, 1.55, -4.6);
  box(2.6, 1.1, 0.9, "#8a5a3a", 5, 0.55, -4.6);
  [4.2, 4.7, 5.3, 5.8].forEach((x, i) => tube(0.18, 0.18, 0.5, ["#ff8a3d", "#c23b5a", "#8ac24a", "#7a4a2b"][i], x, 1.36, -4.6));

  // Asap
  const steam = [];
  [[-5.6, -4.4, 9], [-2.8, -4.4, 4], [5, -4.6, 3], [-4.5, 3.3, 2], [5, 3, 2]].forEach(([x, z, n]) => {
    for (let i = 0; i < n; i++) {
      const m = ball(0.13, "#ffffff", x, 1.3, z);
      m.material.transparent = true;
      m.castShadow = false;
      steam.push({ m, x, z, o: i / n });
    }
  });

  // TV bola, papan news, jam
  box(0.08, 1.3, 2.2, "#111216", -7.95, 2.2, -3);
  box(0.06, 1.12, 2, "#2e9b4f", -7.9, 2.2, -3);
  box(0.02, 1.1, 0.04, "#ffffff", -7.86, 2.2, -3);
  const ballTv = ball(0.07, "#ffffff", -7.83, 2.2, -3);
  const board = sign(3.4, 1.2, -7.98, 2.1, 1.2, "#ffffff", "#8a1c1c");
  const clock = sign(1.3, 0.55, -7.98, 2.4, 4.3, "#111216", "#7ff0c8");
  board.m.rotation.y = clock.m.rotation.y = Math.PI / 2;
  const zone = { timeZone: "Asia/Kuala_Lumpur" };
  const hm = d => d.toLocaleTimeString("en-GB", { ...zone, hour: "2-digit", minute: "2-digit" });
  const tick = () => clock.write(hm(new Date()));
  async function loadBoard() {
    try {
      const res = await fetch("/api/news"), data = await res.json();
      if (!res.ok) throw new Error();
      const day = d => d.toLocaleDateString("en-CA", zone);
      const high = data.filter(e => e.impact === "High" && day(new Date(e.date)) === day(new Date()));
      const next = high.map(e => ({ ...e, at: new Date(e.date) })).filter(e => e.at > new Date())
        .sort((a, b) => a.at - b.at)[0];
      board.write("HIGH IMPACT HARI NI: " + high.length,
        next ? "Seterusnya " + hm(next.at) + " " + next.country : "Tiada lagi selepas ini");
    } catch { board.write("News tak dapat diambil"); }
  }
  tick(); loadBoard();
  setInterval(tick, 15000);
  setInterval(loadBoard, 600000);

  // Kucing mamak dan pelayan
  const cats = [["#ffa342", -2, 2], ["#fff7ec", 3, 1.2]].map(([c, x, z], i) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    ball(0.28, c, 0, 0.28, 0, g).scale.set(1, 0.8, 1.3);
    ball(0.23, c, 0, 0.54, 0.28, g);
    [-0.13, 0.13].forEach(ex => mesh(new THREE.ConeGeometry(0.09, 0.16, 4), i ? "#35303a" : c, ex, 0.77, 0.28, g));
    if (i) ball(0.17, "#f29a38", 0.11, 0.39, 0, g);
    return { g, x, z };
  });
  const waiter = person("#22252e", 0, 1.9, 0, false, { skin: "#c98e68" });
  tube(0.34, 0.34, 0.04, "#c9ced8", 0, 1.02, 0.55, waiter.g);
  [-0.14, 0.14].forEach(x => tube(0.08, 0.07, 0.2, "#d98c3f", x, 1.14, 0.55, waiter.g));

  // Staff HQM
  const staff = [
    { name: "Marzuki", p: person("#f4f6fa", 0, -1, 0, true, { glasses: true }) },
    { name: "Lydia", p: person("#7b4fc0", 4.5, -1.9, 0, true, { long: true, hair: "#4a2b22" }) }
  ];
  box(0.08, 0.36, 0.05, "#1f3a6e", 0, 0.73, 0.34, staff[0].p.g).rotation.x = -0.2;
  staff.forEach(s => {
    const tag = sign(1.5, 0.32, 0, 2.35, 0, "#ffe08a", "#2b2b3a");
    tag.write(s.name);
    s.tag = tag.m;
    s.p.g.add(tag.m);
    s.tag.quaternion.copy(camera.quaternion);
    s.wave = 0;
  });

  const ray = new THREE.Raycaster();
  canvas.addEventListener("click", e => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({
      x: (e.clientX - r.left - canvas.clientLeft) / canvas.clientWidth * 2 - 1,
      y: -(e.clientY - r.top - canvas.clientTop) / canvas.clientHeight * 2 + 1
    }, camera);
    const s = staff.find(s => ray.intersectObject(s.p.g, true).length);
    if (!s) return;
    s.wave = 1.5;
    setTimeout(() => dispatchEvent(new Event("advisor-selected")), 600);
  });

  let last = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05), t = now / 1000;
    last = now;
    staff.forEach((s, n) => {
      s.wave = Math.max(0, s.wave - dt);
      s.p.arms.forEach((a, i) => a.rotation.x = -1.3 + Math.sin(t * 13 + i * Math.PI + n) * 0.13);
      s.p.arms[1].rotation.z = s.wave ? 2.5 + Math.sin(t * 14) * 0.3 : 0.2;
      if (s.wave) s.p.arms[1].rotation.x = 0;
    });
    eaters.forEach((p, i) => {
      const bite = Math.max(0, Math.sin(t * 2 + i * 1.7));
      p.arms[1].rotation.x = -1.1 - bite * 1.1;
      p.head.rotation.x = bite * 0.12;
      p.head.rotation.y = Math.sin(t * 0.5 + i) * 0.25;
    });
    wok.arms.forEach(a => a.rotation.x = -1.3 + Math.sin(t * 9) * 0.3);
    flames.forEach((f, i) => f.scale.y = 1 + Math.sin(t * 17 + i * 2) * 0.45);
    roti.arms.forEach(a => a.rotation.x = -1.5 + Math.sin(t * 6) * 0.35);
    dough.scale.x = dough.scale.z = 1 + Math.sin(t * 6) * 0.3;
    cupA.position.y = 1.9 + Math.sin(t * 3) * 0.25;
    pour.scale.y = cupA.position.y - cupB.position.y;
    pour.position.y = (cupA.position.y + cupB.position.y) / 2;
    teh.arms[0].rotation.x = -2.1 - Math.sin(t * 3) * 0.3;
    steam.forEach(s => {
      const k = (t * 0.35 + s.o) % 1;
      s.m.position.set(s.x + Math.sin(k * 6 + s.o * 9) * 0.2, 1.3 + k * 1.8, s.z);
      s.m.scale.setScalar(0.5 + k * 1.6);
      s.m.material.opacity = 0.45 * (1 - k);
    });
    ballTv.position.set(-7.83, 2.2 + Math.sin(t * 2.3) * 0.4, -3 + Math.sin(t * 1.4) * 0.85);
    const wx = Math.sin(t * 0.35) * 6;
    waiter.g.position.set(wx, 0, 1.9);
    waiter.g.rotation.y = Math.cos(t * 0.35) > 0 ? Math.PI / 2 : -Math.PI / 2;
    waiter.legs.forEach((l, i) => l.position.y = 0.2 + Math.max(0, Math.sin(t * 9 + i * Math.PI)) * 0.1);
    cats.forEach((c, i) => {
      const a = t * 0.25 + i * 3;
      c.g.position.set(c.x + Math.sin(a) * 1.1, 0, c.z + Math.sin(a * 2) * 0.25);
      c.g.rotation.y = Math.cos(a) > 0 ? Math.PI / 2 : -Math.PI / 2;
    });
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
