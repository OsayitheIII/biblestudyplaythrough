import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ============================================================
// BIBLE ADVENTURE: GENESIS — EDEN + WILDERNESS SURVIVAL
// Player remains Adam. Eden quests 1–11 lead into survival.
// ============================================================

const WORLD_WIDTH = 300;
const EDEN_LENGTH = 230;
const DESERT_START = 105;
const DESERT_END = 345;

const scene = new THREE.Scene();
const edenSky = new THREE.Color(0x9cc9df);
const desertSky = new THREE.Color(0xd9a66d);
scene.background = edenSky.clone();
scene.fog = new THREE.Fog(edenSky, 65, 260);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 650);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.style.cssText = "position:fixed;inset:0;z-index:0;touch-action:none";
document.body.appendChild(renderer.domElement);

const startScreen = document.getElementById("startScreen");
const gameUI = document.getElementById("gameUI");
if (startScreen) Object.assign(startScreen.style, { position:"fixed", inset:"0", zIndex:"100", pointerEvents:"auto" });
if (gameUI) Object.assign(gameUI.style, { position:"fixed", inset:"0", zIndex:"5" });

scene.add(new THREE.HemisphereLight(0xdaf0ff, 0x52613a, 2));
const sunlight = new THREE.DirectionalLight(0xfff0d2, 2.5);
sunlight.position.set(-45, 90, 50);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048,2048);
sunlight.shadow.camera.left = -180;
sunlight.shadow.camera.right = 180;
sunlight.shadow.camera.top = 250;
sunlight.shadow.camera.bottom = -180;
scene.add(sunlight);
const originalSunlight = sunlight.intensity;

const mats = {
  grass:new THREE.MeshStandardMaterial({color:0x5c963f,roughness:1}),
  darkGrass:new THREE.MeshStandardMaterial({color:0x315b35,roughness:1}),
  trunk:new THREE.MeshStandardMaterial({color:0x68452b}),
  stone:new THREE.MeshStandardMaterial({color:0x777b78,roughness:1}),
  sand:new THREE.MeshStandardMaterial({color:0xc9a36c,roughness:1}),
  sandLight:new THREE.MeshStandardMaterial({color:0xd9b77f,roughness:1}),
  wood:new THREE.MeshStandardMaterial({color:0x79502d}),
  gold:new THREE.MeshStandardMaterial({color:0xffd45e,emissive:0x805000}),
  leaf:[0x34783c,0x468b43,0x285f35].map(c=>new THREE.MeshStandardMaterial({color:c}))
};

function plane(w,l,mat,x,z,y=0){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),mat);
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;
}

// Eden ground and paths
plane(WORLD_WIDTH,EDEN_LENGTH,mats.grass,0,0,-0.12);
plane(95,105,mats.darkGrass,85,-20,-0.08);
for(const [x,z,w,l] of [[0,10,15,75],[-20,10,50,7],[30,-5,65,6],[70,-20,65,7]])
  plane(w,l,new THREE.MeshStandardMaterial({color:0xb49a6c}),x,z,0.01);

// River
plane(9,220,new THREE.MeshStandardMaterial({color:0x278fc1,roughness:.18,metalness:.15,transparent:true,opacity:.88}),-42,0,.04);
for(const side of [-1,1]) plane(4,220,new THREE.MeshStandardMaterial({color:0x9b8759}),-42+side*6.2,0,.015);
const waterLines=[];
for(let i=0;i<45;i++){
  const m=new THREE.Mesh(new THREE.BoxGeometry(.15+Math.random()*.6,.025,.08),new THREE.MeshBasicMaterial({color:0xb6eaff,transparent:true,opacity:.65}));
  m.position.set(-42+(Math.random()-.5)*7,.12,-105+Math.random()*210);m.userData.speed=1.5+Math.random()*2;scene.add(m);waterLines.push(m);
}

// Collision lists. Eden tree/rock colliders are kept separate from desert props.
const treeColliders=[], rockColliders=[], desertColliders=[];
function addCollider(list,x,z,r){list.push({x,z,r});}
function makeTree(x,z,s=1,special=false){
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35*s,.55*s,3*s,7),mats.trunk);
  trunk.position.y=1.5*s;trunk.castShadow=true;g.add(trunk);
  const leaf=special?new THREE.MeshStandardMaterial({color:0x8c572d}):mats.leaf[Math.floor(Math.random()*mats.leaf.length)];
  for(let i=0;i<(special?4:3);i++){
    const c=new THREE.Mesh(new THREE.SphereGeometry((special?2.3:1.8)*s,8,7),leaf);
    c.position.set((Math.random()-.5)*s,(3.3+i*.75)*s,(Math.random()-.5)*s);c.castShadow=true;g.add(c);
  }
  if(special){
    for(let i=0;i<8;i++){
      const f=new THREE.Mesh(new THREE.SphereGeometry(.22*s,8,8),new THREE.MeshStandardMaterial({color:0xb51f24}));
      const a=i*Math.PI/4;f.position.set(Math.sin(a)*1.8*s,(3.5+Math.random()*2)*s,Math.cos(a)*1.8*s);g.add(f);
    }
    const ring=new THREE.Mesh(new THREE.TorusGeometry(3.5*s,.08,8,48),mats.gold);
    ring.rotation.x=Math.PI/2;ring.position.y=.15;g.add(ring);
  }
  g.position.set(x,0,z);scene.add(g);addCollider(treeColliders,x,z,special?2.8:1.6*s);return g;
}
for(let i=0;i<120;i++){
  const x=(Math.random()-.5)*140,z=(Math.random()-.5)*95;
  if(Math.abs(x)<12&&Math.abs(z-10)<22)continue;
  if(Math.abs(x+42)<10||Math.hypot(x,z+8)<9)continue;
  makeTree(x,z,.75+Math.random()*.6);
}
for(let i=0;i<100;i++)makeTree(85+(Math.random()-.5)*85,-20+(Math.random()-.5)*95,.9+Math.random()*.8);
for(let i=0;i<45;i++)makeTree((Math.random()-.5)*115,-85+(Math.random()-.5)*55,.8+Math.random()*.8);
makeTree(0,-8,1.5,true);

for(let i=0;i<85;i++){
  const x=(Math.random()-.5)*140,z=(Math.random()-.5)*105;if(Math.abs(x+42)<9)continue;
  const r=.5+Math.random()*1.1,m=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),mats.stone);
  m.position.set(x,.4,z);m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;scene.add(m);
  addCollider(rockColliders,x,z,1.1);
}
const flowers=[];
const flowerMats=[0xffe6a0,0xf2a7bb,0xffffff,0xbca8ef].map(c=>new THREE.MeshStandardMaterial({color:c}));
for(let i=0;i<180;i++){
  const g=new THREE.Group(),stem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.6,5),new THREE.MeshStandardMaterial({color:0x387d35}));
  stem.position.y=.3;g.add(stem);
  const p=new THREE.Mesh(new THREE.SphereGeometry(.16,7,6),flowerMats[Math.floor(Math.random()*flowerMats.length)]);
  p.position.y=.65;g.add(p);g.position.set((Math.random()-.5)*130,0,(Math.random()-.5)*100);
  if(Math.abs(g.position.x+42)<8)continue;scene.add(g);flowers.push(g);
}

