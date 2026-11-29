
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ==========================================
// WORLD: 300 WIDE x 230 LONG
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc9df);
scene.fog = new THREE.FogExp2(0x9cc9df, 0.0035);

const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, 0.1, 350
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xcceaff, 0x526b35, 2));

const sun = new THREE.DirectionalLight(0xffe5b5, 3);
sun.position.set(-35, 45, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 230),
    new THREE.MeshStandardMaterial({
        color: 0x648e46,
        roughness: 1
    })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// DEPTHS GROUND
const depthsGround = new THREE.Mesh(
    new THREE.PlaneGeometry(115, 65),
    new THREE.MeshStandardMaterial({ color: 0x263c2b })
);
depthsGround.rotation.x = -Math.PI / 2;
depthsGround.position.set(0, 0.03, -82);
scene.add(depthsGround);

// ==========================================
// RIVER
// ==========================================

const water = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 220),
    new THREE.MeshStandardMaterial({
        color: 0x399fd1,
        roughness: 0.2,
        metalness: 0.1,
        transparent: true,
        opacity: 0.9
    })
);
water.rotation.x = -Math.PI / 2;
water.position.set(-42, 0.08, 0);
scene.add(water);

for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.35, 220),
        new THREE.MeshStandardMaterial({ color: 0x9b8759 })
    );
    bank.position.set(-42 + side * 5.1, 0.05, 0);
    scene.add(bank);
}

// ==========================================
// PATHS
// ==========================================

function createPath(points, width, color = 0xb8a77a) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(p => new THREE.Vector3(p[0], 0.06, p[1]))
    );

    const path = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 100, width, 8, false),
        new THREE.MeshStandardMaterial({ color, roughness: 1 })
    );
    scene.add(path);
}

createPath([
    [0, 85], [0, 65], [-5, 45], [-5, 25], [0, 5]
], 2.5);

createPath([
    [0, 5], [-15, 12], [-30, 18], [-42, 25]
], 2);

createPath([
    [0, 5], [20, 0], [42, -8], [65, -15],
    [85, -20], [110, -28]
], 2.5);

createPath([
    [0, 5], [-8, -15], [0, -35], [10, -55],
    [0, -75], [0, -95]
], 2.2);

// ==========================================
// TREES
// ==========================================

function createTree(x, z, size = 1, special = false) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.3 * size, 0.55 * size, 4 * size, 12
        ),
        new THREE.MeshStandardMaterial({
            color: special ? 0x493022 : 0x795033
        })
    );
    trunk.position.y = 2 * size;
    trunk.castShadow = true;
    group.add(trunk);

    for (let i = 0; i < 5; i++) {
        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry(
                (1.5 + Math.random() * 0.5) * size, 16, 12
            ),
            new THREE.MeshStandardMaterial({
                color: special
                    ? [0x285b2d, 0x477d35, 0x719345][i % 3]
                    : [0x286b35, 0x397c39, 0x477e37][i % 3],
                roughness: 1
            })
        );

        leaves.position.set(
            (Math.random() - 0.5) * size,
            (3.5 + i * 0.35) * size,
            (Math.random() - 0.5) * size
        );
        leaves.castShadow = true;
        group.add(leaves);
    }

    if (special) {
        const fruit = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 16, 12),
            new THREE.MeshStandardMaterial({
                color: 0xc52f25,
                emissive: 0x351000
            })
        );
        fruit.position.set(0.8 * size, 5.3 * size, 0);
        group.add(fruit);
    }

    group.position.set(x, 0, z);
scene.add(group);

treeColliders.push({
    x: x,
    z: z,
    radius: 0.85 * size
});

return group;
}
const treeColliders = [];
const rockColliders = [];

// General forest
for (let i = 0; i < 190; i++) {
    const x = (Math.random() - 0.5) * 285;
    const z = (Math.random() - 0.5) * 215;

    const nearCentre = Math.hypot(x, z) < 25;
    const nearRiver = Math.abs(x + 42) < 9;
    const nearDepths = z < -52 && Math.abs(x) < 60;
    const nearStart = z > 70 && Math.abs(x) < 15;

    if (!nearCentre && !nearRiver && !nearDepths && !nearStart) {
        createTree(x, z, 0.8 + Math.random() * 0.8);
    }
}

// Extra dense Woods
for (let i = 0; i < 65; i++) {
    const x = 55 + Math.random() * 85;
    const z = -55 + Math.random() * 110;

    createTree(x, z, 1 + Math.random());
}

