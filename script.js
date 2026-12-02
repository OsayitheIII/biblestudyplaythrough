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
    0.3,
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
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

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
    new THREE.HemisphereLight(0xdaf0ff, 0x52613a, 1.3)
);

const sunlight = new THREE.DirectionalLight(0xfff0d2, 2.6);

sunlight.position.set(-45, 90, 50);
sunlight.castShadow = true;

// The shadow area follows the player, so shadows stay sharp.
sunlight.shadow.mapSize.set(
    typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "")
        ? 1024
        : 2048,
    typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "")
        ? 1024
        : 2048
);

sunlight.shadow.camera.left = -65;
sunlight.shadow.camera.right = 65;
sunlight.shadow.camera.top = 65;
sunlight.shadow.camera.bottom = -65;
sunlight.shadow.camera.near = 1;
sunlight.shadow.camera.far = 280;
sunlight.shadow.bias = -0.0004;
sunlight.shadow.normalBias = 0.05;

scene.add(sunlight);
scene.add(sunlight.target);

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
// DEVICE QUALITY SETTINGS
// =====================================================

const IS_MOBILE =
    typeof navigator !== "undefined" &&
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

// =====================================================
// PROCEDURAL TEXTURES (generated in code - no downloads)
// =====================================================

const grey = (value, alpha = 1) =>
    `rgba(${Math.max(0, Math.min(255, value)) | 0},${Math.max(0, Math.min(255, value)) | 0},${Math.max(0, Math.min(255, value)) | 0},${alpha})`;

// Draws an item 9 times so that it wraps around the edges.
// This makes every texture tile seamlessly.
function paintWrapped(ctx, size, drawItem) {
    for (const dx of [-size, 0, size]) {
        for (const dy of [-size, 0, size]) {
            ctx.save();
            ctx.translate(dx, dy);
            drawItem();
            ctx.restore();
        }
    }
}

function makeProceduralTexture(size, paint, repeatX = 1, repeatY = 1) {
    try {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;

        const ctx = canvas.getContext("2d");
        paint(ctx, size);

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
        texture.colorSpace = THREE.SRGBColorSpace;

        const maxAnisotropy =
            renderer.capabilities?.getMaxAnisotropy?.() ?? 1;

        texture.anisotropy = Math.min(maxAnisotropy, 8);

        return texture;

    } catch (error) {
        console.warn("Texture could not be generated:", error);
        return null;
    }
}

function cloneTexture(texture, repeatX, repeatY) {
    if (!texture) return null;

    const copy = texture.clone();

    copy.repeat.set(repeatX, repeatY);
    copy.needsUpdate = true;

    return copy;
}

function paintBlotches(ctx, size, count, minRadius, maxRadius, lowLevel, highLevel, alpha) {
    for (let i = 0; i < count; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const radius = minRadius + Math.random() * (maxRadius - minRadius);
        const level = lowLevel + Math.random() * (highLevel - lowLevel);

        paintWrapped(ctx, size, () => {
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

            gradient.addColorStop(0, grey(level, alpha));
            gradient.addColorStop(1, grey(level, 0));

            ctx.fillStyle = gradient;
            ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        });
    }
}

function paintGrassTexture(ctx, size) {
    ctx.fillStyle = grey(226);
    ctx.fillRect(0, 0, size, size);

    paintBlotches(ctx, size, 46, 18, 64, 170, 255, 0.3);

    for (let i = 0; i < 2600; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const length = 3 + Math.random() * 8;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
        const level = 140 + Math.random() * 115;
        const width = 1 + Math.random() * 0.8;

        paintWrapped(ctx, size, () => {
            ctx.strokeStyle = grey(level, 0.35);
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(
                x + Math.cos(angle) * length,
                y + Math.sin(angle) * length
            );
            ctx.stroke();
        });
    }
}

function paintSandTexture(ctx, size) {
    ctx.fillStyle = grey(236);
    ctx.fillRect(0, 0, size, size);

    paintBlotches(ctx, size, 30, 24, 70, 190, 255, 0.28);

    // Wind-blown ripples
    for (let i = 0; i < 34; i++) {
        const baseY = Math.random() * size;
        const frequency = 0.02 + Math.random() * 0.03;
        const amplitude = 2 + Math.random() * 6;
        const phase = Math.random() * 6.28;
        const light = Math.random() > 0.5;
        const width = 1.5 + Math.random() * 2.5;

        paintWrapped(ctx, size, () => {
            ctx.strokeStyle = light ? grey(255, 0.22) : grey(170, 0.2);
            ctx.lineWidth = width;
            ctx.beginPath();

            for (let x = 0; x <= size; x += 6) {
                const y = baseY + Math.sin(x * frequency + phase) * amplitude;

                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            ctx.stroke();
        });
    }

    // Fine grains
    for (let i = 0; i < 5200; i++) {
        const level = 165 + Math.random() * 90;

        ctx.fillStyle = grey(level, 0.5);
        ctx.fillRect(
            Math.random() * size,
            Math.random() * size,
            1,
            1
        );
    }
}

function paintBarkTexture(ctx, size) {
    ctx.fillStyle = grey(212);
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 170; i++) {
        const startX = Math.random() * size;
        const width = 1 + Math.random() * 3.5;
        const dark = Math.random() > 0.35;
        const level = dark ? 70 + Math.random() * 60 : 235;
        const alpha = dark ? 0.38 : 0.22;

        paintWrapped(ctx, size, () => {
            ctx.strokeStyle = grey(level, alpha);
            ctx.lineWidth = width;
            ctx.beginPath();

            let x = startX;

            for (let y = 0; y <= size; y += 16) {
                x += (Math.random() - 0.5) * 3;

                if (y === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            ctx.stroke();
        });
    }

    // Horizontal cracks
    for (let i = 0; i < 22; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const length = 8 + Math.random() * 26;

        paintWrapped(ctx, size, () => {
            ctx.strokeStyle = grey(60, 0.4);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + length, y + (Math.random() - 0.5) * 4);
            ctx.stroke();
        });
    }
}

function paintRockTexture(ctx, size) {
    ctx.fillStyle = grey(214);
    ctx.fillRect(0, 0, size, size);

    paintBlotches(ctx, size, 80, 8, 40, 120, 255, 0.35);

    for (let i = 0; i < 20; i++) {
        let x = Math.random() * size;
        let y = Math.random() * size;

        paintWrapped(ctx, size, () => {
            ctx.strokeStyle = grey(70, 0.45);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y);

            let cx = x;
            let cy = y;

            for (let s = 0; s < 6; s++) {
                cx += (Math.random() - 0.5) * 30;
                cy += (Math.random() - 0.5) * 30;
                ctx.lineTo(cx, cy);
            }

            ctx.stroke();
        });
    }

    for (let i = 0; i < 1800; i++) {
        const level = 110 + Math.random() * 145;

        ctx.fillStyle = grey(level, 0.5);
        ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
    }
}

function paintLeafTexture(ctx, size) {
    ctx.fillStyle = grey(200);
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 820; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const radiusX = 2 + Math.random() * 4;
        const radiusY = 1 + Math.random() * 2.5;
        const angle = Math.random() * 6.28;
        const level = 95 + Math.random() * 160;

        paintWrapped(ctx, size, () => {
            ctx.fillStyle = grey(level, 0.75);
            ctx.beginPath();
            ctx.ellipse(x, y, radiusX, radiusY, angle, 0, 6.28);
            ctx.fill();
        });
    }
}

function paintDirtTexture(ctx, size) {
    ctx.fillStyle = grey(222);
    ctx.fillRect(0, 0, size, size);

    paintBlotches(ctx, size, 60, 10, 50, 150, 255, 0.35);

    for (let i = 0; i < 900; i++) {
        const level = 100 + Math.random() * 150;
        const radius = 0.8 + Math.random() * 2.2;
        const x = Math.random() * size;
        const y = Math.random() * size;

        paintWrapped(ctx, size, () => {
            ctx.fillStyle = grey(level, 0.7);
            ctx.beginPath();
            ctx.ellipse(x, y, radius, radius * 0.7, Math.random() * 3, 0, 6.28);
            ctx.fill();
        });
    }
}

function paintWaterTexture(ctx, size) {
    ctx.fillStyle = grey(232);
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 120; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const length = 20 + Math.random() * 70;
        const light = Math.random() > 0.45;

        paintWrapped(ctx, size, () => {
            ctx.strokeStyle = light ? grey(255, 0.4) : grey(170, 0.3);
            ctx.lineWidth = 1 + Math.random() * 2.2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(
                x + (Math.random() - 0.5) * 8,
                y + length / 2,
                x + (Math.random() - 0.5) * 4,
                y + length
            );
            ctx.stroke();
        });
    }
}

function paintSoftPatch(ctx, size) {
    ctx.clearRect(0, 0, size, size);

    const gradient = ctx.createRadialGradient(
        size / 2, size / 2, 0,
        size / 2, size / 2, size / 2
    );

    gradient.addColorStop(0, "rgba(255,255,255,0.65)");
    gradient.addColorStop(0.55, "rgba(255,255,255,0.3)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
}

const grassTexture = makeProceduralTexture(
    256,
    paintGrassTexture,
    WORLD_WIDTH / 5,
    WORLD_LENGTH / 5
);

const barkTexture = makeProceduralTexture(128, paintBarkTexture, 2, 3);
const rockTexture = makeProceduralTexture(128, paintRockTexture, 1, 1);
const leafTexture = makeProceduralTexture(256, paintLeafTexture, 3, 2);
const dirtTexture = makeProceduralTexture(128, paintDirtTexture, 1, 1);
const softPatchTexture = makeProceduralTexture(128, paintSoftPatch, 1, 1);

function applyTexture(material, texture, bumpScale = 0.8) {
    if (!material || !texture) return;

    material.map = texture;
    material.bumpMap = texture;
    material.bumpScale = bumpScale;
    material.needsUpdate = true;
}

applyTexture(grassMaterial, grassTexture, 1.0);

applyTexture(
    darkGrassMaterial,
    cloneTexture(grassTexture, 95 / 5, 105 / 5),
    1.0
);

applyTexture(trunkMaterial, barkTexture, 1.4);
applyTexture(stoneMaterial, rockTexture, 1.6);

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

let pathCount = 0;

function makePath(x, z, width, length) {
    const index = pathCount++;
    const texture = cloneTexture(dirtTexture, width / 5, length / 5);

    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        new THREE.MeshStandardMaterial({
            color: 0xb49a6c,
            roughness: 1,
            map: texture,
            bumpMap: texture,
            bumpScale: 0.8,
            polygonOffset: true,
            polygonOffsetFactor: -(1 + index),
            polygonOffsetUnits: -(1 + index)
        })
    );

    path.rotation.x = -Math.PI / 2;
    path.position.set(x, 0.01 + index * 0.002, z);
    path.receiveShadow = true;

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

function makeLumpyGeometry(radius, seed) {
    const geometry = new THREE.SphereGeometry(radius, 10, 7);
    const position = geometry.attributes.position;

    if (position && typeof position.count === "number") {
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const y = position.getY(i);
            const z = position.getZ(i);

            const noise =
                Math.sin((x + seed) * 7.13 + (y - seed) * 5.71 + (z + seed * 0.5) * 6.37) * 0.5 +
                Math.sin((x - seed) * 13.1 + (z + seed) * 11.7) * 0.25;

            const k = 1 + noise * 0.22;

            position.setXYZ(i, x * k, y * k * 0.85, z * k);
        }

        geometry.computeVertexNormals();
    }

    return geometry;
}