// Adam
const player=new THREE.Group();scene.add(player);
const skin=new THREE.MeshStandardMaterial({color:0xb87950});
const robe=new THREE.MeshStandardMaterial({color:0xd9c5a0});
const hairMat=new THREE.MeshStandardMaterial({color:0x49301f});
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.1,4,8),robe);body.position.y=1.35;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),skin);head.position.y=2.35;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.43,12,8,0,Math.PI*2,0,Math.PI/2),hairMat);hair.position.y=2.52;player.add(hair);
const arms=[],legs=[];
for(const side of [-1,1]){
  const a=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.65,3,6),robe);a.position.set(side*.65,1.5,0);a.rotation.z=side*-.25;player.add(a);arms.push(a);
  const l=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.55,3,6),new THREE.MeshStandardMaterial({color:0x65452f}));l.position.set(side*.23,.45,0);player.add(l);legs.push(l);
}
player.position.set(0,0,18);

// Eve
let eve;
function createEve(){
  eve=new THREE.Group();
  const er=new THREE.MeshStandardMaterial({color:0x8fae82}),eh=new THREE.MeshStandardMaterial({color:0x49301f});
  const b=new THREE.Mesh(new THREE.CapsuleGeometry(.5,1.05,4,8),er);b.position.y=1.3;eve.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.4,12,10),skin);h.position.y=2.3;eve.add(h);
  const back=new THREE.Mesh(new THREE.SphereGeometry(.43,12,10),eh);back.scale.set(1,1.3,.75);back.position.set(0,2.25,.18);eve.add(back);
  const top=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8,0,Math.PI*2,0,Math.PI/2),eh);top.position.y=2.52;eve.add(top);
  eve.arms=[];eve.legs=[];
  for(const s of [-1,1]){
    const a=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.65,3,6),er);a.position.set(s*.58,1.45,0);eve.add(a);eve.arms.push(a);
    const l=new THREE.Mesh(new THREE.CapsuleGeometry(.15,.55,3,6),robe);l.position.set(s*.2,.4,0);eve.add(l);eve.legs.push(l);
  }
  scene.add(eve);eve.visible=false;
}
createEve();

// Garden animals
const animals=[];
function createAnimal(type,x,z){
  const g=new THREE.Group();
  const colors={rabbit:0xb6a18b,deer:0x9b6138,fox:0xc66a2e,sheep:0xe7e0d1,chicken:0xf0e4c7,cow:0xeee9dc,wolf:0x666b70,lion:0xb88a43};
  const mat=new THREE.MeshStandardMaterial({color:colors[type]||0xaaa});
  const b=new THREE.Mesh(new THREE.SphereGeometry(type==="lion"?.75:.55,10,8),mat);b.position.y=.8;g.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(type==="chicken"?.22:.3,9,8),mat);h.position.set(0,1.2,-.42);g.add(h);
  const animalLegs=[];
  for(const s of [-1,1])for(const f of [-1,1]){
    const l=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.5,5),mat);l.position.set(s*.3,.35,f*.28);g.add(l);animalLegs.push(l);
  }
  if(type==="rabbit")for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.4,3,5),mat);e.position.set(s*.14,1.65,-.4);g.add(e);}
  if(type==="deer")for(const s of [-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.035,.06,.65,5),mats.trunk);a.position.set(s*.2,1.65,-.4);g.add(a);}
  if(type==="fox"||type==="wolf"||type==="lion"){const t=new THREE.Mesh(new THREE.ConeGeometry(.25,.9,8),mat);t.position.set(0,.9,.7);t.rotation.x=-Math.PI/2;g.add(t);}
  g.position.set(x,0,z);scene.add(g);
  animals.push({group:g,legs:animalLegs,type,originX:x,originZ:z,phase:Math.random()*6,speed:.3+Math.random()*.5,desert:false});
}
for(let i=0;i<12;i++)createAnimal("rabbit",Math.random()*70-35,Math.random()*70-35);
for(let i=0;i<7;i++)createAnimal("deer",65+Math.random()*35,-45+Math.random()*50);
for(let i=0;i<5;i++)createAnimal("fox",65+Math.random()*35,-45+Math.random()*50);
for(let i=0;i<8;i++)createAnimal("sheep",Math.random()*55-20,Math.random()*55-10);

// Serpent
const serpent=new THREE.Group();
const serpentMat=new THREE.MeshStandardMaterial({color:0x397b3b});
const curve=new THREE.CatmullRomCurve3([[-1.5,.35,.8],[-1.1,.45,.1],[-.4,.35,-.5],[.4,.4,-.2],[.9,.55,.25],[1.1,.8,.65]].map(p=>new THREE.Vector3(...p)));
serpent.add(new THREE.Mesh(new THREE.TubeGeometry(curve,40,.2,8,false),serpentMat));
const sh=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),serpentMat);sh.scale.set(1.2,.8,1);sh.position.set(1.1,.85,.65);serpent.add(sh);
for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),mats.gold);e.position.set(1.35,1.02,.65+s*.22);serpent.add(e);}
serpent.position.set(3.5,0,-8);serpent.visible=false;scene.add(serpent);

// Quest story state
const originalQuests=[
  {name:"Explore the Garden",x:0,z:10,radius:13},
  {name:"Discover the River",x:-42,z:25,radius:10},
  {name:"Explore the Woods",x:85,z:-20,radius:16},
  {name:"Enter the Depths",x:0,z:-85,radius:18},
  {name:"Find the Forbidden Tree",x:0,z:-8,radius:8}
];
const eveQuests=[
 {name:"Go speak to Eve in the Garden",bounds:{minX:-28,maxX:28,minZ:-32,maxZ:40},spawn:{x:18,z:12},dialogue:["Hello! I am Eve. It is wonderful to finally meet you.","God has placed us in this beautiful Garden. There are so many things to discover!","I have been watching the animals. Each one is so different.","There is so much to explore. Perhaps we should visit the woods next!"]},
 {name:"Go speak to Eve in the Woods",bounds:{minX:55,maxX:125,minZ:-65,maxZ:25},spawn:{x:85,z:-20},dialogue:["There you are! I have been exploring these woods.","Look at all the creatures God has made.","Everything has its place in creation. I love discovering something new each day.","I think we should return to the centre of the Garden."]},
 {name:"Find Eve in the Centre of the Garden",bounds:{minX:-15,maxX:15,minZ:0,maxZ:28},spawn:{x:0,z:10},dialogue:["I have been thinking about everything God has given us.","We have this wonderful Garden, all these creatures, and each other.","God has given us instructions about the trees here. We must listen carefully.","I am grateful for this life and everything we have been given."]}
];
let questIndex=0,eveQuestIndex=-1,eveQuestStarted=false,eveQuestComplete=false;
let yearCutsceneActive=false,yearCutsceneComplete=false,cutsceneElapsed=0;
let serpentEncounterComplete=false,temptationStarted=false,endingActive=false,endingComplete=false,exileElapsed=0;
let survivalStarted=false, survivalQuest=0;
const survivalQuests=[
 "Gather 5 pieces of wood",
 "Gather 5 stones",
 "Collect 3 food supplies",
 "Build a campfire",
 "Build a shelter",
 "Explore the wilderness"
];
const questText=document.getElementById("questText"),questProgress=document.getElementById("questProgress");
function updateQuestUI(){
  let name="",progress="";
  if(questIndex<5){name=originalQuests[questIndex].name;progress=`${questIndex} / 11`;}
  else if(!eveQuestStarted){name="Listen to God";progress="5 / 11";}
  else if(!eveQuestComplete){name=eveQuests[eveQuestIndex].name;progress=`${6+eveQuestIndex} / 11`;}
  else if(!yearCutsceneComplete){name="A Year in Eden";progress="9 / 11";}
  else if(!serpentEncounterComplete){name="Find Eve at the Forbidden Tree";progress="10 / 11";}
  else if(!endingComplete){name="The Fall and Exile";progress="11 / 11";}
  else if(!survivalStarted){name="The Fall of Humanity";progress="11 / 11";}
  else {name=survivalQuests[survivalQuest]||"A New Life Outside Eden";progress=`SURVIVAL ${Math.min(survivalQuest+1,survivalQuests.length)} / ${survivalQuests.length}`;}
  if(questText)questText.textContent=name;if(questProgress)questProgress.textContent=progress;
}
updateQuestUI();

