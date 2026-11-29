
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// WORLD
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc9e8);
scene.fog = new THREE.Fog(0x9bc9e8, 35, 100);

const camera = new THREE.PerspectiveCamera(
    65, window.innerWidth / window.innerHeight, 0.1, 200
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// LIGHTING
const sun = new THREE.DirectionalLight(0xffedc2, 3);
sun.position.set(-15, 25, 10);
sun.castShadow = true;
scene.add(sun);

scene.add(new THREE.HemisphereLight(0xc9e8ff, 0x526b35, 1.5));

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: 0x548b42 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// RIVER
const river = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 90),
    new THREE.MeshStandardMaterial({
        color: 0x318bc4,
        roughness: 0.18,
        metalness: 0.15
    })
);
river.rotation.x = -Math.PI / 2;
river.position.set(0, 0.04, -10);
scene.add(river);

// TREES
function createTree(x, z, size = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.55, 3 * size, 10),
        new THREE.MeshStandardMaterial({ color: 0x79502e })
    );
    trunk.position.y = 1.5 * size;
    trunk.castShadow = true;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(2 * size, 16, 12),
        new THREE.MeshStandardMaterial({
            color: 0x286b32,
            roughness: 1
        })
    );
    leaves.position.y = 3.5 * size;
    leaves.castShadow = true;
    tree.add(leaves);

    tree.position.set(x, 0, z);
    scene.add(tree);
    return tree;
}

[
    [-10,-10],[-13,0],[-9,12],
    [10,-12],[13,2],[10,13],
    [-19,15],[19,16],[-20,-15],[20,-16],
    [-15,25],[15,25]
].forEach((p, i) => createTree(p[0], p[1], i % 3 === 0 ? 1.3 : 1));

// STONES
for (let i = 0; i < 35; i++) {
    const stone = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            0.3 + Math.random() * 0.5
        ),
        new THREE.MeshStandardMaterial({ color: 0x92978b })
    );

    stone.position.set(
        Math.random() * 45 - 22,
        0.2,
        Math.random() * 45 - 22
    );
    stone.castShadow = true;
    scene.add(stone);
}

// FLOWERS
for (let i = 0; i < 100; i++) {
    const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 8, 8),
        new THREE.MeshStandardMaterial({
            color: [0xffd34e, 0xff8ab0, 0xffffff][i % 3]
        })
    );

    flower.position.set(
        Math.random() * 35 - 17,
        0.3,
        Math.random() * 35 - 17
    );

    scene.add(flower);
}

// PLAYER
const player = new THREE.Group();

const skin = new THREE.MeshStandardMaterial({ color: 0xc68e62 });
const clothes = new THREE.MeshStandardMaterial({ color: 0xddd1ae });

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.4, 0.8, 5, 10),
    clothes
);
body.position.y = 1;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 16),
    skin
);
head.position.y = 2;
head.castShadow = true;
player.add(head);

const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x39251c })
);
hair.position.set(0, 2.16, 0);
hair.scale.set(1, 0.65, 1);
player.add(hair);

scene.add(player);
player.position.set(0, 0, 12);

// QUEST OBJECTS
const questTree = createTree(7, -13, 1.5);

const marker = new THREE.Mesh(
    new THREE.TorusGeometry(1.3, 0.08, 8, 32),
    new THREE.MeshStandardMaterial({
        color: 0xffd34e,
        emissive: 0x664400
    })
);
marker.rotation.x = Math.PI / 2;
marker.position.set(7, 0.15, -13);
scene.add(marker);

// GAME STATE
let started = false;
let quest = 0;
const keys = {};

const questText = document.getElementById('questText');
const questProgress = document.getElementById('questProgress');
const message = document.getElementById('message');

const quests = [
    'Explore the Garden of Eden',
    'Find the river',
    'Visit the special tree',
    'Genesis Chapter 1 complete!'
];

function updateQuest() {
    questText.textContent = quests[quest];
    questProgress.textContent =
        quest === 3 ? '3 / 3' : quest + ' / 3';
}

function showMessage(text) {
    message.textContent = text;
    message.style.display = 'block';
}

function hideMessage() {
    message.style.display = 'none';
}

// START BUTTON
document.getElementById('startButton').addEventListener('click', () => {
    started = true;
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameUI').style.display = 'block';
    updateQuest();
    showMessage('Welcome to the Garden of Eden!');
    setTimeout(hideMessage, 3000);
});

// KEYBOARD
window.addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
});

// MOBILE CONTROLS
const directions = {
    forward: 'w',
    back: 's',
    left: 'a',
    right: 'd'
};

for (const [id, key] of Object.entries(directions)) {
    const button = document.getElementById(id);

    button.addEventListener('pointerdown', e => {
        e.preventDefault();
        keys[key] = true;
    });

    for (const event of ['pointerup', 'pointerleave', 'pointercancel']) {
        button.addEventListener(event, () => keys[key] = false);
    }
}

// INTERACT WITH QUESTS
document.getElementById('interact').addEventListener('click', () => {
    if (!started || quest >= 3) return;

    const distanceToRiver = Math.hypot(
        player.position.x,
        player.position.z + 10
    );

    const distanceToTree = Math.hypot(
        player.position.x - 7,
        player.position.z + 13
    );

    if (quest === 0) {
        if (Math.hypot(player.position.x, player.position.z - 12) < 4) {
            quest++;
            showMessage('You have begun exploring the garden!');
        } else {
            showMessage('Explore the garden first!');
            return;
        }
    } else if (quest === 1) {
        if (distanceToRiver < 6) {
            quest++;
            showMessage('You found the beautiful river!');
        } else {
            showMessage('Find the river to continue.');
            return;
        }
    } else if (quest === 2) {
        if (distanceToTree < 5) {
            quest++;
            showMessage('You discovered the special tree!');
        } else {
            showMessage('Find the golden marker near the special tree.');
            return;
        }
    }

    updateQuest();
});

// ANIMATION
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (started) {
        const speed = 7 * delta;

        if (keys.w || keys.arrowup) player.position.z -= speed;
        if (keys.s || keys.arrowdown) player.position.z += speed;
        if (keys.a || keys.arrowleft) player.position.x -= speed;
        if (keys.d || keys.arrowright) player.position.x += speed;

        player.position.x = THREE.MathUtils.clamp(player.position.x, -25, 25);
        player.position.z = THREE.MathUtils.clamp(player.position.z, -25, 25);

        camera.position.lerp(
            new THREE.Vector3(
                player.position.x,
                7,
                player.position.z + 10
            ),
            0.08
        );

        camera.lookAt(
            player.position.x,
            1,
            player.position.z
        );

        marker.rotation.z += delta * 0.8;
    }

    renderer.render(scene, camera);
}

camera.position.set(0, 7, 22);
camera.lookAt(0, 1, 12);

animate();

// RESIZE
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
