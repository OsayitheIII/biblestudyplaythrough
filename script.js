
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9e8);
scene.fog = new THREE.Fog(0x91c9e8, 100, 270);

const camera = new THREE.PerspectiveCamera(
    70, window.innerWidth / window.innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.HemisphereLight(0xd9efff, 0x52613b, 2));

const sunlight = new THREE.DirectionalLight(0xffedc5, 3);
sunlight.position.set(-50, 100, 40);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -160;
sunlight.shadow.camera.right = 160;
sunlight.shadow.camera.top = 160;
sunlight.shadow.camera.bottom = -160;
scene.add(sunlight);

// ==========================================
// GROUND
// ==========================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 230),
    new THREE.MeshStandardMaterial({ color: 0x548344, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Paths
function makePath(x, z, width, length, rotation = 0) {
    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        new THREE.MeshStandardMaterial({ color: 0xa58a60 })
    );
    path.rotation.x = -Math.PI / 2;
    path.rotation.z = rotation;
    path.position.set(x, 0.025, z);
    scene.add(path);
}

makePath(0, 20, 12, 150);
makePath(-20, 10, 8, 100, 0.5);
makePath(35, -20, 8, 100, -0.5);

// ==========================================
// RIVER
// ==========================================

const riverGeometry = new THREE.PlaneGeometry(9, 220, 30, 300);

const river = new THREE.Mesh(
    riverGeometry,
    new THREE.MeshPhysicalMaterial({
        color: 0x258ec2,
        roughness: 0.12,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.9
    })
);

river.rotation.x = -Math.PI / 2;
river.position.set(-42, 0.15, 0);
scene.add(river);

const riverPositions = riverGeometry.attributes.position;
const originalRiverHeights = [];

for (let i = 0; i < riverPositions.count; i++) {
    originalRiverHeights.push(riverPositions.getZ(i));
}

for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.35, 220),
        new THREE.MeshStandardMaterial({ color: 0x927b50 })
    );
    bank.position.set(-42 + side * 5.7, 0.05, 0);
    scene.add(bank);
}

const waterHighlights = [];

for (let i = 0; i < 40; i++) {
    const highlight = new THREE.Mesh(
        new THREE.BoxGeometry(0.4 + Math.random() * 1.5, 0.025, 0.08),
        new THREE.MeshBasicMaterial({
            color: 0xc5f2ff,
            transparent: true,
            opacity: 0.45
        })
    );

    highlight.position.set(
        -42 + (Math.random() - 0.5) * 7,
        0.2,
        -105 + Math.random() * 210
    );

    scene.add(highlight);
    waterHighlights.push(highlight);
}

// ==========================================
// COLLISION
// ==========================================

const treeColliders = [];
const rockColliders = [];

function createTree(x, z, size = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35 * size, 0.55 * size, 4 * size, 8),
        new THREE.MeshStandardMaterial({ color: 0x654027 })
    );

    trunk.position.y = 2 * size;
    trunk.castShadow = true;
    tree.add(trunk);

    const leafMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(
            0.27 + Math.random() * 0.05,
            0.5,
            0.25 + Math.random() * 0.12
        )
    });

    for (let i = 0; i < 3; i++) {
        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry((2.5 - i * 0.35) * size, 9, 8),
            leafMaterial
        );

        leaves.position.set(
            (Math.random() - 0.5) * size,
            (4.5 + i * 1.4) * size,
            (Math.random() - 0.5) * size
        );

        leaves.castShadow = true;
        tree.add(leaves);
    }

    tree.position.set(x, 0, z);
    scene.add(tree);

    treeColliders.push({ x, z, radius: 0.85 * size });
}

for (let i = 0; i < 120; i++) {
    const x = (Math.random() - 0.5) * 270;
    const z = (Math.random() - 0.5) * 205;

    if (Math.abs(x + 42) < 10) continue;
    if (Math.abs(x) < 13 && Math.abs(z - 20) < 12) continue;

    createTree(x, z, 0.7 + Math.random() * 0.8);
}

