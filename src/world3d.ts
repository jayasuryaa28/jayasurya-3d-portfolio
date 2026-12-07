import * as THREE from "three";
import { SKILLS } from "./data";
import type { LevelConfig } from "./types";

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  life: number;
}

interface PopCoin {
  mesh: THREE.Mesh;
  velY: number;
  life: number;
}

interface BreakableBlock {
  mesh: THREE.Mesh;
  type: "brick" | "question";
  baseY: number;
  bounceY: number;
  bounceVel: number;
  broken: boolean;
  used: boolean;
}

export type BlockHitCallback = (type: "brick" | "question") => void;

export class World3D {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private fog: THREE.FogExp2;
  private raycaster = new THREE.Raycaster();

  private heroGroup: THREE.Group;
  private heroLight: THREE.PointLight;
  private sunLight: THREE.DirectionalLight;
  private leftLeg: THREE.Mesh;
  private rightLeg: THREE.Mesh;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private capMat: THREE.MeshStandardMaterial;
  private shirtMat: THREE.MeshStandardMaterial;

  private clouds: THREE.Group[] = [];
  private birds: THREE.Group[] = [];
  private trees: THREE.Group[] = [];
  private blocks: BreakableBlock[] = [];
  private lighthouseBeam: THREE.Mesh;
  private goalFlag: THREE.Mesh;
  private skillCoins: Map<string, THREE.Mesh> = new Map();
  private burstParticles: BurstParticle[] = [];
  private popCoins: PopCoin[] = [];

  private jumpY = 0;
  private jumpVel = 0;
  private wasInAir = false;
  private mouseX = 0;
  private mouseY = 0;
  private lastWorldX = 0;
  private onBlockHit?: BlockHitCallback;

  private targetSkyColor = new THREE.Color(0x38b6ff);
  private currentSkyColor = new THREE.Color(0x38b6ff);