const crownMaterial = new THREE.MeshStandardMaterial({
    color: 0x58a046,
    roughness: 0.92,
    map: leafTexture || null,
    bumpMap: leafTexture || null,
    bumpScale: 1.2
});

const treeInstances = [];

function createTree(x, z, scale = 1, special = false) {
    if (!special) {
        treeInstances.push({ x, z, scale });
        addCollider(x, z, 1.6 * scale);
        return null;
    }

    // The Tree of Knowledge is a single detailed object.
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.35 * scale,
            0.6 * scale,
            3.2 * scale,
            10
        ),
        trunkMaterial
    );

    trunk.position.y = 1.6 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    const specialLeaves = new THREE.MeshStandardMaterial({
        color: 0x9a6a35,
        roughness: 0.9,
        map: leafTexture || null
    });

    for (let i = 0; i < 4; i++) {
        const crown = new THREE.Mesh(
            makeLumpyGeometry((2.4 - i * 0.3) * scale, i * 3.1),
            specialLeaves
        );

        crown.position.set(
            random(-0.5, 0.5) * scale,
            (3.3 + i * 0.8) * scale,
            random(-0.5, 0.5) * scale
        );

        crown.castShadow = true;
        tree.add(crown);
    }

    const fruitMaterial = new THREE.MeshStandardMaterial({
        color: 0xb51f24,
        roughness: 0.35,
        metalness: 0.05
    });

    for (let i = 0; i < 10; i++) {
        const fruit = new THREE.Mesh(
            new THREE.SphereGeometry(0.22 * scale, 10, 8),
            fruitMaterial
        );

        const angle = i * Math.PI / 5;

        fruit.position.set(
            Math.sin(angle) * 1.9 * scale,
            (3.3 + Math.random() * 2) * scale,
            Math.cos(angle) * 1.9 * scale
        );

        fruit.castShadow = true;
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

    tree.position.set(x, 0, z);
    scene.add(tree);

    addCollider(x, z, 2.8);

    return tree;
}

function buildTreeInstances() {
    const count = treeInstances.length;

    if (!count) return;

    const trunkGeometry = new THREE.CylinderGeometry(0.33, 0.58, 3.2, 9, 2);
    trunkGeometry.translate(0, 1.6, 0);

    const trunks = new THREE.InstancedMesh(trunkGeometry, trunkMaterial, count);

    const crownSpecs = [
        { radius: 2.0, height: 3.1, spread: 0.5, geometry: makeLumpyGeometry(2.0, 1.3) },
        { radius: 1.65, height: 4.0, spread: 0.6, geometry: makeLumpyGeometry(1.65, 4.1) },
        { radius: 1.2, height: 4.9, spread: 0.35, geometry: makeLumpyGeometry(1.2, 7.7) }
    ];

    const crowns = crownSpecs.map(spec => {
        const mesh = new THREE.InstancedMesh(spec.geometry, crownMaterial, count);

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        return mesh;
    });

    trunks.castShadow = true;
    trunks.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    treeInstances.forEach((tree, index) => {
        dummy.position.set(tree.x, 0, tree.z);
        dummy.rotation.set(0, Math.random() * 6.28, (Math.random() - 0.5) * 0.07);
        dummy.scale.set(tree.scale, tree.scale, tree.scale);
        dummy.updateMatrix();
        trunks.setMatrixAt(index, dummy.matrix);

        const brightness = 0.82 + Math.random() * 0.32;
        const yellowness = Math.random() * 0.18;

        crownSpecs.forEach((spec, crownIndex) => {
            dummy.position.set(
                tree.x + random(-spec.spread, spec.spread) * tree.scale,
                spec.height * tree.scale,
                tree.z + random(-spec.spread, spec.spread) * tree.scale
            );

            dummy.rotation.set(
                random(-0.2, 0.2),
                Math.random() * 6.28,
                random(-0.2, 0.2)
            );

            const size = tree.scale * (0.92 + Math.random() * 0.2);
            dummy.scale.set(size, size, size);
            dummy.updateMatrix();

            crowns[crownIndex].setMatrixAt(index, dummy.matrix);

            const shade = brightness * (1 - crownIndex * 0.04);

            tint.setRGB(
                shade * (1 + yellowness),
                shade,
                shade * (0.85 + Math.random() * 0.2)
            );

            crowns[crownIndex].setColorAt(index, tint);
        });
    });

    scene.add(trunks);
    crowns.forEach(mesh => scene.add(mesh));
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

buildTreeInstances();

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

const flowers = []; // kept so the old animation loop still works (flowers are instanced now)

const swayTime = { value: 0 };

// Lets grass and flowers sway in the wind using the GPU.
function applySwayShader(material, baseHeight, strength) {
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uSwayTime = swayTime;

        shader.vertexShader =
            "uniform float uSwayTime;\n" +
            shader.vertexShader.replace(
                "#include <begin_vertex>",
                `
                vec3 transformed = vec3( position );
                #ifdef USE_INSTANCING
                    float swayPhase = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;
                #else
                    float swayPhase = 0.0;
                #endif
                float swayHeight = max( position.y + ${baseHeight.toFixed(2)}, 0.0 );
                float swayAmount =
                    sin( uSwayTime * 1.7 + swayPhase ) * 0.6 +
                    sin( uSwayTime * 3.3 + swayPhase * 1.9 ) * 0.25;
                transformed.x += swayAmount * ${strength.toFixed(3)} * swayHeight;
                transformed.z += swayAmount * ${(strength * 0.6).toFixed(3)} * swayHeight;
                `
            );
    };

    material.customProgramCacheKey = () =>
        "sway" + baseHeight + "_" + strength;
}

// -----------------------------------------------------
// GROUND CHECKS (used to place grass and flowers)
// -----------------------------------------------------

const edenPathRects = [
    { minX: -7.5, maxX: 7.5, minZ: -27.5, maxZ: 47.5 },
    { minX: -45, maxX: 5, minZ: 6.5, maxZ: 13.5 },
    { minX: -2.5, maxX: 62.5, minZ: -8, maxZ: -2 },
    { minX: 37.5, maxX: 102.5, minZ: -23.5, maxZ: -16.5 }
];

function isFreeGround(x, z, margin = 0.5) {
    if (Math.abs(x + 42) < 8.5) return false;

    for (const rect of edenPathRects) {
        if (
            x > rect.minX - margin && x < rect.maxX + margin &&
            z > rect.minZ - margin && z < rect.maxZ + margin
        ) {
            return false;
        }
    }

    if (Math.hypot(x, z + 8) < 5) return false;

    for (const collider of treeColliders) {
        if (
            Math.hypot(x - collider.x, z - collider.z) <
            collider.radius + margin
        ) {
            return false;
        }
    }

    return true;
}

// -----------------------------------------------------
// INSTANCED FLOWERS
// -----------------------------------------------------

(function createFlowers() {
    const total = IS_MOBILE ? 160 : 260;

    const stemGeometry = new THREE.CylinderGeometry(0.025, 0.035, 0.62, 5);
    stemGeometry.translate(0, 0.31, 0);

    const bloomGeometry = new THREE.SphereGeometry(0.17, 8, 6);
    bloomGeometry.scale(1, 0.55, 1);

    const centreGeometry = new THREE.SphereGeometry(0.07, 6, 5);

    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x3c8035, roughness: 1 });
    const bloomMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const centreMaterial = new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.8 });

    applySwayShader(stemMaterial, 0, 0.07);
    applySwayShader(bloomMaterial, 0.64, 0.07);
    applySwayShader(centreMaterial, 0.7, 0.07);

    const stems = new THREE.InstancedMesh(stemGeometry, stemMaterial, total);
    const blooms = new THREE.InstancedMesh(bloomGeometry, bloomMaterial, total);
    const centres = new THREE.InstancedMesh(centreGeometry, centreMaterial, total);

    const palette = [0xffe6a0, 0xf2a7bb, 0xffffff, 0xbca8ef, 0xf4c2e0, 0xf7f08a]
        .map(hex => new THREE.Color(hex));

    const dummy = new THREE.Object3D();

    let placed = 0;
    let attempts = 0;

    while (placed < total && attempts < total * 12) {
        attempts++;

        // Flowers grow in little clusters
        if (placed % 7 === 0 || attempts === 1) {
            var clusterX = random(-65, 65);
            var clusterZ = random(-50, 50);
        }

        const x = clusterX + random(-4, 4);
        const z = clusterZ + random(-4, 4);

        if (!isFreeGround(x, z, 0.4)) continue;

        const scale = random(0.8, 1.25);

        dummy.position.set(x, 0, z);
        dummy.rotation.set(0, Math.random() * 6.28, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        stems.setMatrixAt(placed, dummy.matrix);

        dummy.position.set(x, 0.64 * scale, z);
        dummy.updateMatrix();
        blooms.setMatrixAt(placed, dummy.matrix);
        blooms.setColorAt(placed, palette[Math.floor(Math.random() * palette.length)]);

        dummy.position.set(x, 0.7 * scale, z);
        dummy.updateMatrix();
        centres.setMatrixAt(placed, dummy.matrix);

        placed++;
    }

    stems.count = blooms.count = centres.count = placed;

    for (const mesh of [stems, blooms, centres]) {
        mesh.frustumCulled = false;
        scene.add(mesh);
    }
})();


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

// -----------------------------------------------------
// ANIMAL MODEL BUILDING
// -----------------------------------------------------

const unitSphere = new THREE.SphereGeometry(1, 14, 10);
const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 8);
const unitCone = new THREE.ConeGeometry(1, 1, 8);

const animalMaterialCache = {};

function animalMat(colour, roughness = 0.95) {
    const key = colour + "_" + roughness;

    if (!animalMaterialCache[key]) {
        animalMaterialCache[key] = new THREE.MeshStandardMaterial({
            color: colour,
            roughness
        });
    }

    return animalMaterialCache[key];
}

function addPart(group, geometry, material, px, py, pz, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(px, py, pz);
    mesh.scale.set(sx, sy, sz);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;

    group.add(mesh);

    return mesh;
}

// Legs swing from the hip (a pivot), so walking looks natural.
function addLeg(group, material, x, z, hipY, length, radius, hoofMaterial) {
    const pivot = new THREE.Group();

    pivot.position.set(x, hipY, z);

    addPart(pivot, unitCylinder, material, 0, -length / 2, 0, radius, length, radius);

    if (hoofMaterial) {
        addPart(
            pivot, unitSphere, hoofMaterial,
            0, -length + radius * 0.4, 0,
            radius * 1.25, radius * 0.9, radius * 1.4
        );
    }

    group.add(pivot);

    return pivot;
}

