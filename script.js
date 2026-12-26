import * as THREE from "three";

/* ==========================================
   NEXORA — ARCHITECTURAL SCULPTURE ENGINE
========================================== */

const container = document.getElementById("scene-container");

if (container) {
  try {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    camera.position.set(0, 0.15, 7);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // SCULPTURE GROUP
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // MATERIALS
    const limestone = new THREE.MeshStandardMaterial({
      color: 0xc3b9a7,
      roughness: 0.55,
      metalness: 0.08
    });

    const darkStone = new THREE.MeshStandardMaterial({
      color: 0x55534d,
      roughness: 0.48,
      metalness: 0.16
    });

    const bronze = new THREE.MeshStandardMaterial({
      color: 0x997b55,
      roughness: 0.34,
      metalness: 0.7
    });

    // ARCHITECTURAL CURVE BUILDER
    function createArch(points, radius, material) {
      const curve = new THREE.CatmullRomCurve3(
        points.map(
          p => new THREE.Vector3(p[0], p[1], p[2])
        )
      );

      const geometry = new THREE.TubeGeometry(
        curve,
        140,
        radius,
        20,
        false
      );

      const mesh = new THREE.Mesh(
        geometry,
        material
      );

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      sculpture.add(mesh);
      return mesh;
    }

    // MAIN LIMESTONE ARCH
    createArch([
      [-1.25, -1.05, 0],
      [-1.35, -0.2, 0.1],
      [-1.0, 0.7, 0.2],
      [-0.35, 1.15, 0.1],
      [0.35, 1.12, -0.1],
      [1.0, 0.6, -0.15],
      [1.3, -0.35, 0],
      [1.2, -1.05, 0.1]
    ], 0.15, limestone);

    // SECOND INTERLOCKING ARCH
    createArch([
      [-0.95, -1.0, 0.45],
      [-0.65, -0.2, 0.6],
      [-0.4, 0.55, 0.65],
      [0.2, 0.9, 0.6],
      [0.85, 0.5, 0.45],
      [1.0, -0.25, 0.35],
      [0.7, -1.0, 0.35]
    ], 0.105, darkStone);

    // BRONZE ARCH DETAIL
    createArch([
      [-1.0, -0.95, -0.4],
      [-0.9, -0.15, -0.45],
      [-0.45, 0.6, -0.4],
      [0.2, 0.82, -0.35],
      [0.75, 0.35, -0.3],
      [0.85, -0.3, -0.35],
      [0.65, -0.95, -0.4]
    ], 0.035, bronze);

    // ARCHITECTURAL BASE
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(
        1.05, 1.1, 0.15, 96
      ),
      darkStone
    );

    base.position.y = -1.15;
    base.scale.z = 0.65;
    base.receiveShadow = true;
    sculpture.add(base);

    // TOP PLINTH
    const topBase = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.88, 0.92, 0.07, 96
      ),
      bronze
    );

    topBase.position.y = -1.035;
    topBase.scale.z = 0.65;
    sculpture.add(topBase);

    // LIGHTING
    scene.add(
      new THREE.HemisphereLight(
        0xf4eee1,
        0x777064,
        2.0
      )
    );

    const keyLight = new THREE.DirectionalLight(
      0xfff0d9,
      4.0
    );

    keyLight.position.set(-3, 5, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(
      0xffffff,
      2.2
    );

    fillLight.position.set(4, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(
      0xb6c0d0,
      2.0
    );

    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    // INITIAL POSITION
    sculpture.position.y = 0.05;
    sculpture.scale.setScalar(0.92);

    // POINTER INTERACTION
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    let rotationVelocityX = 0;
    let rotationVelocityY = 0;

    const canvas = renderer.domElement;

    canvas.addEventListener("pointerdown", event => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;

      canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener("pointermove", event => {
      if (!dragging) return;

      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;

      rotationVelocityY = dx * 0.014;
      rotationVelocityX = dy * 0.014;

      lastX = event.clientX;
      lastY = event.clientY;
    });

    function stopDrag() {
      dragging = false;
    }

    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);
    canvas.addEventListener("lostpointercapture", stopDrag);

    // RESIZE
    function resize() {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
    }

    window.addEventListener("resize", resize);

    // ANIMATION
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      // Gentle automatic movement
      sculpture.rotation.y += 0.0012;

      // Drag inertia
      sculpture.rotation.y += rotationVelocityY;
      sculpture.rotation.x += rotationVelocityX;

      if (!dragging) {
        rotationVelocityX *= 0.94;
        rotationVelocityY *= 0.94;
      }

      // Subtle floating motion
      sculpture.position.y =
        0.05 + Math.sin(time * 0.6) * 0.035;

      renderer.render(scene, camera);
    }

    animate();

  } catch (error) {
    console.error("NEXORA sculpture error:", error);

    container.innerHTML =
      '<div class="scene-fallback"><div class="fallback-orb"></div></div>';
  }
}

// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const active = navLinks.classList.toggle("active");

    menuToggle.setAttribute(
      "aria-expanded",
      String(active)
    );
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );
    });
  });
}
