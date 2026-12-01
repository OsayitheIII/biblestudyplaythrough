import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// =====================================================
// BIBLE ADVENTURE: GENESIS
// COMPLETE INTEGRATED VERSION
// EDEN + EXILE + CONNECTED DESERT SURVIVAL
// =====================================================

// =====================================================
// WORLD SETTINGS
// =====================================================

const WORLD_WIDTH = 300;
const WORLD_LENGTH = 230;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc9df);
scene.fog = new THREE.Fog(0x9cc9df, 65, 230);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    700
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
    Object.assign(startScreen.style, {
        position: "fixed",
        inset: "0",
        zIndex: "100"
    });
}

if (gameUI) {
    Object.assign(gameUI.style, {
        position: "fixed",
        inset: "0",
        zIndex: "5"
    });
}

// =====================================================
// LIGHTING
// =====================================================

scene.add(
    new THREE.HemisphereLight(0xdaf0ff, 0x52613a, 2)
);

const sunlight = new THREE.DirectionalLight(0xfff0d2, 2.5);

sunlight.position.set(-45, 90, 50);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);

sunlight.shadow.camera.left = -180;
sunlight.shadow.camera.right = 180;
sunlight.shadow.camera.top = 180;
sunlight.shadow.camera.bottom = -180;

scene.add(sunlight);

const originalSunlight = sunlight.intensity;
const originalSky = scene.background.clone();
const originalFog = scene.fog.color.clone();

// =====================================================
// MATERIALS
// =====================================================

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

// =====================================================
// HELPER FUNCTIONS
// =====================================================

const random = (min, max) => min + Math.random() * (max - min);

const distance2D = (x1, z1, x2, z2) =>
    Math.hypot(x1 - x2, z1 - z2);

function makeBox(width, height, depth, material) {
    return new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );
}

function makeCylinder(radiusTop, radiusBottom, height, material) {
    return new THREE.Mesh(
        new THREE.CylinderGeometry(
            radiusTop,
            radiusBottom,
            height,
            8
        ),
        material
    );
}

// =====================================================
// GROUND
// =====================================================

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

// =====================================================
// PATHS
// =====================================================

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

// =====================================================
// RIVER
// =====================================================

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
        new THREE.MeshStandardMaterial({
            color: 0x9b8759
        })
    );

    bank.rotation.x = -Math.PI / 2;
    bank.position.set(-42 + side * 6.2, 0.015, 0);

    scene.add(bank);
}

const waterLines = [];

for (let i = 0; i < 45; i++) {
    const line = new THREE.Mesh(
        new THREE.BoxGeometry(
            random(0.15, 0.75),
            0.025,
            0.08
        ),
        new THREE.MeshBasicMaterial({
            color: 0xb6eaff,
            transparent: true,
            opacity: 0.65
        })
    );

    line.position.set(
        random(-45.5, -38.5),
        0.12,
        random(-105, 105)
    );

    line.userData.speed = random(1.5, 3.5);

    scene.add(line);
    waterLines.push(line);
}

// =====================================================
// COLLISION SYSTEM
// =====================================================

const treeColliders = [];
const rockColliders = [];
const desertColliders = [];

function addCollider(x, z, radius, type = "tree") {
    const collider = { x, z, radius };

    if (type === "tree") {
        treeColliders.push(collider);
    } else {
        rockColliders.push(collider);
    }
}

// =====================================================
// TREES
// =====================================================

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
        ? new THREE.MeshStandardMaterial({
            color: 0x8c572d
        })
        : leafMaterials[
            Math.floor(Math.random() * leafMaterials.length)
        ];

    for (let i = 0; i < (special ? 4 : 3); i++) {
        const crown = new THREE.Mesh(
            new THREE.SphereGeometry(
                (special ? 2.3 : 1.8) * scale,
                8,
                7
            ),
            leaves
        );

        crown.position.set(
            random(-0.5, 0.5) * scale,
            (3.3 + i * 0.75) * scale,
            random(-0.5, 0.5) * scale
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
                new THREE.SphereGeometry(
                    0.22 * scale,
                    8,
                    8
                ),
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
            new THREE.TorusGeometry(
                3.5 * scale,
                0.08,
                8,
                48
            ),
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
    scene.add(tree);

    addCollider(x, z, special ? 2.8 : 1.6 * scale);

    return tree;
}

for (let i = 0; i < 120; i++) {
    const x = random(-70, 70);
    const z = random(-47.5, 47.5);

    if (Math.abs(x) < 12 && Math.abs(z - 10) < 22) continue;
    if (Math.abs(x + 42) < 10) continue;
    if (Math.hypot(x, z + 8) < 9) continue;

    createTree(x, z, random(0.75, 1.35));
}

for (let i = 0; i < 100; i++) {
    createTree(
        random(42.5, 127.5),
        random(-67.5, 27.5),
        random(0.9, 1.7)
    );
}

for (let i = 0; i < 45; i++) {
    createTree(
        random(-57.5, 57.5),
        random(-112.5, -57.5),
        random(0.8, 1.6)
    );
}

createTree(0, -8, 1.5, true);

// =====================================================
// ROCKS
// =====================================================

for (let i = 0; i < 85; i++) {
    const x = random(-70, 70);
    const z = random(-52.5, 52.5);

    if (Math.abs(x + 42) < 9) continue;

    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            random(0.5, 1.6),
            0
        ),
        stoneMaterial
    );

    rock.position.set(x, 0.4, z);
    rock.rotation.set(
        Math.random(),
        Math.random(),
        Math.random()
    );

    rock.castShadow = true;

    scene.add(rock);

    addCollider(x, z, 1.1, "rock");
}

// =====================================================
// FLOWERS
// =====================================================

const flowers = [];

const flowerMaterials = [
    0xffe6a0,
    0xf2a7bb,
    0xffffff,
    0xbca8ef
].map(color =>
    new THREE.MeshStandardMaterial({ color })
);

for (let i = 0; i < 180; i++) {
    const flower = new THREE.Group();

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.035,
            0.045,
            0.6,
            5
        ),
        new THREE.MeshStandardMaterial({
            color: 0x387d35
        })
    );

    stem.position.y = 0.3;
    flower.add(stem);

    const petals = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 7, 6),
        flowerMaterials[
            Math.floor(Math.random() * flowerMaterials.length)
        ]
    );

    petals.position.y = 0.65;
    flower.add(petals);

    flower.position.set(
        random(-65, 65),
        0,
        random(-50, 50)
    );

    if (Math.abs(flower.position.x + 42) < 8) continue;

    scene.add(flower);
    flowers.push(flower);
}

// =====================================================
// PLAYER - ADAM
// =====================================================

const player = new THREE.Group();
scene.add(player);

const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xb87950
});

const robeMaterial = new THREE.MeshStandardMaterial({
    color: 0xd9c5a0
});

const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x49301f
});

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
        0.43,
        12,
        8,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2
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
        new THREE.MeshStandardMaterial({
            color: 0x65452f
        })
    );

    leg.position.set(side * 0.23, 0.45, 0);

    player.add(leg);
    legs.push(leg);
}

player.position.set(0, 0, 18);

// =====================================================
// PLAYER OBJECTIVE ARROW
// =====================================================

const playerObjectiveArrow = new THREE.Group();

const playerArrowMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd45e,
    emissive: 0x805000,
    emissiveIntensity: 0.8
});

const playerArrowStem = new THREE.Mesh(
    new THREE.CylinderGeometry(
        0.07,
        0.07,
        1,
        8
    ),
    playerArrowMaterial
);

playerArrowStem.rotation.x = Math.PI / 2;
playerArrowStem.position.z = 0.45;

playerObjectiveArrow.add(playerArrowStem);

const playerArrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.55, 8),
    playerArrowMaterial
);

playerArrowHead.rotation.x = Math.PI / 2;
playerArrowHead.position.z = 1.15;

playerObjectiveArrow.add(playerArrowHead);

playerObjectiveArrow.position.set(0, 3.5, 0);
player.add(playerObjectiveArrow);

playerObjectiveArrow.visible = false;

function pointPlayerArrowAt(targetX, targetZ) {
    const dx = targetX - player.position.x;
    const dz = targetZ - player.position.z;

    if (Math.hypot(dx, dz) < 0.1) {
        playerObjectiveArrow.visible = false;
        return;
    }

    const worldAngle = Math.atan2(dx, dz);

    playerObjectiveArrow.rotation.y =
        worldAngle - player.rotation.y;

    playerObjectiveArrow.visible = true;
}

// =====================================================
// ANIMALS IN EDEN
// =====================================================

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
                new THREE.CylinderGeometry(
                    0.035,
                    0.06,
                    0.65,
                    5
                ),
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
                new THREE.CylinderGeometry(
                    0.07,
                    0.08,
                    0.5,
                    5
                ),
                material
            );

            leg.position.set(
                side * 0.3,
                0.35,
                front * 0.28
            );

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
        speed: random(0.3, 0.8)
    });
}

for (let i = 0; i < 12; i++) {
    createAnimal("rabbit", random(-35, 35), random(-35, 35));
}

for (let i = 0; i < 7; i++) {
    createAnimal("deer", random(65, 100), random(-45, 5));
}

for (let i = 0; i < 5; i++) {
    createAnimal("fox", random(65, 100), random(-45, 5));
}

for (let i = 0; i < 8; i++) {
    createAnimal("sheep", random(-20, 35), random(-10, 45));
}

// =====================================================
// QUESTS 1-5
// =====================================================

const originalQuests = [
    { name: "Explore the Garden", x: 0, z: 10, radius: 13 },
    { name: "Discover the River", x: -42, z: 25, radius: 10 },
    { name: "Explore the Woods", x: 85, z: -20, radius: 16 },
    { name: "Enter the Depths", x: 0, z: -85, radius: 18 },
    { name: "Find the Forbidden Tree", x: 0, z: -8, radius: 8 }
];

// =====================================================
// EVE QUESTS 6-8
// =====================================================

const eveQuests = [
    {
        name: "Go speak to Eve in the Garden",

        bounds: {
            minX: -28,
            maxX: 28,
            minZ: -32,
            maxZ: 40
        },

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

        bounds: {
            minX: 55,
            maxX: 125,
            minZ: -65,
            maxZ: 25
        },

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

        bounds: {
            minX: -15,
            maxX: 15,
            minZ: 0,
            maxZ: 28
        },

        spawn: { x: 0, z: 10 },

        dialogue: [
            "I have been thinking about everything God has given us.",
            "We have this wonderful Garden, all these creatures, and each other.",
            "God has given us instructions about the trees here. We must listen carefully and respect what He has told us.",
            "I am grateful for this life and everything we have been given. There is still so much of creation to discover!"
        ]
    }
];

// =====================================================
// QUEST STATE
// =====================================================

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

let survivalActive = false;

const questText = document.getElementById("questText");
const questProgress = document.getElementById("questProgress");

// =====================================================
// GOLDEN QUEST ARROW
// =====================================================

const questArrow = new THREE.Group();

const arrowMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd45e,
    emissive: 0x805000
});

const arrowStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 1.5, 8),
    arrowMaterial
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

// =====================================================
// MESSAGE SYSTEM
// =====================================================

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

// =====================================================
// QUEST UI
// =====================================================

function updateQuestUI() {
    if (survivalActive) {
        updateSurvivalQuest();
        return;
    }

    if (questIndex < originalQuests.length) {
        if (questText) {
            questText.textContent =
                originalQuests[questIndex].name;
        }

        if (questProgress) {
            questProgress.textContent =
                `${questIndex} / 11`;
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
            questText.textContent =
                eveQuests[eveQuestIndex].name;
        }

        if (questProgress) {
            questProgress.textContent =
                `${6 + eveQuestIndex} / 11`;
        }

        return;
    }

    if (!yearCutsceneComplete) {
        if (questText) questText.textContent = "A Year in Eden";
        if (questProgress) questProgress.textContent = "9 / 11";
        return;
    }

    if (!serpentEncounterComplete) {
        if (questText) {
            questText.textContent =
                "Find Eve at the Forbidden Tree";
        }

        if (questProgress) questProgress.textContent = "10 / 11";
        return;
    }

    if (!endingComplete) {
        if (questText) {
            questText.textContent = "The Fall and Exile";
        }

        if (questProgress) questProgress.textContent = "11 / 11";
        return;
    }

    if (questText) {
        questText.textContent = "The Fall of Humanity";
    }

    if (questProgress) {
        questProgress.textContent = "11 / 11";
    }
}

updateQuestUI();

// =====================================================
// DIALOGUE SYSTEM
// =====================================================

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

// =====================================================
// GOD'S FIRST DIALOGUE
// =====================================================

const godDialogue = [
    "Ah, I see you've stumbled upon the tree of knowledge.",
    "This tree contains fruit that you shall never eat, because if you do, you will die.",
    "To help you and stop you from being alone, I have made you a helper from your own body, a woman named Eve."
];

// =====================================================
// EVE NPC
// =====================================================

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
            0.42,
            12,
            8,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2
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
            new THREE.MeshStandardMaterial({
                color: 0x76533b
            })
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

    eve.position.set(
        quest.spawn.x,
        0,
        quest.spawn.z
    );

    eve.visible = true;

    chooseEveTarget();
}

function chooseEveTarget() {
    if (
        !eve ||
        eveQuestIndex < 0 ||
        eveQuestIndex >= eveQuests.length
    ) return;

    const bounds = eveQuests[eveQuestIndex].bounds;

    eveTarget = {
        x: random(bounds.minX, bounds.maxX),
        z: random(bounds.minZ, bounds.maxZ)
    };
}

function updateEve(delta) {
    if (
        !eve ||
        !eve.visible ||
        !eveTarget ||
        dialoguePanel ||
        survivalActive
    ) return;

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

    eve.legs[0].rotation.x =
        Math.sin(eveAnimation) * 0.45;

    eve.legs[1].rotation.x =
        -Math.sin(eveAnimation) * 0.45;

    eve.arms[0].rotation.x =
        -Math.sin(eveAnimation) * 0.3;

    eve.arms[1].rotation.x =
        Math.sin(eveAnimation) * 0.3;

    const bounds = eveQuests[eveQuestIndex].bounds;

    eve.position.x = THREE.MathUtils.clamp(
        eve.position.x,
        bounds.minX,
        bounds.maxX
    );

    eve.position.z = THREE.MathUtils.clamp(
        eve.position.z,
        bounds.minZ,
        bounds.maxZ
    );
}

// =====================================================
// SERPENT NPC
// =====================================================

let serpent = null;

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

        eye.position.set(
            1.35,
            1.02,
            0.65 + side * 0.22
        );

        serpent.add(eye);
    }

    serpent.position.set(3.5, 0, -8);
    serpent.visible = false;

    scene.add(serpent);
}

createSerpent();

// =====================================================
// START EVE QUESTS
// =====================================================

function beginEveQuests() {
    eveQuestStarted = true;
    eveQuestIndex = 0;

    setEveQuestLocation(0);
    updateQuestUI();

    showMessage("A new journey begins. Find Eve!");
}

// =====================================================
// CUTSCENE SYSTEM
// =====================================================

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

// =====================================================
// YEAR CUTSCENE
// =====================================================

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

    skipCutsceneButton.addEventListener(
        "click",
        finishYearCutscene
    );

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

    showMessage(
        "A year has passed. Something is about to change..."
    );
}

// =====================================================
// EXILE CUTSCENE
// =====================================================

function startExileCutscene() {
    endingActive = true;
    exileElapsed = 0;

    eveTarget = null;

    createCutsceneOverlay(
        "THE GARDEN IS LOST",
        "God confronts Adam and Eve. They must now leave the Garden of Eden..."
    );

    skipCutsceneButton.textContent = "CONTINUE";

    skipCutsceneButton.addEventListener(
        "click",
        finishExileCutscene
    );

    questArrow.visible = false;
}

// =====================================================
// MOBILE CONTROLS
// =====================================================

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
        if (joystickActive) {
            updateJoystick(event);
        }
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

    stick.style.transform =
        `translate(${dx}px, ${dy}px)`;
}

// =====================================================
// INTERACT BUTTON
// =====================================================

const interactButton = document.getElementById("interact");

function positionInteractButton() {
    if (!interactButton || !joystick) return;

    const rect = joystick.getBoundingClientRect();

    interactButton.style.left = `${rect.right + 16}px`;
    interactButton.style.right = "auto";

    interactButton.style.top =
        `${rect.top + (rect.height - 76) / 2}px`;

    interactButton.style.bottom = "auto";
}

if (interactButton) {
    Object.assign(interactButton.style, {
        position: "fixed",
        width: "76px",
        height: "76px",
        borderRadius: "50%",
        padding: "0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "3px solid white",
        background: "rgba(181, 138, 66, 0.9)",
        color: "white",
        fontWeight: "bold",
        fontSize: "12px",
        textAlign: "center",
        zIndex: "8",
        pointerEvents: "auto",
        touchAction: "manipulation",
        boxSizing: "border-box"
    });

    positionInteractButton();

    window.addEventListener("resize", positionInteractButton);
}

// =====================================================
// JUMP
// =====================================================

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

function jump() {
    if (
        !started ||
        isJumping ||
        dialoguePanel ||
        yearCutsceneActive ||
        endingActive ||
        endingComplete && !survivalActive
    ) return;

    verticalVelocity = 8;
    isJumping = true;
}

jumpButton.addEventListener("pointerdown", event => {
    event.preventDefault();
    jump();
});

// =====================================================
// CAMERA
// =====================================================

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

    cameraPitch = THREE.MathUtils.clamp(
        cameraPitch,
        -0.05,
        0.65
    );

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

// =====================================================
// KEYBOARD
// =====================================================

const keys = {};

window.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;

    if (event.code === "Space") {
        event.preventDefault();
        jump();
    }
});

window.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// =====================================================
// MOVEMENT AND COLLISION
// =====================================================

