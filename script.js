9
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// =====================================
// BIBLE ADVENTURE - GENESIS
// =====================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9e8);
scene.fog = new THREE.Fog(0x91c9e8, 100, 260);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

// =====================================
// LIGHTING
// =====================================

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

// =====================================
// GROUND
// =====================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 230),
    new THREE.MeshStandardMaterial({
        color: 0x548344,
        roughness: 1
    })
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// =====================================
// PATHS
// =====================================

function makePath(x, z, width, length, rotation = 0) {
    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        new THREE.MeshStandardMaterial({
            color: 0xa58a60,
            roughness: 1
        })
    );

    path.rotation.x = -Math.PI / 2;
    path.rotation.z = rotation;
    path.position.set(x, 0.025, z);
    scene.add(path);
}

makePath(0, 20, 12, 150);
makePath(-20, 10, 8, 100, 0.5);
makePath(35, -20, 8, 100, -0.5);

// =====================================
// RIVER
// =====================================

const riverGeometry = new THREE.PlaneGeometry(9, 220, 30, 300);

const riverMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x258ec2,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.88
});

const river = new THREE.Mesh(riverGeometry, riverMaterial);
river.rotation.x = -Math.PI / 2;
river.position.set(-42, 0.15, 0);
river.receiveShadow = true;
scene.add(river);

const riverPositions = riverGeometry.attributes.position;
const originalRiverHeights = [];

for (let i = 0; i < riverPositions.count; i++) {
    originalRiverHeights.push(riverPositions.getZ(i));
}

// River banks
for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.35, 220),
        new THREE.MeshStandardMaterial({
            color: 0x927b50
        })
    );

    bank.position.set(-42 + side * 5.7, 0.05, 0);
    scene.add(bank);
}

// River highlights
const waterHighlights = [];

for (let i = 0; i < 40; i++) {
    const highlight = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.4 + Math.random() * 1.5,
            0.025,
            0.08
        ),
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

// =====================================
// COLLISION DATA
// =====================================

const treeColliders = [];
const rockColliders = [];

// =====================================
// TREES
// =====================================

function createTree(x, z, size = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.35 * size,
            0.55 * size,
            4 * size,
            8
        ),
        new THREE.MeshStandardMaterial({
            color: 0x654027
        })
    );

    trunk.position.y = 2 * size;
    trunk.castShadow = true;
    tree.add(trunk);

    const leafMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(
            0.27 + Math.random() * 0.05,
            0.5,
            0.25 + Math.random() * 0.12
        ),
        roughness: 0.9
    });

    for (let i = 0; i < 3; i++) {
        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry(
                (2.5 - i * 0.35) * size,
                9,
                8
            ),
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

    treeColliders.push({
        x,
        z,
        radius: 0.85 * size
    });
}

// General garden trees
for (let i = 0; i < 120; i++) {
    const x = (Math.random() - 0.5) * 270;
    const z = (Math.random() - 0.5) * 205;

    if (Math.abs(x + 42) < 10) continue;
    if (Math.abs(x) < 13 && Math.abs(z - 20) < 12) continue;

    createTree(x, z, 0.7 + Math.random() * 0.8);
}

// Dense woods
for (let i = 0; i < 100; i++) {
    const x = 55 + Math.random() * 85;
    const z = -100 + Math.random() * 200;

    createTree(x, z, 0.9 + Math.random() * 1.2);
}

// =====================================
// SPECIAL TREE
// =====================================

const specialTree = new THREE.Group();

const specialTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1.5, 9, 12),
    new THREE.MeshStandardMaterial({
        color: 0x53301e
    })
);

specialTrunk.position.y = 4.5;
specialTrunk.castShadow = true;
specialTree.add(specialTrunk);

const specialLeaves = new THREE.Mesh(
    new THREE.SphereGeometry(7, 16, 14),
    new THREE.MeshStandardMaterial({
        color: 0x263d25,
        roughness: 0.8
    })
);

specialLeaves.position.y = 12;
specialLeaves.castShadow = true;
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