// Dark trees in the Depths
for (let i = 0; i < 35; i++) {
    const x = (Math.random() - 0.5) * 105;
    const z = -58 - Math.random() * 55;
    createTree(x, z, 1 + Math.random());
}

// FORBIDDEN TREE
const forbiddenTreePosition = new THREE.Vector3(0, 0, -8);
createTree(0, -8, 2.5, true);

const marker = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.08, 8, 32),
    new THREE.MeshStandardMaterial({
        color: 0xffd34e,
        emissive: 0x775000
    })
);
marker.rotation.x = Math.PI / 2;
marker.position.set(0, 0.3, -8);
scene.add(marker);

// ==========================================
// FLOWERS AND ROCKS
// ==========================================

for (let i = 0; i < 260; i++) {
    const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshStandardMaterial({
            color: [0xffd66b, 0xff91ae, 0xffffff, 0xc9a5ff][i % 4]
        })
    );

    flower.position.set(
        Math.random() * 280 - 140,
        0.25,
        Math.random() * 210 - 105
    );
    scene.add(flower);
}

for (let i = 0; i < 65; i++) {
    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            0.4 + Math.random() * 0.8
        ),
        new THREE.MeshStandardMaterial({ color: 0x858b7b })
    );

    rock.position.set(
        Math.random() * 280 - 140,
        0.25,
        Math.random() * 210 - 105
    );
    rock.castShadow = true;
    scene.add(rock);
}

// ==========================================
// ANIMALS
// ==========================================

const animals = [];

function createAnimal(type, x, z, size = 1) {
    const animal = new THREE.Group();

    const brown = new THREE.MeshStandardMaterial({ color: 0x9b6840 });
    const lightBrown = new THREE.MeshStandardMaterial({ color: 0xc99a68 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x30241c });
    const white = new THREE.MeshStandardMaterial({ color: 0xe9e0cd });

    function part(geometry, material, px, py, pz) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(px, py, pz);
        mesh.castShadow = true;
        animal.add(mesh);
        return mesh;
    }

    if (type === "rabbit") {
        part(new THREE.SphereGeometry(0.42, 16, 12),
            white, 0, 0.55, 0);

        part(new THREE.SphereGeometry(0.25, 16, 12),
            white, 0, 0.8, 0.32);

        part(new THREE.CapsuleGeometry(0.07, 0.35, 4, 8),
            white, -0.12, 1.15, 0.32);

        part(new THREE.CapsuleGeometry(0.07, 0.35, 4, 8),
            white, 0.12, 1.15, 0.32);

        part(new THREE.SphereGeometry(0.09, 10, 10),
            white, 0, 0.5, -0.4);

    } else if (type === "deer") {
        part(new THREE.SphereGeometry(0.65, 16, 12),
            brown, 0, 1, 0);

        part(new THREE.CylinderGeometry(0.16, 0.2, 0.8, 10),
            lightBrown, 0, 1.5, 0.35);

        part(new THREE.SphereGeometry(0.27, 16, 12),
            lightBrown, 0, 1.95, 0.45);

        for (const side of [-1, 1]) {
            part(new THREE.CylinderGeometry(0.035, 0.05, 0.85, 8),
                dark, side * 0.3, 0.45, 0.25);

            part(new THREE.CylinderGeometry(0.035, 0.05, 0.85, 8),
                dark, side * 0.3, 0.45, -0.25);

            part(new THREE.CylinderGeometry(0.035, 0.06, 0.65, 8),
                brown, side * 0.18, 2.35, 0.45);

            part(new THREE.CylinderGeometry(0.025, 0.04, 0.35, 8),
                brown, side * 0.4, 2.55, 0.45);
        }

        part(new THREE.SphereGeometry(0.06, 8, 8),
            dark, 0.12, 2, 0.68);

    } else {
        // Small bird
        part(new THREE.SphereGeometry(0.25, 12, 10),
            lightBrown, 0, 0, 0);

        part(new THREE.SphereGeometry(0.15, 12, 10),
            brown, 0, 0.12, 0.2);

        const beak = part(
            new THREE.ConeGeometry(0.08, 0.2, 8),
            lightBrown, 0, 0.1, 0.38
        );
        beak.rotation.x = Math.PI / 2;

        const wing1 = part(
            new THREE.BoxGeometry(0.4, 0.05, 0.22),
            brown, -0.23, 0.05, 0
        );
        const wing2 = part(
            new THREE.BoxGeometry(0.4, 0.05, 0.22),
            brown, 0.23, 0.05, 0
        );

        animal.userData.wings = [wing1, wing2];
        animal.position.y = 2 + Math.random() * 3;
    }

    animal.scale.setScalar(size);
    animal.position.x = x;
    animal.position.z = z;
    scene.add(animal);

    animals.push({
        group: animal,
        type,
        originX: x,
        originZ: z,
        direction: Math.random() * Math.PI * 2,
        timer: Math.random() * 3,
        speed: type === "deer" ? 1.5 : 0.7
    });
}