function canMoveTo(x, z) {
    if (survivalActive) {
        // CHANGED:
        // The player can now move north through the gate
        // and back into Eden. The desert begins around z=110.
        // The overlapping ground planes keep the transition connected.

        if (x < -145 || x > 145) return false;
        if (z < 95 || z > 575) return false;

        for (const collider of desertColliders) {
            if (
                distance2D(
                    x, z,
                    collider.x,
                    collider.z
                ) < collider.radius + 0.8
            ) {
                return false;
            }
        }

        // Keep Eden trees and rocks solid if the player
        // walks back through the gate into the Garden.

        if (z < 115) {
            for (const collider of treeColliders) {
                if (
                    distance2D(
                        x, z,
                        collider.x,
                        collider.z
                    ) < collider.radius + 0.8
                ) {
                    return false;
                }
            }

            for (const collider of rockColliders) {
                if (
                    distance2D(
                        x, z,
                        collider.x,
                        collider.z
                    ) < collider.radius + 0.6
                ) {
                    return false;
                }
            }
        }

        return true;
    }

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
            distance2D(
                x, z,
                collider.x,
                collider.z
            ) < collider.radius + 0.8
        ) {
            return false;
        }
    }

    for (const collider of rockColliders) {
        if (
            distance2D(
                x, z,
                collider.x,
                collider.z
            ) < collider.radius + 0.6
        ) {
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

// =====================================================
// MOVEMENT INPUT
// =====================================================

function getMovementInput() {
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

    return {
        forward,
        sideways,
        moving: inputLength > 0.08
    };
}

function updatePlayerMovement(delta, animationTime) {
    const input = getMovementInput();

    if (!input.moving) {
        arms.forEach(arm => {
            arm.rotation.x *= 0.8;
        });

        legs.forEach(leg => {
            leg.rotation.x *= 0.8;
        });

        return;
    }

    const speed = 7;

    const moveX = (
        -input.forward * Math.sin(cameraYaw) +
        input.sideways * Math.cos(cameraYaw)
    ) * speed * delta;

    const moveZ = (
        -input.forward * Math.cos(cameraYaw) -
        input.sideways * Math.sin(cameraYaw)
    ) * speed * delta;

    movePlayer(moveX, moveZ);

    if (Math.hypot(moveX, moveZ) > 0.001) {
        player.rotation.y = Math.atan2(moveX, -moveZ);
    }

    arms[0].rotation.x = Math.sin(animationTime * 9) * 0.5;
    arms[1].rotation.x = -Math.sin(animationTime * 9) * 0.5;

    legs[0].rotation.x = Math.sin(animationTime * 9) * 0.6;
    legs[1].rotation.x = -Math.sin(animationTime * 9) * 0.6;
}

// =====================================================
// JUMP UPDATE
// =====================================================

function updateJump(delta) {
    if (!isJumping) return;

    player.position.y += verticalVelocity * delta;

    verticalVelocity -= 20 * delta;

    if (player.position.y <= 0) {
        player.position.y = 0;
        verticalVelocity = 0;
        isJumping = false;
    }
}

// =====================================================
// CAMERA FOLLOW
// =====================================================

function updateCamera() {
    const distance = 9;

    const targetX =
        player.position.x +
        Math.sin(cameraYaw) * distance;

    const targetZ =
        player.position.z +
        Math.cos(cameraYaw) * distance;

    const targetY =
        player.position.y + 5 + cameraPitch * 5;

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

// =====================================================
// AREA NAMES
// =====================================================

let lastArea = "";

function updateAreaName() {
    const x = player.position.x;
    const z = player.position.z;

    let area = "THE GARDEN";

    if (survivalActive) {
        if (z > 175 && z < 220) {
            area = "THE OASIS";
        } else if (z > 300) {
            area = "THE DEEP DESERT";
        } else if (z > 115) {
            area = "THE WILDERNESS";
        } else {
            area = "THE GARDEN GATE";
        }
    } else if (endingComplete && z > 90) {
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

// =====================================================
// AMBIENT SOUND
// =====================================================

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
            window.AudioContext ||
            window.webkitAudioContext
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
        console.warn(
            "Ambient sound could not start:",
            error
        );
    }
}

function updateAmbientSounds() {
    if (!audioContext || !riverGain || !depthsGain) return;

    const x = player.position.x;
    const z = player.position.z;

    const riverDistance = Math.abs(x + 42);

    const riverVolume =
        Math.max(0, 1 - riverDistance / 32) * 0.16;

    const inDepths =
        !survivalActive &&
        z < -55 &&
        Math.abs(x) < 60;

    const depthsVolume = inDepths ? 0.09 : 0;

    riverGain.gain.setTargetAtTime(
        survivalActive ? 0 : riverVolume,
        audioContext.currentTime,
        0.5
    );

    depthsGain.gain.setTargetAtTime(
        depthsVolume,
        audioContext.currentTime,
        0.8
    );
}

// =====================================================
// QUEST INTERACTIONS
// =====================================================

function interactWithEden() {
    if (
        !started ||
        dialoguePanel ||
        yearCutsceneActive ||
        endingActive ||
        endingComplete
    ) return;

    if (questIndex < originalQuests.length) {
        const quest = originalQuests[questIndex];

        const distance = distance2D(
            player.position.x,
            player.position.z,
            quest.x,
            quest.z
        );

        if (distance <= quest.radius) {
            questIndex++;

            updateQuestUI();

            if (questIndex === originalQuests.length) {
                questArrow.visible = false;

                startDialogue(
                    "GOD",
                    godDialogue,
                    beginEveQuests
                );
            } else {
                showMessage("Quest completed!");
            }

        } else {
            showMessage(
                "Explore the area to find your objective."
            );
        }

        return;
    }

    if (eveQuestStarted && !eveQuestComplete) {
        const distance = distance2D(
            player.position.x,
            player.position.z,
            eve.position.x,
            eve.position.z
        );

        if (distance <= 4.5) {
            const quest = eveQuests[eveQuestIndex];

            startDialogue(
                "EVE",
                quest.dialogue,
                () => {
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

                        showMessage(
                            "Eve has moved to a new location!"
                        );
                    }
                }
            );

        } else {
            showMessage(
                "Get closer to Eve to speak to her."
            );
        }

        return;
    }

    if (
        yearCutsceneComplete &&
        !serpentEncounterComplete
    ) {
        const distanceToTree = Math.hypot(
            player.position.x,
            player.position.z + 8
        );

        if (distanceToTree <= 11) {
            serpent.visible = true;

            eve.visible = true;
            eve.position.set(7, 0, -8);
            eveTarget = null;

            const serpentDialogue = [
                "Has God really told you that you must not eat from the trees in the Garden?",
                "You will not surely die. You could become wise by eating the fruit.",
                "The Serpent tries to make God's instruction seem unimportant."
            ];

            const eveTemptationDialogue = [
                "The Serpent has been speaking to me about the tree.",
                "The fruit looks good, and I am beginning to wonder about what the Serpent said.",
                "I know God told us not to eat from this tree, but I am tempted to take some.",
                "I need to make a decision..."
            ];

            startDialogue(
                "THE SERPENT",
                serpentDialogue,
                () => {
                    startDialogue(
                        "EVE",
                        eveTemptationDialogue,
                        () => {
                            serpentEncounterComplete = true;
                            temptationStarted = true;

                            updateQuestUI();

                            showMessage(
                                "Eve is standing by the Forbidden Tree."
                            );
                        }
                    );
                }
            );

        } else {
            showMessage(
                "Follow the golden arrow to the Forbidden Tree."
            );
        }

        return;
    }

    if (temptationStarted && !endingComplete) {
        const distanceToEve = distance2D(
            player.position.x,
            player.position.z,
            eve.position.x,
            eve.position.z
        );

        if (distanceToEve <= 5.5) {
            const eveFallDialogue = [
                "I have eaten the fruit from the tree.",
                "I know God told us not to eat it, but I listened to the Serpent.",
                "Adam, you can take some too..."
            ];

            const adamDialogue = [
                "I have heard what God commanded us.",
                "But I will take the fruit too.",
                "Adam takes the fruit offered by Eve. Both have disobeyed God's instruction."
            ];

            const godConfrontation = [
                "Adam, where are you?",
                "Have you eaten from the tree that I commanded you not to eat from?",
                "Eve gave me the fruit, and I ate it.",
                "Eve, what have you done?",
                "The Serpent deceived me, and I ate.",
                "You have disobeyed my command. You must now leave the Garden of Eden.",
                "The Garden of Eden is closed to Adam and Eve. Their life outside the Garden begins."
            ];

            startDialogue(
                "EVE",
                eveFallDialogue,
                () => {
                    startDialogue(
                        "ADAM",
                        adamDialogue,
                        () => {
                            startDialogue(
                                "GOD",
                                godConfrontation,
                                startExileCutscene
                            );
                        }
                    );
                }
            );

        } else {
            showMessage(
                "Go to Eve beside the Forbidden Tree."
            );
        }
    }
}

// =====================================================
// DESERT MATERIALS
// =====================================================

const sandMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8b477,
    roughness: 1
});

const duneMaterial = new THREE.MeshStandardMaterial({
    color: 0xc9a46b,
    roughness: 1
});

const desertRockMaterial = new THREE.MeshStandardMaterial({
    color: 0x88765e,
    roughness: 1
});

const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x76502e
});

// =====================================================
// CHAPTER 2 STATE
// =====================================================

let survivalHealth = 100;
let survivalHunger = 100;

const survivalResources = {
    wood: 0,
    stone: 0,
    food: 0
};

let survivalQuest = 0;

const survivalBuildings = [];
const survivalAnimals = [];
const survivalPickups = [];

let survivalCamp = null;

const survivalQuests = [
    "Explore the wilderness",
    "Gather 5 wood",
    "Gather 5 stone",
    "Gather 4 food",
    "Build a campfire",
    "Build a shelter",
    "Explore the desert"
];

// =====================================================
// DESERT GROUND
// FIXED: EXTENDED NORTH TO OVERLAP EDEN
// =====================================================

// Eden ground reaches z = 115.
// This desert ground now begins at z = 95.
// The two ground surfaces overlap by 20 units.

const desertGround = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 480),
    sandMaterial
);

desertGround.rotation.x = -Math.PI / 2;
desertGround.position.set(0, -0.1, 335);
desertGround.receiveShadow = true;

scene.add(desertGround);

// =====================================================
// SANDY TRANSITION PATH
// CONNECTS EDEN GATE TO DESERT
// =====================================================

const desertEntrancePath = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 82),
    new THREE.MeshStandardMaterial({
        color: 0xcba46d,
        roughness: 1
    })
);

desertEntrancePath.rotation.x = -Math.PI / 2;
desertEntrancePath.position.set(0, -0.025, 132);
desertEntrancePath.receiveShadow = true;

scene.add(desertEntrancePath);

// Add smaller sandy edges so the entrance blends
// into the desert instead of looking like a narrow strip.

for (const side of [-1, 1]) {
    const pathEdge = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 65),
        new THREE.MeshStandardMaterial({
            color: 0xd1ad78,
            roughness: 1
        })
    );

    pathEdge.rotation.x = -Math.PI / 2;
    pathEdge.position.set(side * 15, -0.035, 142);

    scene.add(pathEdge);
}

// =====================================================
// EDEN GATES
// =====================================================

const gateGroup = new THREE.Group();

const gateMaterial = new THREE.MeshStandardMaterial({
    color: 0x68452b,
    roughness: 0.8
});

const gateGold = new THREE.MeshStandardMaterial({
    color: 0xd8ad55,
    metalness: 0.55,
    roughness: 0.35
});

for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 13, 3),
        gateMaterial
    );

    pillar.position.set(side * 15, 6.5, 112);
    pillar.castShadow = true;

    gateGroup.add(pillar);

    const decoration = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.35, 3.3),
        gateGold
    );

    decoration.position.set(side * 15, 12, 112);

    gateGroup.add(decoration);
}

const gateTop = new THREE.Mesh(
    new THREE.BoxGeometry(32, 2, 3),
    gateMaterial
);

gateTop.position.set(0, 13, 112);

gateGroup.add(gateTop);

const gateBars = new THREE.Group();

for (let x = -12; x <= 12; x += 3) {
    const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 11, 0.55),
        gateGold
    );

    bar.position.set(x, 5.5, 112);

    gateBars.add(bar);
}

gateGroup.add(gateBars);
scene.add(gateGroup);

// =====================================================
// OPEN EDEN GATES
// =====================================================

function openEdenGates() {
    if (!gateBars) return;

    // Remove the bars visually so the entrance is open.
    gateBars.visible = false;

    showMessage("The gates of Eden have opened.");
}

// =====================================================
// DESERT ROCKS
// =====================================================

for (let i = 0; i < 65; i++) {
    const x = random(-130, 130);
    const z = random(150, 500);

    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(
            random(1, 4),
            1
        ),
        desertRockMaterial
    );

    rock.position.set(x, 0.8, z);

    rock.rotation.set(
        Math.random(),
        Math.random(),
        Math.random()
    );

    rock.castShadow = true;

    scene.add(rock);

    desertColliders.push({
        x,
        z,
        radius: 2.5
    });
}

// =====================================================
// DESERT DUNES
// =====================================================

for (let i = 0; i < 28; i++) {
    const dune = new THREE.Mesh(
        new THREE.SphereGeometry(1, 12, 8),
        duneMaterial
    );

    const scale = random(8, 23);

    dune.scale.set(
        scale,
        random(2, 5),
        scale * 1.5
    );

    dune.position.set(
        random(-135, 135),
        -1.5,
        random(150, 500)
    );

    scene.add(dune);
}

// =====================================================
// PALM TREES
// =====================================================

function createPalm(x, z) {
    const palm = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.35,
            0.6,
            7,
            8
        ),
        trunkMaterial
    );

    trunk.position.y = 3.5;
    palm.add(trunk);

    const leafMaterial = new THREE.MeshStandardMaterial({
        color: 0x426b32
    });

    for (let i = 0; i < 7; i++) {
        const leaf = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.18, 5),
            leafMaterial
        );

        leaf.position.y = 7;
        leaf.rotation.y = i * Math.PI / 3.5;
        leaf.rotation.x = -0.2;

        palm.add(leaf);
    }

    palm.position.set(x, 0, z);
    palm.rotation.z = 0.08;

    scene.add(palm);

    desertColliders.push({
        x,
        z,
        radius: 1.8
    });
}

for (let i = 0; i < 22; i++) {
    createPalm(
        random(-120, 120),
        random(160, 490)
    );
}

// =====================================================
// OASIS
// =====================================================

const oasis = new THREE.Group();

const oasisWater = new THREE.Mesh(
    new THREE.CircleGeometry(13, 40),
    new THREE.MeshStandardMaterial({
        color: 0x258fc0,
        roughness: 0.15,
        metalness: 0.2
    })
);