goldenRing.position.set(0, 9, 0);
specialTree.add(goldenRing);

specialTree.position.set(0, 0, -8);
scene.add(specialTree);

treeColliders.push({
    x: 0,
    z: -8,
    radius: 2.5
});

// =====================================
// ROCKS
// =====================================

for (let i = 0; i < 65; i++) {
    const x = (Math.random() - 0.5) * 270;
    const z = (Math.random() - 0.5) * 205;
    const size = 0.5 + Math.random() * 1.2;

    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(size, 1),
        new THREE.MeshStandardMaterial({
            color: 0x777b72,
            roughness: 1
        })
    );

    rock.position.set(x, size * 0.5, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    scene.add(rock);

    rockColliders.push({
        x,
        z,
        radius: size * 1.2
    });
}

// =====================================
// FLOWERS
// =====================================

const flowerColors = [
    0xffd4e5,
    0xffe27a,
    0xffffff,
    0xc7a7ff,
    0xffa47c
];

for (let i = 0; i < 260; i++) {
    const flower = new THREE.Group();

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.7),
        new THREE.MeshStandardMaterial({
            color: 0x286b32
        })
    );

    stem.position.y = 0.35;
    flower.add(stem);

    const petals = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshStandardMaterial({
            color: flowerColors[
                Math.floor(Math.random() * flowerColors.length)
            ]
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
}

// =====================================
// PLAYER
// =====================================

const player = new THREE.Group();

const robe = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.1, 5, 10),
    new THREE.MeshStandardMaterial({
        color: 0xe8d6ad,
        roughness: 0.9
    })
);

robe.position.y = 1.25;
robe.castShadow = true;
player.add(robe);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.43, 16, 16),
    new THREE.MeshStandardMaterial({
        color: 0xc98d60
    })
);

head.position.y = 2.35;
head.castShadow = true;
player.add(head);

const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 12, 10),
    new THREE.MeshStandardMaterial({
        color: 0x493021
    })
);

hair.position.set(0, 2.58, -0.06);
hair.scale.set(1, 0.65, 1);
player.add(hair);

// Arms
for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.13, 0.65, 4, 8),
        new THREE.MeshStandardMaterial({
            color: 0xe8d6ad
        })
    );

    arm.position.set(side * 0.62, 1.35, 0);
    arm.rotation.z = side * -0.15;
    player.add(arm);
}

// Legs
for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.16, 0.55, 4, 8),
        new THREE.MeshStandardMaterial({
            color: 0x62412e
        })
    );

    leg.position.set(side * 0.25, 0.38, 0);
    player.add(leg);
}

player.position.set(0, 0, 85);
scene.add(player);

// =====================================
// ANIMALS
// =====================================

const animals = [];

function createAnimal(type, x, z) {
    const animal = new THREE.Group();

    let bodyColor = 0x9b7956;
    let bodySize = [0.65, 0.4, 0.9];

    if (type === "rabbit") {
        bodyColor = 0xb6a18b;
        bodySize = [0.35, 0.35, 0.5];
    }

    if (type === "fox") {
        bodyColor = 0xd46b2e;
        bodySize = [0.45, 0.45, 0.8];
    }

    if (type === "sheep") {
        bodyColor = 0xe7e1d2;
        bodySize = [0.65, 0.55, 0.8];
    }

    const fur = new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 1
    });

    const body = new THREE.Mesh(
        new THREE.SphereGeometry(1, 12, 10),
        fur
    );

    body.scale.set(...bodySize);
    body.position.y = 0.75;
    body.castShadow = true;
    animal.add(body);

    const animalHead = new THREE.Mesh(
        new THREE.SphereGeometry(
            type === "rabbit" ? 0.28 : 0.35,
            12,
            10
        ),
        fur
    );

    animalHead.position.set(0, 1, 0.65);
    animal.add(animalHead);

    // Rabbit ears
    if (type === "rabbit") {
        for (const side of [-1, 1]) {
            const ear = new THREE.Mesh(
                new THREE.CapsuleGeometry(0.07, 0.45, 4, 6),
                fur
            );

            ear.position.set(side * 0.12, 1.48, 0.65);
            ear.rotation.z = side * 0.15;
            animal.add(ear);
        }
    }

    // Fox tail
    if (type === "fox") {
        const tail = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.18, 0.65, 4, 8),
            fur
        );

        tail.position.set(0, 0.85, -0.75);
        tail.rotation.x = -0.9;
        animal.add(tail);
    }

    // Sheep wool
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

    // Four legs
    for (const side of [-1, 1]) {
        for (const front of [-1, 1]) {
            const leg = new THREE.Mesh(
                new THREE.CapsuleGeometry(0.09, 0.35, 3, 6),
                fur
            );

            leg.position.set(
                side * 0.3,
                0.35,
                front * 0.4
            );

            animal.add(leg);
        }
    }

    animal.position.set(x, 0, z);
    animal.rotation.y = Math.random() * Math.PI * 2;
    scene.add(animal);

    animals.push({
        object: animal,
        type,
        originX: x,
        originZ: z,
        direction: Math.random() * Math.PI * 2,
        timer: Math.random() * 4
    });
}