for (let i = 0; i < 100; i++) {
    createTree(
        55 + Math.random() * 85,
        -100 + Math.random() * 200,
        0.9 + Math.random() * 1.2
    );
}

// ==========================================
// SPECIAL TREE
// ==========================================

const specialTree = new THREE.Group();

const specialTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1.5, 9, 12),
    new THREE.MeshStandardMaterial({ color: 0x53301e })
);
specialTrunk.position.y = 4.5;
specialTree.add(specialTrunk);

const specialLeaves = new THREE.Mesh(
    new THREE.SphereGeometry(7, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0x263d25 })
);
specialLeaves.position.y = 12;
specialTree.add(specialLeaves);

const goldenRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.16, 12, 40),
    new THREE.MeshStandardMaterial({
        color: 0xffd45b,
        emissive: 0x8b5a00,
        emissiveIntensity: 0.5,
        metalness: 0.8
    })
);
goldenRing.position.y = 9;
specialTree.add(goldenRing);

specialTree.position.set(0, 0, -8);
scene.add(specialTree);
treeColliders.push({ x: 0, z: -8, radius: 2.5 });

// ==========================================
// ROCKS
// ==========================================

for (let i = 0; i < 65; i++) {
    const x = (Math.random() - 0.5) * 270;
    const z = (Math.random() - 0.5) * 205;
    const size = 0.5 + Math.random() * 1.2;

    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(size, 1),
        new THREE.MeshStandardMaterial({ color: 0x777b72 })
    );

    rock.position.set(x, size * 0.5, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    scene.add(rock);

    rockColliders.push({ x, z, radius: size * 1.2 });
}

// ==========================================
// FLOWERS
// ==========================================

const flowers = [];
const flowerColors = [0xffd4e5, 0xffe27a, 0xffffff, 0xc7a7ff, 0xffa47c];

for (let i = 0; i < 260; i++) {
    const flower = new THREE.Group();

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x286b32 })
    );
    stem.position.y = 0.35;
    flower.add(stem);

    const petals = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshStandardMaterial({
            color: flowerColors[Math.floor(Math.random() * flowerColors.length)]
        })
    );
    petals.position.y = 0.75;
    flower.add(petals);

    flower.position.set(
        (Math.random() - 0.5) * 260,
        0,
        (Math.random() - 0.5) * 200
    );

    scene.add(flower);
    flowers.push({ object: flower, phase: Math.random() * 6 });
}

// ==========================================
// PLAYER
// ==========================================

const player = new THREE.Group();

const robe = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.1, 5, 10),
    new THREE.MeshStandardMaterial({ color: 0xe8d6ad })
);
robe.position.y = 1.25;
robe.castShadow = true;
player.add(robe);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.43, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xc98d60 })
);
head.position.y = 2.35;
player.add(head);

const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x493021 })
);
hair.position.set(0, 2.58, -0.06);
hair.scale.set(1, 0.65, 1);
player.add(hair);

const arms = [];
const legs = [];

for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.13, 0.65, 4, 8),
        new THREE.MeshStandardMaterial({ color: 0xe8d6ad })
    );
    arm.position.set(side * 0.62, 1.35, 0);
    player.add(arm);
    arms.push(arm);

    const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.16, 0.55, 4, 8),
        new THREE.MeshStandardMaterial({ color: 0x62412e })
    );
    leg.position.set(side * 0.25, 0.38, 0);
    player.add(leg);
    legs.push(leg);
}

player.position.set(0, 0, 85);
scene.add(player);

// ==========================================
// ANIMALS
// ==========================================

const animals = [];