oasisWater.rotation.x = -Math.PI / 2;
oasisWater.position.y = 0.05;

oasis.add(oasisWater);

oasis.position.set(35, 0, 190);

scene.add(oasis);

// =====================================================
// RESOURCE PICKUPS
// =====================================================

function createPickup(type, x, z) {
    const group = new THREE.Group();

    let mesh;

    if (type === "wood") {
        mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.25,
                0.3,
                2,
                7
            ),
            woodMaterial
        );

        mesh.rotation.z = Math.PI / 2;
    }

    if (type === "stone") {
        mesh = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.7, 0),
            desertRockMaterial
        );
    }

    if (type === "food") {
        mesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.45, 10, 8),
            new THREE.MeshStandardMaterial({
                color: 0x9eaa3d
            })
        );
    }

    group.add(mesh);
    group.position.set(x, 0.7, z);

    scene.add(group);

    survivalPickups.push({
        group,
        type,
        collected: false
    });
}

for (let i = 0; i < 35; i++) {
    createPickup(
        "wood",
        random(-115, 115),
        random(145, 445)
    );
}

for (let i = 0; i < 35; i++) {
    createPickup(
        "stone",
        random(-115, 115),
        random(145, 445)
    );
}

for (let i = 0; i < 25; i++) {
    createPickup(
        "food",
        random(-115, 115),
        random(145, 445)
    );
}

// =====================================================
// DESERT ANIMALS
// =====================================================

function createDesertAnimal(type, x, z) {
    const group = new THREE.Group();

    const colours = {
        chicken: 0xe9e1c8,
        cow: 0xeee9dd,
        wolf: 0x77716b,
        lion: 0xc28a43
    };

    const material = new THREE.MeshStandardMaterial({
        color: colours[type]
    });

    const animalBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 12, 9),
        material
    );

    animalBody.position.y = 0.9;
    group.add(animalBody);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 10, 8),
        material
    );

    head.position.set(0, 1.35, -0.55);
    group.add(head);

    const animalLegs = [];

    for (const side of [-1, 1]) {
        for (const front of [-1, 1]) {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.09,
                    0.1,
                    0.6,
                    6
                ),
                material
            );

            leg.position.set(
                side * 0.35,
                0.35,
                front * 0.35
            );

            group.add(leg);
            animalLegs.push(leg);
        }
    }

    group.position.set(x, 0, z);

    scene.add(group);

    survivalAnimals.push({
        group,
        type,
        legs: animalLegs,
        originX: x,
        originZ: z,
        phase: Math.random() * 10,
        speed: type === "wolf" || type === "lion"
            ? 2.5
            : 0.6
    });
}

for (let i = 0; i < 9; i++) {
    createDesertAnimal(
        "chicken",
        random(-50, 50),
        random(160, 360)
    );
}

for (let i = 0; i < 5; i++) {
    createDesertAnimal(
        "cow",
        random(-60, 60),
        random(190, 440)
    );
}

for (let i = 0; i < 4; i++) {
    createDesertAnimal(
        "wolf",
        random(-75, 75),
        random(240, 460)
    );
}

for (let i = 0; i < 3; i++) {
    createDesertAnimal(
        "lion",
        random(-75, 75),
        random(270, 490)
    );
}

// =====================================================
// SURVIVAL HUD
// FIXED: ALWAYS CREATED, BOTTOM-CENTRE, MOBILE FRIENDLY
// =====================================================

let survivalHUD = document.getElementById("survivalHUD");

if (!survivalHUD) {
    survivalHUD = document.createElement("div");
    survivalHUD.id = "survivalHUD";
    document.body.appendChild(survivalHUD);
}

Object.assign(survivalHUD.style, {
    position: "fixed",
    left: "50%",
    bottom: "max(12px, env(safe-area-inset-bottom))",
    top: "auto",
    right: "auto",
    transform: "translateX(-50%)",
    width: "min(290px, calc(100vw - 150px))",
    minWidth: "190px",
    maxWidth: "290px",
    padding: "10px 12px",
    boxSizing: "border-box",
    background: "rgba(25, 22, 16, 0.92)",
    border: "2px solid #e5c16b",
    borderRadius: "12px",
    color: "white",
    fontFamily: "Georgia, serif",
    fontSize: "13px",
    lineHeight: "1.5",
    textAlign: "center",
    zIndex: "1000",
    pointerEvents: "none",
    display: "none"
});

// Create the HUD contents if they do not already exist.

let healthElement = document.getElementById("health");
let hungerElement = document.getElementById("hunger");
let resourceElement = document.getElementById("resources");

if (!healthElement) {
    healthElement = document.createElement("div");
    healthElement.id = "health";
    survivalHUD.appendChild(healthElement);
}

if (!hungerElement) {
    hungerElement = document.createElement("div");
    hungerElement.id = "hunger";
    survivalHUD.appendChild(hungerElement);
}

if (!resourceElement) {
    resourceElement = document.createElement("div");
    resourceElement.id = "resources";
    survivalHUD.appendChild(resourceElement);
}

// =====================================================
// SURVIVAL HUD UPDATE
// =====================================================

function updateSurvivalHUD() {
    if (!survivalHUD) return;

    survivalHUD.style.display =
        survivalActive ? "block" : "none";

    if (healthElement) {
        healthElement.textContent =
            `Health: ${Math.max(0, Math.round(survivalHealth))}`;
    }

    if (hungerElement) {
        hungerElement.textContent =
            `Hunger: ${Math.max(0, Math.round(survivalHunger))}`;
    }

    if (resourceElement) {
        resourceElement.textContent =
            `Wood: ${survivalResources.wood} | Stone: ${survivalResources.stone} | Food: ${survivalResources.food}`;
    }
                     }

// =====================================================
// SURVIVAL QUEST UI
// =====================================================

function updateSurvivalQuest() {
    if (!survivalActive) return;

    if (survivalQuest >= survivalQuests.length) {
        if (questText) {
            questText.textContent = "Life Outside Eden";
        }

        if (questProgress) {
            questProgress.textContent = "SURVIVAL COMPLETE";
        }

        questArrow.visible = false;

        return;
    }

    if (questText) {
        questText.textContent =
            survivalQuests[survivalQuest];
    }

    if (questProgress) {
        questProgress.textContent =
            `SURVIVAL ${survivalQuest + 1} / ${survivalQuests.length}`;
    }
}

function completeSurvivalQuest() {
    survivalQuest++;

    updateSurvivalQuest();

    showMessage("Survival quest completed!");
}

// =====================================================
// SURVIVAL HUD UPDATE
// =====================================================

function updateSurvivalHUD() {
    if (!survivalHUD) return;

    survivalHUD.style.display = survivalActive ? "block" : "none";

    const healthElement = document.getElementById("health");
    const hungerElement = document.getElementById("hunger");
    const resourceElement = document.getElementById("resources");

    if (healthElement) {
        healthElement.textContent =
            `Health: ${Math.max(0, Math.round(survivalHealth))}`;
    }

    if (hungerElement) {
        hungerElement.textContent =
            `Hunger: ${Math.max(0, Math.round(survivalHunger))}`;
    }

    if (resourceElement) {
        resourceElement.textContent =
            `Wood: ${survivalResources.wood} | Stone: ${survivalResources.stone} | Food: ${survivalResources.food}`;
    }
}

// =====================================================
// BUILD CAMPFIRE
// =====================================================

function buildCampfire() {
    if (
        survivalResources.wood < 3 ||
        survivalResources.stone < 2
    ) {
        showMessage("You need 3 wood and 2 stone.");
        return;
    }

    survivalResources.wood -= 3;
    survivalResources.stone -= 2;

    const fire = new THREE.Group();

    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(
            1.2,
            1.2,
            0.3,
            8
        ),
        desertRockMaterial
    );

    base.position.y = 0.2;
    fire.add(base);

    const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 1.8, 8),
        new THREE.MeshBasicMaterial({
            color: 0xff8b24
        })
    );

    flame.position.y = 1.2;
    fire.add(flame);

    fire.position.copy(player.position);
    fire.position.y = 0;

    scene.add(fire);

    survivalBuildings.push(fire);
    survivalCamp = fire;

    completeSurvivalQuest();
    updateSurvivalHUD();

    showMessage("Campfire built!");
}

// =====================================================
// BUILD SHELTER
// =====================================================

function buildShelter() {
    if (
        survivalResources.wood < 6 ||
        survivalResources.stone < 4
    ) {
        showMessage("You need 6 wood and 4 stone.");
        return;
    }

    survivalResources.wood -= 6;
    survivalResources.stone -= 4;

    const shelter = new THREE.Group();

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.5, 6),
        woodMaterial
    );

    roof.position.y = 3.5;
    shelter.add(roof);

    for (const x of [-3, 3]) {
        for (const z of [-2.5, 2.5]) {
            const post = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.2,
                    0.25,
                    3.5,
                    6
                ),
                woodMaterial
            );

            post.position.set(x, 1.75, z);

            shelter.add(post);
        }
    }

    shelter.position.copy(player.position);
    shelter.position.y = 0;

    scene.add(shelter);

    survivalBuildings.push(shelter);

    completeSurvivalQuest();
    updateSurvivalHUD();

    showMessage("Shelter built!");
}

// =====================================================
// RESOURCE INTERACTIONS
// =====================================================

function interactWithSurvival() {
    if (!survivalActive) return;

    for (const pickup of survivalPickups) {
        if (pickup.collected) continue;

        const distance = player.position.distanceTo(
            pickup.group.position
        );

        if (distance < 4) {
            pickup.collected = true;
            pickup.group.visible = false;

            survivalResources[pickup.type]++;

            showMessage(
                `Collected ${pickup.type}!`
            );

            updateSurvivalHUD();

            if (
                survivalQuest === 1 &&
                survivalResources.wood >= 5
            ) {
                completeSurvivalQuest();
            }

            if (
                survivalQuest === 2 &&
                survivalResources.stone >= 5
            ) {
                completeSurvivalQuest();
            }

            if (
                survivalQuest === 3 &&
                survivalResources.food >= 4
            ) {
                completeSurvivalQuest();
            }

            return;
        }
    }

    if (survivalQuest === 4) {
        buildCampfire();
        return;
    }

    if (survivalQuest === 5) {
        buildShelter();
        return;
    }

    if (
        survivalResources.food > 0 &&
        survivalHunger < 100
    ) {
        survivalResources.food--;

        survivalHunger = Math.min(
            100,
            survivalHunger + 25
        );

        updateSurvivalHUD();

        showMessage("You ate some food!");
        return;
    }

    showMessage(
        "Look around for resources or animals."
    );
}

// =====================================================
// GOD'S PROTECTION
// =====================================================

function survivalRevival() {
    survivalHealth = 60;

    survivalHunger = Math.max(
        30,
        survivalHunger
    );

    player.position.set(0, 0, 160);
    player.position.y = 0;

    if (eve) {
        eve.position.set(3, 0, 160);
        eve.visible = true;
    }

    startDialogue(
        "GOD",
        [
            "I am with you.",
            "This time you shall not die till your purpose has been served.",
            "Continue your journey. I am watching over you."
        ],
        () => {
            updateSurvivalHUD();
        }
    );
}