// Quest marker
const questArrow=new THREE.Group();
const astem=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.5,8),mats.gold);astem.position.y=1.5;questArrow.add(astem);
const ahead=new THREE.Mesh(new THREE.ConeGeometry(.4,.8,8),mats.gold);ahead.position.y=2.6;questArrow.add(ahead);
// A glowing ring makes the exact objective easy to spot on the ground.
const objectiveRing=new THREE.Mesh(new THREE.TorusGeometry(2.1,.12,8,36),new THREE.MeshBasicMaterial({color:0xffd45e,transparent:true,opacity:.9}));
objectiveRing.rotation.x=Math.PI/2;objectiveRing.position.y=.12;questArrow.add(objectiveRing);
scene.add(questArrow);

// Direction arrow floats above Adam and points horizontally towards the objective.
const playerDirectionArrow=new THREE.Group();
const directionShaft=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,1.25),mats.gold);
directionShaft.position.z=.48;playerDirectionArrow.add(directionShaft);
const directionTip=new THREE.Mesh(new THREE.ConeGeometry(.38,.8,8),mats.gold);
directionTip.rotation.x=Math.PI/2;directionTip.position.z=1.42;playerDirectionArrow.add(directionTip);
playerDirectionArrow.visible=false;scene.add(playerDirectionArrow);

// HUD message and dialogue
const messageElement=document.getElementById("message");let messageTimeout;
function showMessage(t){if(!messageElement)return;messageElement.textContent=t;messageElement.style.display="block";clearTimeout(messageTimeout);messageTimeout=setTimeout(()=>messageElement.style.display="none",3200);}
let dialoguePanel=null,dialogueIndex=0;
function startDialogue(speakerName,lines,onComplete){
 if(dialoguePanel)return;dialogueIndex=0;dialoguePanel=document.createElement("div");
 Object.assign(dialoguePanel.style,{position:"fixed",left:"50%",bottom:"25px",transform:"translateX(-50%)",width:"88%",maxWidth:"550px",padding:"22px",boxSizing:"border-box",background:"rgba(20,29,24,.97)",border:"2px solid #e5c16b",borderRadius:"14px",color:"white",textAlign:"center",zIndex:"40",fontFamily:"Georgia,serif",boxShadow:"0 5px 25px #0009"});
 const speaker=document.createElement("h2");speaker.textContent=speakerName;speaker.style.color="#f5d27a";speaker.style.marginTop="0";
 const text=document.createElement("p");text.style.fontSize="17px";text.style.lineHeight="1.6";
 const btn=document.createElement("button");btn.textContent="CLICK TO CONTINUE";
 Object.assign(btn.style,{padding:"13px 22px",background:"#b58a42",color:"white",border:"2px solid #f5d27a",borderRadius:"8px",fontWeight:"bold",marginTop:"12px",touchAction:"manipulation"});
 btn.onclick=()=>{dialogueIndex++;if(dialogueIndex>=lines.length){dialoguePanel.remove();dialoguePanel=null;onComplete?.();}else text.textContent=lines[dialogueIndex];};
 dialoguePanel.append(speaker,text,btn);document.body.appendChild(dialoguePanel);text.textContent=lines[0];
}
function createEveQuestLocation(i){const q=eveQuests[i];eve.position.set(q.spawn.x,0,q.spawn.z);eve.visible=true;chooseEveTarget();}
let eveTarget=null,eveAnimation=0;
function chooseEveTarget(){if(!eve||eveQuestIndex<0||eveQuestIndex>=eveQuests.length)return;const b=eveQuests[eveQuestIndex].bounds;eveTarget={x:b.minX+Math.random()*(b.maxX-b.minX),z:b.minZ+Math.random()*(b.maxZ-b.minZ)};}
function updateEve(dt){
 if(!eve?.visible||dialoguePanel)return;
 if(survivalStarted){const d=Math.hypot(player.position.x-eve.position.x,player.position.z-eve.position.z);if(d>5){const dx=player.position.x-eve.position.x,dz=player.position.z-eve.position.z,len=Math.hypot(dx,dz);eve.position.x+=dx/len*Math.min(2.1*dt,len);eve.position.z+=dz/len*Math.min(2.1*dt,len);eve.rotation.y=Math.atan2(dx,-dz);}return;}
 if(!eveTarget||eveQuestIndex<0||eveQuestIndex>=3)return;
 const dx=eveTarget.x-eve.position.x,dz=eveTarget.z-eve.position.z,d=Math.hypot(dx,dz);if(d<1.5){chooseEveTarget();return;}
 eve.position.x+=dx/d*1.35*dt;eve.position.z+=dz/d*1.35*dt;eve.rotation.y=Math.atan2(dx,-dz);eveAnimation+=dt*6;
 eve.legs[0].rotation.x=Math.sin(eveAnimation)*.45;eve.legs[1].rotation.x=-Math.sin(eveAnimation)*.45;
 const b=eveQuests[eveQuestIndex].bounds;eve.position.x=THREE.MathUtils.clamp(eve.position.x,b.minX,b.maxX);eve.position.z=THREE.MathUtils.clamp(eve.position.z,b.minZ,b.maxZ);
}