function createAnimal(type, x, z) {
    const animal = new THREE.Group();

    let color = 0x9b7956;
    let bodySize = [0.65, 0.4, 0.9];

    if (type === "rabbit") {
        color = 0xb6a18b;
        bodySize = [0.35, 0.35, 0.5];
    }

    if (type === "fox") {
        color = 0xd46b2e;
        bodySize = [0.45, 0.45, 0.8];
    }

    if (type === "sheep") {
        color = 0xe7e1d2;
        bodySize = [0.65, 0.55, 0.8];
    }

    const fur = new THREE.MeshStandardMaterial({ color, roughness: 1 });

    const body = new THREE.Mesh(
        new THREE.SphereGeometry(1, 12, 10),
        fur
    );
    body.scale.set(...bodySize);
    body.position.y = 0.75;
    animal.add(body);

    const animalHead = new THREE.Mesh(
        new THREE.SphereGeometry(type === "rabbit" ? 0.28 : 0.35, 12, 10),
        fur
    );
    animalHead.position.set(0, 1, 0.65);
    animal.add(animalHead);

    if (type === "rabbit") {
        for (const side of [-1, 1]) {
            const ear = new THREE.Mesh(
                new THREE.CapsuleGeometry(0.07, 0.45, 4, 6),
                fur
            );
            ear.position.set(side * 0.12, 1.48, 0.65);
            animal.add(ear);
        }
    }

    if (type === "fox") {
        const tail = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.18, 0.65, 4, 8),
            fur
        );
        tail.position.set(0, 0.85, -0.75);
        tail.rotation.x = -0.9;
        animal.add(tail);
    }

    if (type === "sheep") {
        for (let i = 0; i < 7; i++) {
            const wool = new THREE.Mesh(
                new THREE.SphereGeometry(0.28, 8, 8),
                fur
            );
            wool.position.set(
                (Math.random() - 0.5) * 0.8,
                1.05 + Math.random() * 0.3,
                (Math.random() - 0.5) * 0.8
            );
            animal.add(wool);
        }
    }

    const animalLegs = [];

    for (const side of [-1, 1]) {
        for (const front of [-1, 1]) {
            const leg = new THREE.Mesh(
                new THREE.CapsuleGeometry(0.09, 0.35, 3, 6),
                fur
            );
            leg.position.set(side * 0.3, 0.35, front * 0.4);
            animal.add(leg);
            animalLegs.push(leg);
        }
    }

    animal.position.set(x, 0, z);
    scene.add(animal);

    animals.push({
        object: animal,
        type,
        body,
        legs: animalLegs,
        originX: x,
        originZ: z,
        direction: Math.random() * Math.PI * 2,
        timer: Math.random() * 4,
        phase: Math.random() * 6
    });
}

for (let i = 0; i < 12; i++) {
    createAnimal("rabbit", (Math.random() - 0.5) * 100, (Math.random() - 0.5) * 100);
}

for (let i = 0; i < 7; i++) {
    createAnimal("deer", 15 + Math.random() * 70, -60 + Math.random() * 120);
}

for (let i = 0; i < 5; i++) {
    createAnimal("fox", 65 + Math.random() * 65, -70 + Math.random() * 140);
}

for (let i = 0; i < 8; i++) {
    createAnimal("sheep", -20 + Math.random() * 40, 25 + Math.random() * 55);
}

// ==========================================
// QUESTS
// ==========================================

const quests = [
    { name: "Explore the Garden", x: 0, z: 10, radius: 13 },
    { name: "Discover the River", x: -42, z: 25, radius: 10 },
    { name: "Explore the Woods", x: 85, z: -20, radius: 16 },
    { name: "Enter the Depths", x: 0, z: -85, radius: 18 },
    { name: "Find the Forbidden Tree", x: 0, z: -8, radius: 8 }
];

let questIndex = 0;

const questText = document.getElementById("questText");
const questProgress = document.getElementById("questProgress");
const message = document.getElementById("message");

function updateQuestUI() {
    if (questIndex >= quests.length) {
        questText.textContent = "Genesis Complete!";
        questProgress.textContent = "5 / 5";
        return;
    }

    questText.textContent = quests[questIndex].name;
    questProgress.textContent = `${questIndex} / 5`;
}

updateQuestUI();

