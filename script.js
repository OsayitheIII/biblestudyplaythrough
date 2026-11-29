
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ==========================================
// BIBLE ADVENTURE: GENESIS
// ==========================================

const WORLD_WIDTH = 300;
const WORLD_LENGTH = 230;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc9df);
scene.fog = new THREE.Fog(0x9cc9df, 65, 230);

const camera = new THREE.PerspectiveCamera(
    70, window.innerWidth / window.innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.style.position = "fixed";
renderer.domElement.style.inset = "0";
renderer.domElement.style.zIndex = "0";
renderer.domElement.style.touchAction = "none";
document.body.appendChild(renderer.domElement);

const startScreen = document.getElementById("startScreen");
const gameUI = document.getElementById("gameUI");

if (startScreen) {
    startScreen.style.position = "fixed";
    startScreen.style.inset = "0";
    startScreen.style.zIndex = "100";
    startScreen.style.pointerEvents = "auto";
}

if (gameUI) {
    gameUI.style.position = "fixed";
    gameUI.style.inset = "0";
    gameUI.style.zIndex = "5";
}

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.HemisphereLight(0xdaf0ff, 0x52613a, 2));

const sunlight = new THREE.DirectionalLight(0xfff0d2, 2.5);
sunlight.position.set(-45, 90, 50);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -150;
sunlight.shadow.camera.right = 150;
sunlight.shadow.camera.top = 150;
sunlight.shadow.camera.bottom = -150;
scene.add(sunlight);

const originalSunlight = sunlight.intensity;
const originalSky = scene.background.clone();
const originalFog = scene.fog.color.clone();

// ==========================================
// MATERIALS
// ==========================================

const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x5c963f,
    roughness: 1
});

const darkGrassMaterial = new THREE.MeshStandardMaterial({
    color: 0x315b35,
    roughness: 1
});

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x68452b
});

const leafMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x34783c }),
    new THREE.MeshStandardMaterial({ color: 0x468b43 }),
    new THREE.MeshStandardMaterial({ color: 0x285f35 })
];

const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x777b78,
    roughness: 1
});

// ==========================================
// GROUND
// ==========================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_LENGTH),
    grassMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);

const woodsFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(95, 105),
    darkGrassMaterial
);

woodsFloor.rotation.x = -Math.PI / 2;
woodsFloor.position.set(85, -0.08, -20);
scene.add(woodsFloor);

// ==========================================
// PATHS
// ==========================================

function makePath(x, z, width, length) {
    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        new THREE.MeshStandardMaterial({
            color: 0xb49a6c,
            roughness: 1
        })
    );

    path.rotation.x = -Math.PI / 2;
    path.position.set(x, 0.01, z);
    scene.add(path);
}

makePath(0, 10, 15, 75);
makePath(-20, 10, 50, 7);
makePath(30, -5, 65, 6);
makePath(70, -20, 65, 7);

// ==========================================
// RIVER
// ==========================================

const river = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 220),
    new THREE.MeshStandardMaterial({
        color: 0x278fc1,
        roughness: 0.18,
        metalness: 0.15,
        transparent: true,
        opacity: 0.88
    })
);

river.rotation.x = -Math.PI / 2;
river.position.set(-42, 0.04, 0);
scene.add(river);

for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(
        new THREE.PlaneGeometry(4, 220),
        new THREE.MeshStandardMaterial({ color: 0x9b8759 })
    );

    bank.rotation.x = -Math.PI / 2;
    bank.position.set(-42 + side * 6.2, 0.015, 0);
    scene.add(bank);
}

const waterLines = [];

for (let i = 0; i < 45; i++) {
    const line = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.15 + Math.random() * 0.6, 0.025, 0.08
        ),
        new THREE.MeshBasicMaterial({
            color: 0xb6eaff,
            transparent: true,
            opacity: 0.65
        })
    );

    line.position.set(
        -42 + (Math.random() - 0.5) * 7,
        0.12,
        -105 + Math.random() * 210
    );

    line.userData.speed = 1.5 + Math.random() * 2;
    scene.add(line);
    waterLines.push(line);
}

// ==========================================
// COLLISION
// ==========================================

const treeColliders = [];
const rockColliders = [];

function addCollider(x, z, radius, type = "tree") {
    const collider = { x, z, radius };

    if (type === "tree") treeColliders.push(collider);
    else rockColliders.push(collider);
}

// ==========================================
// TREES
// ==========================================

function createTree(x, z, scale = 1, special = false) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.35 * scale,
            0.55 * scale,
            3 * scale,
            7
        ),
        trunkMaterial
    );

    trunk.position.y = 1.5 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    const leaves = special
        ? new THREE.MeshStandardMaterial({ color: 0x8c572d })
        : leafMaterials[Math.floor(Math.random() * leafMaterials.length)];

    for (let i = 0; i < (special ? 4 : 3); i++) {
        const crown = new THREE.Mesh(
            new THREE.SphereGeometry(
                (special ? 2.3 : 1.8) * scale, 8, 7
            ),
            leaves
        );

        crown.position.set(
            (Math.random() - 0.5) * scale,
            (3.3 + i * 0.75) * scale,
            (Math.random() - 0.5) * scale
        );

        crown.castShadow = true;
        tree.add(crown);
    }

    if (special) {
        const fruitMaterial = new THREE.MeshStandardMaterial({
            color: 0xb51f24
        });

        for (let i = 0; i < 8; i++) {
            const fruit = new THREE.Mesh(
                new THREE.SphereGeometry(0.22 * scale, 8, 8),
                fruitMaterial
            );

            const angle = i * Math.PI / 4;

            fruit.position.set(
                Math.sin(angle) * 1.8 * scale,
                (3.5 + Math.random() * 2) * scale,
                Math.cos(angle) * 1.8 * scale
            );

            tree.add(fruit);
        }

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(3.5 * scale, 0.08, 8, 48),
            new THREE.MeshStandardMaterial({
                color: 0xffd45e,
                emissive: 0x805000
            })
        );

        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.15;
        tree.add(ring);
    }

    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    scene.add(tree);

    addCollider(x, z, special ? 2.8 : 1.6 * scale);

    return tree;
}