// =====================================================
// DESERT ANIMAL BEHAVIOUR
// =====================================================

function updateDesertAnimals(delta, time) {
    for (const animal of survivalAnimals) {
        const group = animal.group;

        if (
            animal.type === "wolf" ||
            animal.type === "lion"
        ) {
            const dx =
                player.position.x - group.position.x;

            const dz =
                player.position.z - group.position.z;

            const distance = Math.hypot(dx, dz);

            if (distance < 15 && distance > 2) {
                group.position.x +=
                    dx / distance * animal.speed * delta;

                group.position.z +=
                    dz / distance * animal.speed * delta;

                group.rotation.y = Math.atan2(dx, -dz);
            }

            if (distance < 2.5) {
                survivalHealth -= 12 * delta;
            }

        } else {
            group.position.x =
                animal.originX +
                Math.sin(time + animal.phase) * 2;

            group.position.z =
                animal.originZ +
                Math.cos(time + animal.phase) * 2;
        }

        animal.legs.forEach((leg, i) => {
            leg.rotation.x =
                Math.sin(time * 5 + i * Math.PI) * 0.3;
        });
    }
}

// =====================================================
// SURVIVAL UPDATE
// =====================================================

let hungerTimer = 0;

function updateSurvival(delta, time) {
    if (!survivalActive || dialoguePanel) return;

    hungerTimer += delta;

    if (hungerTimer >= 5) {
        hungerTimer = 0;

        survivalHunger = Math.max(
            0,
            survivalHunger - 1
        );
    }

    if (survivalHunger <= 0) {
        survivalHealth -= delta * 2;
    }

    updateDesertAnimals(delta, time);

    if (survivalHealth <= 0) {
        survivalHealth = 0;
        survivalRevival();
    }

    if (
        survivalQuest === 0 &&
        player.position.z > 180
    ) {
        completeSurvivalQuest();
    }

    if (
        survivalQuest === 6 &&
        player.position.z > 350
    ) {
        completeSurvivalQuest();
    }

    // Eve follows Adam.

    if (eve && eve.visible) {
        const dx =
            player.position.x + 3 - eve.position.x;

        const dz =
            player.position.z + 3 - eve.position.z;

        const distance = Math.hypot(dx, dz);

        if (distance > 4) {
            eve.position.x +=
                dx / distance * delta * 3;

            eve.position.z +=
                dz / distance * delta * 3;

            eve.rotation.y = Math.atan2(dx, -dz);

            eveAnimation += delta * 6;

            eve.legs[0].rotation.x =
                Math.sin(eveAnimation) * 0.4;

            eve.legs[1].rotation.x =
                -Math.sin(eveAnimation) * 0.4;
        }
    }

    updateSurvivalHUD();
}

// =====================================================
// ENTER DESERT
// =====================================================

function enterDesert() {
    survivalActive = true;

    // Start just beyond the gate, on the connected sand path.
    player.position.set(0, 0, 130);

    eve.position.set(3, 0, 132);
    eve.visible = true;

    eveTarget = null;

    player.rotation.y = Math.PI;
    eve.rotation.y = Math.PI;

    // Open the entrance once the exile sequence is complete.
    openEdenGates();

    scene.background.set(0xe7b978);
    scene.fog.color.set(0xe7b978);

    scene.fog.near = 90;
    scene.fog.far = 430;

    sunlight.intensity = 2.1;
    sunlight.color.set(0xffd49a);

    if (survivalHUD) {
        survivalHUD.style.display = "block";
    }

    survivalQuest = 0;
    survivalHealth = 100;
    survivalHunger = 100;
    hungerTimer = 0;

    updateSurvivalHUD();
    updateSurvivalQuest();

    questArrow.visible = true;
    questArrow.position.set(0, 0, 190);

    lastArea = "";

    showMessage("Chapter 2: Life Outside Eden");
}

// =====================================================
// FINISH EXILE CUTSCENE
// =====================================================

function finishExileCutscene() {
    if (!endingActive) return;

    endingActive = false;
    endingComplete = true;

    if (cutsceneOverlay) {
        cutsceneOverlay.remove();
        cutsceneOverlay = null;
    }

    // The gate is opened and the player enters the connected desert.
    enterDesert();

    showMessage(
        "Adam and Eve have entered the wilderness."
    );
}

// =====================================================
// INTERACT BUTTON EVENTS
// =====================================================

if (interactButton) {
    interactButton.addEventListener("click", () => {
        if (
            !started ||
            dialoguePanel ||
            yearCutsceneActive ||
            endingActive
        ) return;

        if (survivalActive) {
            interactWithSurvival();
        } else {
            interactWithEden();
        }
    });
}

// =====================================================
// YEAR CUTSCENE ANIMATION
// =====================================================

function updateYearCutscene(delta) {
    cutsceneElapsed += delta;

    const duration = 16;

    const progress = Math.min(
        cutsceneElapsed / duration,
        1
    );

    const dayPhase = progress * Math.PI * 8;

    sunlight.intensity =
        1.1 + (Math.sin(dayPhase) + 1) * 0.7;

    const nightColor = new THREE.Color(0x172b49);
    const dayColor = new THREE.Color(0x9cc9df);

    const skyBlend =
        (Math.sin(dayPhase - Math.PI / 2) + 1) / 2;

    scene.background.copy(nightColor).lerp(
        dayColor,
        skyBlend
    );

    scene.fog.color.copy(nightColor).lerp(
        dayColor,
        skyBlend
    );

    const orbit = cutsceneElapsed * 0.65;

    player.position.x = Math.cos(orbit) * 12;
    player.position.z = 12 + Math.sin(orbit) * 9;

    eve.position.x =
        Math.cos(orbit + Math.PI) * 12;

    eve.position.z =
        12 + Math.sin(orbit + Math.PI) * 9;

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
        cutsceneCaption.textContent =
            captions[captionIndex];
    }

    if (progress >= 1) {
        finishYearCutscene();
    }
}

// =====================================================
// EXILE ANIMATION
// =====================================================

function updateExileCutscene(delta) {
    exileElapsed += delta;

    const duration = 8;

    const progress = Math.min(
        exileElapsed / duration,
        1
    );

    const destinationZ = 101;

    player.position.z = THREE.MathUtils.lerp(
        -8,
        destinationZ,
        progress
    );

    eve.position.z = THREE.MathUtils.lerp(
        -8,
        destinationZ,
        progress
    );

    player.position.x = 0;

    eve.position.x = THREE.MathUtils.lerp(
        7,
        3,
        progress
    );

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

// =====================================================
// START GAME
// =====================================================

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

    showMessage(
        "Welcome to the Garden of Eden!"
    );
}

// =====================================================
// FIXED MOBILE START BUTTON
// =====================================================

const startScreenElement = document.getElementById("startScreen");
const startGameButton = document.getElementById("startButton");

if (startScreenElement && startGameButton) {

    startScreenElement.style.display = "flex";
    startScreenElement.style.position = "fixed";
    startScreenElement.style.inset = "0";
    startScreenElement.style.zIndex = "9999";
    startScreenElement.style.pointerEvents = "auto";

    startGameButton.style.position = "relative";
    startGameButton.style.zIndex = "10000";
    startGameButton.style.pointerEvents = "auto";
    startGameButton.style.touchAction = "manipulation";
    startGameButton.style.cursor = "pointer";

    startGameButton.addEventListener("pointerup", (event) => {
        event.preventDefault();
        event.stopPropagation();
        startGame();
    });

} else {
    console.error("Start screen or start button could not be found.");
}

// =====================================================
// MAIN ANIMATION LOOP
// ONE LOOP FOR BOTH CHAPTERS
// =====================================================

const clock = new THREE.Clock();

let animationTime = 0;

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(
        clock.getDelta(),
        0.05
    );

    animationTime += delta;

    // ---------------------------------------------
    // WATER ANIMATION
    // ---------------------------------------------

    waterLines.forEach(line => {
        line.position.z += line.userData.speed * delta;

        if (line.position.z > 110) {
            line.position.z = -110;
        }
    });

    // ---------------------------------------------
    // FLOWERS
    // ---------------------------------------------

    flowers.forEach((flower, i) => {
        flower.rotation.z =
            Math.sin(animationTime * 1.5 + i) * 0.07;
    });

    // ---------------------------------------------
    // EDEN ANIMALS
    // ---------------------------------------------

    animals.forEach(animal => {
        const group = animal.group;

        group.position.x =
            animal.originX +
            Math.sin(
                animationTime * animal.speed +
                animal.phase
            ) * 1.5;

        group.position.z =
            animal.originZ +
            Math.cos(
                animationTime * animal.speed +
                animal.phase
            ) * 1.5;

        animal.legs.forEach((leg, i) => {
            leg.rotation.x = Math.sin(
                animationTime * 5 + i * Math.PI
            ) * 0.35;
        });
    });

    // ---------------------------------------------
    // SERPENT ANIMATION
    // ---------------------------------------------

    if (serpent && serpent.visible) {
        serpent.position.y =
            Math.sin(animationTime * 2) * 0.08;

        serpent.rotation.y =
            Math.sin(animationTime * 0.8) * 0.08;
    }

    // ---------------------------------------------
    // PLAYER AND QUEST SYSTEMS
    // ---------------------------------------------

    if (started) {

        if (yearCutsceneActive) {
            updateYearCutscene(delta);

        } else if (endingActive) {
            updateExileCutscene(delta);

        } else if (!dialoguePanel) {

            if (!endingComplete || survivalActive) {
                updatePlayerMovement(
                    delta,
                    animationTime
                );

                updateJump(delta);
            }

            if (!survivalActive) {
                updateEve(delta);
            }

            // -------------------------------------
            // EDEN OBJECTIVES
            // -------------------------------------

            if (!survivalActive && !endingComplete) {

                let objectiveX = null;
                let objectiveZ = null;

                if (questIndex < originalQuests.length) {
                    const quest =
                        originalQuests[questIndex];

                    questArrow.visible = true;

                    questArrow.position.set(
                        quest.x,
                        0,
                        quest.z
                    );

                    objectiveX = quest.x;
                    objectiveZ = quest.z;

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

                    objectiveX = eve.position.x;
                    objectiveZ = eve.position.z;

                } else if (
                    yearCutsceneComplete &&
                    !serpentEncounterComplete
                ) {
                    questArrow.visible = true;

                    questArrow.position.set(
                        0,
                        0,
                        -8
                    );

                    objectiveX = 0;
                    objectiveZ = -8;

                } else if (
                    temptationStarted &&
                    !endingComplete
                ) {
                    questArrow.visible = true;

                    questArrow.position.set(
                        eve.position.x,
                        0,
                        eve.position.z
                    );

                    objectiveX = eve.position.x;
                    objectiveZ = eve.position.z;

                } else {
                    questArrow.visible = false;
                }

                questArrow.position.y =
                    0.3 + Math.sin(animationTime * 3) * 0.2;

                if (
                    objectiveX !== null &&
                    objectiveZ !== null
                ) {
                    pointPlayerArrowAt(
                        objectiveX,
                        objectiveZ
                    );

                    playerObjectiveArrow.position.y =
                        3.5 +
                        Math.sin(animationTime * 3) * 0.12;

                } else {
                    playerObjectiveArrow.visible = false;
                }
            }

            // -------------------------------------
            // CHAPTER 2 SURVIVAL
            // -------------------------------------

            if (survivalActive) {
                updateSurvival(delta, animationTime);

                let objective = null;

                if (survivalQuest === 0) {
                    objective = {
                        x: 0,
                        z: 190
                    };
                }

                if (
                    survivalQuest >= 1 &&
                    survivalQuest <= 3
                ) {
                    const resourceTypes = [
                        "wood",
                        "stone",
                        "food"
                    ];

                    const requiredType =
                        resourceTypes[survivalQuest - 1];

                    let nearestPickup = null;
                    let nearestDistance = Infinity;

                    for (const pickup of survivalPickups) {
                        if (
                            pickup.collected ||
                            pickup.type !== requiredType
                        ) {
                            continue;
                        }

                        const distance = distance2D(
                            pickup.group.position.x,
                            pickup.group.position.z,
                            player.position.x,
                            player.position.z
                        );

                        if (distance < nearestDistance) {
                            nearestDistance = distance;
                            nearestPickup = pickup.group.position;
                        }
                    }

                    if (nearestPickup) {
                        objective = {
                            x: nearestPickup.x,
                            z: nearestPickup.z
                        };
                    }
                }

                if (survivalQuest === 4) {
                    objective = {
                        x: player.position.x,
                        z: player.position.z
                    };
                }

                if (survivalQuest === 5) {
                    objective = {
                        x: player.position.x,
                        z: player.position.z
                    };
                }

                if (survivalQuest === 6) {
                    objective = {
                        x: 0,
                        z: 350
                    };
                }

                if (
                    objective &&
                    survivalQuest < survivalQuests.length
                ) {
                    questArrow.visible = true;

                    questArrow.position.set(
                        objective.x,
                        0.3 +
                        Math.sin(animationTime * 3) * 0.2,
                        objective.z
                    );

                    questArrow.rotation.y = 0;

                    pointPlayerArrowAt(
                        objective.x,
                        objective.z
                    );

                    playerObjectiveArrow.position.y =
                        3.5 +
                        Math.sin(animationTime * 3) * 0.12;

                } else {
                    questArrow.visible = false;
                    playerObjectiveArrow.visible = false;
                }
            }

            // -------------------------------------
            // WORLD UPDATES
            // -------------------------------------

            updateAreaName();
            updateAmbientSounds();
        }
    }

    updateCamera();

    renderer.render(scene, camera);
}

