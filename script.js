/* ═══════════════════════════════════════════════════
   NITHYANANTHAN S — PORTFOLIO JAVASCRIPT
   File: script.js
═══════════════════════════════════════════════════ */

/* ══════════════════════════════════════
   1. THREE.JS — 3D PARTICLE BACKGROUND
══════════════════════════════════════ */
(function initThreeJS() {
  const canvas   = document.getElementById('bg');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 1000);
  camera.position.z = 70;

  /* — Particle Galaxy — */
  const N   = 3000;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);

  for (let i = 0; i < N; i++) {
    const r     = 30 + Math.random() * 150;
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);

    pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.35;
    pos[i * 3 + 2] = r * Math.cos(phi);

    const bright = 0.3 + Math.random() * 0.7;
    if (Math.random() < 0.65) {
      // Gold particles
      col[i * 3] = 0.79 * bright; col[i * 3 + 1] = 0.66 * bright; col[i * 3 + 2] = 0.3 * bright;
    } else {
      // Teal particles
      col[i * 3] = 0.18 * bright; col[i * 3 + 1] = 0.83 * bright; col[i * 3 + 2] = 0.75 * bright;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute('color',    new THREE.BufferAttribute(col, 3));

  const material = new THREE.PointsMaterial({
    size: 0.4, vertexColors: true,
    transparent: true, opacity: 0.75, sizeAttenuation: true
  });
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  /* — Wireframe 3D Shapes — */
  function addWireframe(geo, color, x, y, z) {
    const mat  = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.05 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }

  const icosahedron = addWireframe(new THREE.IcosahedronGeometry(20, 1), 0xc9a84c,  24,  -4, -45);
  const octahedron  = addWireframe(new THREE.OctahedronGeometry(12, 2),  0x2dd4bf, -28,  16, -55);
  const torus       = addWireframe(new THREE.TorusGeometry(16, 3, 8, 20), 0xc9a84c,   0, -26, -60);

  /* — Mouse Parallax — */
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / innerHeight - 0.5) * 2;
  });

  /* — Animation Loop — */
  let t = 0;
  (function tick() {
    requestAnimationFrame(tick);
    t += 0.003;

    particles.rotation.y  = t * 0.03 + mouseX * 0.05;
    particles.rotation.x  = mouseY * 0.025;
    icosahedron.rotation.y = t * 0.28;
    icosahedron.rotation.x = t * 0.14;
    octahedron.rotation.y  = -t * 0.2;
    octahedron.rotation.z  = t * 0.1;
    torus.rotation.x       = t * 0.18;
    torus.rotation.z       = t * 0.07;

    // Smooth camera parallax
    camera.position.x += (-mouseX * 5 - camera.position.x) * 0.04;
    camera.position.y += ( mouseY * 3 - camera.position.y) * 0.04;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  })();

  /* — Resize Handler — */
  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
})();

/* ══════════════════════════════════════
   3. CUSTOM CURSOR
══════════════════════════════════════ */
const curDot  = document.getElementById('cur');
const curRing = document.getElementById('cur-ring');
let curX = 0, curY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
  curX = e.clientX;
  curY = e.clientY;
});

(function animateCursor() {
  ringX += (curX - ringX) * 0.14;
  ringY += (curY - ringY) * 0.14;

  curDot.style.left  = curX + 'px';
  curDot.style.top   = curY + 'px';
  curRing.style.left = ringX + 'px';
  curRing.style.top  = ringY + 'px';

  requestAnimationFrame(animateCursor);
})();

// Grow cursor on interactive elements
['a', 'button', '.proj-card', '.c-row', '.stat-box', '.hex-cell'].forEach(selector => {
  document.querySelectorAll(selector).forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cur-big'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cur-big'));
  });
});

/* ══════════════════════════════════════
   4. STICKY NAVIGATION
══════════════════════════════════════ */
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('sticky', window.scrollY > 50);
});

/* ══════════════════════════════════════
   5. SCROLL REVEAL ANIMATIONS
══════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = parseInt(entry.target.dataset.delay) || 0;

      // Reveal element
      setTimeout(() => entry.target.classList.add('on'), delay);

      // Animate skill bars inside revealed element
      entry.target.querySelectorAll('.sk-fill').forEach(bar => {
        setTimeout(() => {
          bar.style.width = bar.dataset.w + '%';
        }, delay + 200);
      });
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

// Stagger delays for grouped elements
document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
  el.dataset.delay = Math.min((i % 4) * 100, 300);
  revealObserver.observe(el);
});

/* ══════════════════════════════════════
   6. CONTACT FORM — MAILTO
══════════════════════════════════════ */
function sendMessage() {
  const name    = document.getElementById('fname').value.trim();
  const email   = document.getElementById('femail').value.trim();
  const phone   = document.getElementById('fphone').value.trim();
  const subject = document.getElementById('fsubject').value.trim();
  const message = document.getElementById('fmessage').value.trim();

  // Validation
  if (!name || !email || !subject || !message) {
    showToast('⚠ Please fill in all required fields.', '#c9a84c');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('⚠ Please enter a valid email address.', '#c9a84c');
    return;
  }

  // Button loading state
  const btn = document.getElementById('sendBtn');
  const txt = document.getElementById('btnTxt');
  btn.classList.add('sending');
  txt.textContent = 'Opening Mail...';

  // Build mailto link
  const body = `Hi Nithyananthan,\n\nMy name is ${name}.\n${phone ? 'Phone: ' + phone + '\n' : ''}Email: ${email}\n\n${message}\n\nBest regards,\n${name}`;
  const mailtoLink = `mailto:snithyananthan18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.location.href = mailtoLink;

  // Reset after 1.2s
  setTimeout(() => {
    btn.classList.remove('sending');
    txt.textContent = 'Send Message';
    document.getElementById('fname').value    = '';
    document.getElementById('femail').value   = '';
    document.getElementById('fphone').value   = '';
    document.getElementById('fsubject').value = '';
    document.getElementById('fmessage').value = '';
    showToast('✓ Mail app opening to send your message!', '#2dd4bf');
  }, 1200);
}

/* ── TOAST NOTIFICATION ── */
function showToast(msg, color) {
  const toast = document.getElementById('toast');
  toast.innerHTML       = msg;
  toast.style.color       = color || '#2dd4bf';
  toast.style.borderColor = color ? color + '55' : 'rgba(45,212,191,.4)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

/* ── ENTER KEY ON FORM INPUTS ── */
document.querySelectorAll('.fg input').forEach(input => {
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
});
