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
  scene.background = new THREE.Color("#2b3152");
  const camera = new THREE.OrthographicCamera(-9.6, 9.6, 6, -6, 0.1, 100);
  camera.position.set(12, 11, 12);
  camera.lookAt(0, 0.8, 0);
  scene.add(new THREE.HemisphereLight("#ffffff", "#b89bb0", 0.75));
  const sun = new THREE.DirectionalLight("#fff1dc", 0.55);
  sun.position.set(5, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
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
  const floor = box(12, 0.3, 10, "#e7b98a", 0, -0.15, 0);
  for (let x = -5; x < 6; x++) box(0.03, 0.01, 10, "#d6a575", x, 0.006, 0);
  box(12.3, 3, 0.3, "#c9d6f5", -0.15, 1.5, -5.15);
  box(0.3, 3, 10, "#f6d3dc", -6.15, 1.5, 0);
  // Tingkap dan papan chart
  [-4, 3.8].forEach(x => { box(2, 1.4, 0.1, "#ffffff", x, 1.8, -4.97); box(1.8, 1.2, 0.12, "#8fd3ff", x, 1.8, -4.96); });
  box(3, 1.6, 0.12, "#3b3f63", 0, 1.9, -4.95);
  [0.4, 0.7, 0.5, 0.9, 0.75, 1.1].forEach((h, i) =>
    box(0.18, h, 0.05, i % 3 === 2 ? "#ff8fa3" : "#7ee2b8", -1 + i * 0.4, 1.35 + h / 2, -4.87));

  const obstacles = [];
  function desk(x, z) {
    box(2.4, 0.16, 1.1, "#c98963", x, 0.85, z);
    [-1.05, 1.05].forEach(dx => [-0.4, 0.4].forEach(dz => tube(0.08, 0.06, 0.8, "#8d5b4c", x + dx, 0.4, z + dz)));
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
  plant(-5.3, -4.3); plant(5.3, -4.3); plant(5.3, 4.2);

  // Sofa
  box(0.9, 0.4, 2.4, "#b9a4f0", -5.3, 0.35, 2.8);
  box(0.3, 1, 2.4, "#a58ee8", -5.75, 0.65, 2.8);
  [1.55, 4.05].forEach(z => tube(0.22, 0.22, 0.9, "#a58ee8", -5.3, 0.62, z).rotation.z = Math.PI / 2);
  obstacles.push([-5.3, 2.8, 0.7, 1.5]);

  // Kucing pejabat
  const cat = new THREE.Group();
  cat.position.set(2.8, 0, 3.2);
  scene.add(cat);
  ball(0.34, "#ffb35c", 0, 0.28, 0, cat).scale.set(1, 0.8, 1.3);
  ball(0.27, "#ffb35c", 0, 0.58, 0.32, cat);
  [-0.15, 0.15].forEach(x => {
    mesh(new THREE.ConeGeometry(0.1, 0.18, 4), "#ffb35c", x, 0.85, 0.32, cat);
    ball(0.035, "#2b2b3a", x * 0.7, 0.62, 0.57, cat);
  });
  const tail = tube(0.06, 0.08, 0.6, "#ffb35c", 0, 0.55, -0.45, cat);
  tail.rotation.x = -0.6;

  // Reporter (chibi)
  const hero = new THREE.Group();
  hero.position.set(0, 0, 0.8);
  scene.add(hero);
  const legs = [-0.17, 0.17].map(x => tube(0.12, 0.12, 0.4, "#3b3f63", x, 0.2, 0, hero));
  tube(0.27, 0.4, 0.65, "#4f7cff", 0, 0.7, 0, hero);
  box(0.09, 0.4, 0.05, "#ffd166", 0, 0.75, 0.34, hero);
  const arms = [-1, 1].map(s => {
    const a = tube(0.09, 0.09, 0.5, "#4f7cff", s * 0.4, 0.75, 0, hero);
    a.rotation.z = s * 0.45;
    return a;
  });
  const head = new THREE.Group();
  head.position.y = 1.55;
  hero.add(head);
  ball(0.6, "#ffd9bd", 0, 0, 0, head);
  mesh(new THREE.SphereGeometry(0.64, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), "#4a3040", 0, 0.03, -0.04, head).rotation.x = -0.25;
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
  const name = label("Reporter", "#ffe3a3", 2);
  name.position.y = 2.55;
  const bubble = label("Hai, boss!", "#ffffff", 1.8);
  bubble.position.y = 3.1;
  bubble.visible = false;
  hero.add(name, bubble);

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

  const free = (x, z) => Math.abs(x) < 5.5 && Math.abs(z) < 4.5 &&
    !obstacles.some(o => Math.abs(x - o[0]) < o[2] && Math.abs(z - o[1]) < o[3]);

  // Monitor Reporter menyala (chart hiasan, bukan harga sebenar)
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
    tail.rotation.z = Math.sin(t * 2) * 0.4;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