animate();

// =====================================================
// RESIZE
// =====================================================

window.addEventListener("resize", () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.7)
    );

    positionInteractButton();
});

// =====================================================
// BIBLE ADVENTURE: GENESIS
// CHAPTER 3 - CAIN, ABEL AND SETH
// PART 1 OF 4: STORY FOUNDATION
// =====================================================

// -----------------------------------------------------
// STORY STATE
// -----------------------------------------------------

let familyStoryStarted = false;
let familyStoryStage = 0;
let familyStoryCutsceneActive = false;
let familyStoryCutsceneTime = 0;
let familyStoryFinaleShown = false;

let cain = null;
let abel = null;
let seth = null;

let storyClue = null;
let storyFade = null;
let storyFadeBusy = false;

let familyStoryCaption = null;
let familyStoryTitle = null;
let familyStoryContinue = null;

// -----------------------------------------------------
// STORY COLOURS
// -----------------------------------------------------

const storySkinMaterial = new THREE.MeshStandardMaterial({
    color: 0xb87950,
    roughness: 0.9
});

const cainRobeMaterial = new THREE.MeshStandardMaterial({
    color: 0x987044,
    roughness: 1
});

const abelRobeMaterial = new THREE.MeshStandardMaterial({
    color: 0xb8c4a1,
    roughness: 1
});

const sethRobeMaterial = new THREE.MeshStandardMaterial({
    color: 0x718da8,
    roughness: 1
});

const storyHairMaterial = new THREE.MeshStandardMaterial({
    color: 0x49301f,
    roughness: 1
});

// -----------------------------------------------------
// CREATE STORY CHARACTER
// -----------------------------------------------------

function createStoryCharacter(name, robeMaterial) {
    const character = new THREE.Group();

    const bodyMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.5, 1.05, 4, 8),
        robeMaterial
    );

    bodyMesh.position.y = 1.3;
    bodyMesh.castShadow = true;
    character.add(bodyMesh);

    const headMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 12, 10),
        storySkinMaterial
    );

    headMesh.position.y = 2.3;
    headMesh.castShadow = true;
    character.add(headMesh);

    const hairMesh = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.43,
            12,
            8,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2
        ),
        storyHairMaterial
    );

    hairMesh.position.y = 2.52;
    character.add(hairMesh);

    character.userData.characterName = name;
    character.userData.walkTime = Math.random() * 5;

    character.userData.arms = [];
    character.userData.legs = [];

    for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.13, 0.65, 3, 6),
            robeMaterial
        );

        arm.position.set(side * 0.58, 1.45, 0);
        character.add(arm);

        character.userData.arms.push(arm);

        const leg = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.15, 0.55, 3, 6),
            new THREE.MeshStandardMaterial({
                color: 0x76533b
            })
        );

        leg.position.set(side * 0.2, 0.4, 0);
        character.add(leg);

        character.userData.legs.push(leg);
    }

    character.visible = false;

    scene.add(character);

    return character;
}

// -----------------------------------------------------
// CREATE CAIN AND ABEL
// -----------------------------------------------------

function createCainAndAbel() {
    if (!cain) {
        cain = createStoryCharacter(
            "Cain",
            cainRobeMaterial
        );
    }

    if (!abel) {
        abel = createStoryCharacter(
            "Abel",
            abelRobeMaterial
        );
    }

    cain.position.set(40, 0, 190);
    abel.position.set(31, 0, 190);

    cain.rotation.y = Math.PI;
    abel.rotation.y = Math.PI;

    cain.visible = false;
    abel.visible = false;
}

// -----------------------------------------------------
// CREATE SETH
// -----------------------------------------------------

function createSeth() {
    if (seth) return;

    seth = createStoryCharacter(
        "Seth",
        sethRobeMaterial
    );

    seth.position.set(5, 0, 155);
    seth.visible = false;
}

// -----------------------------------------------------
// CREATE A SHEPHERD'S STAFF
// -----------------------------------------------------

function createAbelClue() {
    if (storyClue) return;

    storyClue = new THREE.Group();

    const staffMaterial = new THREE.MeshStandardMaterial({
        color: 0x68452b
    });

    const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.09,
            0.12,
            2.4,
            8
        ),
        staffMaterial
    );

    staff.position.y = 1.2;
    staff.rotation.z = -0.12;

    storyClue.add(staff);

    const curvedTop = new THREE.Mesh(
        new THREE.TorusGeometry(
            0.28,
            0.09,
            8,
            16,
            Math.PI
        ),
        staffMaterial
    );

    curvedTop.position.set(0, 2.25, 0);
    curvedTop.rotation.z = Math.PI;

    storyClue.add(curvedTop);

    storyClue.position.set(29, 0, 187);
    storyClue.visible = false;

    scene.add(storyClue);
}

// -----------------------------------------------------
// INITIALISE STORY CHARACTERS
// -----------------------------------------------------

createCainAndAbel();
createSeth();
createAbelClue();

// -----------------------------------------------------
// FADE OVERLAY
// -----------------------------------------------------

function createStoryFade() {
    if (storyFade) return;

    storyFade = document.createElement("div");

    Object.assign(storyFade.style, {
        position: "fixed",
        inset: "0",
        background: "#000",
        opacity: "0",
        pointerEvents: "none",
        zIndex: "20000",
        transition: "opacity 1s ease",
        display: "block"
    });

    document.body.appendChild(storyFade);
}

createStoryFade();

// -----------------------------------------------------
// FADE TO BLACK
// -----------------------------------------------------

function fadeStoryToBlack() {
    return new Promise(resolve => {
        if (!storyFade) createStoryFade();

        storyFadeBusy = true;

        storyFade.style.transition = "none";
        storyFade.style.opacity = "0";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                storyFade.style.transition =
                    "opacity 1s ease";

                storyFade.style.opacity = "1";

                setTimeout(() => {
                    resolve();
                }, 1050);
            });
        });
    });
}

// -----------------------------------------------------
// FADE BACK INTO THE WORLD
// -----------------------------------------------------

function fadeStoryFromBlack() {
    return new Promise(resolve => {
        if (!storyFade) createStoryFade();

        storyFade.style.transition = "none";
        storyFade.style.opacity = "1";

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                storyFade.style.transition =
                    "opacity 1s ease";

                storyFade.style.opacity = "0";

                setTimeout(() => {
                    storyFadeBusy = false;
                    resolve();
                }, 1050);
            });
        });
    });
}

// -----------------------------------------------------
// STORY CUTSCENE OVERLAY
// -----------------------------------------------------

function createFamilyStoryOverlay(title, caption) {
    if (cutsceneOverlay) {
        cutsceneOverlay.remove();
        cutsceneOverlay = null;
    }

    createCutsceneOverlay(title, caption);

    familyStoryTitle =
        cutsceneOverlay.querySelector("h1");

    familyStoryCaption = cutsceneCaption;

    if (skipCutsceneButton) {
        skipCutsceneButton.textContent = "CONTINUE";
    }

    familyStoryContinue = skipCutsceneButton;

    return cutsceneOverlay;
}

// -----------------------------------------------------
// REMOVE STORY CUTSCENE
// -----------------------------------------------------

function removeFamilyStoryOverlay() {
    if (cutsceneOverlay) {
        cutsceneOverlay.remove();
        cutsceneOverlay = null;
    }

    familyStoryTitle = null;
    familyStoryCaption = null;
    familyStoryContinue = null;
}

// -----------------------------------------------------
// STORY CHARACTER WALK ANIMATION
// -----------------------------------------------------

function animateStoryCharacter(character, delta, speed = 5) {
    if (!character || !character.visible) return;

    character.userData.walkTime += delta * speed;

    const movement = Math.sin(
        character.userData.walkTime
    );

    const legs = character.userData.legs;
    const arms = character.userData.arms;

    legs[0].rotation.x = movement * 0.45;
    legs[1].rotation.x = -movement * 0.45;

    arms[0].rotation.x = -movement * 0.3;
    arms[1].rotation.x = movement * 0.3;
}

// -----------------------------------------------------
// STORY QUEST TEXT
// -----------------------------------------------------