// Cutscene overlay
let cutsceneOverlay=null,cutsceneCaption=null,skipCutsceneButton=null;
function createCutsceneOverlay(title,caption){
 cutsceneOverlay?.remove();cutsceneOverlay=document.createElement("div");
 Object.assign(cutsceneOverlay.style,{position:"fixed",inset:"0",zIndex:"30",display:"flex",flexDirection:"column",justifyContent:"flex-end",alignItems:"center",padding:"25px",paddingBottom:"35px",boxSizing:"border-box",background:"linear-gradient(transparent,rgba(0,0,0,.72))",color:"white",textAlign:"center",fontFamily:"Georgia,serif",pointerEvents:"none"});
 const h=document.createElement("h1");h.textContent=title;h.style.color="#f5d27a";h.style.fontSize="26px";
 cutsceneCaption=document.createElement("p");cutsceneCaption.textContent=caption;Object.assign(cutsceneCaption.style,{fontSize:"18px",lineHeight:"1.5",textShadow:"0 2px 8px black",maxWidth:"600px"});
 skipCutsceneButton=document.createElement("button");skipCutsceneButton.textContent="SKIP CUTSCENE";
 Object.assign(skipCutsceneButton.style,{pointerEvents:"auto",padding:"13px 24px",marginTop:"12px",borderRadius:"8px",border:"2px solid #f5d27a",background:"#a97728",color:"white",fontWeight:"bold",touchAction:"manipulation"});
 cutsceneOverlay.append(h,cutsceneCaption,skipCutsceneButton);document.body.appendChild(cutsceneOverlay);
}
function startYearCutscene(){
 yearCutsceneActive=true;cutsceneElapsed=0;eve.visible=true;eveTarget=null;player.position.set(-3,0,15);eve.position.set(3,0,15);
 createCutsceneOverlay("A YEAR IN EDEN","Adam and Eve spend their days exploring God's creation...");
 skipCutsceneButton.onclick=finishYearCutscene;showMessage("A year passes in the Garden...");updateQuestUI();
}
function finishYearCutscene(){
 if(!yearCutsceneActive)return;yearCutsceneActive=false;yearCutsceneComplete=true;player.position.set(0,0,18);eve.position.set(7,0,-8);eveTarget=null;
 scene.background.copy(edenSky);scene.fog.color.copy(edenSky);sunlight.intensity=originalSunlight;cutsceneOverlay?.remove();cutsceneOverlay=null;updateQuestUI();showMessage("A year has passed. Something is about to change...");
}
function startExileCutscene(){
 endingActive=true;exileElapsed=0;eveTarget=null;createCutsceneOverlay("THE GARDEN IS LOST","God confronts Adam and Eve. They must now leave the Garden of Eden...");
 skipCutsceneButton.textContent="CONTINUE";skipCutsceneButton.onclick=finishExileCutscene;questArrow.visible=false;playerDirectionArrow.visible=false;
}
function finishExileCutscene(){
 if(!endingActive)return;endingActive=false;endingComplete=true;cutsceneOverlay?.remove();cutsceneOverlay=null;
 player.position.set(0,0,111);eve.position.set(3,0,111);eve.visible=true;player.rotation.y=Math.PI;eve.rotation.y=Math.PI;
 scene.background.copy(desertSky);scene.fog.color.copy(desertSky);sunlight.intensity=1.5;
 beginSurvivalChapter();
}

// Eden gate and desert world
let gateGroup=null;
function buildEdenGate(){
 gateGroup=new THREE.Group();
 const gold=new THREE.MeshStandardMaterial({color:0xb88b37,metalness:.55,roughness:.3});
 const stone=new THREE.MeshStandardMaterial({color:0x88775f,roughness:1});
 for(const x of [-17,17]){
  const pillar=new THREE.Mesh(new THREE.BoxGeometry(3,16,4),stone);pillar.position.set(x,8,104);pillar.castShadow=true;gateGroup.add(pillar);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(4,1,5),gold);cap.position.set(x,16.2,104);gateGroup.add(cap);
 }
 const top=new THREE.Mesh(new THREE.BoxGeometry(37,2,4),gold);top.position.set(0,16,104);gateGroup.add(top);
 for(let x=-14;x<=14;x+=2){
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.35,13,1),gold);bar.position.set(x,6.5,104);gateGroup.add(bar);
 }
 for(const y of [2,11]){
  const rail=new THREE.Mesh(new THREE.BoxGeometry(31,.45,1),gold);rail.position.set(0,y,104);gateGroup.add(rail);
 }
 const glow=new THREE.PointLight(0xffd36b,1.5,35);glow.position.set(0,9,100);gateGroup.add(glow);
 scene.add(gateGroup);
}
buildEdenGate();

// Desert floor extends beyond Eden; overlap starts at z=105.
plane(300,250,mats.sand,0,225,-.1);
for(let i=0;i<22;i++){
 const x=(Math.random()-.5)*270,z=130+Math.random()*185;
 const dune=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mats.sandLight);
 dune.scale.set(8+Math.random()*13,1.1+Math.random()*2,5+Math.random()*9);dune.position.set(x,-.35,z);scene.add(dune);
}
for(let i=0;i<55;i++){
 const x=(Math.random()-.5)*270,z=125+Math.random()*205;
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+Math.random()*2,0),mats.stone);
 rock.position.set(x,.5,z);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;scene.add(rock);
 addCollider(desertColliders,x,z,1.4);
}
function makePalm(x,z,s=1){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25*s,.45*s,5*s,7),mats.trunk);trunk.position.y=2.5*s;trunk.rotation.z=.12;g.add(trunk);
 const leafMat=new THREE.MeshStandardMaterial({color:0x47733b});
 for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.35*s,4*s,5),leafMat);leaf.position.set(Math.sin(i*Math.PI*2/7)*1.5*s,5*s,Math.cos(i*Math.PI*2/7)*1.5*s);leaf.rotation.z=Math.cos(i*Math.PI*2/7)*.8;leaf.rotation.x=Math.sin(i*Math.PI*2/7)*.8;g.add(leaf);}
 g.position.set(x,0,z);scene.add(g);addCollider(desertColliders,x,z,1.4*s);
}
for(let i=0;i<22;i++)makePalm((Math.random()-.5)*240,135+Math.random()*190,.8+Math.random()*.6);
// Oasis
plane(25,18,new THREE.MeshStandardMaterial({color:0x2689a9,roughness:.2}),-70,220,.035);
for(let i=0;i<5;i++)makePalm(-84+i*7,207+Math.random()*24,.8);

// Resources
const resources=[];
const resourceCounts={wood:0,stone:0,food:0};
function addResource(type,x,z){
 const g=new THREE.Group();
 if(type==="wood"){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,2.1,7),mats.wood);m.rotation.z=Math.PI/2;g.add(m);
 }else if(type==="stone"){
  const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.65,0),mats.stone);m.scale.set(1, .8,1.1);g.add(m);
 }else{
  const bush=new THREE.Mesh(new THREE.SphereGeometry(.7,8,7),new THREE.MeshStandardMaterial({color:0x52783c}));bush.scale.set(1,.8,1);g.add(bush);
  for(let i=0;i<4;i++){const berry=new THREE.Mesh(new THREE.SphereGeometry(.13,7,6),new THREE.MeshStandardMaterial({color:0x9e2931}));berry.position.set((Math.random()-.5)*.8,.4+Math.random()*.3,(Math.random()-.5)*.8);g.add(berry);}
 }
 g.position.set(x,.35,z);scene.add(g);resources.push({type,group:g,taken:false});
}
for(let i=0;i<24;i++)addResource("wood",(Math.random()-.5)*230,135+Math.random()*185);
for(let i=0;i<26;i++)addResource("stone",(Math.random()-.5)*250,130+Math.random()*190);
for(let i=0;i<18;i++)addResource("food",-100+Math.random()*60,180+Math.random()*90);

