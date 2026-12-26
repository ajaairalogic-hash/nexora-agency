import * as THREE from "three";

/* =========================================
   NEXORA — 3D EXPERIENCE
========================================= */

const container = document.getElementById("scene-container");

if (container) {

  // Scene
  const scene = new THREE.Scene();

  // Camera
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 0, 5);

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  /* =========================
     MAIN 3D OBJECT
  ========================= */

  const geometry = new THREE.IcosahedronGeometry(1.45, 4);

  const material = new THREE.MeshStandardMaterial({
    color: 0x536dff,
    metalness: 0.75,
    roughness: 0.22,
    emissive: 0x111d66,
    emissiveIntensity: 0.45
  });

  const orb = new THREE.Mesh(
    geometry,
    material
  );

  scene.add(orb);

  /* =========================
     WIREFRAME SHELL
  ========================= */

  const wireGeometry =
    new THREE.IcosahedronGeometry(1.55, 2);

  const wireMaterial =
    new THREE.MeshBasicMaterial({
      color: 0x61e8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.16
    });

  const wire =
    new THREE.Mesh(wireGeometry, wireMaterial);

  scene.add(wire);

  /* =========================
     LIGHTING
  ========================= */

  const ambientLight =
    new THREE.AmbientLight(0x7080ff, 1.1);

  scene.add(ambientLight);

  const blueLight =
    new THREE.PointLight(
      0x4169ff,
      18,
      8
    );

  blueLight.position.set(3, 2, 4);
  scene.add(blueLight);

  const cyanLight =
    new THREE.PointLight(
      0x45eaff,
      12,
      7
    );

  cyanLight.position.set(-3, -2, 3);
  scene.add(cyanLight);

  /* =========================
     PARTICLE FIELD
  ========================= */

  const particleCount = 700;

  const positions =
    new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {

    const radius =
      2.5 + Math.random() * 2.5;

    const theta =
      Math.random() * Math.PI * 2;

    const phi =
      Math.acos(
        (Math.random() * 2) - 1
      );

    positions[i * 3] =
      radius *
      Math.sin(phi) *
      Math.cos(theta);

    positions[i * 3 + 1] =
      radius *
      Math.sin(phi) *
      Math.sin(theta);

    positions[i * 3 + 2] =
      radius *
      Math.cos(phi);
  }

  const particleGeometry =
    new THREE.BufferGeometry();

  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(
      positions,
      3
    )
  );

  const particleMaterial =
    new THREE.PointsMaterial({
      color: 0x7fdfff,
      size: 0.018,
      transparent: true,
      opacity: 0.75
    });

  const particles =
    new THREE.Points(
      particleGeometry,
      particleMaterial
    );

  scene.add(particles);

  /* =========================
     MOUSE / TOUCH
  ========================= */

  const pointer = {
    x: 0,
    y: 0
  };

  window.addEventListener(
    "pointermove",
    (event) => {

      pointer.x =
        (event.clientX / window.innerWidth) * 2 - 1;

      pointer.y =
        -(event.clientY / window.innerHeight) * 2 + 1;
    }
  );

  /* =========================
     RESIZE
  ========================= */

  function resize() {

    const width =
      container.clientWidth;

    const height =
      container.clientHeight;

    if (!width || !height) return;

    camera.aspect =
      width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(
      width,
      height
    );
  }

  window.addEventListener(
    "resize",
    resize
  );

  resize();

  /* =========================
     ANIMATION
  ========================= */

  const clock =
    new THREE.Clock();

  function animate() {

    requestAnimationFrame(animate);

    const elapsed =
      clock.getElapsedTime();

    // Main object
    orb.rotation.x =
      elapsed * 0.12 +
      pointer.y * 0.15;

    orb.rotation.y =
      elapsed * 0.18 +
      pointer.x * 0.25;

    // Wireframe
    wire.rotation.x =
      -elapsed * 0.08;

    wire.rotation.y =
      -elapsed * 0.12;

    // Particle universe
    particles.rotation.y =
      elapsed * 0.025;

    particles.rotation.x =
      Math.sin(elapsed * 0.15) * 0.08;

    // Gentle camera movement
    camera.position.x +=
      ((pointer.x * 0.25) -
      camera.position.x) * 0.025;

    camera.position.y +=
      ((pointer.y * 0.18) -
      camera.position.y) * 0.025;

    camera.lookAt(0, 0, 0);

    renderer.render(
      scene,
      camera
    );
  }

  animate();
}


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle =
  document.getElementById("menuToggle");

const navLinks =
  document.getElementById("navLinks");

if (menuToggle && navLinks) {

  menuToggle.addEventListener(
    "click",
    () => {

      const active =
        navLinks.classList.toggle("active");

      menuToggle.setAttribute(
        "aria-expanded",
        active
      );
    }
  );

  navLinks
    .querySelectorAll("a")
    .forEach((link) => {

      link.addEventListener(
        "click",
        () => {
          navLinks.classList.remove("active");

          menuToggle.setAttribute(
            "aria-expanded",
            "false"
          );
        }
      );

    });
}