for (let i = 0; i < 120; i++) {
    const x = (Math.random() - 0.5) * 140;
    const z = (Math.random() - 0.5) * 95;

    if (Math.abs(x) < 12 && Math.abs(z - 10) < 22) continue;
    if (Math.abs(x + 42) < 10) continue;
    if (Math.hypot(x, z + 8) < 9) continue;

    createTree(x, z, 0.75 + Math.random() * 0.6);
}

for (let i = 0; i < 100; i++) {
    const x = 85 + (Math.random() - 0.5) * 85;
    const z = -20 + (Math.random() - 0.5) * 95;

    createTree(x, z, 0.9 + Math.random() * 0.8);
}

for (let i = 0; i < 45; i++) {
    const x = (Math.random() - 0.5) * 115;
    const z = -85 + (Math.random() - 0.5) * 55;

    createTree(x, z, 0.8 + Math.random() * 0.8);
}

createTree(0, -8, 1.5, true);

// ==========================================
// ROCKS
// ==========================================

for (let i = 0; i < 85; i++) {
    const x = (Math.random() - 0.5) * 140;
    const z = (Math.random() - 0.5) * 105;

    if (Math.abs(x + 42) < 9) continue;

    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            0.5 + Math.random() * 1.1, 0
        ),
        stoneMaterial
    );

    rock.position.set(x, 0.4, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.castShadow = true;
    scene.add(rock);

    addCollider(x, z, 1.1, "rock");
}

// ==========================================
// FLOWERS
// ==========================================

const flowers = [];

const flowerMaterials = [
    0xffe6a0, 0xf2a7bb, 0xffffff, 0xbca8ef
].map(color => new THREE.MeshStandardMaterial({ color }));

for (let i = 0; i < 180; i++) {
    const flower = new THREE.Group();

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 0.6, 5),
        new THREE.MeshStandardMaterial({ color: 0x387d35 })
    );

    stem.position.y = 0.3;
    flower.add(stem);

    const petals = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 7, 6),
        flowerMaterials[Math.floor(Math.random() * flowerMaterials.length)]
    );

    petals.position.y = 0.65;
    flower.add(petals);

    flower.position.set(
        (Math.random() - 0.5) * 130,
        0,
        (Math.random() - 0.5) * 100
    );

    if (Math.abs(flower.position.x + 42) < 8) continue;

    scene.add(flower);
    flowers.push(flower);
}

// ==========================================
// PLAYER - ADAM
// ==========================================

const player = new THREE.Group();
scene.add(player);

const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xb87950 });
const robeMaterial = new THREE.MeshStandardMaterial({ color: 0xd9c5a0 });
const hairMaterial = new THREE.MeshStandardMaterial({ color: 0x49301f });

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 1.1, 4, 8),
    robeMaterial
);

body.position.y = 1.35;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 10),
    skinMaterial
);

head.position.y = 2.35;
player.add(head);

const hair = new THREE.Mesh(
    new THREE.SphereGeometry(
        0.43, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2
    ),
    hairMaterial
);

hair.position.y = 2.52;
player.add(hair);

const arms = [];
const legs = [];

for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.14, 0.65, 3, 6),
        robeMaterial
    );

    arm.position.set(side * 0.65, 1.5, 0);
    arm.rotation.z = side * -0.25;
    player.add(arm);
    arms.push(arm);

    const leg = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.17, 0.55, 3, 6),
        new THREE.MeshStandardMaterial({ color: 0x65452f })
    );

    leg.position.set(side * 0.23, 0.45, 0);
    player.add(leg);
    legs.push(leg);
}

player.position.set(0, 0, 18);

// ==========================================
// ANIMALS
// ==========================================

const animals = [];

function createAnimal(type, x, z) {
    const animal = new THREE.Group();

    const colours = {
        rabbit: 0xb6a18b,
        deer: 0x9b6138,
        fox: 0xc66a2e,
        sheep: 0xe7e0d1
    };

    const material = new THREE.MeshStandardMaterial({
        color: colours[type]
    });

    const animalBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 10, 8),
        material
    );

    animalBody.position.y = 0.8;
    animal.add(animalBody);

    const animalHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 9, 8),
        material
    );

    animalHead.position.set(0, 1.2, -0.42);
    animal.add(animalHead);

    if (type === "rabbit") {
        for (const side of [-1, 1]) {
            const ear = new THREE.Mesh(
                new THREE.CapsuleGeometry(0.07, 0.4, 3, 5),
                material
            );

            ear.position.set(side * 0.14, 1.65, -0.4);
            animal.add(ear);
        }
    }

    if (type === "deer") {
        for (const side of [-1, 1]) {
            const antler = new THREE.Mesh(
                new THREE.CylinderGeometry(0.035, 0.06, 0.65, 5),
                trunkMaterial
            );

            antler.position.set(side * 0.2, 1.65, -0.4);
            animal.add(antler);
        }
    }

    if (type === "fox") {
        const tail = new THREE.Mesh(
            new THREE.ConeGeometry(0.25, 0.9, 8),
            material
        );

        tail.position.set(0, 0.9, 0.7);
        tail.rotation.x = -Math.PI / 2;
        animal.add(tail);
    }

    const animalLegs = [];

    for (const side of [-1, 1]) {
        for (const front of [-1, 1]) {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.07, 0.08, 0.5, 5),
                material
            );

            leg.position.set(side * 0.3, 0.35, front * 0.28);
            animal.add(leg);
            animalLegs.push(leg);
        }
    }

    animal.position.set(x, 0, z);
    scene.add(animal);

    animals.push({
        group: animal,
        legs: animalLegs,
        type,
        originX: x,
        originZ: z,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.5
    });
}

for (let i = 0; i < 12; i++) {
    createAnimal("rabbit", Math.random() * 70 - 35, Math.random() * 70 - 35);
}

for (let i = 0; i < 7; i++) {
    createAnimal("deer", 65 + Math.random() * 35, -45 + Math.random() * 50);
}

for (let i = 0; i < 5; i++) {
    createAnimal("fox", 65 + Math.random() * 35, -45 + Math.random() * 50);
}

for (let i = 0; i < 8; i++) {
    createAnimal("sheep", Math.random() * 55 - 20, Math.random() * 55 - 10);
}

