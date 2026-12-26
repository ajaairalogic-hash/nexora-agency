import * as THREE from "three";

const container = document.getElementById("scene-container");

if (container) {
  try {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.75)
    );

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.touchAction = "none";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // MAIN 3D GROUP
    const universe = new THREE.Group();
    scene.add(universe);

    // METALLIC CORE
    const coreGeometry =
      new THREE.IcosahedronGeometry(1.15, 2);

    const coreMaterial =
      new THREE.MeshStandardMaterial({
        color: 0x506cff,
        metalness: 0.9,
        roughness: 0.18,
        flatShading: true,
        emissive: 0x142b91,
        emissiveIntensity: 0.7
      });

    const core = new THREE.Mesh(
      coreGeometry,
      coreMaterial
    );

    universe.add(core);

    // WIREFRAME SHELL
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.24, 2),
      new THREE.MeshBasicMaterial({
        color: 0x62eaff,
        wireframe: true,
        transparent: true,
        opacity: 0.5
      })
    );

    universe.add(shell);

    // ORBITAL RINGS
    const ringMaterial =
      new THREE.MeshBasicMaterial({
        color: 0x62dfff,
        transparent: true,
        opacity: 0.85
      });

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.012, 12, 120),
      ringMaterial
    );

    ring1.rotation.x = 1.0;
    ring1.rotation.y = 0.35;
    universe.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.0, 0.009, 12, 120),
      new THREE.MeshBasicMaterial({
        color: 0x6677ff,
        transparent: true,
        opacity: 0.65
      })
    );

    ring2.rotation.x = -0.8;
    ring2.rotation.y = -0.5;
    universe.add(ring2);

    // ORBITING SATELLITES
    const satellites = [];

    for (let i = 0; i < 3; i++) {
      const satellite = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 20, 20),
        new THREE.MeshStandardMaterial({
          color: 0x8af5ff,
          emissive: 0x1b9cff,
          emissiveIntensity: 2,
          metalness: 0.7,
          roughness: 0.15
        })
      );

      universe.add(satellite);
      satellites.push(satellite);
    }

    // LIGHTING
    scene.add(
      new THREE.AmbientLight(0x829bff, 1.5)
    );

    const blueLight = new THREE.PointLight(
      0x4169ff, 35, 12
    );

    blueLight.position.set(3, 3, 4);
    scene.add(blueLight);

    const cyanLight = new THREE.PointLight(
      0x45eaff, 25, 12
    );

    cyanLight.position.set(-3, -2, 3);
    scene.add(cyanLight);

    const backLight = new THREE.PointLight(
      0x7655ff, 30, 10
    );

    backLight.position.set(0, 3, -3);
    scene.add(backLight);

    // PARTICLE UNIVERSE
    const particleCount = 1100;
    const positions = new Float32Array(
      particleCount * 3
    );

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.3 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(
        Math.random() * 2 - 1
      );

      positions[i * 3] =
        radius * Math.sin(phi) * Math.cos(theta);

      positions[i * 3 + 1] =
        radius * Math.sin(phi) * Math.sin(theta);

      positions[i * 3 + 2] =
        radius * Math.cos(phi);
    }

    const particleGeometry =
      new THREE.BufferGeometry();

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0x8bdfff,
        size: 0.035,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true
      })
    );

    scene.add(particles);

    // INTERACTION
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    let velocityX = 0;
    let velocityY = 0;

    renderer.domElement.addEventListener(
      "pointerdown",
      (event) => {
        dragging = true;
        lastX = event.clientX;
        lastY = event.clientY;

        renderer.domElement.setPointerCapture(
          event.pointerId
        );
      }
    );

    renderer.domElement.addEventListener(
      "pointermove",
      (event) => {
        if (!dragging) return;

        const deltaX = event.clientX - lastX;
        const deltaY = event.clientY - lastY;

        velocityY = deltaX * 0.008;
        velocityX = deltaY * 0.008;

        lastX = event.clientX;
        lastY = event.clientY;
      }
    );

    function stopDragging() {
      dragging = false;
    }

    renderer.domElement.addEventListener(
      "pointerup", stopDragging
    );

    renderer.domElement.addEventListener(
      "pointercancel", stopDragging
    );

    renderer.domElement.addEventListener(
      "lostpointercapture", stopDragging
    );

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

      const t = clock.getElapsedTime();

      if (!dragging) {
        velocityX *= 0.96;
        velocityY *= 0.96;
      }

      universe.rotation.x += velocityX;
      universe.rotation.y += velocityY;

      universe.rotation.y += 0.003;

      core.rotation.x += 0.002;
      core.rotation.y += 0.004;

      shell.rotation.x -= 0.002;
      shell.rotation.y += 0.003;

      ring1.rotation.z += 0.003;
      ring2.rotation.x += 0.002;

      particles.rotation.y += 0.0008;

      // SATELLITE ORBITS
      satellites.forEach((satellite, i) => {
        const angle = t * 0.65 + i * 2.1;

        satellite.position.set(
          Math.cos(angle) * 1.8,
          Math.sin(angle * 1.2) * 0.7,
          Math.sin(angle) * 1.8
        );
      });

      // PULSING LIGHT
      blueLight.intensity =
        28 + Math.sin(t * 2) * 7;

      renderer.render(scene, camera);
    }

    animate();

  } catch (error) {
    console.error("NEXORA 3D error:", error);
    container.innerHTML =
      '<div class="scene-fallback"><div class="fallback-orb"></div></div>';
  }
}

// MOBILE NAVIGATION
const menuToggle =
  document.getElementById("menuToggle");

const navLinks =
  document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const active =
      navLinks.classList.toggle("active");

    menuToggle.setAttribute(
      "aria-expanded",
      String(active)
    );
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
      menuToggle.setAttribute(
        "aria-expanded", "false"
      );
    });
  });
}