// Rabbits around the Garden
for (let i = 0; i < 12; i++) {
    createAnimal(
        "rabbit",
        Math.random() * 45 - 22,
        Math.random() * 45 - 22,
        0.7 + Math.random() * 0.3
    );
}

// Deer in the Woods
for (let i = 0; i < 7; i++) {
    createAnimal(
        "deer",
        65 + Math.random() * 65,
        -45 + Math.random() * 85,
        0.8 + Math.random() * 0.3
    );
}

// Birds across the Garden
for (let i = 0; i < 12; i++) {
    createAnimal(
        "bird",
        Math.random() * 200 - 100,
        Math.random() * 150 - 75,
        0.7
    );
}

// ==========================================
// CHARACTER
// ==========================================

const player = new THREE.Group();

const skin = new THREE.MeshStandardMaterial({ color: 0xc58d68 });
const robe = new THREE.MeshStandardMaterial({
    color: 0xe7d9bd,
    roughness: 0.9
});
const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x38251e
});

function makePart(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    player.add(mesh);
    return mesh;
}

makePart(
    new THREE.CapsuleGeometry(0.42, 0.9, 5, 12),
    robe, 0, 1.1, 0
);

makePart(
    new THREE.SphereGeometry(0.34, 24, 20),
    skin, 0, 2.15, 0
);

makePart(
    new THREE.SphereGeometry(0.36, 20, 16),
    hairMaterial, 0, 2.34, -0.04
);

const hairCap = makePart(
    new THREE.SphereGeometry(0.36, 20, 12),
    hairMaterial, 0, 2.38, 0
);
hairCap.scale.y = 0.65;

const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x241b17
});

makePart(new THREE.SphereGeometry(0.045, 12, 12),
    eyeMaterial, -0.12, 2.16, 0.30);
makePart(new THREE.SphereGeometry(0.045, 12, 12),
    eyeMaterial, 0.12, 2.16, 0.30);

makePart(new THREE.CapsuleGeometry(0.12, 0.65, 4, 8),
    robe, -0.48, 1.15, 0);
makePart(new THREE.CapsuleGeometry(0.12, 0.65, 4, 8),
    robe, 0.48, 1.15, 0);

const leftLeg = makePart(
    new THREE.CapsuleGeometry(0.14, 0.55, 4, 8),
    skin, -0.2, 0.35, 0
);
const rightLeg = makePart(
    new THREE.CapsuleGeometry(0.14, 0.55, 4, 8),
    skin, 0.2, 0.35, 0
);

scene.add(player);
player.position.set(0, 0, 85);

// ==========================================
// QUESTS
// ==========================================

const quests = [
    {
        name: "Explore the Centre of the Garden",
        target: new THREE.Vector3(0, 0, 10),
        radius: 13,
        message: "You have discovered the Centre of the Garden!"
    },
    {
        name: "Discover the River",
        target: new THREE.Vector3(-42, 0, 25),
        radius: 9,
        message: "You have found the river!"
    },
    {
        name: "Explore the Woods",
        target: new THREE.Vector3(85, 0, -20),
        radius: 16,
        message: "You have discovered the Woods!"
    },
    {
        name: "Enter the Depths",
        target: new THREE.Vector3(0, 0, -85),
        radius: 17,
        message: "You have entered the mysterious Depths..."
    },
    {
        name: "Find the Forbidden Tree",
        target: forbiddenTreePosition,
        radius: 7,
        message: "You have found the Forbidden Tree!"
    }
];

let questIndex = 0;
let started = false;

const questText = document.getElementById("questText");
const questProgress = document.getElementById("questProgress");
const message = document.getElementById("message");

function updateQuest() {
    if (questIndex >= quests.length) {
        questText.textContent = "Garden Exploration Complete!";
        questProgress.textContent = "5 / 5";
        return;
    }

    questText.textContent = quests[questIndex].name;
    questProgress.textContent = questIndex + " / 5";
}