// ==========================================
// QUESTS 1-5
// ==========================================

const originalQuests = [
    { name: "Explore the Garden", x: 0, z: 10, radius: 13 },
    { name: "Discover the River", x: -42, z: 25, radius: 10 },
    { name: "Explore the Woods", x: 85, z: -20, radius: 16 },
    { name: "Enter the Depths", x: 0, z: -85, radius: 18 },
    { name: "Find the Forbidden Tree", x: 0, z: -8, radius: 8 }
];

// ==========================================
// EVE QUESTS 6-8
// ==========================================

const eveQuests = [
    {
        name: "Go speak to Eve in the Garden",
        bounds: { minX: -28, maxX: 28, minZ: -32, maxZ: 40 },
        spawn: { x: 18, z: 12 },
        dialogue: [
            "Hello! I am Eve. It is wonderful to finally meet you.",
            "God has placed us in this beautiful Garden. There are so many things to discover!",
            "I have been watching the animals. Each one is so different, and I wonder what else God has created.",
            "There is so much to explore. Perhaps we should visit the woods next!"
        ]
    },
    {
        name: "Go speak to Eve in the Woods",
        bounds: { minX: 55, maxX: 125, minZ: -65, maxZ: 25 },
        spawn: { x: 85, z: -20 },
        dialogue: [
            "There you are! I have been exploring these woods.",
            "Look at all the creatures God has made. The birds, the deer and even the little rabbits!",
            "Everything has its place in creation. I love discovering something new each day.",
            "I think we should return to the centre of the Garden. There is something I want to talk about."
        ]
    },
    {
        name: "Find Eve in the Centre of the Garden",
        bounds: { minX: -15, maxX: 15, minZ: 0, maxZ: 28 },
        spawn: { x: 0, z: 10 },
        dialogue: [
            "I have been thinking about everything God has given us.",
            "We have this wonderful Garden, all these creatures, and each other.",
            "God has given us instructions about the trees here. We must listen carefully and respect what He has told us.",
            "I am grateful for this life and everything we have been given. There is still so much of creation to discover!"
        ]
    }
];

// ==========================================
// QUEST STATE
// ==========================================

let questIndex = 0;
let eveQuestIndex = -1;
let eveQuestStarted = false;
let eveQuestComplete = false;

let yearCutsceneActive = false;
let yearCutsceneComplete = false;
let cutsceneElapsed = 0;

let serpentEncounterComplete = false;
let temptationStarted = false;
let endingActive = false;
let endingComplete = false;
let exileElapsed = 0;

const questText = document.getElementById("questText");
const questProgress = document.getElementById("questProgress");

function updateQuestUI() {
    if (questIndex < originalQuests.length) {
        if (questText) {
            questText.textContent = originalQuests[questIndex].name;
        }

        if (questProgress) {
            questProgress.textContent = `${questIndex} / 11`;
        }

        return;
    }

    if (!eveQuestStarted) {
        if (questText) questText.textContent = "Listen to God";
        if (questProgress) questProgress.textContent = "5 / 11";
        return;
    }

    if (!eveQuestComplete) {
        if (questText) {
            questText.textContent = eveQuests[eveQuestIndex].name;
        }

        if (questProgress) {
            questProgress.textContent = `${6 + eveQuestIndex} / 11`;
        }

        return;
    }

    if (!yearCutsceneComplete) {
        if (questText) questText.textContent = "A Year in Eden";
        if (questProgress) questProgress.textContent = "9 / 11";
        return;
    }

    if (!serpentEncounterComplete) {
        if (questText) questText.textContent = "Find Eve at the Forbidden Tree";
        if (questProgress) questProgress.textContent = "10 / 11";
        return;
    }

    if (!endingComplete) {
        if (questText) questText.textContent = "The Fall and Exile";
        if (questProgress) questProgress.textContent = "11 / 11";
        return;
    }

    if (questText) questText.textContent = "The Fall of Humanity";
    if (questProgress) questProgress.textContent = "11 / 11";
}

// ==========================================
// GOLDEN QUEST ARROW
// ==========================================

const questArrow = new THREE.Group();

const arrowStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 1.5, 8),
    new THREE.MeshStandardMaterial({
        color: 0xffd45e,
        emissive: 0x805000
    })
);

arrowStem.position.y = 1.5;
questArrow.add(arrowStem);

const arrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.4, 0.8, 8),
    new THREE.MeshStandardMaterial({
        color: 0xffdf70,
        emissive: 0x805000
    })
);

arrowHead.position.y = 2.6;
questArrow.add(arrowHead);

scene.add(questArrow);
updateQuestUI();

// ==========================================
// MESSAGES
// ==========================================

const messageElement = document.getElementById("message");
let messageTimeout;

function showMessage(message) {
    if (!messageElement) return;

    messageElement.textContent = message;
    messageElement.style.display = "block";

    clearTimeout(messageTimeout);

    messageTimeout = setTimeout(() => {
        messageElement.style.display = "none";
    }, 3000);
}

// ==========================================
// DIALOGUE SYSTEM
// ==========================================

let dialoguePanel = null;
let dialogueIndex = 0;

function startDialogue(speakerName, lines, onComplete) {
    if (dialoguePanel) return;

    dialogueIndex = 0;
    dialoguePanel = document.createElement("div");

    Object.assign(dialoguePanel.style, {
        position: "fixed",
        left: "50%",
        bottom: "25px",
        transform: "translateX(-50%)",
        width: "88%",
        maxWidth: "550px",
        padding: "22px",
        boxSizing: "border-box",
        background: "rgba(20, 29, 24, 0.97)",
        border: "2px solid #e5c16b",
        borderRadius: "14px",
        color: "white",
        textAlign: "center",
        zIndex: "40",
        fontFamily: "Georgia, serif",
        boxShadow: "0 5px 25px #0009"
    });

    const speaker = document.createElement("h2");
    speaker.textContent = speakerName;
    speaker.style.color = "#f5d27a";
    speaker.style.marginTop = "0";

    const text = document.createElement("p");
    text.style.fontSize = "17px";
    text.style.lineHeight = "1.6";

    const continueButton = document.createElement("button");
    continueButton.textContent = "CLICK TO CONTINUE";

    Object.assign(continueButton.style, {
        padding: "13px 22px",
        background: "#b58a42",
        color: "white",
        border: "2px solid #f5d27a",
        borderRadius: "8px",
        fontWeight: "bold",
        marginTop: "12px",
        cursor: "pointer",
        touchAction: "manipulation"
    });

    continueButton.addEventListener("click", () => {
        dialogueIndex++;

        if (dialogueIndex >= lines.length) {
            dialoguePanel.remove();
            dialoguePanel = null;

            if (onComplete) onComplete();
            return;
        }

        text.textContent = lines[dialogueIndex];
    });

    dialoguePanel.appendChild(speaker);
    dialoguePanel.appendChild(text);
    dialoguePanel.appendChild(continueButton);
    document.body.appendChild(dialoguePanel);

    text.textContent = lines[0];
}

