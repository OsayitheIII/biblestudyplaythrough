
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// 1. Create the scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 20, 65);

// 2. Create the camera
const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

// 3. Create the renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

// 4. Lighting
const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(10, 20, 10);
sunlight.castShadow = true;
scene.add(sunlight);

scene.add(new THREE.AmbientLight(0xffffff, 0.6));

// 5. Grass
const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: 0x55a630 })
);
grass.rotation.x = -Math.PI / 2;
grass.receiveShadow = true;
scene.add(grass);

// 6. River
const river = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 60),
    new THREE.MeshStandardMaterial({
        color: 0x2699dc,
        roughness: 0.2,
        metalness: 0.1
    })
);
river.rotation.x = -Math.PI / 2;
river.position.set(0, 0.03, -12);
scene.add(river);

// 7. Create trees
function createTree(x, z) {
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.5, 3),
        new THREE.MeshStandardMaterial({ color: 0x754321 })
    );

    trunk.position.set(x, 1.5, z);
    trunk.castShadow = true;
    scene.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(2, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x16852b })
    );

    leaves.position.set(x, 3.5, z);
    leaves.castShadow = true;
    scene.add(leaves);
}

// Place trees around the garden
[
    [-8, -8], [-10, 3], [-7, 12],
    [9, -10], [11, 2], [8, 12],
    [-14, -15], [15, -16]
].forEach(position => createTree(position[0], position[1]));

// 8. Create flowers
function createFlower(x, z, colour) {
    const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshStandardMaterial({ color: colour })
    );

    flower.position.set(x, 0.4, z);
    scene.add(flower);
}

for (let i = 0; i < 45; i++) {
    const x = Math.random() * 30 - 15;
    const z = Math.random() * 30 - 15;

    if (Math.abs(x) > 5) {
        createFlower(x, z, [0xffd700, 0xff69b4, 0xffffff][i % 3]);
    }
}

// 9. Create the player
const player = new THREE.Group();

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.45, 1, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x2455cc })
);

body.position.y = 1;
player.add(body);
scene.add(player);

player.position.set(0, 0, 8);

// 10. Movement controls
const keys = {};

window.addEventListener('keydown', event => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener('keyup', event => {
    keys[event.key.toLowerCase()] = false;
});

// Mobile buttons
const controls = document.createElement('div');
controls.innerHTML = `
<button id="forward">▲</button>
<button id="left">◀</button>
<button id="back">▼</button>
<button id="right">▶</button>
`;
controls.style.cssText = `
position:fixed;
bottom:25px;
left:50%;
transform:translateX(-50%);
display:grid;
grid-template-columns:55px 55px 55px;
gap:5px;
`;
document.body.appendChild(controls);

const buttons = {
    forward: 'w',
    left: 'a',
    back: 's',
    right: 'd'
};

for (const [id, key] of Object.entries(buttons)) {
    const button = document.getElementById(id);
    button.style.cssText =
        'font-size:24px;padding:12px;background:#ffffffcc;border:0;border-radius:10px;';

    button.addEventListener('pointerdown', () => keys[key] = true);
    button.addEventListener('pointerup', () => keys[key] = false);
    button.addEventListener('pointerleave', () => keys[key] = false);
    button.addEventListener('pointercancel', () => keys[key] = false);
}

// 11. Game loop
function animate() {
    requestAnimationFrame(animate);

    const speed = 0.12;

    if (keys['w'] || keys['arrowup']) player.position.z -= speed;
    if (keys['s'] || keys['arrowdown']) player.position.z += speed;
    if (keys['a'] || keys['arrowleft']) player.position.x -= speed;
    if (keys['d'] || keys['arrowright']) player.position.x += speed;

    // Keep player inside the garden
    player.position.x = THREE.MathUtils.clamp(player.position.x, -22, 22);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -22, 22);

    // Follow the player
    camera.position.set(
        player.position.x,
        player.position.y + 7,
        player.position.z + 10
    );

    camera.lookAt(player.position.x, 1, player.position.z);

    renderer.render(scene, camera);
}

animate();

// 12. Resize the game when the screen changes
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
