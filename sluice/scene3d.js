/* Low-poly 3D reservoir diorama. Uses the vendored Three.js build. */
(function () {
  'use strict';

  if (!window.THREE) {
    window.ReservoirScene3D = null;
    return;
  }

  const T = THREE;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function mesh(geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function pine(x, y, z, scale) {
    const group = new T.Group();
    const trunk = mesh(new T.CylinderGeometry(0.22, 0.32, 2, 5), new T.MeshStandardMaterial({ color: 0x59422e, roughness: 1 }), 0, 1, 0);
    const lower = mesh(new T.ConeGeometry(1.7, 3.6, 6), new T.MeshStandardMaterial({ color: 0x435c43, roughness: 1, flatShading: true }), 0, 3.3, 0);
    const upper = mesh(new T.ConeGeometry(1.15, 2.7, 6), new T.MeshStandardMaterial({ color: 0x4f6a4c, roughness: 1, flatShading: true }), 0, 5.3, 0);
    group.add(trunk, lower, upper);
    group.position.set(x, y, z);
    group.scale.setScalar(scale);
    return group;
  }

  function labelTexture(text, sub) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(38, 46, 42, 0.82)';
    ctx.font = '800 150px Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 108);
    ctx.font = '600 34px Menlo, Consolas, monospace';
    ctx.letterSpacing = '10px';
    ctx.fillStyle = 'rgba(38, 46, 42, 0.55)';
    ctx.fillText(sub, 256, 214);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  class ReservoirScene3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.wrap = canvas.parentElement;
      this.ratio = 1;
      this.ratioTarget = 1;
      this.rainTarget = 0;
      this.rainMix = 0;
      this.time = 0;
      this.pointer = { x: 0, y: 0 };
      this.pointerSmooth = { x: 0, y: 0 };
      this.ripples = [];
      this.waterBase = null;
      this.duckBaseY = 1.6;

      this.clearSky = new T.Color(0xcfd8d2);
      this.rainSky = new T.Color(0x93a8a5);
      this.clearWater = new T.Color(0x367d84);
      this.rainWater = new T.Color(0x2b5f66);
      this.sky = new T.Color();

      this._init();
      this._build();
      this._bind();
      this.resize();
      this._loop();
    }

    _init() {
      this.renderer = new T.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = T.PCFSoftShadowMap;
      if ('outputColorSpace' in this.renderer) this.renderer.outputColorSpace = T.SRGBColorSpace;
      this.renderer.toneMapping = T.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.02;

      this.scene = new T.Scene();
      this.scene.background = new T.Color(0xcfd8d2);
      this.scene.fog = new T.Fog(0xcfd8d2, 62, 118);

      this.camera = new T.PerspectiveCamera(42, 1, 0.1, 220);
      this.camera.position.set(35, 27, 41);
      this.camera.lookAt(0, 2.5, 0);
      this.cameraBase = this.camera.position.clone();
      this.lookAt = new T.Vector3(0, 2.5, 0);
    }

    _build() {
      const scene = this.scene;

      this.hemi = new T.HemisphereLight(0xe6ece4, 0x4c4533, 0.85);
      scene.add(this.hemi);

      this.sun = new T.DirectionalLight(0xffe2b2, 2.1);
      this.sun.position.set(-22, 32, 22);
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(2048, 2048);
      this.sun.shadow.camera.left = -38;
      this.sun.shadow.camera.right = 38;
      this.sun.shadow.camera.top = 38;
      this.sun.shadow.camera.bottom = -30;
      this.sun.shadow.camera.near = 2;
      this.sun.shadow.camera.far = 100;
      this.sun.shadow.bias = -0.0004;
      this.sun.shadow.normalBias = 0.03;
      scene.add(this.sun);

      this.fill = new T.DirectionalLight(0x93bcc2, 0.42);
      this.fill.position.set(24, 14, -16);
      scene.add(this.fill);

      /* ground */
      const earth = new T.MeshStandardMaterial({ color: 0x716b53, roughness: 1 });
      const ground = mesh(new T.PlaneGeometry(150, 130), earth, 0, -0.7, -6);
      ground.rotation.x = -Math.PI / 2;
      ground.castShadow = false;
      scene.add(ground);

      const basinFloor = mesh(
        new T.BoxGeometry(54, 1.4, 38),
        new T.MeshStandardMaterial({ color: 0x746b52, roughness: 1, flatShading: true }),
        0, 0, -1
      );
      scene.add(basinFloor);

      /* basin walls */
      const rockMat = new T.MeshStandardMaterial({ color: 0x6b715a, roughness: 1, flatShading: true });
      const rockDark = new T.MeshStandardMaterial({ color: 0x56604d, roughness: 1, flatShading: true });
      const wallL = mesh(new T.BoxGeometry(12, 18, 44), rockMat, -31, 7.2, -1);
      const wallR = mesh(new T.BoxGeometry(12, 18, 44), rockMat, 31, 7.2, -1);
      wallL.rotation.z = 0.04;
      wallR.rotation.z = -0.04;
      scene.add(wallL, wallR);
      scene.add(mesh(new T.BoxGeometry(70, 16, 14), rockDark, 0, 6, -25));

      /* rocky outcrops */
      const rockColors = [0x5f6750, 0x6d735b, 0x77705a, 0x505a47];
      for (let i = 0; i < 18; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const geo = new T.DodecahedronGeometry(1.5 + Math.random() * 2.4, 0);
        const m = mesh(
          geo,
          new T.MeshStandardMaterial({ color: rockColors[i % rockColors.length], roughness: 1, flatShading: true }),
          side * (23 + Math.random() * 4.5),
          1 + Math.random() * 3.2,
          -16 + Math.random() * 28
        );
        m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        m.scale.y = 0.7 + Math.random() * 0.9;
        scene.add(m);
      }

      /* trees */
      const treeSpots = [
        [-29, 16.2, -12, 1.1], [-28, 16.2, 2, 0.85], [-30, 16.2, 12, 1.2],
        [29, 16.2, -14, 1.0], [30, 16.2, 0, 1.25], [28, 16.2, 13, 0.8],
        [-12, 14.0, -24, 1.1], [4, 14.0, -25, 0.9], [18, 14.0, -25, 1.2], [-23, 14.0, -25, 0.8],
      ];
      treeSpots.forEach(([x, y, z, s]) => scene.add(pine(x, y, z, s)));

      this._buildDam();
      this._buildWater();
      this._buildDuck();
      this._buildDebris();
      this._buildRain();
    }

    _buildDam() {
      const scene = this.scene;
      const concrete = new T.MeshStandardMaterial({ color: 0xb3ab97, roughness: 0.94 });
      const concreteDark = new T.MeshStandardMaterial({ color: 0x8e8879, roughness: 1 });
      const metal = new T.MeshStandardMaterial({ color: 0x4c5450, roughness: 0.55, metalness: 0.45 });
      const rust = new T.MeshStandardMaterial({ color: 0x8d4c2e, roughness: 0.9 });

      this.dam = mesh(new T.BoxGeometry(54, 9, 5), concrete, 0, 4.6, 17.2);
      scene.add(this.dam);

      const crest = mesh(new T.BoxGeometry(54.8, 0.4, 5.8), concreteDark, 0, 9.2, 17.2);
      scene.add(crest);

      for (let i = 0; i < 4; i++) {
        const rib = mesh(new T.BoxGeometry(1.1, 8.6, 0.5), concreteDark, -19.5 + i * 13, 4.5, 19.76);
        scene.add(rib);
      }

      /* gate + slats */
      scene.add(mesh(new T.BoxGeometry(9, 4.8, 0.6), metal, 0, 3.1, 19.8));
      for (let i = 0; i < 6; i++) {
        scene.add(mesh(new T.BoxGeometry(0.28, 4.4, 0.2), new T.MeshStandardMaterial({ color: 0x6c7772, roughness: 0.7, metalness: 0.3 }), -3.7 + i * 1.48, 3.1, 20.12));
      }
      const wheel = mesh(new T.TorusGeometry(0.85, 0.14, 8, 18), rust, 0, 8.9, 20.1);
      scene.add(wheel);
      for (let i = 0; i < 3; i++) {
        const spoke = mesh(new T.BoxGeometry(1.5, 0.1, 0.1), rust, 0, 8.9, 20.1);
        spoke.rotation.z = (i * Math.PI) / 3;
        scene.add(spoke);
      }

      /* railing */
      const railMat = new T.MeshStandardMaterial({ color: 0x5d635a, roughness: 0.6, metalness: 0.4 });
      for (let i = 0; i < 9; i++) {
        scene.add(mesh(new T.BoxGeometry(0.14, 1.3, 0.14), railMat, -25 + i * 5.4, 9.95, 15.1));
      }
      scene.add(mesh(new T.BoxGeometry(51, 0.12, 0.12), railMat, 0, 10.55, 15.1));
      scene.add(mesh(new T.BoxGeometry(51, 0.1, 0.1), railMat, 0, 10.1, 15.1));

      /* control hut */
      scene.add(mesh(new T.BoxGeometry(7.5, 4, 5.4), concrete, 17, 11.4, 16.4));
      scene.add(mesh(new T.BoxGeometry(8.3, 0.5, 6.1), rust, 17, 13.55, 16.4));
      scene.add(mesh(new T.BoxGeometry(1.4, 2.4, 0.18), concreteDark, 14.6, 10.6, 19.12));
      scene.add(mesh(new T.BoxGeometry(1.7, 1.1, 0.16), new T.MeshStandardMaterial({ color: 0xe7d6a4, emissive: 0x6b5b36, emissiveIntensity: 0.5 }), 19.4, 11.9, 19.12));

      /* outlet pipe */
      const pipe = mesh(new T.CylinderGeometry(0.28, 0.28, 8.6, 10), railMat, 11.5, 5.1, 20.2);
      scene.add(pipe);
      const pipeTop = mesh(new T.CylinderGeometry(0.28, 0.28, 2.2, 10), railMat, 10.5, 9.1, 20.2);
      pipeTop.rotation.z = Math.PI / 2;
      scene.add(pipeTop);

      /* stencilled plaque */
      const plaqueMat = new T.MeshBasicMaterial({ map: labelTexture('07', 'SLUICE'), transparent: true });
      const plaque = new T.Mesh(new T.PlaneGeometry(5.6, 2.8), plaqueMat);
      plaque.position.set(-12, 4.2, 19.86);
      scene.add(plaque);

      /* crest marker stripe */
      scene.add(mesh(new T.BoxGeometry(8, 0.1, 0.4), new T.MeshStandardMaterial({ color: 0xc9973a, roughness: 0.8 }), -20, 9.42, 19.6));
    }

    _buildWater() {
      const geo = new T.PlaneGeometry(60, 38, 64, 44);
      geo.rotateX(-Math.PI / 2);
      this.waterGeo = geo;
      this.waterBase = Float32Array.from(geo.attributes.position.array);

      const mat = new T.MeshStandardMaterial({
        color: 0x367d84,
        roughness: 0.28,
        metalness: 0.08,
        transparent: true,
        opacity: 0.9,
      });
      this.waterMat = mat;
      this.water = new T.Mesh(geo, mat);
      this.water.position.set(0, 7.8, -1);
      this.water.receiveShadow = false;
      this.scene.add(this.water);
    }

    _buildDuck() {
      const duck = new T.Group();
      const yellow = new T.MeshStandardMaterial({ color: 0xdfa93d, roughness: 0.55 });
      const orange = new T.MeshStandardMaterial({ color: 0xc4672e, roughness: 0.6 });
      const black = new T.MeshStandardMaterial({ color: 0x1c2321, roughness: 0.4 });

      const body = mesh(new T.SphereGeometry(1.05, 14, 10), yellow, 0, 0.7, 0);
      body.scale.set(1.2, 0.8, 1.55);
      const head = mesh(new T.SphereGeometry(0.7, 14, 10), yellow, 0.5, 1.55, 0.55);
      const beak = mesh(new T.ConeGeometry(0.24, 0.55, 8), orange, 0.5, 1.5, 1.28);
      beak.rotation.x = Math.PI / 2;
      const tail = mesh(new T.ConeGeometry(0.42, 0.9, 7), yellow, -0.1, 0.95, -1.45);
      tail.rotation.x = -Math.PI / 2.3;
      const eyeL = mesh(new T.SphereGeometry(0.075, 8, 6), black, 0.86, 1.72, 1.02);
      const eyeR = mesh(new T.SphereGeometry(0.075, 8, 6), black, 0.26, 1.72, 1.12);
      eyeL.castShadow = eyeR.castShadow = false;

      duck.add(body, head, beak, tail, eyeL, eyeR);
      duck.scale.setScalar(1.25);
      duck.position.set(-10.5, 8.6, 2.5);
      this.duck = duck;
      this.scene.add(duck);
    }

    _buildDebris() {
      const group = new T.Group();
      const rust = new T.MeshStandardMaterial({ color: 0x9a5838, roughness: 0.9 });
      const wood = new T.MeshStandardMaterial({ color: 0x7b6041, roughness: 1 });
      const metal = new T.MeshStandardMaterial({ color: 0x8b948e, roughness: 0.6, metalness: 0.3 });
      const orange = new T.MeshStandardMaterial({ color: 0xc56a2c, roughness: 0.8 });

      /* barrel */
      const barrel = mesh(new T.CylinderGeometry(1, 1, 2.3, 12), rust, 8, 1.7, -2);
      group.add(barrel);
      [0.5, -0.5].forEach((yy) => {
        const ring = mesh(new T.TorusGeometry(1.01, 0.07, 6, 16), metal, 8, 1.7 + yy, -2);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
      });

      /* crate */
      const crate = mesh(new T.BoxGeometry(2.8, 2.2, 2.6), wood, -7, 1.65, -6);
      crate.rotation.y = 0.4;
      group.add(crate);

      /* traffic cone */
      const cone = mesh(new T.ConeGeometry(0.85, 2.1, 9), orange, 0, 1.55, 7);
      group.add(cone);
      const coneBase = mesh(new T.BoxGeometry(1.7, 0.16, 1.7), metal, 0, 0.58, 7);
      group.add(coneBase);

      /* shopping cart */
      const cart = new T.Group();
      const basketGeo = new T.BoxGeometry(3.2, 1.7, 2.2);
      const cage = new T.LineSegments(
        new T.EdgesGeometry(basketGeo),
        new T.LineBasicMaterial({ color: 0x89938d })
      );
      cage.position.y = 1.6;
      cart.add(cage);
      const base = mesh(new T.BoxGeometry(3.1, 0.14, 2.1), metal, 0, 0.8, 0);
      cart.add(base);
      const handle = mesh(new T.BoxGeometry(0.14, 1.4, 2.1), metal, -1.65, 1.55, 0);
      cart.add(handle);
      [[-1.25, 0.75], [1.25, 0.75], [-1.25, -0.75], [1.25, -0.75]].forEach(([x, z]) => {
        const wheel = mesh(new T.TorusGeometry(0.32, 0.1, 6, 12), metal, x, 0.42, z);
        wheel.rotation.y = Math.PI / 2;
        cart.add(wheel);
      });
      cart.position.set(12, 0.7, 2);
      cart.rotation.set(0.1, -0.5, 0.08);
      group.add(cart);

      group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.debris = group;
      this.scene.add(group);
    }

    _buildRain() {
      const count = 700;
      const positions = new Float32Array(count * 3);
      const speeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 62;
        positions[i * 3 + 1] = 1 + Math.random() * 27;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
        speeds[i] = 20 + Math.random() * 16;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(positions, 3));
      const mat = new T.PointsMaterial({
        color: 0xd7e7e5,
        size: 0.15,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        sizeAttenuation: true,
      });
      this.rain = new T.Points(geo, mat);
      this.rain.visible = false;
      this.rainSpeeds = speeds;
      this.rainMat = mat;
      this.scene.add(this.rain);
    }

    _bind() {
      this.onMove = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        this.pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        this.pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      this.onLeave = () => { this.pointer.x = 0; this.pointer.y = 0; };
      this.canvas.addEventListener('pointermove', this.onMove);
      this.canvas.addEventListener('pointerleave', this.onLeave);

      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.wrap);
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      const w = this.wrap.clientWidth;
      const h = this.wrap.clientHeight;
      if (!w || !h) return;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    setWaterRatio(ratio) {
      this.ratioTarget = clamp(ratio, 0, 1);
    }

    setRaining(on) {
      this.rainTarget = on ? 1 : 0;
    }

    splash() {
      if (!this.water) return;
      const geo = new T.RingGeometry(0.5, 0.8, 36);
      const mat = new T.MeshBasicMaterial({
        color: 0xd9f2ee,
        transparent: true,
        opacity: 0.8,
        side: T.DoubleSide,
        depthWrite: false,
      });
      const ring = new T.Mesh(geo, mat);
      ring.rotation.x = -Math.PI / 2;
      const x = (Math.random() - 0.5) * 34;
      const z = -8 + Math.random() * 18;
      ring.position.set(x, this.water.position.y + 0.08, z);
      this.scene.add(ring);
      this.ripples.push({ mesh: ring, age: 0, drift: 5 + Math.random() * 4 });
    }

    _updateWater(dt) {
      const k = 1 - Math.exp(-dt * 2.6);
      this.ratio = lerp(this.ratio, this.ratioTarget, k);
      const baseY = 0.9 + this.ratio * 7.0;
      this.water.position.y = baseY;
      this.water.visible = this.ratio > 0.004;

      const pos = this.waterGeo.attributes.position;
      const base = this.waterBase;
      const t = this.time;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        const z = base[i * 3 + 2];
        const wave = Math.sin(x * 0.28 + t * 1.25) * 0.09 + Math.sin(z * 0.4 + t * 0.95) * 0.06;
        pos.array[i * 3 + 1] = wave;
      }
      pos.needsUpdate = true;
      this.waterGeo.computeVertexNormals();

      /* duck rides the water, or sits in the mud */
      const floating = this.ratio > 0.02;
      const bob = Math.sin(t * 1.8) * 0.08;
      const targetY = floating ? baseY + 0.35 : 1.55;
      this.duck.position.y = lerp(this.duck.position.y, targetY + bob, 0.12);
      this.duck.rotation.z = floating ? Math.sin(t * 1.2) * 0.05 : -0.15;
      this.duck.rotation.y = Math.sin(t * 0.25) * 0.18;
    }

    _updateWeather(dt) {
      const k = 1 - Math.exp(-dt * 1.4);
      this.rainMix = lerp(this.rainMix, this.rainTarget, k);
      this.sky.lerpColors(this.clearSky, this.rainSky, this.rainMix);
      this.scene.background.copy(this.sky);
      this.scene.fog.color.copy(this.sky);
      this.sun.intensity = lerp(2.1, 0.65, this.rainMix);
      this.hemi.intensity = lerp(0.85, 0.55, this.rainMix);
      this.fill.intensity = lerp(0.42, 0.2, this.rainMix);
      this.waterMat.color.lerpColors(this.clearWater, this.rainWater, this.rainMix);

      this.rainMat.opacity = this.rainMix * 0.8;
      this.rain.visible = this.rainMix > 0.02;
      if (this.rain.visible) {
        const pos = this.rain.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.array[i * 3 + 1] - this.rainSpeeds[i] * dt;
          pos.array[i * 3] -= 2.5 * dt;
          if (y < 0.6) {
            y = 24 + Math.random() * 6;
            pos.array[i * 3] = (Math.random() - 0.5) * 62;
            pos.array[i * 3 + 2] = (Math.random() - 0.5) * 44;
          }
          pos.array[i * 3 + 1] = y;
        }
        pos.needsUpdate = true;
      }
    }

    _updateCamera(dt) {
      const k = 1 - Math.exp(-dt * 2.2);
      this.pointerSmooth.x = lerp(this.pointerSmooth.x, this.pointer.x, k);
      this.pointerSmooth.y = lerp(this.pointerSmooth.y, this.pointer.y, k);
      this.camera.position.x = this.cameraBase.x + this.pointerSmooth.x * 1.6;
      this.camera.position.y = this.cameraBase.y - this.pointerSmooth.y * 0.9;
      this.camera.lookAt(this.lookAt);
    }

    _updateRipples(dt) {
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.age += dt;
        const t = r.age / 1.15;
        if (t >= 1) {
          this.scene.remove(r.mesh);
          r.mesh.geometry.dispose();
          r.mesh.material.dispose();
          this.ripples.splice(i, 1);
          continue;
        }
        const s = 1 + t * r.drift;
        r.mesh.scale.set(s, s, s);
        r.mesh.material.opacity = 0.8 * (1 - t);
        r.mesh.position.y = this.water.position.y + 0.09;
      }
    }

    _loop() {
      const clock = new T.Clock();
      const render = () => {
        this.raf = requestAnimationFrame(render);
        const dt = Math.min(0.05, clock.getDelta());
        this.time += dt;
        this._updateWater(dt);
        this._updateWeather(dt);
        this._updateCamera(dt);
        this._updateRipples(dt);
        this.renderer.render(this.scene, this.camera);
      };
      render();
    }
  }

  window.ReservoirScene3D = ReservoirScene3D;
})();
