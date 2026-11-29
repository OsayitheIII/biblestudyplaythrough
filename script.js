
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// WORLD
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc9df);
scene.fog = new THREE.FogExp2(0x9cc9df, 0.009);

const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, 0.1, 200
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});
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
sun.position.set(-20, 35, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    new THREE.MeshStandardMaterial({
        color: 0x648e46,
        roughness: 1
    })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// WATER
const water = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 100),
    new THREE.MeshStandardMaterial({
        color: 0x399fd1,
        roughness: 0.2,
        metalness: 0.1
    })
);
water.rotation.x = -Math.PI / 2;
water.position.set(0, 0.08, -12);
scene.add(water);

// TREES
function createTree(x, z, size = 1) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.3 * size, 0.55 * size, 4 * size, 12
        ),
        new THREE.MeshStandardMaterial({ color: 0x795033 })
    );
    trunk.position.y = 2 * size;
    trunk.castShadow = true;
    group.add(trunk);

    for (let i = 0; i < 4; i++) {
        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry(
                (1.5 + Math.random() * 0.5) * size, 16, 12
            ),
            new THREE.MeshStandardMaterial({
                color: [0x286b35, 0x397c39, 0x477e37][i % 3],
                roughness: 1
            })
        );

        leaves.position.set(
            (Math.random() - 0.5) * size,
            (3.5 + i * 0.45) * size,
            (Math.random() - 0.5) * size
        );

        leaves.castShadow = true;
        group.add(leaves);
    }

    group.position.set(x, 0, z);
    scene.add(group);
}

for (let i = 0; i < 45; i++) {
    const x = (Math.random() - 0.5) * 65;
    const z = (Math.random() - 0.5) * 65;

    if (Math.abs(x) > 6) {
        createTree(x, z, 0.8 + Math.random() * 0.7);
    }
}

// ROCKS AND FLOWERS
for (let i = 0; i < 120; i++) {
    const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshStandardMaterial({
            color: [0xffd66b, 0xff91ae, 0xffffff][i % 3]
        })
    );

    flower.position.set(
        Math.random() * 45 - 22,
        0.25,
        Math.random() * 45 - 22
    );
    scene.add(flower);
}

for (let i = 0; i < 35; i++) {
    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            0.3 + Math.random() * 0.6
        ),
        new THREE.MeshStandardMaterial({ color: 0x858b7b })
    );

    rock.position.set(
        Math.random() * 45 - 22,
        0.25,
        Math.random() * 45 - 22
    );
    rock.castShadow = true;
    scene.add(rock);
}

// CHARACTER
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

// Body and robe
makePart(
    new THREE.CapsuleGeometry(0.42, 0.9, 5, 12),
    robe, 0, 1.1, 0
);

// Head
makePart(
    new THREE.SphereGeometry(0.34, 24, 20),
    skin, 0, 2.15, 0
);

// Hair
makePart(
    new THREE.SphereGeometry(0.36, 20, 16),
    hairMaterial, 0, 2.34, -0.04
);

// Hair cap
const hairCap = makePart(
    new THREE.SphereGeometry(0.36, 20, 12),
    hairMaterial, 0, 2.38, 0
);
hairCap.scale.y = 0.65;

// Eyes
const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x241b17
});

makePart(new THREE.SphereGeometry(0.045, 12, 12),
    eyeMaterial, -0.12, 2.16, 0.30);
makePart(new THREE.SphereGeometry(0.045, 12, 12),
    eyeMaterial, 0.12, 2.16, 0.30);

// Arms
makePart(new THREE.CapsuleGeometry(0.12, 0.65, 4, 8),
    robe, -0.48, 1.15, 0);
makePart(new THREE.CapsuleGeometry(0.12, 0.65, 4, 8),
    robe, 0.48, 1.15, 0);