// Desert animals: friendly livestock and non-graphic predator threat
for(let i=0;i<9;i++)createAnimal("chicken",(Math.random()-.5)*110,155+Math.random()*145);
for(let i=0;i<5;i++)createAnimal("cow",(Math.random()-.5)*130,150+Math.random()*150);
for(let i=0;i<4;i++)createAnimal("wolf",(Math.random()-.5)*180,175+Math.random()*145);
for(let i=0;i<3;i++)createAnimal("lion",(Math.random()-.5)*200,195+Math.random()*130);
animals.filter(a=>["chicken","cow","wolf","lion"].includes(a.type)).forEach(a=>a.desert=true);

// Camp area
const campRing=new THREE.Mesh(new THREE.RingGeometry(7,7.4,40),new THREE.MeshBasicMaterial({color:0xd6bd86,side:THREE.DoubleSide}));
campRing.rotation.x=-Math.PI/2;campRing.position.set(0,.03,145);scene.add(campRing);
const campMarker=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,2,8),mats.gold);campMarker.position.set(0,1,145);scene.add(campMarker);

// Survival HUD
const survivalHUD=document.createElement("div");
Object.assign(survivalHUD.style,{position:"fixed",top:"15px",right:"15px",width:"min(220px,48vw)",padding:"10px 12px",background:"rgba(20,29,24,.86)",border:"1px solid #d6b45b",borderRadius:"10px",color:"white",fontFamily:"Georgia,serif",zIndex:"8",display:"none",pointerEvents:"none"});
survivalHUD.innerHTML=`<div style="font-weight:bold;margin-bottom:5px">SURVIVAL</div><div style="font-size:13px;margin:5px 0">❤️ Health <span id="healthValue" style="float:right">100%</span></div><div style="height:11px;background:#493b37;border-radius:8px;overflow:hidden"><div id="healthFill" style="height:100%;width:100%;background:#d94b4b"></div></div><div style="font-size:13px;margin:9px 0 5px">🍗 Hunger <span id="hungerValue" style="float:right">100%</span></div><div style="height:11px;background:#493b37;border-radius:8px;overflow:hidden"><div id="hungerFill" style="height:100%;width:100%;background:#e5ad43"></div></div><div id="resourceReadout" style="font-size:12px;line-height:1.6;margin-top:9px">🪵 Wood: 0<br>🪨 Stone: 0<br>🍎 Food: 0</div>`;
document.body.appendChild(survivalHUD);
let health=100,hunger=100,collapseActive=false,collapseTimer=0,damageCooldown=0;
function updateSurvivalHUD(){
 const hf=document.getElementById("healthFill"),uf=document.getElementById("hungerFill");
 if(hf)hf.style.width=health+"%";if(uf)uf.style.width=hunger+"%";
 const hv=document.getElementById("healthValue"),uv=document.getElementById("hungerValue");
 if(hv)hv.textContent=Math.ceil(health)+"%";if(uv)uv.textContent=Math.ceil(hunger)+"%";
 const rr=document.getElementById("resourceReadout");
 if(rr)rr.innerHTML=`🪵 Wood: ${resourceCounts.wood}<br>🪨 Stone: ${resourceCounts.stone}<br>🍎 Food: ${resourceCounts.food}`;
}
function beginSurvivalChapter(){
 survivalStarted=true;survivalQuest=0;survivalHUD.style.display="block";health=100;hunger=100;
 player.position.set(0,0,116);eve.position.set(3,0,116);eve.visible=true;eveTarget=null;
 questArrow.visible=true;updateQuestUI();updateSurvivalHUD();
 showMessage("A new chapter begins. Gather what you need to live.");
 startDialogue("GOD",["The Garden is behind you, but I have not abandoned you.","Gather what you need, care for one another, and build a place to live.","I am still watching over you. Your purpose is not yet complete."],()=>{});
}

// Crafting/building menu
let buildPanel=null;
function openBuildMenu(){
 if(buildPanel)return;
 buildPanel=document.createElement("div");
 Object.assign(buildPanel.style,{position:"fixed",left:"50%",top:"50%",transform:"translate(-50%,-50%)",width:"min(340px,88vw)",padding:"18px",background:"rgba(20,29,24,.97)",border:"2px solid #e5c16b",borderRadius:"14px",color:"white",zIndex:"45",fontFamily:"Georgia,serif",textAlign:"center"});
 const title=document.createElement("h2");title.textContent="CRAFT & BUILD";title.style.color="#f5d27a";buildPanel.append(title);
 const info=document.createElement("p");info.textContent="Use gathered materials to make your camp safer.";buildPanel.append(info);
 function option(label,fn){const b=document.createElement("button");b.textContent=label;Object.assign(b.style,{display:"block",width:"100%",padding:"11px",margin:"8px 0",background:"#9a7138",color:"white",border:"1px solid #f5d27a",borderRadius:"8px",fontWeight:"bold"});b.onclick=()=>{fn();};buildPanel.append(b);}
 option("Build campfire (3 wood, 2 stone)",()=>{
  if(resourceCounts.wood<3||resourceCounts.stone<2){showMessage("You need 3 wood and 2 stone.");return;}
  resourceCounts.wood-=3;resourceCounts.stone-=2;
  const fire=new THREE.Group();
  for(let i=0;i<4;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,1.5,6),mats.wood);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/4;log.position.y=.18;fire.add(log);}
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.45,1.2,8),new THREE.MeshBasicMaterial({color:0xff9b35}));flame.position.y=.8;fire.add(flame);
  fire.position.set(player.position.x+2,0,player.position.z+2);scene.add(fire);showMessage("Campfire built!");updateSurvivalHUD();closeBuildMenu();advanceSurvivalQuest(3);
 });
 option("Build shelter (6 wood, 4 stone)",()=>{
  if(resourceCounts.wood<6||resourceCounts.stone<4){showMessage("You need 6 wood and 4 stone.");return;}
  resourceCounts.wood-=6;resourceCounts.stone-=4;
  const hut=new THREE.Group(),woodMat=mats.wood;
  const roof=new THREE.Mesh(new THREE.ConeGeometry(3.8,3,4),new THREE.MeshStandardMaterial({color:0x927047}));roof.position.y=3;roof.rotation.y=Math.PI/4;hut.add(roof);
  for(const x of [-2,2])for(const z of [-2,2]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,2.8,6),woodMat);post.position.set(x,1.4,z);hut.add(post);}
  hut.position.set(player.position.x+4,0,player.position.z+2);scene.add(hut);showMessage("Shelter built! A place to rest.");updateSurvivalHUD();closeBuildMenu();advanceSurvivalQuest(4);
 });
 option("Close",closeBuildMenu);document.body.appendChild(buildPanel);
}
function closeBuildMenu(){buildPanel?.remove();buildPanel=null;}
function advanceSurvivalQuest(index){
 if(survivalQuest===index){survivalQuest++;updateQuestUI();showMessage("Survival objective completed!");}
}