function addFourLegs(group, material, hoofMaterial, spreadX, frontZ, backZ, hipY, length, radius) {
    // Order: front-left, front-right, back-left, back-right
    return [
        addLeg(group, material, -spreadX, frontZ, hipY, length, radius, hoofMaterial),
        addLeg(group, material, spreadX, frontZ, hipY, length, radius, hoofMaterial),
        addLeg(group, material, -spreadX, backZ, hipY, length, radius, hoofMaterial),
        addLeg(group, material, spreadX, backZ, hipY, length, radius, hoofMaterial)
    ];
}

function buildEdenAnimal(type) {
    const group = new THREE.Group();
    let legs = [];

    const dark = animalMat(0x2a211c);
    const white = animalMat(0xf0ebe0);

    if (type === "rabbit") {
        const fur = animalMat(0xb6a18b);
        const pink = animalMat(0xd9a3a0);

        addPart(group, unitSphere, fur, 0, 0.36, 0.02, 0.24, 0.24, 0.38);
        addPart(group, unitSphere, fur, 0, 0.34, 0.22, 0.26, 0.27, 0.28);
        addPart(group, unitSphere, fur, 0, 0.52, -0.32, 0.15, 0.15, 0.18);
        addPart(group, unitSphere, white, 0, 0.47, -0.46, 0.07, 0.06, 0.07);

        for (const side of [-1, 1]) {
            addPart(group, unitSphere, fur, side * 0.06, 0.78, -0.28, 0.035, 0.2, 0.05, 0, 0, side * 0.15);
            addPart(group, unitSphere, pink, side * 0.06, 0.78, -0.3, 0.02, 0.15, 0.02, 0, 0, side * 0.15);
            addPart(group, unitSphere, dark, side * 0.1, 0.56, -0.42, 0.025, 0.025, 0.025);
        }

        addPart(group, unitSphere, white, 0, 0.4, 0.42, 0.09, 0.09, 0.09);

        legs = addFourLegs(group, fur, null, 0.1, -0.2, 0.2, 0.3, 0.3, 0.04);
    }

    if (type === "deer") {
        const fur = animalMat(0x9b6138);
        const light = animalMat(0xd8bd96);
        const antler = animalMat(0xcdbb94);

        addPart(group, unitSphere, fur, 0, 1.15, 0, 0.34, 0.38, 0.8);
        addPart(group, unitSphere, light, 0, 0.98, 0.05, 0.3, 0.25, 0.7);
        addPart(group, unitCylinder, fur, 0, 1.5, -0.68, 0.12, 0.5, 0.12, -0.6, 0, 0);
        addPart(group, unitSphere, fur, 0, 1.78, -0.95, 0.14, 0.15, 0.27, 0.3, 0, 0);
        addPart(group, unitSphere, dark, 0, 1.7, -1.18, 0.05, 0.05, 0.05);

        for (const side of [-1, 1]) {
            addPart(group, unitSphere, fur, side * 0.14, 1.93, -0.86, 0.05, 0.12, 0.04, 0, 0, side * 0.6);
            addPart(group, unitSphere, dark, side * 0.1, 1.82, -1.04, 0.025, 0.025, 0.025);

            addPart(group, unitCylinder, antler, side * 0.1, 2.12, -0.88, 0.018, 0.5, 0.018, 0.2, 0, -side * 0.35);
            addPart(group, unitCylinder, antler, side * 0.2, 2.2, -0.95, 0.014, 0.25, 0.014, -0.5, 0, -side * 0.7);
            addPart(group, unitCylinder, antler, side * 0.17, 2.32, -0.82, 0.014, 0.22, 0.014, 0.4, 0, -side * 0.2);
        }

        addPart(group, unitSphere, white, 0, 1.25, 0.82, 0.08, 0.12, 0.06);

        legs = addFourLegs(group, fur, dark, 0.2, -0.55, 0.5, 0.95, 0.95, 0.045);
    }

    if (type === "fox") {
        const fur = animalMat(0xc66a2e);

        addPart(group, unitSphere, fur, 0, 0.62, 0, 0.22, 0.24, 0.55);
        addPart(group, unitSphere, white, 0, 0.58, -0.3, 0.17, 0.17, 0.2);
        addPart(group, unitSphere, fur, 0, 0.78, -0.62, 0.17, 0.16, 0.22);
        addPart(group, unitCone, fur, 0, 0.73, -0.88, 0.07, 0.2, 0.07, -Math.PI / 2, 0, 0);
        addPart(group, unitSphere, dark, 0, 0.74, -0.99, 0.03, 0.03, 0.03);

        for (const side of [-1, 1]) {
            addPart(group, unitCone, fur, side * 0.1, 0.98, -0.58, 0.06, 0.17, 0.04, 0, 0, side * 0.15);
            addPart(group, unitSphere, dark, side * 0.09, 0.82, -0.78, 0.022, 0.022, 0.022);
        }

        addPart(group, unitSphere, fur, 0, 0.64, 0.8, 0.15, 0.15, 0.5, -0.35, 0, 0);
        addPart(group, unitSphere, white, 0, 0.58, 1.17, 0.1, 0.1, 0.14, -0.35, 0, 0);

        legs = addFourLegs(group, fur, dark, 0.11, -0.3, 0.32, 0.45, 0.42, 0.035);
    }

    if (type === "sheep") {
        const wool = animalMat(0xece6d8, 1);
        const face = animalMat(0x3a3430);

        addPart(group, unitSphere, wool, 0, 0.85, 0, 0.45, 0.42, 0.6);

        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;

            addPart(
                group, unitSphere, wool,
                Math.cos(angle) * 0.34,
                0.85 + Math.sin(angle * 2) * 0.18,
                Math.sin(angle) * 0.46,
                0.26, 0.26, 0.26
            );
        }

        addPart(group, unitSphere, wool, 0, 1.12, -0.5, 0.25, 0.2, 0.25);
        addPart(group, unitSphere, face, 0, 0.95, -0.72, 0.15, 0.17, 0.22, 0.4, 0, 0);

        for (const side of [-1, 1]) {
            addPart(group, unitSphere, face, side * 0.18, 1.0, -0.64, 0.07, 0.04, 0.12, 0, 0, side * 0.5);
        }

        legs = addFourLegs(group, face, null, 0.22, -0.35, 0.35, 0.55, 0.5, 0.05);
    }

    return { group, legs };
}

function buildDesertAnimal(type) {
    const group = new THREE.Group();
    let legs = [];

    const dark = animalMat(0x2a211c);
    const white = animalMat(0xf0ebe0);

    if (type === "chicken") {
        const feathers = animalMat(0xe9e1c8, 1);
        const orange = animalMat(0xe0922a);
        const red = animalMat(0xc4282b);

        addPart(group, unitSphere, feathers, 0, 0.6, 0, 0.2, 0.22, 0.3, -0.15, 0, 0);
        addPart(group, unitSphere, feathers, 0, 0.8, -0.25, 0.09, 0.1, 0.09);
        addPart(group, unitCone, orange, 0, 0.79, -0.36, 0.035, 0.1, 0.035, -Math.PI / 2, 0, 0);
        addPart(group, unitSphere, red, 0, 0.9, -0.25, 0.03, 0.05, 0.07);
        addPart(group, unitSphere, red, 0, 0.72, -0.34, 0.02, 0.04, 0.02);

        for (const side of [-1, 1]) {
            addPart(group, unitSphere, dark, side * 0.07, 0.82, -0.3, 0.015, 0.015, 0.015);
            addPart(group, unitSphere, feathers, side * 0.19, 0.62, 0.02, 0.04, 0.15, 0.22, 0, 0, side * 0.15);
        }

        for (let i = 0; i < 3; i++) {
            addPart(group, unitSphere, feathers, (i - 1) * 0.06, 0.72, 0.3, 0.025, 0.16, 0.05, 0.9, 0, (i - 1) * 0.3);
        }

        legs = [
            addLeg(group, orange, -0.08, 0, 0.4, 0.4, 0.018, null),
            addLeg(group, orange, 0.08, 0, 0.4, 0.4, 0.018, null)
        ];

        group.scale.setScalar(1.6);
    }

    if (type === "cow") {
        const hide = animalMat(0xeee9dd);
        const pink = animalMat(0xe0a0a0);
        const horn = animalMat(0xd9cfa8);

        addPart(group, unitSphere, hide, 0, 1.4, 0, 0.55, 0.6, 1.1);
        addPart(group, unitCylinder, hide, 0, 1.55, -1.0, 0.28, 0.4, 0.28, -1.0, 0, 0);
        addPart(group, unitSphere, hide, 0, 1.55, -1.3, 0.25, 0.28, 0.38, 0.2, 0, 0);
        addPart(group, unitSphere, pink, 0, 1.43, -1.6, 0.17, 0.13, 0.12);

        for (const side of [-1, 1]) {
            addPart(group, unitCone, horn, side * 0.22, 1.82, -1.25, 0.05, 0.22, 0.05, 0, 0, -side * 0.7);
            addPart(group, unitSphere, hide, side * 0.3, 1.68, -1.2, 0.12, 0.06, 0.1, 0, 0, side * 0.4);
            addPart(group, unitSphere, dark, side * 0.2, 1.62, -1.42, 0.035, 0.035, 0.035);
        }

        // Spots
        addPart(group, unitSphere, dark, 0.5, 1.55, -0.2, 0.08, 0.28, 0.32);
        addPart(group, unitSphere, dark, -0.5, 1.4, 0.35, 0.08, 0.3, 0.3);
        addPart(group, unitSphere, dark, 0.3, 1.95, 0.5, 0.3, 0.07, 0.28);
        addPart(group, unitSphere, dark, -0.28, 1.97, -0.4, 0.26, 0.07, 0.3);

        addPart(group, unitSphere, pink, 0, 1.0, 0.65, 0.17, 0.14, 0.2);
        addPart(group, unitCylinder, hide, 0, 1.4, 1.1, 0.03, 0.8, 0.03, 0.2, 0, 0);

        legs = addFourLegs(group, hide, dark, 0.35, -0.7, 0.65, 0.95, 0.95, 0.1);
    }

    if (type === "wolf") {
        const fur = animalMat(0x77716b, 1);
        const light = animalMat(0xb3aca2, 1);

        addPart(group, unitSphere, fur, 0, 0.95, 0, 0.3, 0.35, 0.75);
        addPart(group, unitSphere, light, 0, 0.82, -0.1, 0.25, 0.2, 0.6);
        addPart(group, unitSphere, fur, 0, 1.08, -0.62, 0.26, 0.28, 0.3);
        addPart(group, unitSphere, fur, 0, 1.2, -0.95, 0.17, 0.17, 0.25);
        addPart(group, unitCone, fur, 0, 1.12, -1.2, 0.08, 0.26, 0.08, -Math.PI / 2, 0, 0);
        addPart(group, unitSphere, dark, 0, 1.14, -1.34, 0.035, 0.035, 0.035);

        for (const side of [-1, 1]) {
            addPart(group, unitCone, fur, side * 0.1, 1.45, -0.88, 0.06, 0.2, 0.04, 0, 0, side * 0.15);
            addPart(group, unitSphere, animalMat(0xe5c14a), side * 0.09, 1.25, -1.1, 0.025, 0.025, 0.025);
        }

        addPart(group, unitCylinder, fur, 0, 0.8, 0.85, 0.07, 0.6, 0.07, -0.5, 0, 0);

        legs = addFourLegs(group, fur, dark, 0.15, -0.5, 0.5, 0.7, 0.72, 0.05);
    }

    if (type === "lion") {
        const fur = animalMat(0xc28a43, 1);
        const mane = animalMat(0x6b4423, 1);

        addPart(group, unitSphere, fur, 0, 1.05, 0.05, 0.45, 0.48, 0.95);
        addPart(group, unitSphere, mane, 0, 1.3, -0.82, 0.5, 0.5, 0.4);
        addPart(group, unitSphere, fur, 0, 1.28, -1.1, 0.27, 0.28, 0.3);
        addPart(group, unitSphere, animalMat(0xd9b27a), 0, 1.15, -1.32, 0.15, 0.12, 0.12);
        addPart(group, unitSphere, dark, 0, 1.22, -1.43, 0.045, 0.035, 0.035);

        for (const side of [-1, 1]) {
            addPart(group, unitSphere, fur, side * 0.2, 1.55, -0.95, 0.07, 0.07, 0.04);
            addPart(group, unitSphere, dark, side * 0.14, 1.36, -1.34, 0.03, 0.03, 0.03);
        }

        addPart(group, unitCylinder, fur, 0, 0.85, 1.05, 0.05, 0.9, 0.05, -0.6, 0, 0);
        addPart(group, unitSphere, mane, 0, 0.45, 1.35, 0.11, 0.14, 0.11);

        legs = addFourLegs(group, fur, mane, 0.2, -0.6, 0.65, 0.8, 0.78, 0.095);
    }

    return { group, legs };
}