function setFamilyStoryQuest(name, progress) {
    if (questText) {
        questText.textContent = name;
    }

    if (questProgress) {
        questProgress.textContent = progress;
    }

    if (survivalHUD) {
        survivalHUD.style.display = "none";
    }
}

// -----------------------------------------------------
// START THE NEXT CHAPTER
// -----------------------------------------------------

function beginFamilyStory() {
    if (
        familyStoryStarted ||
        !survivalActive ||
        survivalQuest < survivalQuests.length
    ) return;

    familyStoryStarted = true;
    familyStoryStage = 0;

    familyStoryCutsceneActive = true;
    familyStoryCutsceneTime = 0;

    playerObjectiveArrow.visible = false;
    questArrow.visible = false;

    if (eve) {
        eve.visible = true;
        eveTarget = null;
    }

    setFamilyStoryQuest(
        "A New Generation",
        "CHAPTER 3"
    );

    showMessage(
        "Many years have passed since Adam and Eve left Eden..."
    );

    createFamilyStoryOverlay(
        "A NEW GENERATION",
        "Years pass in the wilderness. Adam and Eve raise a family, and their sons grow into men."
    );

    if (familyStoryContinue) {
        familyStoryContinue.addEventListener(
            "click",
            finishFamilyIntroduction
        );
    }
}

/// =====================================================
// PART 2: CAIN AND ABEL
// =====================================================

// -----------------------------------------------------
// FINISH FAMILY INTRODUCTION
// -----------------------------------------------------

function finishFamilyIntroduction() {
    if (!familyStoryStarted) return;

    familyStoryCutsceneActive = false;

    removeFamilyStoryOverlay();

    cain.visible = true;
    abel.visible = true;

    cain.position.set(40, 0, 190);
    abel.position.set(31, 0, 190);

    cain.rotation.y = Math.PI;
    abel.rotation.y = Math.PI;

    storyClue.visible = false;

    player.position.set(35, 0, 205);
    player.rotation.y = Math.PI;

    familyStoryStage = 1;

    setFamilyStoryQuest(
        "Speak to Cain at the oasis",
        "CHAPTER 3 - 1 / 6"
    );

    showMessage(
        "Meet Cain and Abel, the sons of Adam and Eve."
    );
}

// -----------------------------------------------------
// CAIN'S FIRST DIALOGUE
// -----------------------------------------------------

const cainIntroductionDialogue = [
    "Greetings. My name is Cain. I am Adam and Eve's eldest son.",
    "I work the land and grow crops to provide food for my family.",
    "My brother Abel is a shepherd. He spends his days looking after the flocks.",
    "We both bring offerings to God, but things have become difficult between us.",
    "I would rather not talk about it. You should speak to my brother."
];

// -----------------------------------------------------
// ABEL'S DIALOGUE
// -----------------------------------------------------

const abelIntroductionDialogue = [
    "Hello. I am Abel, Cain's younger brother.",
    "I look after the sheep and make sure they have what they need.",
    "I am grateful for the life God has given us.",
    "Cain and I both bring offerings to God.",
    "I hope my brother and I can always live in peace."
];

// -----------------------------------------------------
// FIND THE NEAREST STORY CHARACTER
// -----------------------------------------------------

function getStoryCharacterDistance(character) {
    if (!character || !character.visible) {
        return Infinity;
    }

    return distance2D(
        player.position.x,
        player.position.z,
        character.position.x,
        character.position.z
    );
}

// -----------------------------------------------------
// SPEAK TO CAIN
// -----------------------------------------------------

function speakToCain() {
    startDialogue(
        "CAIN",
        cainIntroductionDialogue,
        () => {
            familyStoryStage = 2;

            setFamilyStoryQuest(
                "Speak to Abel",
                "CHAPTER 3 - 2 / 6"
            );

            showMessage(
                "Cain seems troubled. Go and speak to Abel."
            );
        }
    );
}

// -----------------------------------------------------
// SPEAK TO ABEL
// -----------------------------------------------------

function speakToAbel() {
    startDialogue(
        "ABEL",
        abelIntroductionDialogue,
        () => {
            familyStoryStage = 3;

            setFamilyStoryQuest(
                "Investigate the oasis",
                "CHAPTER 3 - 3 / 6"
            );

            showMessage(
                "Something has happened. Investigate the area."
            );

            // Abel is no longer available as an NPC.
            // His scene is presented respectfully.
            abel.visible = false;

            storyClue.visible = true;
        }
    );
}

// -----------------------------------------------------
// ABEL'S DISCOVERY SCENE
// -----------------------------------------------------

function discoverAbel() {
    if (familyStoryStage !== 3) return;

    familyStoryStage = 4;

    storyClue.visible = false;

    fadeStoryToBlack().then(async () => {
        player.position.set(31, 0, 190);

        if (cain) {
            cain.position.set(40, 0, 190);
        }

        createFamilyStoryOverlay(
            "A TRAGIC DISCOVERY",
            "You discover that Abel is no longer among the living. The peaceful oasis has become a place of sorrow."
        );

        familyStoryCutsceneActive = true;

        if (familyStoryContinue) {
            familyStoryContinue.addEventListener(
                "click",
                finishAbelDiscovery
            );
        }

        await fadeStoryFromBlack();
    });
}

// -----------------------------------------------------
// FINISH ABEL'S DISCOVERY
// -----------------------------------------------------

function finishAbelDiscovery() {
    if (familyStoryStage !== 4) return;

    familyStoryCutsceneActive = false;

    removeFamilyStoryOverlay();

    familyStoryStage = 5;

    setFamilyStoryQuest(
        "Confront Cain",
        "CHAPTER 3 - 4 / 6"
    );

    showMessage(
        "Find Cain. He may know what happened."
    );

    if (cain) {
        cain.visible = true;
        cain.position.set(40, 0, 190);
    }
}

// -----------------------------------------------------
// CAIN'S SECOND DIALOGUE
// -----------------------------------------------------

const cainConfrontationDialogue = [
    "Why have you come back?",
    "You want to know what happened to Abel?",
    "I was angry with my brother. I allowed that anger to control me.",
    "I have done something terrible, and I cannot undo it.",
    "I do not know what will happen to me now."
];

// -----------------------------------------------------
// GOD CONFRONTS CAIN
// -----------------------------------------------------

const godCainDialogue = [
    "Cain, where is your brother Abel?",
    "What have you done?",
    "Your brother's blood cries out to Me from the ground.",
    "You will no longer be able to work the land as you once did.",
    "You will become a wanderer, travelling from place to place.",
    "You must face the consequences of what you have done."
];

// -----------------------------------------------------
// START CAIN CONFRONTATION
// -----------------------------------------------------

function confrontCain() {
    startDialogue(
        "CAIN",
        cainConfrontationDialogue,
        () => {
            startDialogue(
                "GOD",
                godCainDialogue,
                startCainExileCutscene
            );
        }
    );
}

// -----------------------------------------------------
// CAIN EXILE CUTSCENE
// -----------------------------------------------------

function startCainExileCutscene() {
    familyStoryStage = 6;

    familyStoryCutsceneActive = true;
    familyStoryCutsceneTime = 0;

    questArrow.visible = false;
    playerObjectiveArrow.visible = false;

    createFamilyStoryOverlay(
        "CAIN IS SENT AWAY",
        "Cain must leave his home and become a wanderer in the land."
    );

    if (familyStoryContinue) {
        familyStoryContinue.addEventListener(
            "click",
            finishCainExileCutscene
        );
    }
}

// -----------------------------------------------------
// FINISH CAIN EXILE
// -----------------------------------------------------

function finishCainExileCutscene() {
    if (familyStoryStage !== 6) return;

    familyStoryCutsceneActive = false;

    removeFamilyStoryOverlay();

    fadeStoryToBlack().then(async () => {
        if (cain) {
            cain.visible = true;
            cain.position.set(-35, 0, 270);
            cain.rotation.y = Math.PI;
        }

        player.position.set(35, 0, 205);

        familyStoryStage = 7;

        createFamilyStoryOverlay(
            "A FAMILY REMEMBERS",
            "Adam and Eve grieve for Abel. In time, God gives them another son."
        );

        familyStoryCutsceneActive = true;

        if (familyStoryContinue) {
            familyStoryContinue.addEventListener(
                "click",
                startSethCutscene
            );
        }

        await fadeStoryFromBlack();
    });
}

// =====================================================
// PART 3: SETH AND THE ENDING
// =====================================================

// -----------------------------------------------------
// SETH CUTSCENE
// -----------------------------------------------------

function startSethCutscene() {
    if (familyStoryStage !== 7) return;

    removeFamilyStoryOverlay();

    familyStoryCutsceneActive = true;
    familyStoryCutsceneTime = 0;

    if (cain) {
        cain.visible = false;
    }

    if (seth) {
        seth.visible = true;
        seth.position.set(5, 0, 155);
        seth.scale.setScalar(0.25);
    }

    createFamilyStoryOverlay(
        "THE BIRTH OF SETH",
        "Adam and Eve have another son, whom they name Seth. He is born after the loss of Abel."
    );

    if (familyStoryContinue) {
        familyStoryContinue.addEventListener(
            "click",
            finishSethCutscene
        );
    }
}

// -----------------------------------------------------
// FINISH SETH CUTSCENE
// -----------------------------------------------------

function finishSethCutscene() {
    if (familyStoryStage !== 7) return;

    familyStoryCutsceneActive = false;

    removeFamilyStoryOverlay();

    fadeStoryToBlack().then(async () => {
        createFamilyStoryOverlay(
            "A NEW GENERATION GROWS",
            "Seth grows into a man and begins a new chapter in Adam and Eve's family."
        );

        if (seth) {
            seth.visible = true;
            seth.scale.setScalar(1);
            seth.position.set(5, 0, 155);
        }

        if (eve) {
            eve.visible = true;
            eve.position.set(-3, 0, 155);
        }

        player.position.set(0, 0, 165);

        if (familyStoryContinue) {
            familyStoryContinue.addEventListener(
                "click",
                finishFamilyStory
            );
        }

        await fadeStoryFromBlack();
    });
}

// -----------------------------------------------------
// FINAL STORY SCREEN
// -----------------------------------------------------

function finishFamilyStory() {
    if (familyStoryFinaleShown) return;

    familyStoryFinaleShown = true;
    familyStoryCutsceneActive = false;

    removeFamilyStoryOverlay();

    fadeStoryToBlack().then(async () => {
        if (seth) {
            seth.visible = true;
            seth.scale.setScalar(1);
        }

        createFamilyStoryOverlay(
            "THE STORY CONTINUES",
            "The family of Adam and Eve continues through Seth. A new generation begins, and the story of humanity carries on."
        );

        if (familyStoryContinue) {
            familyStoryContinue.textContent = "FINISH";
            familyStoryContinue.addEventListener(
                "click",
                showFamilyFinalMenu
            );
        }

        await fadeStoryFromBlack();
    });
}

// -----------------------------------------------------
// FINAL MENU
// -----------------------------------------------------

