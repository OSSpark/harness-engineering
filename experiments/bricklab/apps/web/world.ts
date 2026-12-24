import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { colors, size, type Brick } from "../../packages/protocol";
import { footprint } from "../../packages/core";

export function world(
  canvas: HTMLCanvasElement,
  pick: (id: string) => void,
  preview?: HTMLCanvasElement,
  studio?: (zoom: number, axes: number[][]) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 300);
  scene.background = new T.Color(0xe9edf4);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minZoom = 0.35;
  controls.maxZoom = 15;
  const sun = new T.DirectionalLight(0xfff6e8, 2.15);
  sun.position.set(-25, 50, 30);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -36,
    right: 36,
    top: 40,
    bottom: -36,
    far: 145,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.025;
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xdbe4ff, 1.79));
  const ground = new T.Mesh(
    new T.PlaneGeometry(500, 500),
    new T.ShadowMaterial({ opacity: 0.16 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.56;
  ground.receiveShadow = true;
  scene.add(ground);
  if (studio) {
    const grid = new T.GridHelper(140, 70, 0x94aed6, 0x94aed6);
    grid.position.y = -0.57;
    grid.material.transparent = true;
    grid.material.opacity = 0.19;
    scene.add(grid);
    scene.background = new T.Color(0xeaf1fc);
  }
  const material = new T.MeshStandardMaterial({ roughness: 0.48 });
  const pin = new T.CylinderGeometry(0.297, 0.31, 0.19, 20);
  const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.028);
  const matrix = new T.Matrix4();
  function build(items: Brick[], base = false, surface = material) {
    const parts = new T.Group();
    const studs = new T.InstancedMesh(
      pin,
      surface,
      base
        ? size * size
        : items.reduce((n, b) => {
            const [w, d] = footprint(b);
            return n + w * d;
          }, 0),
    );
    const bodies = new T.InstancedMesh(box, surface, items.length);
    const owners: string[] = [];
    let k = 0;
    items.forEach((b, i) => {
      const [w, d] = base ? [size, size] : footprint(b),
        h = base ? 0.55 : 1.2;
      const x = b.x - size / 2,
        z = b.z - size / 2,
        y = base ? -h : b.y * h;
      const tint = new T.Color(base ? 0xb0becf : colors[b.color]);
      bodies.setMatrixAt(
        i,
        matrix
          .makeScale(w - 0.025, h - 0.018, d - 0.025)
          .setPosition(x + w / 2, y + h / 2, z + d / 2),
      );
      bodies.setColorAt(i, tint);
      for (let dx = 0.5; dx < w; dx++)
        for (let dz = 0.5; dz < d; dz++) {
          studs.setMatrixAt(
            k,
            matrix.makeTranslation(x + dx, y + h + 0.08, z + dz),
          );
          studs.setColorAt(k, tint);
          owners[k++] = b.id;
        }
    });
    bodies.userData.ids = items.map((b) => b.id);
    studs.userData.ids = owners;
    for (const mesh of [bodies, studs]) {
      mesh.castShadow = mesh.receiveShadow = true;
      parts.add(mesh);
    }
    return parts;
  }
  scene.add(
    build(
      [
        {
          id: "base",
          type: "1x1",
          x: 0,
          y: 0,
          z: 0,
          color: "gray",
          rotation: 0,
        },
      ],
      true,
    ),
  );
  let parts = build([]),
    blocks: Brick[] = [];
  scene.add(parts);
  // 单独清除深度，让被邻件遮挡的部分仍按自身深度关系显示。
  const highlight = new T.Scene();
  const accent = new T.MeshStandardMaterial({
    roughness: 0.48,
    emissive: 0x910029,
  });
  highlight.add(sun.clone(), new T.HemisphereLight(0xffffff, 0xffc3c9, 1.8));
  let fit = 1;
  let mode = "select";
  function draw() {
    if (studio) {
      const inv = camera.quaternion.clone().invert();
      studio(
        Math.round((camera.zoom / fit) * 100),
        [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ].map(([x, y, z]) => {
          const a = new T.Vector3(x, y, z).applyQuaternion(inv);
          return [a.x * 23, -a.y * 23];
        }),
      );
    }
    renderer.render(scene, camera);
    if (!selected) return;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(highlight, camera);
    renderer.autoClear = true;
  }

  let selected: Brick | undefined;
  function disposeParts(group: T.Group) {
    group.removeFromParent();
    group.children.forEach((m) => (m as T.InstancedMesh).dispose());
  }
  function createPreview(target: HTMLCanvasElement) {
    const engine = new T.WebGLRenderer({
      canvas: target,
      antialias: true,
      alpha: true,
    });
    engine.setPixelRatio(Math.min(devicePixelRatio, 2));
    engine.setSize(120, 100, false);
    const display = new T.Scene();
    display.add(sun.clone(), new T.HemisphereLight(0xffffff, 0xdbe4ff, 1.8));
    const eye = new T.OrthographicCamera(-3, 3, 2.5, -2.5, 0.1, 100);
    const orbit = new OrbitControls(eye, target);
    orbit.enablePan = orbit.enableZoom = false;
    const paint = material.clone();
    const refresh = () => engine.render(display, eye);
    orbit.addEventListener("change", refresh);
    let model: T.Group | undefined;
    return (b: Brick) => {
      if (model) disposeParts(model);
      model = build([b], false, paint);
      const [w, d] = footprint(b);
      model.position.set(
        size / 2 - b.x - w / 2,
        -b.y * 1.2 - 0.68,
        size / 2 - b.z - d / 2,
      );
      display.add(model);
      eye.position.set(5, 5, 7);
      eye.zoom = 4.55 / Math.hypot(w, d, 1.4);
      eye.updateProjectionMatrix();
      orbit.update();
      refresh();
    };
  }
  let showPreview: ReturnType<typeof createPreview> | undefined;
  let marker: T.Group | undefined;
  function mark(b: Brick | undefined) {
    if (JSON.stringify(selected) === JSON.stringify(b)) return;
    selected = b;
    if (marker) {
      disposeParts(marker);
      marker = undefined;
    }
    material.color.setHex(b ? 0xababab : 0xffffff);
    if (!b) return;
    marker = build([b], false, accent);
    for (const child of marker.children) {
      const mesh = child as T.InstancedMesh;
      for (let i = 0; i < mesh.count; i++)
        mesh.setColorAt(i, new T.Color(0xff185e));
    }
    highlight.add(marker);
    if (preview) {
      showPreview ??= createPreview(preview);
      showPreview(b);
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    const v = Math.max(19, (25 * h) / w);
    Object.assign(camera, {
      top: v,
      bottom: -v,
      left: (-v * w) / h,
      right: (v * w) / h,
    });
    camera.updateProjectionMatrix();
    draw();
  }
  let autoFrame = true;
  const sceneHeight = () => Math.max(0, ...blocks.map((b) => b.y + 1));
  controls.addEventListener("start", () => {
    autoFrame = false;
  });
  function home() {
    autoFrame = true;
    const height = sceneHeight() * 1.2;
    controls.target.set(0, Math.max(0, height / 2 - 3), 0);
    camera.position.copy(controls.target).add(new T.Vector3(38, 39, 54));
    camera.zoom = Math.min(1, 36 / (height + 28));
    if (studio) {
      const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      const v = Math.max(19, 25 / aspect);
      camera.zoom = Math.min(
        (2 * v * aspect) / 49,
        (2 * v) / Math.max(39, height + 17),
      );
      fit = camera.zoom;
    }
    controls.update();
    resize();
  }
  home();
  new ResizeObserver(resize).observe(canvas);
  controls.addEventListener("change", draw);
  let start = [0, 0];
  canvas.onpointerdown = (e) => {
    start = [e.clientX, e.clientY];
  };
  canvas.onclick = (e) => {
    if (mode !== "select") return;
    if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 4) return;
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.offsetX / canvas.clientWidth) * 2 - 1,
        1 - (e.offsetY / canvas.clientHeight) * 2,
      ),
      camera,
    );
    const hit = ray.intersectObjects(parts.children)[0];
    pick(hit ? hit.object.userData.ids[hit.instanceId!] : "");
  };
  return {
    home,
    mode(next: string) {
      mode = next;
      controls.mouseButtons.LEFT =
        next === "pan" ? T.MOUSE.PAN : T.MOUSE.ROTATE;
    },
    zoom(multiplier: number) {
      autoFrame = false;
      camera.zoom = T.MathUtils.clamp(
        camera.zoom * multiplier,
        controls.minZoom,
        controls.maxZoom,
      );
      camera.updateProjectionMatrix();
      draw();
    },
    update(items: Brick[], id: string) {
      if (JSON.stringify(items) !== JSON.stringify(blocks)) {
        disposeParts(parts);
        const previousHeight = sceneHeight();
        blocks = items;
        parts = build(items);
        scene.add(parts);
        if (autoFrame && previousHeight !== sceneHeight()) home();
      }
      mark(items.find((b) => b.id === id));
      draw();
    },
  };
}