  constructor(container: HTMLElement, onBlockHit?: BlockHitCallback) {
    this.onBlockHit = onBlockHit;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = this.currentSkyColor;
    this.fog = new THREE.FogExp2(0x5cc8ff, 0.009);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 240);
    this.camera.position.set(0, 3.6, 12.5);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x3b2f2f, 1.2);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff5d6, 1.5);
    this.sunLight.position.set(18, 30, 18);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 90;
    const d = 22;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.heroLight = new THREE.PointLight(0x39ff88, 1.8, 14);
    this.scene.add(this.heroLight);

    this.buildMinecraftTerrainAndRoad();
    this.buildVoxelHills();
    this.buildVoxelClouds();
    this.buildVoxelBirds();
    this.buildMinecraftTreesAndBuildings();
    this.buildMarioPipesAndBlocks();
    this.lighthouseBeam = this.buildLighthouse(9.5, -5.5);
    this.goalFlag = this.buildGoalFlagpoleAndCastle(118);

    const coinGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd100,
      emissive: 0xff9f1c,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.2
    });
    SKILLS.forEach((sk) => {
      const coin = new THREE.Mesh(coinGeo, coinMat.clone());
      coin.position.set(sk.worldX, 1.7, 0.2);
      coin.castShadow = true;
      this.scene.add(coin);
      this.skillCoins.set(sk.name, coin);
    });

    this.capMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.4 });
    this.shirtMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.4 });
    const built = this.buildHero();
    this.heroGroup = built.group;
    this.leftLeg = built.leftLeg;
    this.rightLeg = built.rightLeg;
    this.leftArm = built.leftArm;
    this.rightArm = built.rightArm;
    this.scene.add(this.heroGroup);

    window.addEventListener("resize", this.onResize);
    window.addEventListener("mousemove", (e) => {
      this.mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      this.mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    });

    container.addEventListener("click", (e) => {
      const ndc = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const activeMeshes = this.blocks.filter((b) => !b.broken).map((b) => b.mesh);
      const hits = this.raycaster.intersectObjects(activeMeshes);
      if (hits.length > 0) {
        const hitBlock = this.blocks.find((b) => b.mesh === hits[0].object);
        if (hitBlock) {
          this.hitBlock(hitBlock);
          return;
        }
      }
      this.triggerJump();
    });
  }

  private createQuestionTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffb703";
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = "#fb8500";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 58, 58);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 32, 34);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  private createBrickTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#c8553d";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#5c2418";
    ctx.fillRect(0, 30, 64, 4);
    ctx.fillRect(30, 0, 4, 30);
    ctx.fillRect(14, 34, 4, 30);
    ctx.fillRect(46, 34, 4, 30);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  private buildMinecraftTerrainAndRoad(): void {
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x4cc940, roughness: 0.85 });
    const grassPlane = new THREE.Mesh(new THREE.BoxGeometry(280, 0.4, 80), grassMat);
    grassPlane.position.set(60, -0.22, -14);
    grassPlane.receiveShadow = true;
    this.scene.add(grassPlane);

    const dirtMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 });
    const dirtWall = new THREE.Mesh(new THREE.BoxGeometry(280, 3.2, 80), dirtMat);
    dirtWall.position.set(60, -2.02, -14);
    this.scene.add(dirtWall);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.75 });
    const road = new THREE.Mesh(new THREE.BoxGeometry(280, 0.14, 4.2), roadMat);
    road.position.set(60, 0.04, 0.2);
    road.receiveShadow = true;
    this.scene.add(road);

    for (let x = -20; x < 140; x += 2) {
      const curbColor = Math.abs(x) % 4 === 0 ? 0xff3b5c : 0xffffff;
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 0.18, 0.35),
        new THREE.MeshStandardMaterial({ color: curbColor })
      );
      curb.position.set(x, 0.06, -1.9);
      curb.receiveShadow = true;
      this.scene.add(curb);
    }

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffd100 });
    for (let x = -18; x < 140; x += 3.5) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.22), stripeMat);
      stripe.position.set(x, 0.11, 0.2);
      this.scene.add(stripe);
    }

    // Foreground Mario Bushes & Voxel Flowers along the front grass
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x38b000, roughness: 0.8 });
    const flowerColors = [0xff595e, 0xffd100, 0xff5ca8];
    for (let x = -8; x < 130; x += 6) {
      const bush = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 0.8), bushMat);
      bush.position.set(x, 0.3, 3.1);
      bush.castShadow = true;
      this.scene.add(bush);

      const flower = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.28, 0.28),
        new THREE.MeshBasicMaterial({ color: flowerColors[Math.abs(x) % flowerColors.length] })
      );
      flower.position.set(x + 2.5, 0.18, 2.9);
      this.scene.add(flower);
    }
  }

  private buildVoxelHills(): void {
    const hillMat1 = new THREE.MeshStandardMaterial({ color: 0x2b9348, roughness: 0.9 });
    const hillMat2 = new THREE.MeshStandardMaterial({ color: 0x1b7a38, roughness: 0.9 });
    for (let x = -16; x < 145; x += 14) {
      const h = 4 + (Math.abs(x * 3) % 5);
      const base = new THREE.Mesh(new THREE.BoxGeometry(11, h, 6), hillMat1);
      base.position.set(x, h / 2, -22);
      const top = new THREE.Mesh(new THREE.BoxGeometry(6.5, h * 0.6, 5), hillMat2);
      top.position.set(x + 1, h + h * 0.25, -22.5);
      this.scene.add(base, top);
    }
  }

  private buildVoxelClouds(): void {
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
    for (let i = 0; i < 20; i++) {
      const grp = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.5), cloudMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1.3), cloudMat);
      b2.position.set(0.2, 0.55, 0);
      grp.add(b1, b2);
      grp.position.set(-15 + i * 8, 7.6 + (i % 3) * 0.9, -15 - (i % 3) * 3);
      this.scene.add(grp);
      this.clouds.push(grp);
    }
  }

  private buildVoxelBirds(): void {
    const birdMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.2), birdMat);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.25), birdMat);
      wingL.position.set(-0.25, 0.08, 0);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.25), birdMat);
      wingR.position.set(0.25, 0.08, 0);
      grp.add(body, wingL, wingR);
      grp.position.set(i * 15, 6.8 + (i % 3) * 0.7, -9);
      this.scene.add(grp);
      this.birds.push(grp);
    }
  }

  private buildMinecraftTreesAndBuildings(): void {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4518 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x38b000 });
    const bColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93];
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42 });

    for (let i = -1; i < 34; i++) {
      const x = i * 4.5;
      if (i % 2 === 0) {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.3, 0.7), trunkMat);
        trunk.position.y = 1.15;
        trunk.castShadow = true;
        const crown1 = new THREE.Mesh(
          new THREE.BoxGeometry(2.3, 1.4, 2.3),
          i % 4 === 0 ? leafMat : leafMat2
        );
        crown1.position.y = 2.6;
        crown1.castShadow = true;
        const crown2 = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 1.0, 1.5),
          i % 4 === 0 ? leafMat : leafMat2
        );
        crown2.position.y = 3.6;
        crown2.castShadow = true;
        tree.add(trunk, crown1, crown2);
        tree.position.set(x, 0, -4.8 - (i % 3));
        this.scene.add(tree);
        this.trees.push(tree);
      } else {
        const h = 3.6 + ((i * 5) % 4) * 1.1;
        const bldg = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, h, 2.2),
          new THREE.MeshStandardMaterial({ color: bColors[Math.abs(i) % bColors.length], roughness: 0.6 })
        );
        body.position.y = h / 2;
        body.castShadow = true;
        const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 2.4), roofMat);
        roof.position.y = h + 0.17;
        bldg.add(body, roof);

        // Multi-row glowing voxel windows
        const winMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
        for (let wy = 1.2; wy < h - 0.5; wy += 1.1) {
          for (const wx of [-0.55, 0.55]) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.1), winMat);
            win.position.set(wx, wy, 1.12);
            bldg.add(win);
          }
        }
        bldg.position.set(x, 0, -10.5 - (i % 3) * 2);
        this.scene.add(bldg);
      }
    }
  }

  private buildMarioPipesAndBlocks(): void {
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x38b000, roughness: 0.35 });
    const qTex = this.createQuestionTexture();
    const bTex = this.createBrickTexture();
    const qMatBase = new THREE.MeshStandardMaterial({ map: qTex, emissive: 0xfb8500, emissiveIntensity: 0.25 });
    const brickMatBase = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.75 });

    for (let x = 6; x < 112; x += 10) {
      const pipeGrp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.5, 12), pipeMat);
      body.position.y = 0.75;
      body.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.42, 12), pipeMat);
      rim.position.y = 1.55;
      rim.castShadow = true;
      pipeGrp.add(body, rim);
      pipeGrp.position.set(x, 0, -2.8);
      this.scene.add(pipeGrp);

      // Raised slightly to y = 3.55 for clean headroom above hero
      const qBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), qMatBase.clone());
      qBlock.position.set(x + 3.5, 3.55, 0.2);
      qBlock.castShadow = true;
      this.scene.add(qBlock);
      this.blocks.push({ mesh: qBlock, type: "question", baseY: 3.55, bounceY: 0, bounceVel: 0, broken: false, used: false });

      const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), brickMatBase.clone());
      bLeft.position.set(x + 2.5, 3.55, 0.2);
      bLeft.castShadow = true;
      this.scene.add(bLeft);
      this.blocks.push({ mesh: bLeft, type: "brick", baseY: 3.55, bounceY: 0, bounceVel: 0, broken: false, used: false });

      const bRight = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), brickMatBase.clone());
      bRight.position.set(x + 4.5, 3.55, 0.2);
      bRight.castShadow = true;
      this.scene.add(bRight);
      this.blocks.push({ mesh: bRight, type: "brick", baseY: 3.55, bounceY: 0, bounceVel: 0, broken: false, used: false });
    }
  }

  private hitBlock(block: BreakableBlock): void {
    if (block.broken) return;
    if (block.type === "brick") {
      block.broken = true;
      block.mesh.visible = false;
      this.spawnBurst(block.mesh.position.x, block.mesh.position.y, block.mesh.position.z, 0xc8553d, 12, 0.28);
      this.onBlockHit?.("brick");
    } else if (!block.used) {
      block.used = true;
      block.bounceVel = 0.16;
      const mat = block.mesh.material as THREE.MeshStandardMaterial;
      mat.map = null;
      mat.color.setHex(0x7f5539);
      mat.emissive.setHex(0x000000);
      mat.needsUpdate = true;

      const coinGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.1, 14);
      coinGeo.rotateX(Math.PI / 2);
      const coin = new THREE.Mesh(coinGeo, new THREE.MeshBasicMaterial({ color: 0xffd100 }));
      coin.position.set(block.mesh.position.x, block.mesh.position.y + 0.7, block.mesh.position.z);
      this.scene.add(coin);
      this.popCoins.push({ mesh: coin, velY: 0.2, life: 1 });

      this.spawnBurst(block.mesh.position.x, block.mesh.position.y + 0.7, block.mesh.position.z, 0xffd100, 10, 0.22);
      this.onBlockHit?.("question");
    }
  }

  private buildGoalFlagpoleAndCastle(x: number): THREE.Mesh {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 6.8, 10),
      new THREE.MeshStandardMaterial({ color: 0xe8e3d3, metalness: 0.5 })
    );
    pole.position.set(x - 2, 3.4, -1.5);
    pole.castShadow = true;
    this.scene.add(pole);

    const topBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd100 })
    );
    topBall.position.set(x - 2, 6.9, -1.5);
    this.scene.add(topBall);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.0, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x39ff88 })
    );
    flag.position.set(x - 1.15, 6.0, -1.5);
    this.scene.add(flag);

    // 3D Mario Brick Victory Castle (instead of rainbow)
    const castle = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.createBrickTexture(), roughness: 0.8 });
    const darkDoor = new THREE.MeshStandardMaterial({ color: 0x12101a });
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 3.2), stoneMat);
    base.position.y = 1.8;
    base.castShadow = true;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.2), stoneMat);
    tower.position.y = 4.5;
    tower.castShadow = true;
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.2), darkDoor);
    door.position.set(0, 0.9, 1.6);
    castle.add(base, tower, door);
    castle.position.set(x + 2.5, 0, -4.2);
    this.scene.add(castle);

    return flag;
  }

  private buildHero() {
    const group = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe5a97c, roughness: 0.55 });
    const overallMat = new THREE.MeshStandardMaterial({ color: 0x1982c4, roughness: 0.5 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x5c3324, roughness: 0.65 });
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd100, emissive: 0xff9f1c, emissiveIntensity: 0.3 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x12101a });

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.34), overallMat);
    leftLeg.position.set(-0.22, 0.48, 0);
    leftLeg.castShadow = true;
    const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.46), bootMat);
    leftBoot.position.set(0, -0.32, 0.05);
    leftLeg.add(leftBoot);

    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.34), overallMat);
    rightLeg.position.set(0.22, 0.48, 0);
    rightLeg.castShadow = true;
    const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.46), bootMat);
    rightBoot.position.set(0, -0.32, 0.05);
    rightLeg.add(rightBoot);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.52), this.shirtMat);
    torso.position.set(0, 1.24, 0);
    torso.castShadow = true;

    const overalls = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 0.56), overallMat);
    overalls.position.set(0, 1.0, 0);

    const btnL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), goldMat);
    btnL.position.set(-0.24, 1.24, 0.28);
    const btnR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), goldMat);
    btnR.position.set(0.24, 1.24, 0.28);

    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.32), darkMat);
    pack.position.set(0, 1.28, -0.4);
    const packLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff })
    );
    packLed.position.set(0, 1.4, -0.57);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.62, 1.56, 0);
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.54, 0.28), this.shirtMat);
    lSleeve.position.y = -0.25;
    const lGlove = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), gloveMat);
    lGlove.position.y = -0.62;
    leftArm.add(lSleeve, lGlove);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.62, 1.56, 0);
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.54, 0.28), this.shirtMat);
    rSleeve.position.y = -0.25;
    const rGlove = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), gloveMat);
    rGlove.position.y = -0.62;
    rightArm.add(rSleeve, rGlove);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.78, 0.76), skinMat);
    head.position.set(0, 2.12, 0);
    head.castShadow = true;

    const eyeWhiteL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.06), gloveMat);
    eyeWhiteL.position.set(-0.18, 2.18, 0.38);
    const eyeWhiteR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.06), gloveMat);
    eyeWhiteR.position.set(0.18, 2.18, 0.38);
    const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), darkMat);
    pupilL.position.set(-0.16, 2.18, 0.39);
    const pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), darkMat);
    pupilR.position.set(0.16, 2.18, 0.39);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.18), skinMat);
    nose.position.set(0, 2.04, 0.44);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.1), darkMat);
    stache.position.set(0, 1.92, 0.41);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.32, 0.84), this.capMat);
    cap.position.set(0, 2.54, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.34), this.capMat);
    brim.position.set(0, 2.4, 0.48);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.08), gloveMat);
    badge.position.set(0, 2.56, 0.43);
    const badgeGem = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x39ff88 })
    );
    badgeGem.position.set(0, 2.56, 0.44);

    group.add(
      leftLeg, rightLeg, torso, overalls, btnL, btnR, pack, packLed,
      leftArm, rightArm, head, eyeWhiteL, eyeWhiteR, pupilL, pupilR,
      nose, stache, cap, brim, badge, badgeGem
    );
    return { group, leftLeg, rightLeg, leftArm, rightArm };
  }

  private buildLighthouse(x: number, z: number): THREE.Mesh {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.7, 6.4, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    tower.position.y = 3.2;
    tower.castShadow = true;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.56, 1.4, 8),
      new THREE.MeshStandardMaterial({ color: 0xff3b5c })
    );
    band.position.y = 3.2;
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd100 })
    );
    lamp.position.y = 6.6;

    const beamGeo = new THREE.ConeGeometry(1.9, 9.5, 12, 1, true);
    beamGeo.translate(0, -4.75, 0);
    beamGeo.rotateZ(Math.PI / 2);
    const beam = new THREE.Mesh(
      beamGeo,
      new THREE.MeshBasicMaterial({ color: 0xffd100, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
    );
    beam.position.y = 6.6;

    grp.add(tower, band, lamp, beam);
    this.scene.add(grp);
    return beam;
  }

  public triggerJump(): void {
    if (this.jumpY === 0) {
      this.jumpVel = 0.30;
      this.wasInAir = true;
      this.heroGroup.scale.set(0.88, 1.15, 0.88);
    }
  }

  public collectSkill(name: string): void {
    const coin = this.skillCoins.get(name);
    if (!coin || !coin.visible) return;
    coin.visible = false;
    this.spawnBurst(coin.position.x, coin.position.y, coin.position.z, 0xffd100, 14, 0.24);
  }

  public spawnBurst(x: number, y: number, z: number, colorHex: number, count = 12, size = 0.18): void {
    const geo = new THREE.BoxGeometry(size, size, size);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.burstParticles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.24, 0.08 + Math.random() * 0.24, (Math.random() - 0.5) * 0.24),
        rot: new THREE.Vector3(Math.random() * 0.2, Math.random() * 0.2, Math.random() * 0.2),
        life: 1
      });
    }
  }

  public update(smoothScroll: number, level: LevelConfig, now: number, walkPhase: number): void {
    this.targetSkyColor.setHex(level.skyHex);
    this.currentSkyColor.lerp(this.targetSkyColor, 0.06);
    this.fog.color.lerp(new THREE.Color(level.fogHex), 0.06);

    const worldX = smoothScroll * 116;
    const heroOffsetX = level.id === 0 ? 3.2 : 0;
    const heroX = worldX + heroOffsetX;
    const speed = Math.abs(worldX - this.lastWorldX);
    this.lastWorldX = worldX;

    if (this.jumpY > 0 || this.jumpVel > 0) {
      this.jumpY += this.jumpVel;
      this.jumpVel -= 0.013;

      if (this.jumpVel > 0) {
        const heroTop = 0.1 + this.jumpY + 2.7;
        for (const blk of this.blocks) {
          if (!blk.broken && Math.abs(heroX - blk.mesh.position.x) < 0.95 && heroTop >= blk.baseY - 0.55 && heroTop <= blk.baseY + 0.4) {
            this.hitBlock(blk);
            this.jumpVel = -0.06;
            break;
          }
        }
      }

      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpVel = 0;
        if (this.wasInAir) {
          this.wasInAir = false;
          this.heroGroup.scale.set(1.18, 0.84, 1.18);
          this.spawnBurst(heroX, 0.2, 0.2, 0xe8e3d3, 6, 0.12);
        }
      }
    }

    this.heroGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.16);
    const idleBob = speed < 0.005 && this.jumpY === 0 ? Math.sin(now * 0.004) * 0.05 : 0;

    this.heroGroup.position.set(heroX, 0.1 + this.jumpY + idleBob, 0.2);
    const targetRotY = level.id === 0 ? -0.35 : 0.35;
    this.heroGroup.rotation.y += (targetRotY - this.heroGroup.rotation.y) * 0.1;

    const swing = this.jumpY > 0 ? 0.55 : Math.sin(walkPhase * 12) * 0.45;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    this.leftArm.rotation.x = -swing * 0.8;
    this.rightArm.rotation.x = this.jumpY > 0 ? -Math.PI * 0.85 : swing * 0.8;

    this.shirtMat.color.setHex(level.accentHex);

    this.sunLight.position.set(heroX + 18, 30, 18);
    this.sunLight.target.position.set(heroX, 0, 0);
    this.heroLight.position.set(heroX, 3.2 + this.jumpY, 2.2);
    this.heroLight.color.setHex(level.accentHex);

    const camTargetX = worldX + this.mouseX * 0.85;
    const camTargetY = 3.5 - this.mouseY * 0.45;
    this.camera.position.x += (camTargetX - this.camera.position.x) * 0.08;
    this.camera.position.y += (camTargetY - this.camera.position.y) * 0.08;
    this.camera.lookAt(worldX + 0.5, 1.9, -1);

    this.clouds.forEach((c, i) => {
      c.position.x += 0.012;
      if (c.position.x > 145) c.position.x = -20;
      c.position.y = 7.6 + (i % 3) * 0.9 + Math.sin(now * 0.001 + i) * 0.15;
    });

    this.birds.forEach((b, i) => {
      b.position.x += 0.04;
      if (b.position.x > 135) b.position.x = -15;
      b.position.y = 6.8 + (i % 3) * 0.7 + Math.sin(now * 0.005 + i) * 0.3;
      b.children[1].rotation.z = Math.sin(now * 0.015 + i) * 0.5;
      b.children[2].rotation.z = -Math.sin(now * 0.015 + i) * 0.5;
    });

    this.trees.forEach((t, i) => {
      t.rotation.z = Math.sin(now * 0.0015 + i) * 0.03;
    });

    this.blocks.forEach((blk) => {
      if (blk.broken) return;
      if (blk.bounceY > 0 || blk.bounceVel > 0) {
        blk.bounceY += blk.bounceVel;
        blk.bounceVel -= 0.025;
        if (blk.bounceY <= 0) { blk.bounceY = 0; blk.bounceVel = 0; }
        blk.mesh.position.y = blk.baseY + blk.bounceY;
      }
    });

    this.lighthouseBeam.rotation.y = now * 0.0012;
    this.goalFlag.position.y = 6.0 + Math.sin(now * 0.005) * 0.15;

    this.skillCoins.forEach((coin, key) => {
      if (coin.visible) {
        coin.rotation.y = now * 0.004;
        coin.position.y = 1.7 + Math.sin(now * 0.005 + key.length) * 0.25;
      }
    });

    for (let i = this.popCoins.length - 1; i >= 0; i--) {
      const pc = this.popCoins[i];
      pc.mesh.position.y += pc.velY;
      pc.velY -= 0.012;
      pc.mesh.rotation.y += 0.25;
      pc.life -= 0.03;
      if (pc.life <= 0) {
        this.scene.remove(pc.mesh);
        this.popCoins.splice(i, 1);
      }
    }

    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.mesh.position.add(p.vel);
      p.mesh.rotation.x += p.rot.x;
      p.mesh.rotation.y += p.rot.y;
      p.vel.y -= 0.01;
      p.life -= 0.028;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.burstParticles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  private onResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };
}