const godDialogue = [
    "Ah, I see you've stumbled upon the tree of knowledge.",
    "This tree contains fruit that you shall never eat because if you will, you will die.",
    "To help you and to stop you from being tempted, I have made you a helper from your own body, a woman named Eve."
];

// ==========================================
// EVE NPC
// ==========================================

let eve = null;
let eveTarget = null;
let eveAnimation = 0;

function createEve() {
    eve = new THREE.Group();

    const eveSkin = new THREE.MeshStandardMaterial({
        color: 0xb87950,
        roughness: 0.9
    });

    const eveRobe = new THREE.MeshStandardMaterial({
        color: 0x8fae82,
        roughness: 1
    });

    const eveHair = new THREE.MeshStandardMaterial({
        color: 0x49301f,
        roughness: 0.9
    });

    const eveBody = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.5, 1.05, 4, 8),
        eveRobe
    );

    eveBody.position.y = 1.3;
    eve.add(eveBody);

    const eveHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 12, 10),
        eveSkin
    );

    eveHead.position.y = 2.3;
    eve.add(eveHead);

    const backHair = new THREE.Mesh(
        new THREE.SphereGeometry(0.43, 12, 10),
        eveHair
    );

    backHair.scale.set(1, 1.3, 0.75);
    backHair.position.set(0, 2.25, 0.18);
    eve.add(backHair);

    const topHair = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2
        ),
        eveHair
    );

    topHair.position.y = 2.52;
    eve.add(topHair);

    eve.arms = [];
    eve.legs = [];

    for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.13, 0.65, 3, 6),
            eveRobe
        );

        arm.position.set(side * 0.58, 1.45, 0);
        eve.add(arm);
        eve.arms.push(arm);

        const leg = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.15, 0.55, 3, 6),
            new THREE.MeshStandardMaterial({ color: 0x76533b })
        );

        leg.position.set(side * 0.2, 0.4, 0);
        eve.add(leg);
        eve.legs.push(leg);
    }

    scene.add(eve);
    eve.visible = false;
}

createEve();

function setEveQuestLocation(index) {
    const quest = eveQuests[index];

    if (!quest || !eve) return;

    eve.position.set(quest.spawn.x, 0, quest.spawn.z);
    eve.visible = true;

    chooseEveTarget();
}

function chooseEveTarget() {
    if (!eve || eveQuestIndex < 0 || eveQuestIndex >= eveQuests.length) return;

    const bounds = eveQuests[eveQuestIndex].bounds;

    eveTarget = {
        x: bounds.minX + Math.random() * (bounds.maxX - bounds.minX),
        z: bounds.minZ + Math.random() * (bounds.maxZ - bounds.minZ)
    };
}

function updateEve(delta) {
    if (!eve || !eve.visible || !eveTarget || dialoguePanel) return;

    const dx = eveTarget.x - eve.position.x;
    const dz = eveTarget.z - eve.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance < 1.5) {
        chooseEveTarget();
        return;
    }

    const speed = 1.35;
    const step = Math.min(speed * delta, distance);

    eve.position.x += dx / distance * step;
    eve.position.z += dz / distance * step;

    eve.rotation.y = Math.atan2(dx, -dz);

    eveAnimation += delta * 6;

    eve.legs[0].rotation.x = Math.sin(eveAnimation) * 0.45;
    eve.legs[1].rotation.x = -Math.sin(eveAnimation) * 0.45;

    eve.arms[0].rotation.x = -Math.sin(eveAnimation) * 0.3;
    eve.arms[1].rotation.x = Math.sin(eveAnimation) * 0.3;

    const bounds = eveQuests[eveQuestIndex].bounds;

    eve.position.x = THREE.MathUtils.clamp(
        eve.position.x, bounds.minX, bounds.maxX
    );

    eve.position.z = THREE.MathUtils.clamp(
        eve.position.z, bounds.minZ, bounds.maxZ
    );
}

// ==========================================
// SERPENT NPC
// ==========================================

let serpent = null;
let serpentVisible = false;

function createSerpent() {
    serpent = new THREE.Group();

    const serpentMaterial = new THREE.MeshStandardMaterial({
        color: 0x397b3b,
        roughness: 0.7
    });

    const points = [
        new THREE.Vector3(-1.5, 0.35, 0.8),
        new THREE.Vector3(-1.1, 0.45, 0.1),
        new THREE.Vector3(-0.4, 0.35, -0.5),
        new THREE.Vector3(0.4, 0.4, -0.2),
        new THREE.Vector3(0.9, 0.55, 0.25),
        new THREE.Vector3(1.1, 0.8, 0.65)
    ];

    const curve = new THREE.CatmullRomCurve3(points);

    const bodyTube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 40, 0.2, 8, false),
        serpentMaterial
    );

    serpent.add(bodyTube);

    const serpentHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 12, 10),
        serpentMaterial
    );

    serpentHead.scale.set(1.2, 0.8, 1);
    serpentHead.position.set(1.1, 0.85, 0.65);
    serpent.add(serpentHead);

    const eyeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd45e,
        emissive: 0x553300
    });

    for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(
            new THREE.SphereGeometry(0.075, 8, 8),
            eyeMaterial
        );

        eye.position.set(1.35, 1.02, 0.65 + side * 0.22);
        serpent.add(eye);
    }

    serpent.position.set(3.5, 0, -8);
    serpent.visible = false;

    scene.add(serpent);
}