function showMessage(text) {
    message.textContent = text;
    message.style.display = "block";

    clearTimeout(window.messageTimer);
    window.messageTimer = setTimeout(() => {
        message.style.display = "none";
    }, 3000);
}

// ==========================================
// NAMED LOCATIONS
// ==========================================

let currentLocation = "";

function getLocation() {
    const x = player.position.x;
    const z = player.position.z;

    if (z < -55 && Math.abs(x) < 60) {
        return "THE DEPTHS";
    }

    if (x > 50 && z > -65 && z < 65) {
        return "THE WOODS";
    }

    if (Math.abs(x + 42) < 10) {
        return "THE RIVERBANK";
    }

    if (Math.abs(x) < 32 && z > -38 && z < 38) {
        return "CENTRE OF THE GARDEN";
    }

    return "THE GARDEN";
}

function updateLocation() {
    const location = getLocation();

    if (location !== currentLocation) {
        currentLocation = location;
        showMessage("Entering: " + location);
    }
}

// ==========================================
// INTERACT BUTTON
// ==========================================

document.getElementById("interact").addEventListener("click", () => {
    if (!started) return;

    if (questIndex >= quests.length) {
        showMessage("You have completed all five quests!");
        return;
    }

    const quest = quests[questIndex];

    const distance = Math.hypot(
        player.position.x - quest.target.x,
        player.position.z - quest.target.z
    );

    if (distance <= quest.radius) {
        showMessage(quest.message);
        questIndex++;
        updateQuest();
    } else {
        showMessage("Keep exploring! Follow your quest.");
    }
});

// ==========================================
// DEPTHS HISSING SOUND
// ==========================================

let audioContext = null;
let hissGain = null;

function startDepthsSound() {
    if (audioContext) {
        if (audioContext.state === "suspended") {
            audioContext.resume();
        }
        return;
    }

    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        const bufferSize = audioContext.sampleRate * 3;
        const buffer = audioContext.createBuffer(
            1, bufferSize, audioContext.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.35;
        }

        const noise = audioContext.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1800;
        filter.Q.value = 0.7;

        hissGain = audioContext.createGain();
        hissGain.gain.value = 0;

        noise.connect(filter);
        filter.connect(hissGain);
        hissGain.connect(audioContext.destination);

        noise.start();
    } catch (error) {
        console.log("Audio could not start:", error);
    }
}

function updateDepthsSound() {
    if (!audioContext || !hissGain) return;

    const x = player.position.x;
    const z = player.position.z;

    const insideDepths = z < -55 && Math.abs(x) < 60;
    const targetVolume = insideDepths ? 0.035 : 0;

    hissGain.gain.setTargetAtTime(
        targetVolume,
        audioContext.currentTime,
        1.5
    );
}

// ==========================================
// START GAME
// ==========================================

document.getElementById("startButton").addEventListener("click", () => {
    started = true;

    document.getElementById("startScreen").style.display = "none";
    document.getElementById("gameUI").style.display = "block";

    updateQuest();
    startDepthsSound();
    showMessage("Welcome to the Garden of Eden!");
});

// ==========================================
// JOYSTICK
// ==========================================

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

let joyX = 0;
let joyY = 0;
let joyPointer = null;

function moveStick(event) {
    const rect = joystick.getBoundingClientRect();

    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);

    const distance = Math.hypot(dx, dy);
    const limit = 42;
    const scale = distance > limit ? limit / distance : 1;

    joyX = dx * scale / limit;
    joyY = dy * scale / limit;

    stick.style.transform =
        `translate(${dx * scale}px, ${dy * scale}px)`;
}

joystick.addEventListener("pointerdown", event => {
    joyPointer = event.pointerId;
    joystick.setPointerCapture(joyPointer);
    moveStick(event);
});

joystick.addEventListener("pointermove", event => {
    if (event.pointerId === joyPointer) moveStick(event);
});