let messageTimer;

function showMessage(text) {
    message.textContent = text;
    message.style.display = "block";
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => {
        message.style.display = "none";
    }, 2500);
}

// ==========================================
// QUEST ARROW
// ==========================================

const questArrow = new THREE.Group();

const arrowShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8),
    new THREE.MeshStandardMaterial({
        color: 0xffd34d,
        emissive: 0x9b6500,
        emissiveIntensity: 0.8
    })
);
arrowShaft.position.y = 0.1;
questArrow.add(arrowShaft);

const arrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 0.55, 8),
    new THREE.MeshStandardMaterial({
        color: 0xffd34d,
        emissive: 0x9b6500,
        emissiveIntensity: 0.8
    })
);
arrowHead.rotation.x = Math.PI / 2;
arrowHead.position.z = 0.65;
questArrow.add(arrowHead);

scene.add(questArrow);

// ==========================================
// CONTROLS
// ==========================================

const gameUI = document.getElementById("gameUI");
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");
const interactButton = document.getElementById("interact");

let jumpButton = document.getElementById("jump");

if (!jumpButton) {
    jumpButton = document.createElement("button");
    jumpButton.id = "jump";
    jumpButton.textContent = "JUMP";
    gameUI.appendChild(jumpButton);
}

Object.assign(jumpButton.style, {
    position: "fixed",
    right: "30px",
    bottom: "55px",
    width: "82px",
    height: "82px",
    borderRadius: "50%",
    background: "linear-gradient(#8bc9e8, #347ba8)",
    color: "white",
    border: "3px solid #d9f3ff",
    fontSize: "14px",
    fontWeight: "bold",
    pointerEvents: "auto",
    zIndex: "7"
});

// Joystick
let joystickX = 0;
let joystickY = 0;
let joystickPointer = null;

joystick.addEventListener("pointerdown", event => {
    joystickPointer = event.pointerId;
    joystick.setPointerCapture(event.pointerId);
    updateJoystick(event);
});

joystick.addEventListener("pointermove", event => {
    if (event.pointerId === joystickPointer) updateJoystick(event);
});

function updateJoystick(event) {
    const rect = joystick.getBoundingClientRect();

    let x = event.clientX - (rect.left + rect.width / 2);
    let y = event.clientY - (rect.top + rect.height / 2);

    const maxDistance = 42;
    const distance = Math.hypot(x, y);

    if (distance > maxDistance) {
        x = x / distance * maxDistance;
        y = y / distance * maxDistance;
    }

    joystickX = x / maxDistance;
    joystickY = y / maxDistance;

    stick.style.left = `${39 + x}px`;
    stick.style.top = `${39 + y}px`;
}

function resetJoystick() {
    joystickPointer = null;
    joystickX = 0;
    joystickY = 0;
    stick.style.left = "39px";
    stick.style.top = "39px";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// ==========================================
// CAMERA SWIPING
// ==========================================

let cameraYaw = 0;
let cameraPitch = 0.3;
let cameraPointer = null;
let lastTouchX = 0;
let lastTouchY = 0;

renderer.domElement.addEventListener("pointerdown", event => {
    if (event.clientX < window.innerWidth * 0.35) return;

    cameraPointer = event.pointerId;
    lastTouchX = event.clientX;
    lastTouchY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", event => {
    if (event.pointerId !== cameraPointer) return;

    const dx = event.clientX - lastTouchX;
    const dy = event.clientY - lastTouchY;

    cameraYaw -= dx * 0.008;
    cameraPitch += dy * 0.004;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.15, 0.9);

    lastTouchX = event.clientX;
    lastTouchY = event.clientY;
});

renderer.domElement.addEventListener("pointerup", () => {
    cameraPointer = null;
});

renderer.domElement.addEventListener("pointercancel", () => {
    cameraPointer = null;
});

// Keyboard support
const keys = {};

window.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

// ==========================================
// MOVEMENT AND COLLISION
// ==========================================