createSerpent();

// ==========================================
// START EVE'S QUESTLINE
// ==========================================

function beginEveQuests() {
    eveQuestStarted = true;
    eveQuestIndex = 0;

    setEveQuestLocation(0);
    updateQuestUI();

    showMessage("A new journey begins. Find Eve!");
}

// ==========================================
// YEAR-LONG CUTSCENE
// ==========================================

let cutsceneOverlay = null;
let cutsceneCaption = null;
let skipCutsceneButton = null;

function createCutsceneOverlay(title, caption) {
    if (cutsceneOverlay) {
        cutsceneOverlay.remove();
    }

    cutsceneOverlay = document.createElement("div");

    Object.assign(cutsceneOverlay.style, {
        position: "fixed",
        inset: "0",
        zIndex: "30",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "25px",
        paddingBottom: "35px",
        boxSizing: "border-box",
        background: "linear-gradient(transparent, rgba(0,0,0,0.72))",
        color: "white",
        textAlign: "center",
        fontFamily: "Georgia, serif",
        pointerEvents: "none"
    });

    const heading = document.createElement("h1");
    heading.textContent = title;
    heading.style.color = "#f5d27a";
    heading.style.textShadow = "0 2px 8px black";
    heading.style.fontSize = "26px";

    cutsceneCaption = document.createElement("p");
    cutsceneCaption.textContent = caption;

    Object.assign(cutsceneCaption.style, {
        fontSize: "18px",
        lineHeight: "1.5",
        textShadow: "0 2px 8px black",
        maxWidth: "600px"
    });

    skipCutsceneButton = document.createElement("button");
    skipCutsceneButton.textContent = "SKIP CUTSCENE";

    Object.assign(skipCutsceneButton.style, {
        pointerEvents: "auto",
        padding: "13px 24px",
        marginTop: "12px",
        borderRadius: "8px",
        border: "2px solid #f5d27a",
        background: "#a97728",
        color: "white",
        fontWeight: "bold",
        fontSize: "14px",
        touchAction: "manipulation"
    });

    cutsceneOverlay.appendChild(heading);
    cutsceneOverlay.appendChild(cutsceneCaption);
    cutsceneOverlay.appendChild(skipCutsceneButton);
    document.body.appendChild(cutsceneOverlay);
}

function startYearCutscene() {
    yearCutsceneActive = true;
    yearCutsceneComplete = false;
    cutsceneElapsed = 0;

    eve.visible = true;
    eveTarget = null;

    player.position.set(-3, 0, 15);
    eve.position.set(3, 0, 15);

    createCutsceneOverlay(
        "A YEAR IN EDEN",
        "Adam and Eve spend their days exploring God's creation..."
    );

    skipCutsceneButton.addEventListener("click", finishYearCutscene);

    showMessage("A year passes in the Garden...");
    updateQuestUI();
}

function finishYearCutscene() {
    if (!yearCutsceneActive) return;

    yearCutsceneActive = false;
    yearCutsceneComplete = true;

    player.position.set(0, 0, 18);
    eve.position.set(7, 0, -8);
    eve.rotation.y = Math.PI;
    eveTarget = null;

    scene.background.copy(originalSky);
    scene.fog.color.copy(originalFog);
    sunlight.intensity = originalSunlight;

    if (cutsceneOverlay) {
        cutsceneOverlay.remove();
        cutsceneOverlay = null;
    }

    updateQuestUI();
    showMessage("A year has passed. Something is about to change...");
}

// ==========================================
// EXILE CUTSCENE
// ==========================================

function startExileCutscene() {
    endingActive = true;
    exileElapsed = 0;
    eveTarget = null;

    createCutsceneOverlay(
        "THE GARDEN IS LOST",
        "God confronts Adam and Eve. They must now leave the Garden of Eden..."
    );

    skipCutsceneButton.textContent = "CONTINUE";
    skipCutsceneButton.addEventListener("click", finishExileCutscene);

    questArrow.visible = false;
}

function finishExileCutscene() {
    if (!endingActive) return;

    endingActive = false;
    endingComplete = true;

    if (cutsceneOverlay) {
        cutsceneOverlay.remove();
        cutsceneOverlay = null;
    }

    player.position.set(0, 0, 101);
    eve.position.set(3, 0, 101);
    eve.visible = true;

    player.rotation.y = Math.PI;
    eve.rotation.y = Math.PI;

    scene.background.set(0x777b85);
    scene.fog.color.set(0x777b85);
    sunlight.intensity = 1.1;

    questArrow.visible = false;
    updateQuestUI();

    showMessage("Genesis 3 complete. Adam and Eve have left Eden.");
}

// ==========================================
// INTERACTION
// ==========================================

const interactButton = document.getElementById("interact");