function showFamilyFinalMenu() {
    removeFamilyStoryOverlay();

    if (storyFade) {
        storyFade.style.opacity = "0";
    }

    familyStoryCutsceneActive = false;

    if (survivalHUD) {
        survivalHUD.style.display = "none";
    }

    if (gameUI) {
        gameUI.style.display = "none";
    }

    if (questArrow) {
        questArrow.visible = false;
    }

    if (playerObjectiveArrow) {
        playerObjectiveArrow.visible = false;
    }

    const finalMenu = document.createElement("div");

    Object.assign(finalMenu.style, {
        position: "fixed",
        inset: "0",
        zIndex: "21000",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "25px",
        boxSizing: "border-box",
        background: "linear-gradient(145deg, #182d28, #293b2d 55%, #59452b)",
        color: "white",
        textAlign: "center",
        fontFamily: "Georgia, serif"
    });

    const heading = document.createElement("h1");

    heading.textContent = "BIBLE ADVENTURE";
    heading.style.color = "#f5d27a";
    heading.style.fontSize = "clamp(28px, 7vw, 48px)";
    heading.style.textShadow = "0 3px 12px #000";
    heading.style.marginBottom = "5px";

    const subtitle = document.createElement("h2");

    subtitle.textContent = "GENESIS";
    subtitle.style.letterSpacing = "8px";
    subtitle.style.fontSize = "20px";
    subtitle.style.color = "#e5c16b";

    const description = document.createElement("p");

    description.textContent =
        "You have completed the story of Eden, exile and the first family.";

    Object.assign(description.style, {
        maxWidth: "420px",
        lineHeight: "1.7",
        fontSize: "16px",
        margin: "18px 0 30px"
    });

    function makeFinalButton(label, colour) {
        const button = document.createElement("button");

        button.textContent = label;

        Object.assign(button.style, {
            width: "min(280px, 85vw)",
            padding: "16px",
            margin: "9px",
            borderRadius: "10px",
            border: "2px solid #f5d27a",
            background: colour,
            color: "white",
            fontSize: "16px",
            fontWeight: "bold",
            fontFamily: "Georgia, serif",
            cursor: "pointer",
            touchAction: "manipulation"
        });

        return button;
    }

    const restartButton = makeFinalButton(
        "RESTART GAME",
        "#a97728"
    );

    const menuButton = makeFinalButton(
        "MAIN MENU",
        "#416b4b"
    );

    restartButton.addEventListener("click", () => {
        window.location.reload();
    });

    menuButton.addEventListener("click", () => {
        // Reloading returns the game to its original title screen.
        window.location.reload();
    });

    finalMenu.appendChild(heading);
    finalMenu.appendChild(subtitle);
    finalMenu.appendChild(description);
    finalMenu.appendChild(restartButton);
    finalMenu.appendChild(menuButton);

    document.body.appendChild(finalMenu);
}

// -----------------------------------------------------
// STORY QUEST ARROW TARGETS
// -----------------------------------------------------

function getFamilyStoryTarget() {
    if (!familyStoryStarted) return null;

    if (familyStoryStage === 1) {
        return cain
            ? { x: cain.position.x, z: cain.position.z }
            : null;
    }

    if (familyStoryStage === 2) {
        return abel
            ? { x: abel.position.x, z: abel.position.z }
            : null;
    }

    if (familyStoryStage === 3) {
        return { x: 29, z: 187 };
    }

    if (familyStoryStage === 5) {
        return cain
            ? { x: cain.position.x, z: cain.position.z }
            : null;
    }

    return null;
}

// -----------------------------------------------------
// STORY QUEST LABELS
// -----------------------------------------------------

function updateFamilyStoryQuest() {
    if (!familyStoryStarted) return;

    const labels = {
        1: "Speak to Cain at the oasis",
        2: "Speak to Abel",
        3: "Investigate the oasis",
        4: "Discover what happened",
        5: "Confront Cain",
        6: "Cain is sent away",
        7: "Discover the story of Seth"
    };

    const progress = {
        1: "CHAPTER 3 - 1 / 6",
        2: "CHAPTER 3 - 2 / 6",
        3: "CHAPTER 3 - 3 / 6",
        4: "CHAPTER 3 - 3 / 6",
        5: "CHAPTER 3 - 4 / 6",
        6: "CHAPTER 3 - 5 / 6",
        7: "CHAPTER 3 - 6 / 6"
    };

    if (labels[familyStoryStage]) {
        setFamilyStoryQuest(
            labels[familyStoryStage],
            progress[familyStoryStage]
        );
    }
}

// =====================================================
// PART 4: INTEGRATION WITH THE EXISTING GAME
// =====================================================

// -----------------------------------------------------
// PRESERVE ORIGINAL FUNCTIONS
// -----------------------------------------------------

const originalUpdateSurvival = updateSurvival;
const originalInteractWithSurvival = interactWithSurvival;
const originalUpdatePlayerMovement = updatePlayerMovement;
const originalUpdateJump = updateJump;

// -----------------------------------------------------
// STORY MOVEMENT CONTROL
// -----------------------------------------------------

updatePlayerMovement = function(delta, animationTime) {
    if (familyStoryCutsceneActive) return;

    originalUpdatePlayerMovement(delta, animationTime);
};

updateJump = function(delta) {
    if (familyStoryCutsceneActive) return;

    originalUpdateJump(delta);
};

// -----------------------------------------------------
// CONNECT STORY TO SURVIVAL PROGRESSION
// -----------------------------------------------------

updateSurvival = function(delta, time) {

    // Stop survival draining while story cutscenes play.
    if (familyStoryCutsceneActive) return;

    // Once the new chapter begins, survival is complete.
    if (familyStoryStarted) {
        animateStoryCharacter(cain, delta, 3);
        animateStoryCharacter(abel, delta, 3);
        animateStoryCharacter(seth, delta, 3);

        updateFamilyStoryQuest();

        return;
    }

    // Run the original survival system.
    originalUpdateSurvival(delta, time);

    // Begin the next chapter after the final survival quest.
    if (
        survivalActive &&
        survivalQuest >= survivalQuests.length &&
        !familyStoryStarted
    ) {
        beginFamilyStory();
    }
};

// -----------------------------------------------------
// STORY INTERACTION HANDLER
// -----------------------------------------------------

function handleFamilyStoryInteraction() {

    if (!familyStoryStarted) return;

    if (familyStoryCutsceneActive) return;

    const cainDistance =
        getStoryCharacterDistance(cain);

    const abelDistance =
        getStoryCharacterDistance(abel);

    // STAGE 1: SPEAK TO CAIN

    if (familyStoryStage === 1) {

        if (cainDistance <= 5) {
            speakToCain();
        } else {
            showMessage("Find Cain at the oasis.");
        }

        return;
    }

    // STAGE 2: SPEAK TO ABEL

    if (familyStoryStage === 2) {

        if (abelDistance <= 5) {
            speakToAbel();
        } else {
            showMessage("Find Abel near the oasis.");
        }

        return;
    }

    // STAGE 3: INVESTIGATE THE OASIS

    if (familyStoryStage === 3) {

        const distance = distance2D(
            player.position.x,
            player.position.z,
            29,
            187
        );

        if (distance <= 5) {
            discoverAbel();
        } else {
            showMessage(
                "Look around the oasis for clues."
            );
        }

        return;
    }

    // STAGE 5: CONFRONT CAIN

    if (familyStoryStage === 5) {

        if (cainDistance <= 5) {
            confrontCain();
        } else {
            showMessage("Find Cain and speak to him.");
        }

        return;
    }

    showMessage(
        "Continue the story to discover what happens next."
    );
}

// -----------------------------------------------------
// REPLACE SURVIVAL INTERACTION
// -----------------------------------------------------

interactWithSurvival = function() {

    if (!survivalActive) return;

    if (familyStoryStarted) {
        handleFamilyStoryInteraction();
        return;
    }

    originalInteractWithSurvival();
};

// -----------------------------------------------------
// STORY QUEST ARROW AND PRESENTATION
// -----------------------------------------------------

function updateFamilyStoryPresentation() {

    if (!familyStoryStarted) return;

    updateFamilyStoryQuest();

    const target = getFamilyStoryTarget();

    if (
        target &&
        !familyStoryCutsceneActive &&
        !dialoguePanel &&
        !familyStoryFinaleShown
    ) {

        questArrow.visible = true;

        questArrow.position.set(
            target.x,
            0.3 + Math.sin(animationTime * 3) * 0.2,
            target.z
        );

        pointPlayerArrowAt(
            target.x,
            target.z
        );

        playerObjectiveArrow.visible = true;

        playerObjectiveArrow.position.y =
            3.5 + Math.sin(animationTime * 3) * 0.12;

    } else {

        questArrow.visible = false;
        playerObjectiveArrow.visible = false;
    }
}

// -----------------------------------------------------
// MAKE STORY ARROWS UPDATE BEFORE RENDERING
// -----------------------------------------------------

const originalRendererRender = renderer.render.bind(renderer);

renderer.render = function(renderScene, renderCamera) {

    updateFamilyStoryPresentation();

    originalRendererRender(
        renderScene,
        renderCamera
    );
};

// -----------------------------------------------------
// KEEP STORY CHARACTERS ANIMATED
// -----------------------------------------------------

function updateFamilyCharacters(delta) {

    if (!familyStoryStarted) return;

    if (!familyStoryCutsceneActive) {
        animateStoryCharacter(cain, delta, 3);
        animateStoryCharacter(abel, delta, 3);
        animateStoryCharacter(seth, delta, 3);
    }
}

// -----------------------------------------------------
// STORY CHARACTER VISIBILITY
// -----------------------------------------------------

function hideAllStoryCharacters() {

    if (cain) cain.visible = false;
    if (abel) abel.visible = false;
    if (seth) seth.visible = false;

    if (storyClue) storyClue.visible = false;
}

// -----------------------------------------------------
// FINAL SAFETY CHECKS
// -----------------------------------------------------

function checkFamilyStoryState() {

    if (!familyStoryStarted) return;

    if (familyStoryFinaleShown) {
        questArrow.visible = false;
        playerObjectiveArrow.visible = false;
        return;
    }

    if (familyStoryCutsceneActive) {
        questArrow.visible = false;
        playerObjectiveArrow.visible = false;
    }
}

// -----------------------------------------------------
// WRAP THE EXISTING ANIMATION LOOP
// -----------------------------------------------------

// The original animation loop is already running.
// This wrapper adds character animation without
// creating another renderer or another animation loop.

const originalUpdateAreaName = updateAreaName;

updateAreaName = function() {

    if (familyStoryStarted) {
        if (familyStoryStage >= 1) {
            lastArea = "THE OASIS";
        }

        return;
    }

    originalUpdateAreaName();
};

// -----------------------------------------------------
// COMPLETE THE INTEGRATION
// -----------------------------------------------------

if (survivalHUD) {
    survivalHUD.style.display = "none";
}

updateQuestUI();

console.log(
    "Bible Adventure: Genesis Chapter 3 successfully connected."
);