// Interaction
const interactButton=document.getElementById("interact");
// Keep INTERACT beside the joystick, away from the quest panel and jump control.
if(interactButton){
 const controlStyle=interactButton.style;
 controlStyle.setProperty("position","fixed","important");
 controlStyle.setProperty("left","calc(24px + 120px + 18px)","important");
 controlStyle.setProperty("right","auto","important");
 controlStyle.setProperty("top","auto","important");
 controlStyle.setProperty("bottom","52px","important");
 controlStyle.setProperty("width","76px","important");
 controlStyle.setProperty("height","76px","important");
 controlStyle.setProperty("border-radius","50%","important");
 controlStyle.setProperty("z-index","9","important");
 controlStyle.setProperty("pointer-events","auto","important");
 controlStyle.setProperty("touch-action","manipulation","important");
}
function handleInteraction(){
 if(!started||dialoguePanel||yearCutsceneActive||endingActive||collapseActive||buildPanel)return;
 if(!endingComplete){
  if(questIndex<5){
   const q=originalQuests[questIndex],d=Math.hypot(player.position.x-q.x,player.position.z-q.z);
   if(d<=q.radius){questIndex++;updateQuestUI();if(questIndex===5){questArrow.visible=false;startDialogue("GOD",["Ah, I see you've stumbled upon the tree of knowledge.","This tree contains fruit that you shall never eat, because if you do, you will die.","To help you, I have made you a helper from your own body, a woman named Eve."],()=>{eveQuestStarted=true;eveQuestIndex=0;createEveQuestLocation(0);updateQuestUI();});}else showMessage("Quest completed!");}
   else showMessage("Explore the area to find your objective.");return;
  }
  if(eveQuestStarted&&!eveQuestComplete){
   if(Math.hypot(player.position.x-eve.position.x,player.position.z-eve.position.z)<=4.5){
    startDialogue("EVE",eveQuests[eveQuestIndex].dialogue,()=>{
     eveQuestIndex++;if(eveQuestIndex>=3){eveQuestComplete=true;eveTarget=null;startYearCutscene();}
     else{createEveQuestLocation(eveQuestIndex);updateQuestUI();showMessage("Eve has moved to a new location!");}
    });
   }else showMessage("Get closer to Eve to speak to her.");return;
  }
  if(yearCutsceneComplete&&!serpentEncounterComplete){
   if(Math.hypot(player.position.x,player.position.z+8)<=11){
    serpent.visible=true;eve.position.set(7,0,-8);eveTarget=null;
    startDialogue("THE SERPENT",["Has God really told you that you must not eat from the trees in the Garden?","You will not surely die. You could become wise by eating the fruit.","The Serpent tries to make God's instruction seem unimportant."],()=>{
     startDialogue("EVE",["The Serpent has been speaking to me about the tree.","The fruit looks good, and I am beginning to wonder about what the Serpent said.","I know God told us not to eat from this tree, but I am tempted.","I need to make a decision..."],()=>{serpentEncounterComplete=true;temptationStarted=true;updateQuestUI();});
    });
   }else showMessage("Follow the golden arrow to the Forbidden Tree.");return;
  }
  if(temptationStarted){
   if(Math.hypot(player.position.x-eve.position.x,player.position.z-eve.position.z)<=5.5){
    startDialogue("EVE",["I have eaten the fruit from the tree.","I know God told us not to eat it, but I listened to the Serpent.","Adam, you can take some too..."],()=>{
     startDialogue("ADAM",["I have heard what God commanded us.","But I will take the fruit too.","Adam takes the fruit offered by Eve. Both have disobeyed God's instruction."],()=>{
      startDialogue("GOD",["Adam, where are you?","Have you eaten from the tree that I commanded you not to eat from?","Eve, what have you done?","You have disobeyed my command. You must now leave the Garden of Eden.","The Garden is closed to you. But I will not abandon you."],startExileCutscene);
     });
    });
   }else showMessage("Go to Eve beside the Forbidden Tree.");return;
  }
 }
 if(survivalStarted){
  let nearest=null,dist=4.2;
  for(const r of resources){if(r.taken)continue;const d=Math.hypot(player.position.x-r.group.position.x,player.position.z-r.group.position.z);if(d<dist){nearest=r;dist=d;}}
  if(nearest){
   nearest.taken=true;nearest.group.visible=false;resourceCounts[nearest.type]++;
   showMessage(nearest.type==="wood"?"Collected wood":nearest.type==="stone"?"Collected stone":"Collected food");
   updateSurvivalHUD();
   if(nearest.type==="wood"&&resourceCounts.wood>=5)advanceSurvivalQuest(0);
   if(nearest.type==="stone"&&resourceCounts.stone>=5)advanceSurvivalQuest(1);
   if(nearest.type==="food"&&resourceCounts.food>=3)advanceSurvivalQuest(2);
   return;
  }
  const foodDist=5;
  if(resourceCounts.food>0 && hunger<70){resourceCounts.food--;hunger=Math.min(100,hunger+28);showMessage("You ate food. Hunger restored.");updateSurvivalHUD();return;}
  const dCamp=Math.hypot(player.position.x,player.position.z-145);
  if(dCamp<foodDist){openBuildMenu();return;}
  if(Math.hypot(player.position.x-eve.position.x,player.position.z-eve.position.z)<4){showMessage("Eve: We should gather supplies and make a safe home.");return;}
  showMessage("Look for branches, stones and berry bushes. At camp, interact to craft.");
 }
}
if(interactButton)interactButton.addEventListener("click",handleInteraction);

// Joystick
let joystickX=0,joystickY=0,joystickActive=false;
const joystick=document.getElementById("joystick"),stick=document.getElementById("stick");
function updateJoystick(e){
 const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy,limit=r.width*.32,d=Math.hypot(dx,dy);
 if(d>limit){dx=dx/d*limit;dy=dy/d*limit;}joystickX=dx/limit;joystickY=dy/limit;stick.style.transform=`translate(${dx}px,${dy}px)`;
}
if(joystick&&stick){
 joystick.style.touchAction="none";stick.style.touchAction="none";
 joystick.addEventListener("pointerdown",e=>{joystickActive=true;joystick.setPointerCapture(e.pointerId);updateJoystick(e);});
 joystick.addEventListener("pointermove",e=>{if(joystickActive)updateJoystick(e);});
 const stop=()=>{joystickActive=false;joystickX=joystickY=0;stick.style.transform="translate(0px,0px)";};
 joystick.addEventListener("pointerup",stop);joystick.addEventListener("pointercancel",stop);
}

// Jump
let jumpButton=document.getElementById("jumpButton");
if(!jumpButton){jumpButton=document.createElement("button");jumpButton.id="jumpButton";jumpButton.textContent="JUMP";gameUI?.appendChild(jumpButton);}
Object.assign(jumpButton.style,{position:"fixed",right:"25px",bottom:"35px",width:"75px",height:"75px",borderRadius:"50%",border:"3px solid white",background:"rgba(65,115,65,.85)",color:"white",fontWeight:"bold",fontSize:"14px",zIndex:"7",pointerEvents:"auto",touchAction:"none"});
let verticalVelocity=0,isJumping=false;
function jump(){if(started&&!isJumping&&!dialoguePanel&&!yearCutsceneActive&&!endingActive&&!collapseActive){verticalVelocity=8;isJumping=true;}}
jumpButton.addEventListener("pointerdown",e=>{e.preventDefault();jump();});