if (interactButton) {
    interactButton.addEventListener("click", () => {
        if (
            !started ||
            dialoguePanel ||
            yearCutsceneActive ||
            endingActive ||
            endingComplete
        ) return;

        // QUESTS 1-5
        if (questIndex < originalQuests.length) {
            const quest = originalQuests[questIndex];

            const distance = Math.hypot(
                player.position.x - quest.x,
                player.position.z - quest.z
            );

            if (distance <= quest.radius) {
                questIndex++;
                updateQuestUI();

                if (questIndex === originalQuests.length) {
                    questArrow.visible = false;

                    startDialogue("GOD", godDialogue, beginEveQuests);
                } else {
                    showMessage("Quest completed!");
                }
            } else {
                showMessage("Explore the area to find your objective.");
            }

            return;
        }

        // QUESTS 6-8: FIND AND SPEAK TO EVE
        if (eveQuestStarted && !eveQuestComplete) {
            const distance = Math.hypot(
                player.position.x - eve.position.x,
                player.position.z - eve.position.z
            );

            if (distance <= 4.5) {
                const quest = eveQuests[eveQuestIndex];

                startDialogue("EVE", quest.dialogue, () => {
                    eveQuestIndex++;

                    if (eveQuestIndex >= eveQuests.length) {
                        eveQuestComplete = true;
                        eve.visible = true;
                        eveTarget = null;

                        updateQuestUI();
                        startYearCutscene();
                    } else {
                        setEveQuestLocation(eveQuestIndex);
                        updateQuestUI();
                        showMessage("Eve has moved to a new location!");
                    }
                });
            } else {
                showMessage("Get closer to Eve to speak to her.");
            }

            return;
        }

        // QUEST 10: THE SERPENT'S TEMPTATION
        if (yearCutsceneComplete && !serpentEncounterComplete) {
            const distanceToTree = Math.hypot(
                player.position.x,
                player.position.z + 8
            );

            if (distanceToTree <= 11) {
                serpent.visible = true;
                serpentVisible = true;

                eve.visible = true;
                eve.position.set(7, 0, -8);
                eveTarget = null;

                const serpentDialogue = [
                    "SERPENT: Has God really told you that you must not eat from the trees in the Garden?",
                    "SERPENT: You will not surely die. You could become wise by eating the fruit.",
                    "The Serpent tries to make God's instruction seem unimportant."
                ];

                const eveTemptationDialogue = [
                    "EVE: The Serpent has been speaking to me about the tree.",
                    "EVE: The fruit looks good, and I am beginning to wonder about what the Serpent said.",
                    "EVE: I know God told us not to eat from this tree, but I am tempted to take some.",
                    "EVE: I need to make a decision..."
                ];

                startDialogue("THE SERPENT", serpentDialogue, () => {
                    startDialogue("EVE", eveTemptationDialogue, () => {
                        serpentEncounterComplete = true;
                        temptationStarted = true;
                        updateQuestUI();
                        showMessage("Eve is standing by the Forbidden Tree.");
                    });
                });
            } else {
                showMessage("Follow the golden arrow to the Forbidden Tree.");
            }

            return;
        }

        // QUEST 11: ADAM AND EVE GIVE IN
        if (temptationStarted && !endingComplete) {
            const distanceToEve = Math.hypot(
                player.position.x - eve.position.x,
                player.position.z - eve.position.z
            );

            if (distanceToEve <= 5.5) {
                const eveFallDialogue = [
                    "EVE: I have eaten the fruit from the tree.",
                    "EVE: I know God told us not to eat it, but I listened to the Serpent.",
                    "EVE: Adam, you can take some too..."
                ];

                const adamDialogue = [
                    "ADAM: I have heard what God commanded us.",
                    "ADAM: But I will take the fruit too.",
                    "Adam takes the fruit offered by Eve. Both have disobeyed God's instruction."
                ];

                const godConfrontation = [
                    "GOD: Adam, where are you?",
                    "GOD: Have you eaten from the tree that I commanded you not to eat from?",
                    "ADAM: Eve gave me the fruit, and I ate it.",
                    "GOD: Eve, what have you done?",
                    "EVE: The Serpent deceived me, and I ate.",
                    "GOD: You have disobeyed my command. You must now leave the Garden of Eden.",
                    "The Garden of Eden is closed to Adam and Eve. Their life outside the Garden begins."
                ];

                startDialogue("EVE", eveFallDialogue, () => {
                    startDialogue("ADAM", adamDialogue, () => {
                        startDialogue("GOD", godConfrontation, startExileCutscene);
                    });
                });
            } else {
                showMessage("Go to Eve beside the Forbidden Tree.");
            }

            return;
        }
    });
}

// ==========================================
// MOBILE JOYSTICK
// ==========================================

let joystickX = 0;
let joystickY = 0;
let joystickActive = false;

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

if (joystick && stick) {
    joystick.style.touchAction = "none";
    stick.style.touchAction = "none";

    joystick.addEventListener("pointerdown", event => {
        joystickActive = true;
        joystick.setPointerCapture(event.pointerId);
        updateJoystick(event);
    });

    joystick.addEventListener("pointermove", event => {
        if (joystickActive) updateJoystick(event);
    });

    function stopJoystick() {
        joystickActive = false;
        joystickX = 0;
        joystickY = 0;
        stick.style.transform = "translate(0px, 0px)";
    }

    joystick.addEventListener("pointerup", stopJoystick);
    joystick.addEventListener("pointercancel", stopJoystick);
}

function updateJoystick(event) {
    const rect = joystick.getBoundingClientRect();

    const centreX = rect.left + rect.width / 2;
    const centreY = rect.top + rect.height / 2;

    let dx = event.clientX - centreX;
    let dy = event.clientY - centreY;

    const maxDistance = rect.width * 0.32;
    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {
        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;
    }

    joystickX = dx / maxDistance;
    joystickY = dy / maxDistance;

    stick.style.transform = `translate(${dx}px, ${dy}px)`;
}

// ==========================================
// JUMP
// ==========================================

let jumpButton = document.getElementById("jumpButton");

if (!jumpButton) {
    jumpButton = document.createElement("button");
    jumpButton.id = "jumpButton";
    jumpButton.textContent = "JUMP";
    gameUI?.appendChild(jumpButton);
}

Object.assign(jumpButton.style, {
    position: "fixed",
    right: "25px",
    bottom: "35px",
    width: "75px",
    height: "75px",
    borderRadius: "50%",
    border: "3px solid white",
    background: "rgba(65, 115, 65, 0.85)",
    color: "white",
    fontWeight: "bold",
    fontSize: "14px",
    zIndex: "7",
    pointerEvents: "auto",
    touchAction: "none"
});

let verticalVelocity = 0;
let isJumping = false;

jumpButton.addEventListener("pointerdown", event => {
    event.preventDefault();

    if (
        !started ||
        isJumping ||
        dialoguePanel ||
        yearCutsceneActive ||
        endingActive
    ) return;

    verticalVelocity = 8;
    isJumping = true;
});

// ==========================================
// CAMERA SWIPING
// ==========================================

let cameraYaw = 0;
let cameraPitch = 0.18;

let cameraTouchId = null;
let lastTouchX = 0;
let lastTouchY = 0;