const playerRadius = 0.65;

function canMoveTo(x, z) {
    if (x < -145 || x > 145 || z < -110 || z > 110) return false;

    for (const obstacle of [...treeColliders, ...rockColliders]) {
        if (Math.hypot(x - obstacle.x, z - obstacle.z) <
            playerRadius + obstacle.radius) {
            return false;
        }
    }

    return true;
}

function movePlayer(dx, dz) {
    const nextX = player.position.x + dx;
    const nextZ = player.position.z + dz;

    if (canMoveTo(nextX, player.position.z)) {
        player.position.x = nextX;
    }

    if (canMoveTo(player.position.x, nextZ)) {
        player.position.z = nextZ;
    }
}

// ==========================================
// JUMP
// ==========================================

let started = false;
let jumpVelocity = 0;
let isJumping = false;

jumpButton.addEventListener("pointerdown", event => {
    event.preventDefault();

    if (!started || isJumping) return;

    isJumping = true;
    jumpVelocity = 8;
});

// ==========================================
// INTERACTION
// ==========================================

interactButton.addEventListener("click", () => {
    if (!started) return;

    if (questIndex >= quests.length) {
        showMessage("You have completed Genesis!");
        return;
    }

    const quest = quests[questIndex];

    const distance = Math.hypot(
        player.position.x - quest.x,
        player.position.z - quest.z
    );

    if (distance <= quest.radius) {
        questIndex++;
        updateQuestUI();

        showMessage(
            questIndex === quests.length
                ? "Congratulations! Genesis Complete!"
                : "Quest completed!"
        );
    } else {
        showMessage("Explore the area to find your objective.");
    }
});

// ==========================================
// START BUTTON
// ==========================================

const startButton = document.getElementById("startButton");
const startScreen = document.getElementById("startScreen");

startButton.addEventListener("click", () => {
    started = true;
    startScreen.style.display = "none";
    gameUI.style.display = "block";
    showMessage("Welcome to the Garden of Eden!");
});

// ==========================================
// ANIMATIONS
// ==========================================

function animateAnimals(delta, time) {
    for (const animal of animals) {
        animal.timer -= delta;

        if (animal.timer <= 0) {
            animal.direction += (Math.random() - 0.5) * 2;
            animal.timer = 2 + Math.random() * 4;
        }

        const speed = animal.type === "rabbit" ? 1.5 : 0.7;

        animal.object.position.x += Math.sin(animal.direction) * speed * delta;
        animal.object.position.z += Math.cos(animal.direction) * speed * delta;

        animal.object.rotation.y = animal.direction;

        const distance = Math.hypot(
            animal.object.position.x - animal.originX,
            animal.object.position.z - animal.originZ
        );

        if (distance > 9) animal.direction += Math.PI;

        // Gentle body movement
        animal.body.position.y =
            0.75 + Math.sin(time * 3 + animal.phase) * 0.035;

        // Walking legs
        for (let i = 0; i < animal.legs.length; i++) {
            animal.legs[i].rotation.x =
                Math.sin(time * 5 + animal.phase + i * Math.PI) * 0.3;
        }
    }
}

function animatePlayer(time, moving) {
    const walkAmount = moving ? 1 : 0;

    for (let i = 0; i < legs.length; i++) {
        legs[i].rotation.x =
            Math.sin(time * 9 + i * Math.PI) * 0.55 * walkAmount;
    }

    for (let i = 0; i < arms.length; i++) {
        arms[i].rotation.x =
            Math.sin(time * 9 + i * Math.PI + Math.PI) * 0.4 * walkAmount;
    }

    robe.position.y = 1.25 +
        (moving ? Math.abs(Math.sin(time * 9)) * 0.07 : 0);
}

// ==========================================
// AREA NAMES
// ==========================================

let lastArea = "";

