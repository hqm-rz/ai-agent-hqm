(() => {
  const canvas = document.getElementById("office");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  // Render ikut saiz sebenar di skrin, sekurang-kurangnya 2x supaya tajam
  canvas.style.imageRendering = "auto";
  function resize() {
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 2), 3));
    const w = canvas.clientWidth, h = canvas.clientHeight, aspect = w / h;
    renderer.setSize(w, h, false);
    const half = Math.max(8.4, 13 / aspect);
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0d1019");
  const camera = new THREE.OrthographicCamera(-9.6, 9.6, 6, -6, 0.1, 100);
  camera.position.set(12, 11, 12);
  camera.lookAt(0, 0.8, 0);
  scene.add(new THREE.HemisphereLight("#ffffff", "#6b5a7a", 0.8));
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
  const floor = box(18, 0.3, 14, "#23232e", 0, -0.15, 0);
  const gold = "#d4af37";
  for (let x = -8; x <= 8; x += 2) box(0.025, 0.01, 14, "#8f7740", x, 0.006, 0);
  for (let z = -5; z <= 5; z += 2) box(18, 0.01, 0.025, "#8f7740", 0, 0.007, z);
  box(4.4, 0.02, 2.8, gold, 0, 0.015, 0.8);
  box(4.2, 0.02, 2.6, "#581c2a", 0, 0.025, 0.8);
  box(18.3, 3, 0.3, "#1b2238", -0.15, 1.5, -5.15);
  box(0.3, 3, 14, "#4a2d20", -6.15, 1.5, 0);
  // Tingkap view bandar waktu malam
  [-3.8, 3.8].forEach(x => {
    box(3.1, 2.2, 0.08, gold, x, 1.65, -4.98);
    box(2.96, 2.06, 0.1, "#101c46", x, 1.65, -4.97);
    [0.7, 1.3, 0.9, 1.6, 1.1, 0.6].forEach((h, i) => {
      const bx = x - 1.2 + i * 0.48;
      box(0.4, h, 0.04, "#070b1c", bx, 0.62 + h / 2, -4.9);
      for (let y = 0.8; y < 0.5 + h; y += 0.24)
        box(0.07, 0.07, 0.02, "#ffd97a", bx + (i % 2 ? 0.08 : -0.08), y, -4.87)
          .material.emissive.set("#a87b20");
    });
  });
  box(3.16, 1.76, 0.08, gold, 0, 1.9, -4.98);
  // Trim emas, panel dinding dan lukisan
  box(18.3, 0.1, 0.34, gold, -0.15, 3.03, -5.15);
  box(0.34, 0.1, 14, gold, -6.15, 3.03, 0);
  [-6, -4, -2, 0, 4.6, 6].forEach(z => box(0.04, 3, 0.07, gold, -5.98, 1.5, z));
  box(0.06, 1.3, 1.7, gold, -5.97, 1.9, 2.5);
  box(0.08, 1.14, 1.54, "#0f1830", -5.96, 1.9, 2.5);
  [0, 1, 2, 3].forEach(i => box(0.04, 0.18 + i * 0.18, 0.16, gold, -5.9, 1.5 + i * 0.09, 3 - i * 0.33));
  box(3, 1.6, 0.12, "#0a0e18", 0, 1.9, -4.95);
  [0.4, 0.7, 0.5, 0.9, 0.75, 1.1].forEach((h, i) =>
    box(0.18, h, 0.05, i % 3 === 2 ? "#ff8fa3" : "#7ee2b8", -1 + i * 0.4, 1.35 + h / 2, -4.87));

  // Alihkan dinding dan hiasannya ikut saiz bilik baru
  scene.children.forEach(o => {
    if (!o.geometry) return;
    if (o.position.z < -4.8) o.position.z -= 2;
    if (o.position.x < -5.8) o.position.x -= 3;
  });

  const obstacles = [];
  function desk(x, z) {
    box(2.4, 0.16, 1.1, "#4a2a1d", x, 0.85, z);
    [-1.05, 1.05].forEach(dx => [-0.4, 0.4].forEach(dz => tube(0.08, 0.06, 0.8, "#d4af37", x + dx, 0.4, z + dz)));
    box(0.95, 0.6, 0.08, "#3b3f63", x, 1.45, z - 0.2);
    box(0.83, 0.48, 0.1, "#8fe8d2", x, 1.45, z - 0.19);
    tube(0.04, 0.15, 0.25, "#3b3f63", x, 1.03, z - 0.2);
    tube(0.12, 0.1, 0.24, "#ff8fa3", x + 0.8, 1.05, z + 0.15);
    tube(0.4, 0.4, 0.18, "#6e2432", x, 0.5, z + 1);
    ball(0.4, "#6e2432", x, 0.95, z + 1.3).scale.set(1, 1, 0.35);
    tube(0.07, 0.25, 0.45, "#3b3f63", x, 0.22, z + 1);
    obstacles.push([x, z, 1.5, 0.85]);
  }
  desk(0, -4.6);
  [-4.4, 4.4].forEach(x => { desk(x, -2); desk(x, 2); });

  // Meja meeting
  tube(1.3, 1.3, 0.14, "#4a2a1d", 0, 0.85, 1.4);
  tube(0.2, 0.55, 0.8, "#d4af37", 0, 0.4, 1.4);
  [0, 1, 2, 3].forEach(i => {
    const a = i * Math.PI / 2 + Math.PI / 4;
    tube(0.34, 0.34, 0.5, "#6e2432", Math.sin(a) * 1.7, 0.25, 1.4 + Math.cos(a) * 1.7);
  });
  obstacles.push([0, 1.4, 1.9, 1.9]);

  // Pantry
  box(2.4, 1, 0.8, "#4a2a1d", 6, 0.5, -6.4);
  box(2.5, 0.08, 0.9, "#e8e4dc", 6, 1.04, -6.4);
  box(0.6, 0.6, 0.5, "#111118", 5.4, 1.38, -6.45);
  [6.3, 6.7].forEach(x => tube(0.11, 0.09, 0.22, "#d4af37", x, 1.19, -6.3));
  obstacles.push([6, -6.4, 1.5, 0.8]);

  function plant(x, z) {
    tube(0.3, 0.22, 0.45, "#d4af37", x, 0.23, z);
    [[0, 0.75, 0], [0.22, 0.6, 0.05], [-0.2, 0.62, 0.1]].forEach(p => ball(0.28, "#2f8a5b", x + p[0], p[1], z + p[2]));
    obstacles.push([x, z, 0.4, 0.4]);
  }
  plant(-6, -6.3); plant(8.3, -6.3); plant(8.3, 6.2); plant(-8.3, 6.2);

  // Sofa
  box(0.9, 0.4, 2.4, "#1f5446", -8.3, 0.35, 2.8);
  box(0.3, 1, 2.4, "#173f35", -8.75, 0.65, 2.8);
  [1.55, 4.05].forEach(z => tube(0.22, 0.22, 0.9, "#173f35", -8.3, 0.62, z).rotation.z = Math.PI / 2);
  obstacles.push([-8.3, 2.8, 0.7, 1.5]);

  // Patung bull emas
  box(0.9, 0.8, 0.9, "#111118", -7.8, 0.4, -5.8);
  const bull = new THREE.Group();
  bull.position.set(-7.8, 0.8, -5.8);
  bull.rotation.y = Math.PI / 4;
  scene.add(bull);
  box(0.4, 0.38, 0.7, gold, 0, 0.42, 0, bull);
  box(0.3, 0.3, 0.28, gold, 0, 0.55, 0.45, bull);
  [-1, 1].forEach(s => {
    mesh(new THREE.ConeGeometry(0.06, 0.3, 8), gold, s * 0.22, 0.77, 0.45, bull).rotation.z = -s * 0.8;
    [-0.24, 0.24].forEach(z => box(0.1, 0.28, 0.1, gold, s * 0.13, 0.14, z, bull));
  });
  bull.children.forEach(m => m.material.emissive.set("#3d2c05"));
  obstacles.push([-7.8, -5.8, 0.7, 0.7]);
  [[-4.6, 2.8, "#ffb45c"], [0, -3.5, "#6fd8ff"], [4, 1, "#ffd28a"]].forEach(([x, z, c]) => {
    const l = new THREE.PointLight(c, 0.45, 7);
    l.position.set(x, 2.2, z);
    scene.add(l);
  });

  // Kucing pejabat
  const cat = new THREE.Group();
  cat.position.set(3, 0, 5);
  scene.add(cat);
  ball(0.34, "#ffb35c", 0, 0.28, 0, cat).scale.set(1, 0.8, 1.3);
  ball(0.27, "#ffb35c", 0, 0.58, 0.32, cat);
  [-0.15, 0.15].forEach(x => {
    mesh(new THREE.ConeGeometry(0.1, 0.18, 4), "#ffb35c", x, 0.85, 0.32, cat);
    ball(0.035, "#2b2b3a", x * 0.7, 0.62, 0.57, cat);
  });
  const tail = tube(0.06, 0.08, 0.6, "#ffb35c", 0, 0.55, -0.45, cat);
  tail.rotation.x = -0.6;

  // Tuan Penasihat (chibi)
  const hero = new THREE.Group();
  hero.position.set(0, 0, -1.5);
  scene.add(hero);
  const legs = [-0.17, 0.17].map(x => tube(0.12, 0.12, 0.4, "#3b3f63", x, 0.2, 0, hero));
  tube(0.27, 0.4, 0.65, "#1d2a52", 0, 0.7, 0, hero);
  box(0.09, 0.4, 0.05, "#ffd166", 0, 0.75, 0.34, hero);
  const arms = [-1, 1].map(s => {
    const a = tube(0.09, 0.09, 0.5, "#1d2a52", s * 0.4, 0.75, 0, hero);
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
  const name = label("Tuan Penasihat", "#e8c872", 2);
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

  const free = (x, z) => Math.abs(x) < 8.5 && Math.abs(z) < 6.5 &&
    !obstacles.some(o => Math.abs(x - o[0]) < o[2] && Math.abs(z - o[1]) < o[3]);

  // Jalan sendiri: pilih tempat rawak yang laluannya tak terhalang
  let nextWalk = 3000;
  function pickSpot() {
    const p = hero.position;
    for (let n = 0; n < 30; n++) {
      const x = Math.random() * 16 - 8, z = Math.random() * 12 - 6;
      let ok = true;
      for (let i = 1; i <= 80 && ok; i++)
        ok = free(p.x + (x - p.x) * i / 80, p.z + (z - p.z) * i / 80);
      if (ok) return new THREE.Vector3(x, 0, z);
    }
    return null;
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05), t = now / 1000;
    last = now;
    const right = !!(keys.KeyD || keys.ArrowRight) - !!(keys.KeyA || keys.ArrowLeft);
    const down = !!(keys.KeyS || keys.ArrowDown) - !!(keys.KeyW || keys.ArrowUp);
    if (right || down) nextWalk = now + 8000; // kau tengah kawal, dia tunggu
    else if (!target && wave === 0 && now > nextWalk) target = pickSpot();
    let dx = right + down, dz = down - right;
    if (target) { dx = target.x - hero.position.x; dz = target.z - hero.position.z; }
    const dist = Math.hypot(dx, dz);
    let moving = dist > 0.08;
    if (moving) {
      nextWalk = Math.max(nextWalk, now + 2000 + Math.random() * 3000);
      const step = 3 * dt / dist;
      const nx = hero.position.x + dx * step, nz = hero.position.z + dz * step;
      if (free(nx, nz)) hero.position.set(nx, 0, nz);
      else { moving = false; target = null; }
      hero.rotation.y = Math.atan2(dx, dz);
    } else {
      target = null;
      hero.rotation.y = Math.PI / 4; // pandang kamera
    }
    legs.forEach((l, i) => l.position.y = 0.2 + (moving ? Math.max(0, Math.sin(t * 12 + i * Math.PI)) * 0.12 : 0));
    head.position.y = 1.55 + Math.sin(t * 2.5) * 0.03;
    wave = Math.max(0, wave - dt);
    bubble.visible = wave > 0;
    arms[1].rotation.z = wave > 0 ? 2.4 + Math.sin(t * 14) * 0.3 : 0.45;
    tail.rotation.z = Math.sin(t * 2) * 0.4;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