renderer.domElement.addEventListener("pointerdown", event => {
    if (event.clientX < window.innerWidth * 0.38) return;

    cameraTouchId = event.pointerId;
    lastTouchX = event.clientX;
    lastTouchY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", event => {
    if (event.pointerId !== cameraTouchId) return;
    if (yearCutsceneActive || endingActive) return;

    const dx = event.clientX - lastTouchX;
    const dy = event.clientY - lastTouchY;

    cameraYaw -= dx * 0.009;
    cameraPitch += dy * 0.002;

    cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.05, 0.65);

    lastTouchX = event.clientX;
    lastTouchY = event.clientY;
});

function stopCameraTouch(event) {
    if (event.pointerId === cameraTouchId) {
        cameraTouchId = null;
    }
}

renderer.domElement.addEventListener("pointerup", stopCameraTouch);
renderer.domElement.addEventListener("pointercancel", stopCameraTouch);

// ==========================================
// KEYBOARD
// ==========================================

const keys = {};

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;

    if (
        event.code === "Space" &&
        started &&
        !isJumping &&
        !dialoguePanel &&
        !yearCutsceneActive &&
        !endingActive
    ) {
        verticalVelocity = 8;
        isJumping = true;
    }
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// ==========================================
// PLAYER COLLISION
// ==========================================