function resetJoystick() {
    joyX = 0;
    joyY = 0;
    joyPointer = null;
    stick.style.transform = "translate(0px, 0px)";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// ==========================================
// CAMERA SWIPING
// ==========================================

let cameraPointer = null;
let lastX = 0;
let lastY = 0;
let cameraAngle = 0;
let cameraHeight = 7;

renderer.domElement.addEventListener("pointerdown", event => {
    if (!started || event.clientX < innerWidth * 0.35) return;

    cameraPointer = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;

    renderer.domElement.setPointerCapture(cameraPointer);
});

renderer.domElement.addEventListener("pointermove", event => {
    if (event.pointerId !== cameraPointer) return;

    cameraAngle -= (event.clientX - lastX) * 0.018;
    cameraHeight -= (event.clientY - lastY) * 0.045;

    cameraHeight = THREE.MathUtils.clamp(cameraHeight, 3, 12);

    lastX = event.clientX;
    lastY = event.clientY;
});

function stopCameraSwipe() {
    cameraPointer = null;
}

renderer.domElement.addEventListener("pointerup", stopCameraSwipe);
renderer.domElement.addEventListener("pointercancel", stopCameraSwipe);

// ==========================================
// ANIMATION
// ==========================================

const clock = new THREE.Clock();
const cameraOffset = new THREE.Vector3();

function animateAnimals(delta) {
    for (const animal of animals) {
        const a = animal.group;

        animal.timer -= delta;

        if (animal.timer <= 0) {
            animal.direction = Math.random() * Math.PI * 2;
            animal.timer = 2 + Math.random() * 4;
        }

        if (animal.type === "bird") {
            a.position.y += Math.sin(clock.elapsedTime * 3 + animal.originX) * 0.003;
            a.rotation.y = Math.sin(clock.elapsedTime + animal.originZ) * 0.4;

            const wings = a.userData.wings;
            if (wings) {
                wings[0].rotation.z = Math.sin(clock.elapsedTime * 9) * 0.5;
                wings[1].rotation.z = -Math.sin(clock.elapsedTime * 9) * 0.5;
            }
        } else {
            const distance = animal.speed * delta;

            a.position.x += Math.sin(animal.direction) * distance;
            a.position.z += Math.cos(animal.direction) * distance;

            const maxDistance = animal.type === "deer" ? 12 : 8;

            if (
                Math.hypot(
                    a.position.x - animal.originX,
                    a.position.z - animal.originZ
                ) > maxDistance
            ) {
                animal.direction += Math.PI;
            }

            a.rotation.y = animal.direction;
            a.position.y = animal.type === "rabbit"
                ? Math.abs(Math.sin(clock.elapsedTime * 5 + animal.originX)) * 0.08
                : 0;
        }
    }
}

function animate() {
 function movePlayer(dx, dz) {
    const nextX = player.position.x + dx;
    const nextZ = player.position.z + dz;

    const colliders = [...treeColliders, ...rockColliders];

    function blocked(x, z) {
        return colliders.some(object => {
            return Math.hypot(
                x - object.x,
                z - object.z
            ) < object.radius + 0.65;
        });
    }

    // Check each axis separately so the player
    // can slide around obstacles.
    if (!blocked(nextX, player.position.z)) {
        player.position.x = nextX;
    }

    if (!blocked(player.position.x, nextZ)) {
        player.position.z = nextZ;
    }
 }
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    animateAnimals(delta);

    if (started) {
        const moving = Math.abs(joyX) + Math.abs(joyY) > 0.1;

        if (moving) {
            const direction = cameraAngle;

            const forwardX = -Math.sin(direction);
            const forwardZ = -Math.cos(direction);

            const rightX = Math.cos(direction);
            const rightZ = -Math.sin(direction);

            const moveX = forwardX * -joyY + rightX * joyX;
            const moveZ = forwardZ * -joyY + rightZ * joyX;

            movePlayer(moveX * 7 * delta, moveZ * 7 * delta);

            player.rotation.y = Math.atan2(moveX, moveZ);

            leftLeg.rotation.x = Math.sin(clock.elapsedTime * 9) * 0.5;
            rightLeg.rotation.x = -leftLeg.rotation.x;
        } else {
            leftLeg.rotation.x = 0;
            rightLeg.rotation.x = 0;
        }

        // Keep player inside the 300 x 230 map
        player.position.x = THREE.MathUtils.clamp(
            player.position.x, -145, 145
        );

        player.position.z = THREE.MathUtils.clamp(
            player.position.z, -110, 110
        );

        cameraOffset.set(
            Math.sin(cameraAngle) * 10,
            cameraHeight,
            Math.cos(cameraAngle) * 10
        );

        const desiredCamera = player.position.clone().add(cameraOffset);
        camera.position.lerp(desiredCamera, 0.12);

        camera.lookAt(
            player.position.x,
            1.4,
            player.position.z
        );

        marker.rotation.z += delta;

        updateDepthsSound();
        updateLocation();
    }

    renderer.render(scene, camera);
}

camera.position.set(0, 7, 95);
camera.lookAt(0, 1, 85);
animate();

// ==========================================
// SCREEN SIZE
// ==========================================

window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