// Rabbits
for (let i = 0; i < 12; i++) {
    createAnimal(
        "rabbit",
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
    );
}

// Deer
for (let i = 0; i < 7; i++) {
    createAnimal(
        "deer",
        15 + Math.random() * 70,
        -60 + Math.random() * 120
    );
}

// Foxes
for (let i = 0; i < 5; i++) {
    createAnimal(
        "fox",
        65 + Math.random() * 65,
        -70 + Math.random() * 140
    );
}

// Sheep
for (let i = 0; i < 8; i++) {
    createAnimal(
        "sheep",
        -20 + Math.random() * 40,
        25 + Math.random() * 55
    );
}

// =====================================
// QUESTS
// =====================================

const quests = [
    {
        name: "Explore the Garden",
        x: 0,
        z: 10,
        radius: 13
    },
    {
        name: "Discover the River",
        x: -42,
        z: 25,
        radius: 10
    },
    {
        name: "Explore the Woods",
        x: 85,
        z: -20,
        radius: 16
    },
    {
        name: "Enter the Depths",
        x: 0,
        z: -85,
        radius: 18
    },
    {
        name: "Find the Forbidden Tree",
        x: 0,
        z: -8,
        radius: 8
    }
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

function showMessage(text) {
    message.textContent = text;
    message.style.display = "block";

    setTimeout(() => {
        message.style.display = "none";
    }, 2500);
}

// =====================================
// MOBILE CONTROLS
// =====================================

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
    boxShadow: "0 4px 12px #0008",
    pointerEvents: "auto",
    zIndex: "7"
});

let joystickX = 0;
let joystickY = 0;
let joystickPointer = null;

joystick.addEventListener("pointerdown", event => {
    joystickPointer = event.pointerId;
    joystick.setPointerCapture(event.pointerId);
    updateJoystick(event);
});

joystick.addEventListener("pointermove", event => {
    if (event.pointerId === joystickPointer) {
        updateJoystick(event);
    }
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

// =====================================
// CAMERA SWIPING
// =====================================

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

    cameraPitch = THREE.MathUtils.clamp(
        cameraPitch,
        -0.15,
        0.9
    );

    lastTouchX = event.clientX;
    lastTouchY = event.clientY;
});

function stopCameraSwipe() {
    cameraPointer = null;
}

renderer.domElement.addEventListener("pointerup", stopCameraSwipe);
renderer.domElement.addEventListener("pointercancel", stopCameraSwipe);

// =====================================
// KEYBOARD CONTROLS
// =====================================

const keys = {};

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// =====================================
// MOVEMENT AND COLLISION
// =====================================

const playerRadius = 0.65;