// Camera swipe
let cameraYaw=0,cameraPitch=.18,cameraTouchId=null,lastTouchX=0,lastTouchY=0;
renderer.domElement.addEventListener("pointerdown",e=>{if(e.clientX<innerWidth*.38)return;cameraTouchId=e.pointerId;lastTouchX=e.clientX;lastTouchY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointermove",e=>{
 if(e.pointerId!==cameraTouchId||yearCutsceneActive||endingActive)return;
 const dx=e.clientX-lastTouchX,dy=e.clientY-lastTouchY;cameraYaw-=dx*.009;cameraPitch=THREE.MathUtils.clamp(cameraPitch+dy*.002,-.05,.65);lastTouchX=e.clientX;lastTouchY=e.clientY;
});
function stopCam(e){if(e.pointerId===cameraTouchId)cameraTouchId=null;}
renderer.domElement.addEventListener("pointerup",stopCam);renderer.domElement.addEventListener("pointercancel",stopCam);

// Keyboard
const keys={};
window.addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.code==="Space")jump();});
window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);

// Gate and world collision
function canMoveTo(x,z){
 if(x < -WORLD_WIDTH/2+3 || x > WORLD_WIDTH/2-3 || z < -EDEN_LENGTH/2+3 || z > DESERT_END-3)return false;
 // The gate is an impassable barrier; the central doorway is also closed.
 if(endingComplete && z<109 && z>99 && Math.abs(x)<20)return false;
 for(const list of [treeColliders,rockColliders,desertColliders]){
  for(const c of list)if(Math.hypot(x-c.x,z-c.z)<c.r+.65)return false;
 }
 return true;
}
function movePlayer(dx,dz){
 const nx=player.position.x+dx,nz=player.position.z+dz;
 if(canMoveTo(nx,player.position.z))player.position.x=nx;
 if(canMoveTo(player.position.x,nz))player.position.z=nz;
}
function updateCamera(){
 const d=9,tx=player.position.x+Math.sin(cameraYaw)*d,tz=player.position.z+Math.cos(cameraYaw)*d,ty=player.position.y+5+cameraPitch*5;
 camera.position.lerp(new THREE.Vector3(tx,ty,tz),.12);camera.lookAt(player.position.x,player.position.y+1.5,player.position.z);
}

// Survival damage and divine protection. Adam never permanently dies in this chapter.
let predatorHitCooldown=0;
function divineCollapse(){
 if(collapseActive)return;collapseActive=true;collapseTimer=0;player.visible=false;showMessage("Adam has fallen...");
 const overlay=document.createElement("div");overlay.id="divineMessage";
 Object.assign(overlay.style,{position:"fixed",inset:"0",zIndex:"60",display:"flex",alignItems:"center",justifyContent:"center",padding:"28px",background:"rgba(0,0,0,.88)",color:"white",textAlign:"center",fontFamily:"Georgia,serif"});
 overlay.innerHTML=`<div style="max-width:520px"><div style="color:#f5d27a;letter-spacing:3px;font-size:13px;margin-bottom:22px">A VOICE FROM HEAVEN</div><div style="font-size:clamp(23px,5vw,34px);line-height:1.5;font-style:italic">"I am with you. This time you shall not die till your purpose has been served."</div><div style="margin-top:22px;color:#e5c16b;font-size:14px">GOD</div></div>`;
 document.body.appendChild(overlay);
}
function updateSurvival(dt){
 if(!survivalStarted||collapseActive)return;
 if(survivalQuest===5 && player.position.z>240){survivalQuest++;updateQuestUI();showMessage("You have explored the wilderness. A new life begins!");}
 hunger=Math.max(0,hunger-.11*dt);
 if(hunger<=0)health=Math.max(0,health-1.8*dt);
 predatorHitCooldown=Math.max(0,predatorHitCooldown-dt);
 for(const a of animals){
  if(!a.desert||!["wolf","lion"].includes(a.type))continue;
  const dx=player.position.x-a.group.position.x,dz=player.position.z-a.group.position.z,d=Math.hypot(dx,dz);
  if(d<15){
   const speed=a.type==="lion"?3.4:2.8;
   a.group.position.x+=dx/d*speed*dt;a.group.position.z+=dz/d*speed*dt;a.group.rotation.y=Math.atan2(-dx,dz);
   if(d<2.2&&predatorHitCooldown<=0){health=Math.max(0,health-18);predatorHitCooldown=2.2;showMessage("A predator startled you! Find a safe distance.");}
  }else{
   a.group.position.x=a.originX+Math.sin(animationTime*.35+a.phase)*2;
   a.group.position.z=a.originZ+Math.cos(animationTime*.35+a.phase)*2;
  }
 }
 if(health<=0)divineCollapse();
 updateSurvivalHUD();
}
function updateCollapse(dt){
 if(!collapseActive)return;collapseTimer+=dt;
 if(collapseTimer>4){
  collapseActive=false;health=65;player.visible=true;player.position.set(0,0,145);eve.position.set(3,0,145);
  const overlay=document.getElementById("divineMessage");overlay?.remove();
  showMessage("You have been restored. Keep going; God is with you.");updateSurvivalHUD();
 }
}

// Area names
let lastArea="";
function updateAreaName(){
 const x=player.position.x,z=player.position.z;let area="THE GARDEN";
 if(survivalStarted&&z>110)area=z>190?"THE WILDERNESS":"OUTSIDE EDEN";
 else if(z<-55&&Math.abs(x)<60)area="THE DEPTHS";
 else if(x>50&&z<30)area="THE WOODS";
 else if(Math.abs(x+42)<13)area="THE RIVERBANK";
 else if(Math.hypot(x,z+8)<12)area="THE FORBIDDEN TREE";
 else if(Math.hypot(x,z-10)<25)area="CENTRE OF THE GARDEN";
 if(area!==lastArea){lastArea=area;showMessage(area);}
}