// Natural walking: diagonal legs move together.
const QUADRUPED_PHASES = [0, Math.PI, Math.PI, 0];

function animateLegs(legs, time, frequency, amplitude, hopping = false) {
    legs.forEach((leg, index) => {
        const phase = hopping
            ? 0
            : (legs.length === 4 ? QUADRUPED_PHASES[index] : index * Math.PI);

        leg.rotation.x = Math.sin(time * frequency + phase) * amplitude;
    });
}

function createAnimal(type, x, z) {
    const { group, legs } = buildEdenAnimal(type);

    group.position.set(x, 0, z);
    scene.add(group);

    animals.push({
        group,
        legs,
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
// REALISM: SKY, CLOUDS, STARS, REFLECTIONS, GROUND DETAIL
// =====================================================

const colourLuminance = c => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
const DAY_SKY_LUMINANCE = colourLuminance(originalSky);

function getDaylight() {
    return THREE.MathUtils.clamp(
        colourLuminance(scene.background) / DAY_SKY_LUMINANCE,
        0,
        1
    );
}

const SUN_OFFSET = new THREE.Vector3(-45, 90, 50);

// -----------------------------------------------------
// SKY DOME
// -----------------------------------------------------

const skyUniforms = {
    uHorizon: { value: new THREE.Color(0x9cc9df) },
    uZenith: { value: new THREE.Color(0x3f78c0) },
    uSunDir: { value: new THREE.Vector3(-45, 90, 50).normalize() },
    uSunColor: { value: new THREE.Color(0xfff2d0) },
    uSunGlow: { value: 1 }
};

const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(480, 32, 16),
    new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        vertexShader: `
            varying vec3 vDir;
            void main() {
                vDir = normalize( position );
                gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
            }
        `,
        fragmentShader: `
            uniform vec3 uHorizon;
            uniform vec3 uZenith;
            uniform vec3 uSunDir;
            uniform vec3 uSunColor;
            uniform float uSunGlow;
            varying vec3 vDir;

            void main() {
                vec3 dir = normalize( vDir );
                float h = clamp( dir.y, -0.1, 1.0 );
                float t = pow( max( h, 0.0 ), 0.55 );

                vec3 col = mix( uHorizon, uZenith, t );
                col = mix( col, uHorizon, 1.0 - smoothstep( -0.1, 0.02, dir.y ) );

                float s = max( dot( dir, normalize( uSunDir ) ), 0.0 );
                col += uSunColor * ( pow( s, 700.0 ) * 3.0 + pow( s, 14.0 ) * 0.25 + pow( s, 3.0 ) * 0.07 ) * uSunGlow;

                gl_FragColor = vec4( col, 1.0 );

                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    })
);

skyDome.renderOrder = -1000;
skyDome.frustumCulled = false;
scene.add(skyDome);

// -----------------------------------------------------
// STARS (fade in at night during the Year in Eden cutscene)
// -----------------------------------------------------

const starPositions = [];

for (let i = 0; i < 450; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.95 + 0.05);

    starPositions.push(
        Math.sin(phi) * Math.cos(theta) * 460,
        Math.cos(phi) * 460,
        Math.sin(phi) * Math.sin(theta) * 460
    );
}

const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
        color: 0xffffff,
        size: 1.8,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false
    })
);

stars.frustumCulled = false;
stars.renderOrder = -999;
scene.add(stars);

// -----------------------------------------------------
// CLOUDS
// -----------------------------------------------------

function paintCloudTexture(ctx, size) {
    ctx.clearRect(0, 0, size, size);

    for (let i = 0; i < 46; i++) {
        const x = size * (0.18 + Math.random() * 0.64);
        const y = size * (0.35 + Math.random() * 0.3);
        const radius = size * (0.08 + Math.random() * 0.16);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

        gradient.addColorStop(0, "rgba(255,255,255,0.55)");
        gradient.addColorStop(0.6, "rgba(255,255,255,0.22)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");

        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
}

const cloudTexture = makeProceduralTexture(256, paintCloudTexture, 1, 1);
const clouds = [];

if (cloudTexture) {
    for (let i = 0; i < 16; i++) {
        const material = new THREE.SpriteMaterial({
            map: cloudTexture,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
            fog: false
        });

        const cloud = new THREE.Sprite(material);
        const width = random(110, 230);

        cloud.scale.set(width, width * random(0.26, 0.4), 1);

        cloud.userData = {
            offsetX: random(-450, 450),
            offsetZ: random(-450, 450),
            height: random(95, 190),
            speed: random(1.5, 3.5)
        };

        scene.add(cloud);
        clouds.push(cloud);
    }
}

// -----------------------------------------------------
// SKY REFLECTIONS ON WATER AND METAL
// -----------------------------------------------------

try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environmentScene = new THREE.Scene();

    const environmentGeometry = new THREE.SphereGeometry(50, 24, 16);
    const environmentPositions = environmentGeometry.attributes.position;
    const environmentColours = [];

    const topColour = new THREE.Color(0x6fa3d8);
    const horizonColour = new THREE.Color(0xdbe9f0);
    const groundColour = new THREE.Color(0x56643a);

    if (environmentPositions && typeof environmentPositions.count === "number") {
        for (let i = 0; i < environmentPositions.count; i++) {
            const y = environmentPositions.getY(i) / 50;

            const colour = y > 0
                ? horizonColour.clone().lerp(topColour, Math.pow(y, 0.5))
                : horizonColour.clone().lerp(groundColour, Math.min(1, -y * 2));

            environmentColours.push(colour.r, colour.g, colour.b);
        }

        environmentGeometry.setAttribute(
            "color",
            new THREE.Float32BufferAttribute(environmentColours, 3)
        );
    }

    environmentScene.add(
        new THREE.Mesh(
            environmentGeometry,
            new THREE.MeshBasicMaterial({
                vertexColors: true,
                side: THREE.BackSide
            })
        )
    );

    scene.environment = pmrem.fromScene(environmentScene, 0.04).texture;
    scene.environmentIntensity = 0.4;

    pmrem.dispose();

} catch (error) {
    console.warn("Sky reflections could not be created:", error);
}

// -----------------------------------------------------
// GROUND PATCHES (break up the repeating grass pattern)
// -----------------------------------------------------

const patchGeometry = new THREE.PlaneGeometry(1, 1);

function makePatchMaterial(colour) {
    return new THREE.MeshStandardMaterial({
        color: colour,
        map: softPatchTexture || null,
        transparent: true,
        depthWrite: false,
        roughness: 1
    });
}

function scatterPatches(materials, count, area, y) {
    for (let i = 0; i < count; i++) {
        const patch = new THREE.Mesh(
            patchGeometry,
            materials[Math.floor(Math.random() * materials.length)]
        );

        const radius = random(area.minRadius, area.maxRadius);

        patch.rotation.x = -Math.PI / 2;
        patch.rotation.z = Math.random() * Math.PI;
        patch.scale.set(radius * 2, radius * random(0.7, 1.6), 1);

        patch.position.set(
            random(area.minX, area.maxX),
            y + Math.random() * 0.002,
            random(area.minZ, area.maxZ)
        );

        patch.receiveShadow = true;

        scene.add(patch);
    }
}

scatterPatches(
    [0x7bb04a, 0x3f7a35, 0x93ad4e, 0x4c8a3c, 0x6a8f3a].map(makePatchMaterial),
    IS_MOBILE ? 60 : 100,
    { minX: -145, maxX: 145, minZ: -108, maxZ: 108, minRadius: 6, maxRadius: 17 },
    0.004
);

// -----------------------------------------------------
// WIND-BLOWN GRASS
// -----------------------------------------------------

function buildGrassTuftGeometry() {
    const positions = [];
    const normals = [];
    const colours = [];
    const indices = [];

    const baseColour = new THREE.Color(0x2c5a20);
    const tipColour = new THREE.Color(0x9acb58);

    for (let blade = 0; blade < 5; blade++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 0.22;
        const offsetX = Math.cos(angle) * radius;
        const offsetZ = Math.sin(angle) * radius;

        const rotation = Math.random() * Math.PI * 2;
        const height = 0.45 + Math.random() * 0.55;
        const width = 0.035 + Math.random() * 0.025;
        const bend = (Math.random() - 0.5) * 0.3;

        const cos = Math.cos(rotation);
        const sin = Math.sin(rotation);

        const local = [
            [-width, 0, 0],
            [width, 0, 0],
            [-width * 0.65, height * 0.55, bend * 0.5],
            [width * 0.65, height * 0.55, bend * 0.5],
            [0, height, bend]
        ];

        const start = positions.length / 3;

        for (const [x, y, z] of local) {
            positions.push(
                offsetX + x * cos + z * sin,
                y,
                offsetZ - x * sin + z * cos
            );

            normals.push(0, 1, 0);

            const colour = baseColour.clone().lerp(tipColour, y / height);
            colours.push(colour.r, colour.g, colour.b);
        }

        // Each triangle is added twice (both windings) so blades
        // are visible from both sides with soft upward lighting.
        for (const [a, b, c] of [[0, 1, 2], [1, 3, 2], [2, 3, 4]]) {
            indices.push(start + a, start + b, start + c);
            indices.push(start + a, start + c, start + b);
        }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    geometry.setIndex(indices);

    return geometry;
}

(function createGrass() {
    const maximum = IS_MOBILE ? 2800 : 5000;

    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 1
    });

    applySwayShader(material, 0, 0.16);

    const grass = new THREE.InstancedMesh(
        buildGrassTuftGeometry(),
        material,
        maximum
    );

    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    let placed = 0;
    let attempts = 0;

    while (placed < maximum && attempts < maximum * 8) {
        attempts++;

        if (attempts % 15 === 1) {
            var centreX = random(-140, 140);
            var centreZ = random(-105, 105);
        }

        const x = centreX + random(-5, 5);
        const z = centreZ + random(-5, 5);

        if (z > 108 || !isFreeGround(x, z, 0.6)) continue;

        const inWoods = x > 40 && z < 30 && z > -70;
        const size = random(0.8, 1.7);

        dummy.position.set(x, 0, z);
        dummy.rotation.set(0, Math.random() * 6.28, 0);
        dummy.scale.set(size, size * random(0.8, 1.3), size);
        dummy.updateMatrix();

        grass.setMatrixAt(placed, dummy.matrix);

        const shade = (inWoods ? 0.65 : 0.95) * random(0.85, 1.15);

        tint.setRGB(
            shade * random(0.9, 1.15),
            shade,
            shade * random(0.75, 1)
        );

        grass.setColorAt(placed, tint);

        placed++;
    }

    grass.count = placed;
    grass.frustumCulled = false;
    grass.receiveShadow = true;

    scene.add(grass);
})();

// -----------------------------------------------------
// RIVER SURFACE
// -----------------------------------------------------

const riverTexture = makeProceduralTexture(128, paintWaterTexture, 3, 24);

if (riverTexture) {
    river.material.map = riverTexture;
    river.material.roughness = 0.08;
    river.material.envMapIntensity = 1.6;
    river.material.needsUpdate = true;
}

let oasisTexture = null;

function setupOasisWater() {
    oasisTexture = makeProceduralTexture(128, paintWaterTexture, 4, 4);

    if (oasisTexture) {
        oasisWater.material.map = oasisTexture;
        oasisWater.material.envMapIntensity = 1.6;
        oasisWater.material.needsUpdate = true;
    }
}

// -----------------------------------------------------
// FLOATING POLLEN (Eden) AND BLOWING SAND (desert)
// -----------------------------------------------------

const PARTICLE_COUNT = IS_MOBILE ? 140 : 240;
const PARTICLE_BOX = 32;

const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
const particleSeeds = new Float32Array(PARTICLE_COUNT);

for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3] = random(-PARTICLE_BOX, PARTICLE_BOX);
    particlePositions[i * 3 + 1] = random(0.3, 9);
    particlePositions[i * 3 + 2] = 18 + random(-PARTICLE_BOX, PARTICLE_BOX);
    particleSeeds[i] = Math.random() * 100;
}

const particleGeometry = new THREE.BufferGeometry();
const particleAttribute = new THREE.BufferAttribute(particlePositions, 3);

particleGeometry.setAttribute("position", particleAttribute);

const particleMaterial = new THREE.PointsMaterial({
    color: 0xfff2c8,
    size: 0.11,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    sizeAttenuation: true
});

const ambientParticles = new THREE.Points(particleGeometry, particleMaterial);

ambientParticles.frustumCulled = false;
scene.add(ambientParticles);

// -----------------------------------------------------
// PER-FRAME REALISM UPDATE
// -----------------------------------------------------

const zenithDayColour = new THREE.Color(0x3f78c0);
const zenithDesertColour = new THREE.Color(0x4f86c6);

function wrapRange(value, centre, half) {
    const range = half * 2;

    return ((value - centre + half) % range + range) % range - half + centre;
}

function updateRealism(delta, time) {
    swayTime.value = time;

    const daylight = getDaylight();

    // ---- Sky ----
    skyDome.position.copy(camera.position);
    stars.position.copy(camera.position);

    skyUniforms.uHorizon.value.copy(scene.background);

    skyUniforms.uZenith.value
        .copy(survivalActive ? zenithDesertColour : zenithDayColour)
        .multiplyScalar(0.1 + 0.9 * daylight);

    skyUniforms.uSunColor.value.copy(sunlight.color);
    skyUniforms.uSunGlow.value = daylight;

    stars.material.opacity =
        THREE.MathUtils.clamp((0.55 - daylight) * 2.2, 0, 1);

    // ---- Sun and shadows follow the player (sharper shadows) ----
    sunlight.position.set(
        player.position.x + SUN_OFFSET.x,
        SUN_OFFSET.y,
        player.position.z + SUN_OFFSET.z
    );

    sunlight.target.position.set(
        player.position.x,
        0,
        player.position.z
    );

    sunlight.target.updateMatrixWorld();

    // ---- Clouds ----
    for (const cloud of clouds) {
        const data = cloud.userData;

        const x = wrapRange(
            data.offsetX + time * data.speed,
            player.position.x,
            450
        );

        const z = wrapRange(data.offsetZ, player.position.z, 450);

        cloud.position.set(x, data.height, z);

        cloud.material.color.setRGB(
            (0.25 + 0.75 * daylight) * (survivalActive ? 1 : 0.97),
            (0.25 + 0.75 * daylight) * (survivalActive ? 0.93 : 0.99),
            (0.28 + 0.72 * daylight) * (survivalActive ? 0.82 : 1)
        );

        cloud.material.opacity = 0.35 + 0.55 * daylight;
    }

    // ---- Water movement ----
    if (riverTexture) riverTexture.offset.y += delta * 0.1;

    if (oasisTexture) {
        oasisTexture.offset.x += delta * 0.01;
        oasisTexture.offset.y += delta * 0.015;
    }

    // ---- Landing squash ----
    player.scale.y = 1 - Math.min(landingDip, 0.45) * 0.2;

    // ---- Pollen / sand ----
    const desert = survivalActive;

    particleMaterial.color.set(desert ? 0xe8c78c : 0xfff2c8);
    particleMaterial.size = desert ? 0.14 : 0.11;
    particleMaterial.opacity = (desert ? 0.55 : 0.6) * (0.25 + 0.75 * daylight);

    const px = player.position.x;
    const pz = player.position.z;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const index = i * 3;
        const seed = particleSeeds[i];

        if (desert) {
            particlePositions[index] += (3.4 + Math.sin(time * 0.4 + seed) * 1.2) * delta;
            particlePositions[index + 1] += Math.sin(time * 1.3 + seed) * 0.25 * delta;
            particlePositions[index + 2] += 0.8 * delta;
        } else {
            particlePositions[index] += (0.25 + Math.sin(time * 0.3 + seed) * 0.3) * delta;
            particlePositions[index + 1] += (0.08 + Math.sin(time * 0.6 + seed) * 0.12) * delta;
            particlePositions[index + 2] += Math.cos(time * 0.25 + seed) * 0.25 * delta;
        }

        particlePositions[index] = wrapRange(particlePositions[index], px, PARTICLE_BOX);
        particlePositions[index + 2] = wrapRange(particlePositions[index + 2], pz, PARTICLE_BOX);

        if (particlePositions[index + 1] > 9) particlePositions[index + 1] = 0.3;
        if (particlePositions[index + 1] < 0.2) particlePositions[index + 1] = 8.5;
    }

    particleAttribute.needsUpdate = true;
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
        playUiClick();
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

    faceDirection(eve, dx, dz, delta);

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
        justifyContent: "center",
        alignItems: "center",
        padding: "25px",
        boxSizing: "border-box",
        background: "rgba(0,0,0,0.5)",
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

// -----------------------------------------------------
// PHYSICS
// -----------------------------------------------------
// The player is about 2.7 units tall (roughly 1.8 m),
// so 1 unit is about 0.67 m. These values give real-world
// gravity (9.8 m/s^2) and a jump of about 0.9 m.

const GRAVITY = 14.7;
const JUMP_SPEED = 6.4;
const TERMINAL_VELOCITY = 38;
const WALK_SPEED = 6.2;

let verticalVelocity = 0;
let isJumping = false;
let landingDip = 0;

function jump() {
    if (
        !started ||
        isJumping ||
        dialoguePanel ||
        yearCutsceneActive ||
        endingActive ||
        familyStoryCutsceneActive ||
        (endingComplete && !survivalActive)
    ) return;

    verticalVelocity = JUMP_SPEED;
    isJumping = true;

    playJumpSound();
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
        // The player can move north through the gate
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

function angleDifference(from, to) {
    return (
        ((to - from + Math.PI) % (Math.PI * 2) + Math.PI * 2) %
        (Math.PI * 2)
    ) - Math.PI;
}

// Characters and animals face -Z at rotation 0, so this turns
// them smoothly towards the direction they are travelling.
function faceDirection(object, dx, dz, delta, rate = 10) {
    if (Math.hypot(dx, dz) < 0.0001) return;

    const target = Math.atan2(-dx, -dz);
    const difference = angleDifference(object.rotation.y, target);

    object.rotation.y += difference * (1 - Math.exp(-rate * delta));
}

let playerVelocityX = 0;
let playerVelocityZ = 0;
let gaitPhase = 0;
let lastStepIndex = 0;

function updatePlayerMovement(delta, animationTime) {
    const input = getMovementInput();

    let targetVelocityX = 0;
    let targetVelocityZ = 0;

    if (input.moving) {
        targetVelocityX = (
            -input.forward * Math.sin(cameraYaw) +
            input.sideways * Math.cos(cameraYaw)
        ) * WALK_SPEED;

        targetVelocityZ = (
            -input.forward * Math.cos(cameraYaw) -
            input.sideways * Math.sin(cameraYaw)
        ) * WALK_SPEED;
    }

    // Strong grip on the ground, very little control in the air.
    const traction = isJumping ? 2.2 : (input.moving ? 14 : 18);
    const blend = 1 - Math.exp(-traction * delta);

    playerVelocityX += (targetVelocityX - playerVelocityX) * blend;
    playerVelocityZ += (targetVelocityZ - playerVelocityZ) * blend;

    const startX = player.position.x;
    const startZ = player.position.z;

    movePlayer(playerVelocityX * delta, playerVelocityZ * delta);

    const moved = Math.hypot(
        player.position.x - startX,
        player.position.z - startZ
    );

    const expected = Math.hypot(playerVelocityX, playerVelocityZ) * delta;

    // Hitting a tree or rock kills momentum.
    if (expected > 0.0001 && moved < expected * 0.6) {
        playerVelocityX *= 0.6;
        playerVelocityZ *= 0.6;
    }

    const speed = moved / Math.max(delta, 0.0001);
    const gait = Math.min(1, speed / WALK_SPEED);

    if (speed > 0.4) {
        faceDirection(player, playerVelocityX, playerVelocityZ, delta, 12);
    }

    const settle = Math.exp(-delta * 10);

    if (isJumping) {
        // Tuck the legs and raise the arms in the air
        legs[0].rotation.x += (-0.55 - legs[0].rotation.x) * (1 - settle);
        legs[1].rotation.x += (0.35 - legs[1].rotation.x) * (1 - settle);
        arms[0].rotation.x += (-0.9 - arms[0].rotation.x) * (1 - settle);
        arms[1].rotation.x += (-0.9 - arms[1].rotation.x) * (1 - settle);

    } else if (speed > 0.4) {
        gaitPhase += speed * delta * 1.35;

        const swing = Math.sin(gaitPhase);

        legs[0].rotation.x = swing * 0.75 * gait;
        legs[1].rotation.x = -swing * 0.75 * gait;
        arms[0].rotation.x = -swing * 0.55 * gait;
        arms[1].rotation.x = swing * 0.55 * gait;

        body.position.y = 1.35 + Math.abs(Math.sin(gaitPhase)) * 0.05 * gait;
        body.rotation.x = -0.08 * gait;

        const stepIndex = Math.floor(gaitPhase / Math.PI);

        if (stepIndex !== lastStepIndex) {
            lastStepIndex = stepIndex;

            playFootstep(
                getSurfaceAt(player.position.x, player.position.z),
                0.6 + gait * 0.6
            );
        }

    } else {
        // Standing still: settle the limbs and breathe gently.
        arms.forEach(arm => { arm.rotation.x *= settle; });
        legs.forEach(leg => { leg.rotation.x *= settle; });

        body.position.y += (1.35 - body.position.y) * (1 - settle);
        body.rotation.x *= settle;
    }

    if (!isJumping && speed <= 0.4) {
        body.scale.y = 1 + Math.sin(animationTime * 1.8) * 0.008;
    }
}

// =====================================================
// JUMP UPDATE
// =====================================================

function updateJump(delta) {
    if (!isJumping) return;

    // Two sub-steps keep landings accurate on slow frames.
    const steps = 2;
    const dt = delta / steps;

    for (let i = 0; i < steps; i++) {
        verticalVelocity = Math.max(
            verticalVelocity - GRAVITY * dt,
            -TERMINAL_VELOCITY
        );

        player.position.y += verticalVelocity * dt;

        if (player.position.y <= 0) {
            const impact = Math.abs(verticalVelocity);

            player.position.y = 0;
            verticalVelocity = 0;
            isJumping = false;

            landingDip = Math.min(impact * 0.045, 0.45);

            playLandSound(impact);

            break;
        }
    }
}

// =====================================================
// CAMERA FOLLOW
// =====================================================

let lastCameraTime = performance.now();

function getCameraTarget() {
    const distance = 9;

    return {
        x: player.position.x + Math.sin(cameraYaw) * distance,
        y:
            player.position.y * 0.6 +
            5 +
            cameraPitch * 5 -
            landingDip * 0.6,
        z: player.position.z + Math.cos(cameraYaw) * distance
    };
}

function snapCamera() {
    const target = getCameraTarget();

    camera.position.x = target.x;
    camera.position.y = target.y;
    camera.position.z = target.z;
}

function updateCamera() {
    const now = performance.now();
    const dt = Math.min((now - lastCameraTime) / 1000, 0.05);

    lastCameraTime = now;

    landingDip *= Math.exp(-dt * 6);

    const target = getCameraTarget();

    // Frame-rate independent smoothing
    const k = 1 - Math.exp(-dt * 9);

    camera.position.x += (target.x - camera.position.x) * k;
    camera.position.y += (target.y - camera.position.y) * k;
    camera.position.z += (target.z - camera.position.z) * k;

    if (camera.position.y < 0.7) camera.position.y = 0.7;

    camera.lookAt(
        player.position.x,
        player.position.y * 0.7 + 1.5,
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

// =====================================================
// REALISTIC PROCEDURAL AUDIO
// (all sounds are generated live - no files needed)
// =====================================================

let audioContext = null;
let audioReady = false;
let masterGain = null;
let reverbSend = null;
let whiteNoise = null;
let pinkNoise = null;
let brownNoise = null;

const audioLayers = {};

let birdTimer = 3;
let crackleTimer = 0;
let lastAudioMs = performance.now();

function createNoiseBuffer(type, seconds) {
    const length = Math.floor(audioContext.sampleRate * seconds);
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === "white") {
        for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }

    } else if (type === "pink") {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;

            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;

            data[i] =
                (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;

            b6 = white * 0.115926;
        }

    } else {
        let last = 0;

        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;

            last = (last + 0.02 * white) / 1.02;
            data[i] = last * 3.5;
        }
    }

    return buffer;
}

function createImpulseResponse(seconds, decay) {
    const length = Math.floor(audioContext.sampleRate * seconds);
    const impulse = audioContext.createBuffer(2, length, audioContext.sampleRate);

    for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);

        for (let i = 0; i < length; i++) {
            data[i] =
                (Math.random() * 2 - 1) *
                Math.pow(1 - i / length, decay);
        }
}

    return impulse;
}

function addLfo(param, rate, depth, type = "sine") {
    const lfo = audioContext.createOscillator();

    lfo.type = type;
    lfo.frequency.value = rate;

    const amount = audioContext.createGain();

    amount.gain.value = depth;

    lfo.connect(amount);
    amount.connect(param);
    lfo.start();
}

function makeLoopLayer(buffer, filterSpecs, lfoSpecs = []) {
    const source = audioContext.createBufferSource();

    source.buffer = buffer;
    source.loop = true;

    let node = source;
    const filters = [];

    for (const spec of filterSpecs) {
        const filter = audioContext.createBiquadFilter();

        filter.type = spec.type;
        filter.frequency.value = spec.freq;
        filter.Q.value = spec.q || 0.7;

        node.connect(filter);
        node = filter;
        filters.push(filter);
    }

    const mod = audioContext.createGain();
    mod.gain.value = 1;

    const vol = audioContext.createGain();
    vol.gain.value = 0;

    node.connect(mod);
    mod.connect(vol);
    vol.connect(masterGain);

    for (const lfo of lfoSpecs) {
        addLfo(
            lfo.target === "filter" ? filters[0].frequency : mod.gain,
            lfo.rate,
            lfo.depth
        );
    }

    source.start(0, Math.random() * (buffer.duration * 0.5));

    return { source, filters, mod, vol };
}

function fadeLayer(layer, target, timeConstant = 0.6) {
    if (!layer) return;

    layer.vol.gain.setTargetAtTime(
        target,
        audioContext.currentTime,
        timeConstant
    );
}

// -----------------------------------------------------
// START
// -----------------------------------------------------

function startAmbientSounds() {
    if (audioContext) {
        audioContext.resume?.();
        return;
    }

    try {
        audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

        const compressor = audioContext.createDynamicsCompressor();

        compressor.threshold.value = -18;
        compressor.knee.value = 24;
        compressor.ratio.value = 3.5;
        compressor.attack.value = 0.01;
        compressor.release.value = 0.25;

        masterGain = audioContext.createGain();
        masterGain.gain.value = 0.9;

        masterGain.connect(compressor);
        compressor.connect(audioContext.destination);

        // Reverb so sounds feel like they are outdoors
        const convolver = audioContext.createConvolver();
        convolver.buffer = createImpulseResponse(2.4, 2.6);

        reverbSend = audioContext.createGain();
        reverbSend.gain.value = 0.4;

        const reverbReturn = audioContext.createGain();
        reverbReturn.gain.value = 0.5;

        reverbSend.connect(convolver);
        convolver.connect(reverbReturn);
        reverbReturn.connect(masterGain);

        whiteNoise = createNoiseBuffer("white", 2);
        pinkNoise = createNoiseBuffer("pink", 4);
        brownNoise = createNoiseBuffer("brown", 4);

        audioLayers.windEden = makeLoopLayer(
            pinkNoise,
            [{ type: "bandpass", freq: 520, q: 0.45 }, { type: "lowpass", freq: 1500 }],
            [{ target: "gain", rate: 0.11, depth: 0.35 }, { target: "filter", rate: 0.07, depth: 240 }]
        );

        audioLayers.leaves = makeLoopLayer(
            whiteNoise,
            [{ type: "highpass", freq: 3200 }, { type: "lowpass", freq: 7800 }],
            [{ target: "gain", rate: 0.23, depth: 0.5 }]
        );

        audioLayers.river = makeLoopLayer(
            pinkNoise,
            [{ type: "bandpass", freq: 850, q: 0.35 }, { type: "lowpass", freq: 2600 }],
            [{ target: "gain", rate: 0.4, depth: 0.12 }]
        );

        audioLayers.babble = makeLoopLayer(
            whiteNoise,
            [{ type: "bandpass", freq: 3600, q: 0.8 }],
            [{ target: "gain", rate: 1.3, depth: 0.35 }]
        );

        audioLayers.depths = makeLoopLayer(
            brownNoise,
            [{ type: "lowpass", freq: 150 }],
            [{ target: "gain", rate: 0.05, depth: 0.3 }]
        );

        audioLayers.desertWind = makeLoopLayer(
            pinkNoise,
            [{ type: "bandpass", freq: 650, q: 0.3 }, { type: "lowpass", freq: 2400 }],
            [{ target: "gain", rate: 0.09, depth: 0.5 }, { target: "filter", rate: 0.05, depth: 300 }]
        );

        audioLayers.sandHiss = makeLoopLayer(
            whiteNoise,
            [{ type: "highpass", freq: 1800 }, { type: "lowpass", freq: 5200 }],
            [{ target: "gain", rate: 0.17, depth: 0.6 }]
        );

        audioLayers.fire = makeLoopLayer(
            brownNoise,
            [{ type: "lowpass", freq: 320 }],
            [{ target: "gain", rate: 5, depth: 0.25 }]
        );

        // Low unsettling drone for the Depths
        const droneVolume = audioContext.createGain();
        droneVolume.gain.value = 0;
        droneVolume.connect(masterGain);

        for (const frequency of [48, 48.7, 72.3]) {
            const oscillator = audioContext.createOscillator();

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;
            oscillator.connect(droneVolume);
            oscillator.start();
        }

        audioLayers.drone = { vol: droneVolume };

        // Crickets at night
        const cricketOscillator = audioContext.createOscillator();
        cricketOscillator.type = "sine";
        cricketOscillator.frequency.value = 4600;

        const cricketTremolo = audioContext.createGain();
        cricketTremolo.gain.value = 0.5;
        addLfo(cricketTremolo.gain, 17, 0.5, "square");

        const cricketGate = audioContext.createGain();
        cricketGate.gain.value = 0.5;
        addLfo(cricketGate.gain, 0.45, 0.5, "square");

        const cricketVolume = audioContext.createGain();
        cricketVolume.gain.value = 0;

        cricketOscillator.connect(cricketTremolo);
        cricketTremolo.connect(cricketGate);
        cricketGate.connect(cricketVolume);
        cricketVolume.connect(masterGain);
        cricketOscillator.start();

        audioLayers.crickets = { vol: cricketVolume };

        audioReady = true;
        lastAudioMs = performance.now();

        // Pause the sound when the player leaves the tab
        document.addEventListener("visibilitychange", () => {
            if (!audioContext) return;

            if (document.hidden) audioContext.suspend?.();
            else audioContext.resume?.();
        });

    } catch (error) {
        console.warn("Ambient sound could not start:", error);

        audioContext = null;
        audioReady = false;
    }
}

// -----------------------------------------------------
// SOUND BUILDING BLOCKS
// -----------------------------------------------------

function noiseBurst({
    filterType = "bandpass",
    freq = 1500,
    q = 1,
    duration = 0.1,
    peak = 0.1,
    attack = 0.005,
    delay = 0,
    send = 0
}) {
    if (!audioReady) return;

    const t = audioContext.currentTime + delay;

    const source = audioContext.createBufferSource();
    source.buffer = whiteNoise;

    const filter = audioContext.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    if (send > 0 && reverbSend) {
        const reverbAmount = audioContext.createGain();
        reverbAmount.gain.value = send;

        gain.connect(reverbAmount);
        reverbAmount.connect(reverbSend);
    }

    const maxOffset = Math.max(0, (whiteNoise.duration || 2) - duration - 0.1);

    source.start(t, Math.random() * maxOffset);
    source.stop(t + duration + 0.05);
}

function tone({
    type = "sine",
    from = 440,
    to = null,
    duration = 0.2,
    peak = 0.1,
    attack = 0.005,
    delay = 0,
    send = 0,
    filterFreq = null
}) {
    if (!audioReady) return;

    const t = audioContext.currentTime + delay;

    const oscillator = audioContext.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, t);

    if (to !== null) {
        oscillator.frequency.exponentialRampToValueAtTime(
            Math.max(to, 1),
            t + duration
        );
    }

    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    let node = oscillator;

    if (filterFreq) {
        const filter = audioContext.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = filterFreq;

        node.connect(filter);
        node = filter;
    }

    node.connect(gain);
    gain.connect(masterGain);

    if (send > 0 && reverbSend) {
        const reverbAmount = audioContext.createGain();
        reverbAmount.gain.value = send;

        gain.connect(reverbAmount);
        reverbAmount.connect(reverbSend);
    }

    oscillator.start(t);
    oscillator.stop(t + duration + 0.05);
}

// -----------------------------------------------------
// SOUND EFFECTS
// -----------------------------------------------------

function getSurfaceAt(x, z) {
    if (survivalActive) {
        return z > 118 ? "sand" : "grass";
    }

    if (Math.abs(x + 42) < 8) return "sand";

    for (const rect of edenPathRects) {
        if (x > rect.minX && x < rect.maxX && z > rect.minZ && z < rect.maxZ) {
            return "dirt";
        }
    }

    return "grass";
}

function playFootstep(surface, power = 1) {
    if (!audioReady) return;

    const variation = 0.85 + Math.random() * 0.3;

    if (surface === "sand") {
        noiseBurst({ freq: 1100 * variation, q: 0.6, duration: 0.17, peak: 0.11 * power, attack: 0.03 });
        noiseBurst({ filterType: "lowpass", freq: 300, q: 0.7, duration: 0.1, peak: 0.05 * power });

    } else if (surface === "dirt") {
        noiseBurst({ freq: 1300 * variation, q: 1.1, duration: 0.07, peak: 0.13 * power });
        tone({ from: 95 * variation, to: 55, duration: 0.09, peak: 0.07 * power });

    } else {
        noiseBurst({ freq: 2100 * variation, q: 0.7, duration: 0.1, peak: 0.1 * power, attack: 0.012 });
        noiseBurst({ filterType: "lowpass", freq: 250, q: 0.7, duration: 0.08, peak: 0.05 * power });
    }
}

function playJumpSound() {
    playFootstep(getSurfaceAt(player.position.x, player.position.z), 0.6);
}

function playLandSound(impact) {
    if (!audioReady) return;

    const strength = Math.min(0.3, impact * 0.025);

    tone({ from: 120, to: 42, duration: 0.22, peak: strength });
    noiseBurst({ filterType: "lowpass", freq: 500, duration: 0.15, peak: strength * 0.8 });

    playFootstep(getSurfaceAt(player.position.x, player.position.z), 1.2);
}

function playChime() {
    if (!audioReady) return;

    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
        tone({ from: frequency, duration: 1.8, peak: 0.07, attack: 0.01, delay: i * 0.09, send: 0.6 });
        tone({ from: frequency * 2.01, duration: 1.0, peak: 0.02, attack: 0.01, delay: i * 0.09, send: 0.6 });
    });
}

function playPickupSound(type) {
    if (!audioReady) return;

    if (type === "wood") {
        tone({ from: 190, to: 120, duration: 0.1, peak: 0.12 });
        noiseBurst({ freq: 900, q: 1.5, duration: 0.06, peak: 0.1 });

    } else if (type === "stone") {
        noiseBurst({ filterType: "highpass", freq: 2000, duration: 0.05, peak: 0.1 });
        tone({ from: 1200, to: 700, duration: 0.08, peak: 0.07 });

    } else {
        tone({ from: 300, to: 620, duration: 0.09, peak: 0.1 });
        noiseBurst({ filterType: "lowpass", freq: 900, duration: 0.07, peak: 0.05 });
    }
}

function playBuildSound() {
    if (!audioReady) return;

    for (let i = 0; i < 4; i++) {
        noiseBurst({ freq: 800, q: 1.2, duration: 0.07, peak: 0.13, delay: i * 0.28 });
        tone({ from: 150, to: 80, duration: 0.12, peak: 0.1, delay: i * 0.28 });
    }

    setTimeout(playChime, 1200);
}

function playGateCreak() {
    if (!audioReady) return;

    tone({ type: "sawtooth", from: 52, to: 88, duration: 2.6, peak: 0.07, attack: 0.4, filterFreq: 420, send: 0.5 });
    tone({ type: "sawtooth", from: 78, to: 61, duration: 2.2, peak: 0.04, attack: 0.6, delay: 0.3, filterFreq: 360, send: 0.5 });
    noiseBurst({ freq: 520, q: 4, duration: 2.4, peak: 0.04, attack: 0.5, send: 0.4 });
}

function playUiClick() {
    if (!audioReady) return;

    tone({ from: 880, to: 700, duration: 0.05, peak: 0.04 });
    noiseBurst({ freq: 3000, q: 1, duration: 0.03, peak: 0.02 });
}

function playGrowl(kind) {
    if (!audioReady) return;

    const base = kind === "lion" ? 62 : 95;
    const t = audioContext.currentTime;

    const oscillator = audioContext.createOscillator();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(base * 1.2, t);
    oscillator.frequency.exponentialRampToValueAtTime(base * 0.8, t + 1.2);

    addLfo(oscillator.frequency, 22, base * 0.08);

    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;

    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.2);
    gain.gain.setValueAtTime(0.12, t + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    oscillator.start(t);
    oscillator.stop(t + 1.4);

    noiseBurst({ filterType: "lowpass", freq: 700, duration: 1.2, peak: 0.07, attack: 0.2 });
}

function playBirdCall() {
    if (!audioReady) return;

    const start = audioContext.currentTime + 0.02;
    const notes = 2 + Math.floor(Math.random() * 4);
    const baseFrequency = random(2200, 4200);
    const rising = Math.random() < 0.5;

    const panner = audioContext.createStereoPanner
        ? audioContext.createStereoPanner()
        : audioContext.createGain();

    if (panner.pan) panner.pan.value = random(-0.9, 0.9);

    const output = audioContext.createGain();
    output.gain.value = random(0.03, 0.07);

    output.connect(panner);
    panner.connect(masterGain);

    if (reverbSend) {
        const reverbAmount = audioContext.createGain();
        reverbAmount.gain.value = 0.5;

        panner.connect(reverbAmount);
        reverbAmount.connect(reverbSend);
    }

    let t = start;

    for (let i = 0; i < notes; i++) {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        const duration = random(0.05, 0.13);
        const from = baseFrequency * random(0.9, 1.15);
        const to = from * (rising ? random(1.15, 1.5) : random(0.65, 0.9));

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(from, t);
        oscillator.frequency.exponentialRampToValueAtTime(to, t + duration);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(1, t + duration * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

        oscillator.connect(gain);
        gain.connect(output);

        oscillator.start(t);
        oscillator.stop(t + duration + 0.02);

        t += duration + random(0.04, 0.12);
    }
}

// -----------------------------------------------------
// AMBIENCE UPDATE (runs every frame)
// -----------------------------------------------------

function updateAmbientSounds() {
    if (!audioContext || !audioReady) return;

    const nowMs = performance.now();
    const dt = Math.min(0.2, (nowMs - lastAudioMs) / 1000);

    lastAudioMs = nowMs;

    const x = player.position.x;
    const z = player.position.z;

    const inEden = !survivalActive;
    const inDepths = inEden && z < -55 && Math.abs(x) < 60;
    const inWoods = inEden && x > 50 && z < 30;
    const daylight = getDaylight();

    const riverDistance = Math.abs(x + 42);
    const riverVolume = inEden
        ? Math.pow(Math.max(0, 1 - riverDistance / 36), 1.6)
        : 0;

    fadeLayer(audioLayers.windEden, inEden ? (inDepths ? 0.1 : inWoods ? 0.1 : 0.06) : 0);
    fadeLayer(audioLayers.leaves, inEden && !inDepths ? (inWoods ? 0.035 : 0.018) : 0);
    fadeLayer(audioLayers.river, riverVolume * 0.42);
    fadeLayer(audioLayers.babble, riverVolume * 0.07);
    fadeLayer(audioLayers.depths, inDepths ? 0.35 : 0, 1.2);
    fadeLayer(audioLayers.drone, inDepths ? 0.05 : 0, 1.5);

    fadeLayer(audioLayers.desertWind, survivalActive ? 0.1 + (z > 300 ? 0.08 : 0) : 0, 1.2);
    fadeLayer(audioLayers.sandHiss, survivalActive ? 0.03 + (z > 300 ? 0.03 : 0) : 0, 1.2);

    fadeLayer(
        audioLayers.crickets,
        inEden && !inDepths ? Math.pow(1 - daylight, 2) * 0.012 : 0,
        1.0
    );

    // Campfire crackle gets louder as you get closer
    let fireVolume = 0;

    if (survivalCamp) {
        const fireDistance = distance2D(
            x, z,
            survivalCamp.position.x,
            survivalCamp.position.z
        );

        fireVolume = Math.pow(Math.max(0, 1 - fireDistance / 30), 2);
    }

    fadeLayer(audioLayers.fire, fireVolume * 0.09, 0.4);

    crackleTimer -= dt;

    if (fireVolume > 0.02 && crackleTimer <= 0) {
        noiseBurst({
            filterType: "highpass",
            freq: 1500 + Math.random() * 2500,
            duration: 0.015 + Math.random() * 0.03,
            peak: (0.02 + Math.random() * 0.06) * fireVolume
        });

        crackleTimer = 0.05 + Math.random() * 0.35;
    }

    // Birdsong in the Garden during the day
    birdTimer -= dt;

    if (birdTimer <= 0) {
        if (inEden && !inDepths && daylight > 0.55) {
            playBirdCall();
        }

        birdTimer = inWoods ? random(1.2, 5) : random(2.5, 9);
    }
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
                playChime();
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

// Desert textures
const sandTexture = makeProceduralTexture(256, paintSandTexture, 300 / 7, 480 / 7);

applyTexture(sandMaterial, sandTexture, 0.9);
applyTexture(duneMaterial, cloneTexture(sandTexture, 4, 4), 0.9);
applyTexture(desertRockMaterial, cloneTexture(rockTexture, 1, 1), 1.6);
applyTexture(woodMaterial, cloneTexture(barkTexture, 1, 1), 1.0);

scatterPatches(
    [0xe8cc92, 0xb98d52, 0xcf9d5f, 0xdcb97c].map(makePatchMaterial),
    IS_MOBILE ? 70 : 130,
    { minX: -140, maxX: 140, minZ: 125, maxZ: 560, minRadius: 7, maxRadius: 22 },
    -0.06
);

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
// EXTENDED NORTH TO OVERLAP EDEN
// =====================================================

// Eden ground reaches z = 115.
// This desert ground begins at z = 95.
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

// Smaller sandy edges so the entrance blends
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

// The two gate pillars are solid.
for (const side of [-1, 1]) {
    desertColliders.push({ x: side * 15, z: 112, radius: 2.1 });
}

// =====================================================
// OPEN EDEN GATES
// =====================================================

function openEdenGates() {
    if (!gateBars) return;

    // Remove the bars visually so the entrance is open.
    gateBars.visible = false;

    playGateCreak();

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

// A curved, tapered frond that droops at the tip.
const palmFrondGeometry = (() => {
    const geometry = new THREE.PlaneGeometry(1, 1, 2, 10);
    const position = geometry.attributes.position;

    if (position && typeof position.count === "number") {
        for (let i = 0; i < position.count; i++) {
            const x = position.getX(i);
            const t = position.getY(i) + 0.5;

            const width = 0.62 * (1 - t * 0.8) * (1 + Math.sin(t * Math.PI) * 0.35);
            const length = 4.6;

            position.setXYZ(
                i,
                x * width * 2,
                1.0 * t - 1.9 * t * t,
                t * length
            );
        }

        geometry.computeVertexNormals();
    }

    return geometry;
})();

const palmFrondMaterial = new THREE.MeshStandardMaterial({
    color: 0x4d7a35,
    roughness: 0.85,
    side: THREE.DoubleSide
});

function createPalm(x, z) {
    const palm = new THREE.Group();

    const lean = (Math.random() - 0.5) * 0.35;
    const segments = 6;

    // Slightly curved trunk made from stacked segments
    for (let i = 0; i < segments; i++) {
        const t = i / segments;

        const segment = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.34 - t * 0.12,
                0.42 - t * 0.12,
                1.25,
                8
            ),
            trunkMaterial
        );

        segment.position.set(
            Math.sin(lean) * i * 0.45,
            0.6 + i * 1.15,
            0
        );

        segment.rotation.z = -lean * 0.5;
        segment.castShadow = true;

        palm.add(segment);
    }

    const crown = new THREE.Group();

    crown.position.set(
        Math.sin(lean) * (segments - 0.4) * 0.45,
        0.6 + segments * 1.15,
        0
    );

    const frondCount = 9;

    for (let i = 0; i < frondCount; i++) {
        const frond = new THREE.Mesh(palmFrondGeometry, palmFrondMaterial);

        frond.rotation.y = (i / frondCount) * Math.PI * 2 + Math.random() * 0.3;
        frond.rotation.x = -0.15 - Math.random() * 0.25;
        frond.castShadow = true;

        crown.add(frond);
    }

    // Coconuts
    const coconutMaterial = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 0.8 });

    for (let i = 0; i < 3; i++) {
        const coconut = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 8, 6),
            coconutMaterial
        );

        coconut.position.set(
            Math.cos(i * 2.1) * 0.3,
            -0.25,
            Math.sin(i * 2.1) * 0.3
        );

        crown.add(coconut);
    }

    palm.add(crown);

    palm.position.set(x, 0, z);
    palm.rotation.y = Math.random() * Math.PI * 2;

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
setupOasisWater();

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
    const { group, legs } = buildDesertAnimal(type);

    group.position.set(x, 0, z);
    scene.add(group);

    survivalAnimals.push({
        group,
        type,
        legs,
        originX: x,
        originZ: z,
        phase: Math.random() * 10,
        growlCooldown: 0,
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
// ALWAYS CREATED, BOTTOM-CENTRE, MOBILE FRIENDLY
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

    playChime();

    showMessage("Survival quest completed!");
}

// =====================================================
// SURVIVAL HUD UPDATE
// (ONLY ONE COPY OF THIS FUNCTION - the duplicate
// declaration was what stopped the whole script)
// =====================================================

function updateSurvivalHUD() {
    if (!survivalHUD) return;

    survivalHUD.style.display = survivalActive ? "block" : "none";

    const healthEl = document.getElementById("health");
    const hungerEl = document.getElementById("hunger");
    const resourceEl = document.getElementById("resources");

    if (healthEl) {
        healthEl.textContent =
            `Health: ${Math.max(0, Math.round(survivalHealth))}`;
    }

    if (hungerEl) {
        hungerEl.textContent =
            `Hunger: ${Math.max(0, Math.round(survivalHunger))}`;
    }

    if (resourceEl) {
        resourceEl.textContent =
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

    playBuildSound();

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

    playBuildSound();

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

            playPickupSound(pickup.type);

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

        playPickupSound("food");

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

        const predator =
            animal.type === "wolf" ||
            animal.type === "lion";

        let moving = false;

        if (predator) {
            const dx = player.position.x - group.position.x;
            const dz = player.position.z - group.position.z;
            const distance = Math.hypot(dx, dz);

            if (distance < 16 && distance > 2) {
                group.position.x += dx / distance * animal.speed * delta;
                group.position.z += dz / distance * animal.speed * delta;

                faceDirection(group, dx, dz, delta, 8);
                moving = true;

                animal.growlCooldown -= delta;

                if (distance < 12 && animal.growlCooldown <= 0) {
                    playGrowl(animal.type);
                    animal.growlCooldown = random(4, 8);
                }

            } else if (distance >= 24) {
                // Return home when the player is far away
                const homeX = animal.originX - group.position.x;
                const homeZ = animal.originZ - group.position.z;
                const homeDistance = Math.hypot(homeX, homeZ);

                if (homeDistance > 2) {
                    group.position.x += homeX / homeDistance * animal.speed * 0.4 * delta;
                    group.position.z += homeZ / homeDistance * animal.speed * 0.4 * delta;

                    faceDirection(group, homeX, homeZ, delta, 4);
                    moving = true;
                }
            }

            if (distance < 2.5) {
                survivalHealth -= 12 * delta;
            }

        } else {
            const previousX = group.position.x;
            const previousZ = group.position.z;

            group.position.x =
                animal.originX +
                Math.sin(time * 0.5 + animal.phase) * 2;

            group.position.z =
                animal.originZ +
                Math.cos(time * 0.5 + animal.phase) * 2;

            faceDirection(
                group,
                group.position.x - previousX,
                group.position.z - previousZ,
                delta,
                5
            );

            moving = true;
        }

        if (moving) {
            animateLegs(
                animal.legs,
                time,
                predator ? 9 : 4,
                predator ? 0.7 : 0.35
            );
        } else {
            animal.legs.forEach(leg => { leg.rotation.x *= 0.9; });
        }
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

            faceDirection(eve, dx, dz, delta);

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

    player.rotation.y = Math.atan2(Math.sin(orbit) * 12, -Math.cos(orbit) * 9);
    eve.rotation.y = Math.atan2(-Math.sin(orbit) * 12, Math.cos(orbit) * 9);

    const cutsceneSwing = Math.sin(cutsceneElapsed * 6) * 0.5;

    legs[0].rotation.x = cutsceneSwing;
    legs[1].rotation.x = -cutsceneSwing;
    arms[0].rotation.x = -cutsceneSwing * 0.7;
    arms[1].rotation.x = cutsceneSwing * 0.7;

    eve.legs[0].rotation.x = -cutsceneSwing;
    eve.legs[1].rotation.x = cutsceneSwing;
    eve.arms[0].rotation.x = cutsceneSwing * 0.7;
    eve.arms[1].rotation.x = -cutsceneSwing * 0.7;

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
    snapCamera();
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

    // Backup: some browsers fire click but not pointerup.
    // startGame() ignores repeat calls, so this is safe.
    startGameButton.addEventListener("click", (event) => {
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
        const phase = animationTime * animal.speed + animal.phase;

        const previousX = group.position.x;
        const previousZ = group.position.z;

        group.position.x = animal.originX + Math.sin(phase) * 1.5;
        group.position.z = animal.originZ + Math.cos(phase) * 1.5;

        faceDirection(
            group,
            group.position.x - previousX,
            group.position.z - previousZ,
            delta,
            6
        );

        const hopping = animal.type === "rabbit";

        group.position.y = hopping
            ? Math.abs(Math.sin(animationTime * 6 + animal.phase)) * 0.22
            : 0;

        animateLegs(
            animal.legs,
            animationTime,
            hopping ? 6 : 4,
            hopping ? 0.7 : 0.35,
            hopping
        );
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

    updateRealism(delta, animationTime);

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

// =====================================================
// PART 2: CAIN AND ABEL
// =====================================================

// -----------------------------------------------------
// FINISH FAMILY INTRODUCTION
// -----------------------------------------------------

function finishFamilyIntroduction() {
    if (!familyStoryStarted || familyStoryStage !== 0) return;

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

    familyStoryStage = 8;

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
    if (familyStoryStage !== 8) return;

    familyStoryStage = 9;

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
    if (familyStoryFinaleShown || familyStoryStage !== 9) return;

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

// =====================================================
// SHADOWS FOR CHARACTERS AND ANIMALS
// =====================================================

[
    player,
    eve,
    cain,
    abel,
    seth,
    ...animals.map(animal => animal.group),
    ...survivalAnimals.map(animal => animal.group)
].forEach(group => {
    if (!group) return;

    group.traverse(object => {
        if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;
        }
    });
});