// Legs
const leftLeg = makePart(
    new THREE.CapsuleGeometry(0.14, 0.55, 4, 8),
    skin, -0.2, 0.35, 0
);
const rightLeg = makePart(
    new THREE.CapsuleGeometry(0.14, 0.55, 4, 8),
    skin, 0.2, 0.35, 0
);

scene.add(player);
player.position.set(0, 0, 12);

// QUEST LOCATIONS
const specialTreePosition = new THREE.Vector3(8, 0, -22);

createTree(8, -22, 1.6);

// Golden marker
const marker = new THREE.Mesh(
    new THREE.TorusGeometry(1.3, 0.08, 8, 32),
    new THREE.MeshStandardMaterial({
        color: 0xffd34e,
        emissive: 0x775000
    })
);
marker.rotation.x = Math.PI / 2;
marker.position.set(8, 0.25, -22);
scene.add(marker);

// QUEST SYSTEM
const quests = [
    {
        name: "Explore the Garden",
        target: new THREE.Vector3(0, 0, 0),
        radius: 15,
        message: "You have explored the Garden of Eden!"
    },
    {
        name: "Discover the River",
        target: new THREE.Vector3(0, 0, -12),
        radius: 5,
        message: "You discovered the river!"
    },
    {
        name: "Find the Special Tree",
        target: specialTreePosition,
        radius: 5,
        message: "You discovered the special tree!"
    }
];

let questIndex = 0;
let started = false;

const questText = document.getElementById("questText");
const questProgress = document.getElementById("questProgress");
const message = document.getElementById("message");

function updateQuest() {
    if (questIndex >= quests.length) {
        questText.textContent = "Genesis Chapter 1 Complete!";
        questProgress.textContent = "3 / 3";
        return;
    }

    questText.textContent = quests[questIndex].name;
    questProgress.textContent = questIndex + " / 3";
}

function showMessage(text) {
    message.textContent = text;
    message.style.display = "block";
    clearTimeout(window.messageTimer);
    window.messageTimer = setTimeout(() => {
        message.style.display = "none";
    }, 2500);
}

// INTERACTION
document.getElementById("interact").addEventListener("click", () => {
    if (!started) return;

    if (questIndex >= quests.length) {
        showMessage("You completed all the Garden quests!");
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
        showMessage("You are not close enough. Explore the garden!");
    }
});

// START
document.getElementById("startButton").addEventListener("click", () => {
    started = true;
    document.getElementById("startScreen").style.display = "none";
    document.getElementById("gameUI").style.display = "block";
    updateQuest();
    showMessage("Welcome to the Garden of Eden!");
});

// JOYSTICK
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

// SWIPE CAMERA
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

// ANIMATION
const clock = new THREE.Clock();
const cameraOffset = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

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

            player.position.x += moveX * 6 * delta;
            player.position.z += moveZ * 6 * delta;

            player.rotation.y = Math.atan2(moveX, moveZ);

            leftLeg.rotation.x = Math.sin(clock.elapsedTime * 9) * 0.5;
            rightLeg.rotation.x = -leftLeg.rotation.x;
        } else {
            leftLeg.rotation.x = 0;
            rightLeg.rotation.x = 0;
        }

        player.position.x = THREE.MathUtils.clamp(
            player.position.x, -45, 45
        );
        player.position.z = THREE.MathUtils.clamp(
            player.position.z, -45, 45
        );

        cameraOffset.set(
            Math.sin(cameraAngle) * 10,
            cameraHeight,
            Math.cos(cameraAngle) * 10
        );

        const desiredCamera = player.position.clone()
            .add(cameraOffset);

        camera.position.lerp(desiredCamera, 0.12);

        camera.lookAt(
            player.position.x,
            1.4,
            player.position.z
        );

        marker.rotation.z += delta;
    }

    renderer.render(scene, camera);
}

camera.position.set(0, 7, 22);
camera.lookAt(0, 1, 12);
animate();

// SCREEN SIZE
window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