// Ambient audio
let audioContext,riverGain,depthsGain;
function startAmbientSounds(){
 if(audioContext){audioContext.resume();return;}
 try{
  audioContext=new(window.AudioContext||window.webkitAudioContext)();
  const buffer=audioContext.createBuffer(1,audioContext.sampleRate*3,audioContext.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  function sound(hp,lp,vol){
   const src=audioContext.createBufferSource();src.buffer=buffer;src.loop=true;
   const high=audioContext.createBiquadFilter();high.type="highpass";high.frequency.value=hp;
   const low=audioContext.createBiquadFilter();low.type="lowpass";low.frequency.value=lp;
   const gain=audioContext.createGain();gain.gain.value=vol;src.connect(high);high.connect(low);low.connect(gain);gain.connect(audioContext.destination);src.start();return gain;
  }
  riverGain=sound(100,1100,0);depthsGain=sound(1300,6500,0);
 }catch(e){console.warn("Ambient sound unavailable",e);}
}
function updateAmbientSounds(){
 if(!audioContext||!riverGain||!depthsGain)return;
 const rd=Math.abs(player.position.x+42),rv=survivalStarted?0:Math.max(0,1-rd/32)*.16;
 riverGain.gain.setTargetAtTime(rv,audioContext.currentTime,.5);
 depthsGain.gain.setTargetAtTime(!survivalStarted&&player.position.z<-55&&Math.abs(player.position.x)<60?.09:0,audioContext.currentTime,.8);
}

// Start game
let started=false;
const startButton=document.getElementById("startButton");
function startGame(e){
 e?.preventDefault();e?.stopPropagation();if(started)return;started=true;
 if(startScreen){startScreen.style.display="none";startScreen.style.pointerEvents="none";}
 if(gameUI){gameUI.style.display="block";gameUI.style.pointerEvents="none";}
 startAmbientSounds();updateQuestUI();updateCamera();showMessage("Welcome to the Garden of Eden!");
}
if(startButton){Object.assign(startButton.style,{position:"relative",zIndex:"101",pointerEvents:"auto",touchAction:"manipulation"});startButton.addEventListener("pointerdown",startGame);startButton.addEventListener("click",startGame);}
else console.error("START GAME button not found. Check HTML ID.");

// Cutscene updates
function updateYearCutscene(dt){
 cutsceneElapsed+=dt;const p=Math.min(cutsceneElapsed/16,1),phase=p*Math.PI*8;
 sunlight.intensity=1.1+(Math.sin(phase)+1)*.7;
 const night=new THREE.Color(0x172b49),day=new THREE.Color(0x9cc9df),blend=(Math.sin(phase-Math.PI/2)+1)/2;
 scene.background.copy(night).lerp(day,blend);scene.fog.color.copy(night).lerp(day,blend);
 const o=cutsceneElapsed*.65;player.position.x=Math.cos(o)*12;player.position.z=12+Math.sin(o)*9;eve.position.x=Math.cos(o+Math.PI)*12;eve.position.z=12+Math.sin(o+Math.PI)*9;
 player.rotation.y=eve.rotation.y=o+Math.PI/2;
 const caps=["Adam and Eve explore the Garden together...","They spend their days among the animals...","The seasons pass as they enjoy God's creation...","Day turns into night, and night into day...","A whole year passes in the Garden of Eden."];
 if(cutsceneCaption)cutsceneCaption.textContent=caps[Math.min(Math.floor(p*caps.length),caps.length-1)];
 if(p>=1)finishYearCutscene();
}
function updateExileCutscene(dt){
 exileElapsed+=dt;const p=Math.min(exileElapsed/8,1);
 player.position.z=THREE.MathUtils.lerp(-8,111,p);eve.position.z=THREE.MathUtils.lerp(-8,111,p);eve.position.x=THREE.MathUtils.lerp(7,3,p);
 player.rotation.y=eve.rotation.y=Math.PI;
 if(cutsceneCaption)cutsceneCaption.textContent=p<.5?"Adam and Eve walk away from the Garden...":"The entrance to Eden is behind them. Their life outside the Garden begins.";
 if(p>=1)finishExileCutscene();
}

// Main loop
const clock=new THREE.Clock();let animationTime=0;
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);animationTime+=dt;
 waterLines.forEach(l=>{l.position.z+=l.userData.speed*dt;if(l.position.z>110)l.position.z=-110;});
 flowers.forEach((f,i)=>f.rotation.z=Math.sin(animationTime*1.5+i)*.07);
 animals.forEach(a=>{
  const g=a.group;
  if(!a.desert||!["wolf","lion"].includes(a.type)){
   if(!(survivalStarted&&a.desert)) {
    g.position.x=a.originX+Math.sin(animationTime*a.speed+a.phase)*1.5;
    g.position.z=a.originZ+Math.cos(animationTime*a.speed+a.phase)*1.5;
   }else{
    g.position.x=a.originX+Math.sin(animationTime*a.speed+a.phase)*2;
    g.position.z=a.originZ+Math.cos(animationTime*a.speed+a.phase)*2;
   }
  }
  a.legs.forEach((l,i)=>l.rotation.x=Math.sin(animationTime*5+i*Math.PI)*.35);
 });
 if(serpent.visible){serpent.position.y=Math.sin(animationTime*2)*.08;serpent.rotation.y=Math.sin(animationTime*.8)*.08;}
 if(started&&yearCutsceneActive)updateYearCutscene(dt);
 else if(started&&endingActive)updateExileCutscene(dt);
 else if(started&&!dialoguePanel&&!collapseActive&&!buildPanel){
  let forward=-joystickY,sideways=joystickX;
  if(keys.w||keys.arrowup)forward++;if(keys.s||keys.arrowdown)forward--;
  if(keys.a||keys.arrowleft)sideways--;if(keys.d||keys.arrowright)sideways++;
  const len=Math.hypot(forward,sideways);if(len>1){forward/=len;sideways/=len;}
  const moving=len>.08,speed=7;
  const dx=(-forward*Math.sin(cameraYaw)+sideways*Math.cos(cameraYaw))*speed*dt;
  const dz=(-forward*Math.cos(cameraYaw)-sideways*Math.sin(cameraYaw))*speed*dt;
  if(moving){movePlayer(dx,dz);player.rotation.y=Math.atan2(dx,-dz);}
  if(moving){arms[0].rotation.x=Math.sin(animationTime*9)*.5;arms[1].rotation.x=-Math.sin(animationTime*9)*.5;legs[0].rotation.x=Math.sin(animationTime*9)*.6;legs[1].rotation.x=-Math.sin(animationTime*9)*.6;}
  else{arms.forEach(a=>a.rotation.x*=.8);legs.forEach(l=>l.rotation.x*=.8);}
  if(isJumping){player.position.y+=verticalVelocity*dt;verticalVelocity-=20*dt;if(player.position.y<=0){player.position.y=0;verticalVelocity=0;isJumping=false;}}
  updateEve(dt);
  let objectiveX=player.position.x,objectiveZ=player.position.z,hasObjective=false;
  if(!endingComplete){
   if(questIndex<5){const q=originalQuests[questIndex];objectiveX=q.x;objectiveZ=q.z;hasObjective=true;}
   else if(eveQuestStarted&&!eveQuestComplete){objectiveX=eve.position.x;objectiveZ=eve.position.z;hasObjective=true;}
   else if(yearCutsceneComplete&&!serpentEncounterComplete){objectiveX=0;objectiveZ=-8;hasObjective=true;}
   else if(temptationStarted&&!endingComplete){objectiveX=eve.position.x;objectiveZ=eve.position.z;hasObjective=true;}
  }else if(survivalStarted){
   hasObjective=true;
   if(survivalQuest===0){objectiveX=0;objectiveZ=175;}
   else if(survivalQuest===1){objectiveX=35;objectiveZ=205;}
   else if(survivalQuest===2){objectiveX=-70;objectiveZ=220;}
   else if(survivalQuest===3||survivalQuest===4){objectiveX=0;objectiveZ=145;}
   else {objectiveX=0;objectiveZ=245;}
  }
  questArrow.visible=hasObjective;
  playerDirectionArrow.visible=hasObjective;
  if(hasObjective){
   questArrow.position.set(objectiveX,.3+Math.sin(animationTime*3)*.2,objectiveZ);
   questArrow.rotation.y+=dt;
   const directionX=objectiveX-player.position.x,directionZ=objectiveZ-player.position.z;
   playerDirectionArrow.position.set(player.position.x,player.position.y+3.1+Math.sin(animationTime*4)*.12,player.position.z);
   // The arrow model points along local +Z, so this angle aims it at the target.
   playerDirectionArrow.rotation.set(0,Math.atan2(directionX,directionZ),0);
  }
  if(survivalStarted)updateSurvival(dt);
  updateAreaName();updateAmbientSounds();
 }
 if(collapseActive){playerDirectionArrow.visible=false;questArrow.visible=false;updateCollapse(dt);}
 updateCamera();renderer.render(scene,camera);
}
animate();

window.addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
});