function canMoveTo(x, z) {
    const margin = 3;

    if (
        x < -WORLD_WIDTH / 2 + margin ||
        x > WORLD_WIDTH / 2 - margin ||
        z < -WORLD_LENGTH / 2 + margin ||
        z > WORLD_LENGTH / 2 - margin
    ) {
        return false;
    }

    for (const collider of treeColliders) {
        if (
            Math.hypot(x - collider.x, z - collider.z) <
            collider.radius + 0.8
        ) return false;
    }

    for (const collider of rockColliders) {
        if (
            Math.hypot(x - collider.x, z - collider.z) <
            collider.radius + 0.6
        ) return false;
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
// CAMERA FOLLOW
// ==========================================

function updateCamera() {
    const distance = 9;

    const targetX = player.position.x + Math.sin(cameraYaw) * distance;
    const targetZ = player.position.z + Math.cos(cameraYaw) * distance;
    const targetY = player.position.y + 5 + cameraPitch * 5;

    camera.position.lerp(
        new THREE.Vector3(targetX, targetY, targetZ),
        0.12
    );

    camera.lookAt(
        player.position.x,
        player.position.y + 1.5,
        player.position.z
    );
}

// ==========================================
// AREA NAMES
// ==========================================

let lastArea = "";

function updateAreaName() {
    const x = player.position.x;
    const z = player.position.z;

    let area = "THE GARDEN";

    if (endingComplete && z > 90) {
        area = "OUTSIDE EDEN";
    } else if (z < -55 && Math.abs(x) < 60) {
        area = "THE DEPTHS";
    } else if (x > 50 && z < 30) {
        area = "THE WOODS";
    } else if (Math.abs(x + 42) < 13) {
        area = "THE RIVERBANK";
    } else if (Math.hypot(x, z + 8) < 12) {
        area = "THE FORBIDDEN TREE";
    } else if (Math.hypot(x, z - 10) < 25) {
        area = "CENTRE OF THE GARDEN";
    }

    if (area !== lastArea) {
        lastArea = area;
        showMessage(area);
    }
}

// ==========================================
// AMBIENT SOUND
// ==========================================

let audioContext;
let riverGain;
let depthsGain;

function startAmbientSounds() {
    if (audioContext) {
        audioContext.resume();
        return;
    }

    try {
        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();

        const buffer = audioContext.createBuffer(
            1,
            audioContext.sampleRate * 3,
            audioContext.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        function makeSound(highpass, lowpass, volume) {
            const source = audioContext.createBufferSource();
            source.buffer = buffer;
            source.loop = true;

            const high = audioContext.createBiquadFilter();
            high.type = "highpass";
            high.frequency.value = highpass;

            const low = audioContext.createBiquadFilter();
            low.type = "lowpass";
            low.frequency.value = lowpass;

            const gain = audioContext.createGain();
            gain.gain.value = volume;

            source.connect(high);
            high.connect(low);
            low.connect(gain);
            gain.connect(audioContext.destination);

            source.start();

            return gain;
        }

        riverGain = makeSound(100, 1100, 0);
        depthsGain = makeSound(1300, 6500, 0);

    } catch (error) {
        console.warn("Ambient sound could not start:", error);
    }
}

function updateAmbientSounds() {
    if (!audioContext || !riverGain || !depthsGain) return;

    const x = player.position.x;
    const z = player.position.z;

    const riverDistance = Math.abs(x + 42);
    const riverVolume = Math.max(0, 1 - riverDistance / 32) * 0.16;

    const inDepths = z < -55 && Math.abs(x) < 60;
    const depthsVolume = inDepths ? 0.09 : 0;

    riverGain.gain.setTargetAtTime(
        riverVolume,
        audioContext.currentTime,
        0.5
    );

    depthsGain.gain.setTargetAtTime(
        depthsVolume,
        audioContext.currentTime,
        0.8
    );
}

// ==========================================
// START GAME
// ==========================================

let started = false;
const startButton = document.getElementById("startButton");

function startGame(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (started) return;

    started = true;

    if (startScreen) {
        startScreen.style.display = "none";
        startScreen.style.pointerEvents = "none";
    }

    if (gameUI) {
        gameUI.style.display = "block";
        gameUI.style.pointerEvents = "none";
    }

    startAmbientSounds();
    updateQuestUI();
    updateCamera();

    showMessage("Welcome to the Garden of Eden!");
}

if (startButton) {
    startButton.style.position = "relative";
    startButton.style.zIndex = "101";
    startButton.style.pointerEvents = "auto";
    startButton.style.touchAction = "manipulation";

    startButton.addEventListener("pointerdown", startGame);
    startButton.addEventListener("click", startGame);
} else {
    console.error("START GAME button not found. Check the HTML ID.");
}

// ==========================================
// CUTSCENE ANIMATION
// ==========================================

function updateYearCutscene(delta) {
    cutsceneElapsed += delta;

    const duration = 16;
    const progress = Math.min(cutsceneElapsed / duration, 1);

    const dayPhase = progress * Math.PI * 8;

    sunlight.intensity = 1.1 + (Math.sin(dayPhase) + 1) * 0.7;

    const nightColor = new THREE.Color(0x172b49);
    const dayColor = new THREE.Color(0x9cc9df);
    const skyBlend = (Math.sin(dayPhase - Math.PI / 2) + 1) / 2;

    scene.background.copy(nightColor).lerp(dayColor, skyBlend);
    scene.fog.color.copy(nightColor).lerp(dayColor, skyBlend);

    const orbit = cutsceneElapsed * 0.65;

    player.position.x = Math.cos(orbit) * 12;
    player.position.z = 12 + Math.sin(orbit) * 9;

    eve.position.x = Math.cos(orbit + Math.PI) * 12;
    eve.position.z = 12 + Math.sin(orbit + Math.PI) * 9;

    player.rotation.y = orbit + Math.PI / 2;
    eve.rotation.y = orbit + Math.PI / 2;

    const captions = [
        "Adam and Eve explore the Garden together...",
        "They spend their days among the animals...",
        "The seasons pass as they enjoy God's creation...",
        "Day turns into night, and night into day...",
        "A whole year passes in the Garden of Eden."
    ];

    const captionIndex = Math.min(
        Math.floor(progress * captions.length),
        captions.length - 1
    );

    if (cutsceneCaption) {
        cutsceneCaption.textContent = captions[captionIndex];
    }

    if (progress >= 1) {
        finishYearCutscene();
    }
}

// ==========================================
// EXILE ANIMATION
// ==========================================

function updateExileCutscene(delta) {
    exileElapsed += delta;

    const duration = 8;
    const progress = Math.min(exileElapsed / duration, 1);

    const destinationZ = 101;

    player.position.z = THREE.MathUtils.lerp(-8, destinationZ, progress);
    eve.position.z = THREE.MathUtils.lerp(-8, destinationZ, progress);

    player.position.x = THREE.MathUtils.lerp(0, 0, progress);
    eve.position.x = THREE.MathUtils.lerp(7, 3, progress);

    player.rotation.y = Math.PI;
    eve.rotation.y = Math.PI;

    if (cutsceneCaption) {
        cutsceneCaption.textContent =
            progress < 0.5
                ? "Adam and Eve walk away from the Garden..."
                : "The entrance to Eden is behind them. Their life outside the Garden begins.";
    }

    if (progress >= 1) {
        finishExileCutscene();
    }
}

// ==========================================
// ANIMATION
// ==========================================

const clock = new THREE.Clock();
let animationTime = 0;

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    animationTime += delta;

    // Water
    waterLines.forEach(line => {
        line.position.z += line.userData.speed * delta;

        if (line.position.z > 110) {
            line.position.z = -110;
        }
    });

    // Flowers
    flowers.forEach((flower, i) => {
        flower.rotation.z = Math.sin(animationTime * 1.5 + i) * 0.07;
    });

    // Animals
    animals.forEach(animal => {
        const group = animal.group;

        group.position.x =
            animal.originX +
            Math.sin(animationTime * animal.speed + animal.phase) * 1.5;

        group.position.z =
            animal.originZ +
            Math.cos(animationTime * animal.speed + animal.phase) * 1.5;

        animal.legs.forEach((leg, i) => {
            leg.rotation.x = Math.sin(
                animationTime * 5 + i * Math.PI
            ) * 0.35;
        });
    });

    // Serpent animation
    if (serpent && serpent.visible) {
        serpent.position.y = Math.sin(animationTime * 2) * 0.08;
        serpent.rotation.y = Math.sin(animationTime * 0.8) * 0.08;
    }

    if (started && yearCutsceneActive) {
        updateYearCutscene(delta);
    } else if (started && endingActive) {
        updateExileCutscene(delta);
    } else if (
        started &&
        !dialoguePanel &&
        !yearCutsceneActive &&
        !endingActive &&
        !endingComplete
    ) {
        let forward = -joystickY;

        // Positive joystick X moves right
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

        const moving = inputLength > 0.08;
        const speed = 7;

        const moveX = (
            -forward * Math.sin(cameraYaw) +
            sideways * Math.cos(cameraYaw)
        ) * speed * delta;

        const moveZ = (
            -forward * Math.cos(cameraYaw) -
            sideways * Math.sin(cameraYaw)
        ) * speed * delta;

        if (moving) {
            movePlayer(moveX, moveZ);
            player.rotation.y = Math.atan2(moveX, -moveZ);
        }

        // Player walking animation
        if (moving) {
            arms[0].rotation.x = Math.sin(animationTime * 9) * 0.5;
            arms[1].rotation.x = -Math.sin(animationTime * 9) * 0.5;

            legs[0].rotation.x = Math.sin(animationTime * 9) * 0.6;
            legs[1].rotation.x = -Math.sin(animationTime * 9) * 0.6;
        } else {
            arms.forEach(arm => arm.rotation.x *= 0.8);
            legs.forEach(leg => leg.rotation.x *= 0.8);
        }

        // Jump
        if (isJumping) {
            player.position.y += verticalVelocity * delta;
            verticalVelocity -= 20 * delta;

            if (player.position.y <= 0) {
                player.position.y = 0;
                verticalVelocity = 0;
                isJumping = false;
            }
        }

        // Eve walking AI
        updateEve(delta);

        // Objective marker
        if (questIndex < originalQuests.length) {
            const quest = originalQuests[questIndex];

            questArrow.visible = true;
            questArrow.position.set(quest.x, 0, quest.z);

        } else if (
            eveQuestStarted &&
            !eveQuestComplete &&
            eve
        ) {
            questArrow.visible = true;

            questArrow.position.set(
                eve.position.x,
                0,
                eve.position.z
            );

        } else if (yearCutsceneComplete && !serpentEncounterComplete) {
            questArrow.visible = true;
            questArrow.position.set(0, 0, -8);

        } else if (temptationStarted && !endingComplete) {
            questArrow.visible = true;
            questArrow.position.set(eve.position.x, 0, eve.position.z);

        } else {
            questArrow.visible = false;
        }

        questArrow.position.y =
            0.3 + Math.sin(animationTime * 3) * 0.2;

        questArrow.rotation.y += delta;

        updateAreaName();
        updateAmbientSounds();
    }

    updateCamera();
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
});