function updateAreaName() {
    const x = player.position.x;
    const z = player.position.z;

    let area = "THE GARDEN";

    if (z < -55 && Math.abs(x) < 60) {
        area = "THE DEPTHS";
    } else if (x > 50 && z > -65 && z < 65) {
        area = "THE WOODS";
    } else if (Math.abs(x + 42) < 10) {
        area = "THE RIVERBANK";
    } else if (Math.abs(x) < 25 && Math.abs(z) < 30) {
        area = "CENTRE OF THE GARDEN";
    }

    if (area !== lastArea) {
        lastArea = area;
        showMessage(area);
    }
}

// ==========================================
// CAMERA
// ==========================================

function updateCamera() {
    const distance = 8;

    camera.position.set(
        player.position.x - Math.sin(cameraYaw) * distance,
        player.position.y + 4 + cameraPitch * 3,
        player.position.z - Math.cos(cameraYaw) * distance
    );

    camera.lookAt(
        player.position.x,
        player.position.y + 1.4,
        player.position.z
    );
}

// ==========================================
// MAIN LOOP
// ==========================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    // River waves
    for (let i = 0; i < riverPositions.count; i++) {
        const x = riverPositions.getX(i);
        const y = riverPositions.getY(i);

        const wave =
            Math.sin(x * 2 + time * 2) * 0.035 +
            Math.sin(y * 1.5 + time * 1.5) * 0.025;

        riverPositions.setZ(i, originalRiverHeights[i] + wave);
    }

    riverPositions.needsUpdate = true;
    riverGeometry.computeVertexNormals();

    for (const highlight of waterHighlights) {
        highlight.position.z += delta * 3;

        if (highlight.position.z > 110) {
            highlight.position.z = -110;
        }
    }

    // Flower swaying
    for (const flower of flowers) {
        flower.object.rotation.z =
            Math.sin(time * 1.5 + flower.phase) * 0.06;
    }

    if (started) {
        // Correct camera-relative joystick movement
        // Up = forward, Down = backwards
        // Left = left, Right = right

        let forward = -joystickY;
        let sideways = joystickX;

        if (keys["w"] || keys["arrowup"]) forward += 1;
        if (keys["s"] || keys["arrowdown"]) forward -= 1;
        if (keys["a"] || keys["arrowleft"]) sideways -= 1;
        if (keys["d"] || keys["arrowright"]) sideways += 1;

        const inputLength = Math.hypot(forward, sideways);

        if (inputLength > 1) {
            forward /= inputLength;
            sideways /= inputLength;
        }

        const speed = 7;

        // These signs are deliberately corrected.
        const moveX = (
            forward * Math.sin(cameraYaw) +
            sideways * Math.cos(cameraYaw)
        ) * speed * delta;

        const moveZ = (
            forward * Math.cos(cameraYaw) -
            sideways * Math.sin(cameraYaw)
        ) * speed * delta;

        movePlayer(moveX, moveZ);

        const moving = inputLength > 0.05;

        if (moving) {
            player.rotation.y = Math.atan2(moveX, moveZ);
        }

        animatePlayer(time, moving);
        animateAnimals(delta, time);

        // Jump physics
        if (isJumping) {
            player.position.y += jumpVelocity * delta;
            jumpVelocity -= 22 * delta;

            if (player.position.y <= 0) {
                player.position.y = 0;
                jumpVelocity = 0;
                isJumping = false;
            }
        }

        // Quest arrow points towards the current objective
        if (questIndex < quests.length) {
            const target = quests[questIndex];

            const dx = target.x - player.position.x;
            const dz = target.z - player.position.z;

            questArrow.position.set(
                player.position.x,
                player.position.y + 4.2 + Math.sin(time * 3) * 0.15,
                player.position.z
            );

            questArrow.rotation.y = Math.atan2(dx, dz);
            questArrow.visible = true;
        } else {
            questArrow.visible = false;
        }

        updateAreaName();
        updateCamera();

        goldenRing.rotation.y += delta * 0.8;
    }

    renderer.render(scene, camera);
}

animate();

// ==========================================
// RESIZE
// ==========================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