function canMoveTo(x, z) {
    if (x < -145 || x > 145 || z < -110 || z > 110) {
        return false;
    }

    for (const obstacle of [...treeColliders, ...rockColliders]) {
        const distance = Math.hypot(
            x - obstacle.x,
            z - obstacle.z
        );

        if (distance < playerRadius + obstacle.radius) {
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

// =====================================
// JUMPING
// =====================================

let jumpVelocity = 0;
let isJumping = false;
const gravity = 22;

jumpButton.addEventListener("pointerdown", event => {
    event.preventDefault();

    if (!started || isJumping) return;

    isJumping = true;
    jumpVelocity = 8;
});

// =====================================
// INTERACTION
// =====================================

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

        if (questIndex === quests.length) {
            showMessage("Congratulations! Genesis Complete!");
        } else {
            showMessage("Quest completed!");
        }
    } else {
        showMessage("Explore the area to find your objective.");
    }
});

// =====================================
// START GAME
// =====================================

let started = false;

const startButton = document.getElementById("startButton");
const startScreen = document.getElementById("startScreen");

startButton.onclick = function () {
    started = true;

    startScreen.style.display = "none";
    gameUI.style.display = "block";

    showMessage("Welcome to the Garden of Eden!");
};

// =====================================
// ANIMAL MOVEMENT
// =====================================

function animateAnimals(delta) {
    for (const animal of animals) {
        animal.timer -= delta;

        if (animal.timer <= 0) {
            animal.direction += (Math.random() - 0.5) * 2;
            animal.timer = 2 + Math.random() * 4;
        }

        const speed = animal.type === "rabbit" ? 1.5 : 0.7;

        animal.object.position.x +=
            Math.sin(animal.direction) * speed * delta;

        animal.object.position.z +=
            Math.cos(animal.direction) * speed * delta;

        animal.object.rotation.y = animal.direction;

        const distance = Math.hypot(
            animal.object.position.x - animal.originX,
            animal.object.position.z - animal.originZ
        );

        if (distance > 9) {
            animal.direction += Math.PI;
        }
    }
}

// =====================================
// AREA NAMES
// =====================================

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

// =====================================
// CAMERA POSITION
// =====================================

function updateCamera() {
    const distance = 8;

    const cameraX =
        player.position.x - Math.sin(cameraYaw) * distance;

    const cameraZ =
        player.position.z - Math.cos(cameraYaw) * distance;

    camera.position.set(
        cameraX,
        player.position.y + 4 + cameraPitch * 3,
        cameraZ
    );

    camera.lookAt(
        player.position.x,
        player.position.y + 1.4,
        player.position.z
    );
}

// =====================================
// ANIMATION LOOP
// =====================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    // Water waves
    for (let i = 0; i < riverPositions.count; i++) {
        const x = riverPositions.getX(i);
        const y = riverPositions.getY(i);

        const wave =
            Math.sin(x * 2 + time * 2) * 0.035 +
            Math.sin(y * 1.5 + time * 1.5) * 0.025;

        riverPositions.setZ(
            i,
            originalRiverHeights[i] + wave
        );
    }

    riverPositions.needsUpdate = true;
    riverGeometry.computeVertexNormals();

    // Moving water highlights
    for (const highlight of waterHighlights) {
        highlight.position.z += delta * 3;

        if (highlight.position.z > 110) {
            highlight.position.z = -110;
        }
    }

    if (started) {
        // Movement input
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

        const moveX =
            (sideways * Math.cos(cameraYaw) -
            forward * Math.sin(cameraYaw)) * speed * delta;

        const moveZ =
            (-sideways * Math.sin(cameraYaw) -
            forward * Math.cos(cameraYaw)) * speed * delta;

        movePlayer(moveX, moveZ);

        if (inputLength > 0.05) {
            player.rotation.y = Math.atan2(moveX, moveZ);
        }

        // Jump physics
        if (isJumping) {
            player.position.y += jumpVelocity * delta;
            jumpVelocity -= gravity * delta;

            if (player.position.y <= 0) {
                player.position.y = 0;
                jumpVelocity = 0;
                isJumping = false;
            }
        }

        animateAnimals(delta);
        updateAreaName();
        updateCamera();

        // Special tree glow
        goldenRing.rotation.y += delta * 0.8;
    }

    renderer.render(scene, camera);
}

animate();

// =====================================
// RESIZE
// =====================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});
