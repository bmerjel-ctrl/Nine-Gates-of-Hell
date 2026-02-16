/* ---------------- ELEMENT REFERENCES ---------------- */
const storyBtn = document.getElementById("storyBtn");
const startBtn = document.getElementById("startBtn");
const menu = document.getElementById("mainMenu");
const introVideo = document.getElementById("introVideo");
const titleScreen = document.querySelector(".title-screen");
const player = document.getElementById("player");
const enemy = document.getElementById("enemy");
const limboSpell = document.getElementById("limboSpell"); // spell element

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const jumpBtn = document.getElementById("jumpBtn");
const attackBtn = document.getElementById("attackBtn");
const gates = document.querySelectorAll(".gate");

const characterBtn = document.querySelector(".menu button:nth-child(3)");

/* ---------------- INITIAL STATE ---------------- */
player.style.display = "none";
enemy.style.display = "none";
limboSpell.style.display = "none";

/* ---------------- STORY BUTTON ---------------- */
storyBtn.addEventListener("click", () => {
    menu.style.display = "none";
    titleScreen.classList.add("no-bg");
    introVideo.style.display = "block";
    introVideo.play();
});

introVideo.addEventListener("ended", () => {
    introVideo.style.display = "none";
    titleScreen.classList.remove("no-bg");
    menu.style.display = "flex";
});

/* ---------------- START BUTTON ---------------- */
startBtn.addEventListener("click", () => {
    menu.style.display = "none";
    titleScreen.classList.add("map-bg");
});

/* ---------------- CHARACTER BUTTON ---------------- */
characterBtn.addEventListener("click", () => {
    player.style.display = "block";
});

/* ---------------- PLAYER VARIABLES ---------------- */
let posX = 15;
let posY = 23;
const floorY = 26; // player floor
const speed = 0.7;
let movingLeft = false;
let movingRight = false;
let isJumping = false;
let playerFacingRight = true;
let currentDirection = null;

/* ---------------- PLAYER SPRITES ---------------- */
const walkRightFrames = [
    "images/characters/walk/right/walk1.png",
    "images/characters/walk/right/walk2.png",
    "images/characters/walk/right/walk3.png",
    "images/characters/walk/right/walk4.png",
    "images/characters/walk/right/walk5.png",
    "images/characters/walk/right/walk6.png"
];

const walkLeftFrames = [
    "images/characters/walk/left/walk1.png", 
    "images/characters/walk/left/walk2.png",
    "images/characters/walk/left/walk3.png",
    "images/characters/walk/left/walk4.png",
    "images/characters/walk/left/walk5.png",
    "images/characters/walk/left/walk6.png"
];

const idleFrame = "images/characters/idle/idle.png";
let frameIndex = 0;
let frameTimer = 0;
const animationSpeed = 120; // ms per frame

/* ---------------- LIMBO SPRITES ---------------- */
const limboIdle = "images/characters/enemy/enemyidle/limboidle.png";
const limboAttackFrames = [
    "images/characters/enemy/enemyattack/limboattack1.png",
    "images/characters/enemy/enemyattack/limboattack2.png",
    "images/characters/enemy/enemyattack/limboattack3.png"
];

/* ---------------- LIMBO VARIABLES ---------------- */
let limboX = 85;
let limboPosY = 23; // MANUAL POSITION ni Limbo, puwede mong palitan
const limboSpeed = 0.1;
const limboAttackRange = 2;
const limboAttackTriggerRange = 15;
let limboAttacking = false;
let limboFrameIndex = 0;
let limboActive = false;
let limboAttackPosX = limboX;
let castingSpell = false; // is Limbo casting?
let lastSpellTime = 0;    // last cast timestamp
const spellCooldown = 15000; // 15 seconds cooldown

/* ---------------- ROAD LIMITS ---------------- */
const roadStart = 5;
const roadEnd = 85;

/* ---------------- GATE CLICK ---------------- */
gates.forEach(gate => {
    gate.addEventListener("click", () => {
        const level = gate.dataset.level;

        titleScreen.classList.remove("map-bg");
        titleScreen.classList.add("battle-bg");

        player.style.display = "block";
        document.querySelector(".controls").style.display = "block";

        posX = 15;
        posY = floorY;
        player.style.left = posX + "%";
        player.style.bottom = posY + "%";

        enemy.style.display = "none";
        limboActive = false;
        limboAttacking = false;
        castingSpell = false;

        if (level === "1") {
            enemy.style.display = "block";
            enemy.src = limboIdle;

            limboX = 85;
            limboAttackPosX = limboX;
            enemy.style.left = limboX + "%";
            enemy.style.bottom = limboPosY + "%"; // gamitin manual pos

            enemy.style.transform = limboX < posX ? "scaleX(-1)" : "scaleX(1)";
            limboActive = true;
        }

        console.log("Entering Gate", level);
    });
});

/* ---------------- BUTTON EVENTS ---------------- */
leftBtn.addEventListener("mousedown", () => movingLeft = true);
leftBtn.addEventListener("mouseup", () => movingLeft = false);
leftBtn.addEventListener("mouseleave", () => movingLeft = false);

rightBtn.addEventListener("mousedown", () => movingRight = true);
rightBtn.addEventListener("mouseup", () => movingRight = false);
rightBtn.addEventListener("mouseleave", () => movingRight = false);

/* ---------------- JUMP BUTTON ---------------- */
jumpBtn.addEventListener("click", () => {
    if (isJumping) return;
    isJumping = true;

    const jumpHeight = 35;
    const jumpTime = 350;

    player.style.transition = `bottom ${jumpTime}ms ease-out`;
    player.style.bottom = (posY + jumpHeight) + "%";

    setTimeout(() => {
        player.style.transition = `bottom ${jumpTime}ms ease-in`;
        player.style.bottom = floorY + "%";

        setTimeout(() => {
            isJumping = false;
            player.style.transition = "bottom 0.2s ease";
        }, jumpTime);
    }, jumpTime);
});

/* ---------------- PLAYER LOOP ---------------- */
function updatePlayer(deltaTime) {
    if (movingLeft) {
        posX -= speed;
        posX = Math.max(roadStart, posX);

        if (currentDirection !== "left") {
            currentDirection = "left";
            frameIndex = 0;
            frameTimer = 0;
        }

        frameTimer += deltaTime;
        if (frameTimer >= animationSpeed) {
            frameIndex = (frameIndex + 1) % walkLeftFrames.length;
            player.src = walkLeftFrames[frameIndex];
            frameTimer = 0;
        }

        playerFacingRight = false;

    } else if (movingRight) {
        posX += speed;
        posX = Math.min(roadEnd, posX);

        if (currentDirection !== "right") {
            currentDirection = "right";
            frameIndex = 0;
            frameTimer = 0;
        }

        frameTimer += deltaTime;
        if (frameTimer >= animationSpeed) {
            frameIndex = (frameIndex + 1) % walkRightFrames.length;
            player.src = walkRightFrames[frameIndex];
            frameTimer = 0;
        }

        playerFacingRight = true;

    } else {
        currentDirection = null;
        player.src = idleFrame;
        frameIndex = 0;
        frameTimer = 0;
    }

    // --- CLAMP PLAYER HORIZONTAL TO SCREEN ---
    posX = Math.max(0, Math.min(100, posX));

    player.style.transform = `scaleX(${playerFacingRight ? 1 : -1})`;
    player.style.left = posX + "%";
}

/* ---------------- LIMBO AI LOOP ---------------- */
function updateLimbo() {
    if (!limboActive) return;

    const distanceToPlayer = posX - limboX;
    const enemyCurrentX = limboAttacking ? limboAttackPosX : limboX;
    const now = performance.now();

    // --- CAST SPELL WITH COOLDOWN ---
    if (!castingSpell && now - lastSpellTime >= spellCooldown) {
        castLimboSpell();
        lastSpellTime = now;
    }

    // Stop moving if casting spell
    if (!castingSpell) {
        if (!limboAttacking && Math.abs(distanceToPlayer) > limboAttackRange) {
            limboX += distanceToPlayer > 0 ? limboSpeed : -limboSpeed;
            enemy.src = limboIdle;
        }

        if (!limboAttacking && Math.abs(distanceToPlayer) <= limboAttackTriggerRange) {
            limboAttacking = true;
            limboAttackPosX = posX + (distanceToPlayer > 0 ? -limboAttackRange : limboAttackRange);
            playLimboAttack();
        }
    }

    // --- APPLY POSITION ---
    enemy.style.left = enemyCurrentX + "%";
    enemy.style.bottom = limboPosY + "%"; // Gamitin manual position
    if (!limboAttacking && !castingSpell) {
        enemy.style.transform = limboX < posX ? "scaleX(-1)" : "scaleX(1)";
    }

    // --- PLAYER BOUNCE ON COLLISION ---
    const collisionDistance = 2.2;
    const verticalCollision = posY <= limboPosY + 10;

    if (Math.abs(posX - enemyCurrentX) <= collisionDistance && verticalCollision && !isJumping) {
        const bounceDistance = 5;
        const bounceHeight = 18;

        if (posX < limboX) posX -= bounceDistance;
        else posX += bounceDistance;

        isJumping = true;
        player.style.transition = `bottom 200ms ease-out`;
        player.style.bottom = (limboPosY + bounceHeight) + "%";

        setTimeout(() => {
            player.style.transition = `bottom 200ms ease-in`;
            player.style.bottom = floorY + "%";
            setTimeout(() => {
                isJumping = false;
                player.style.transition = "bottom 0.2s ease";
            }, 200);
        }, 200);
    }
}

/* ---------------- LIMBO ATTACK ---------------- */
function playLimboAttack() {
    limboFrameIndex = 0;
    const facingScale = limboX < posX ? -1 : 1;
    const attackDelay = 150;

    function attackLoop() {
        if (limboFrameIndex >= limboAttackFrames.length) {
            limboAttacking = false;
            enemy.src = limboIdle;
            enemy.style.transform = `scaleX(${facingScale})`;
            return;
        }

        enemy.src = limboAttackFrames[limboFrameIndex];
        enemy.style.transform = `scaleX(${facingScale})`;

        limboFrameIndex++;
        setTimeout(attackLoop, attackDelay);
    }

    attackLoop();
}

/* ---------------- LIMBO SPELL ---------------- */
function castLimboSpell() {
    castingSpell = true;
    limboAttacking = false;
    enemy.src = limboIdle;

    const spellWidth = 100;  // vw
    const spellHeight = 60;  // vh

    limboSpell.style.width = spellWidth + "vw";
    limboSpell.style.height = spellHeight + "vh";

    let spellLeft = posX;
    spellLeft = Math.max(spellWidth / 2 / window.innerWidth * 100, spellLeft);
    spellLeft = Math.min(100 - spellWidth / 2 / window.innerWidth * 100, spellLeft);

    limboSpell.style.left = spellLeft + "%";
    limboSpell.style.bottom = floorY + "%";
    limboSpell.style.transform = "translateX(-50%)";

    limboSpell.style.display = "block";

    setTimeout(() => {
        limboSpell.style.display = "none";
        castingSpell = false;
    }, 3000);
}

/* ---------------- MAIN GAME LOOP ---------------- */
let lastTime = performance.now();

function gameLoop() {
    const now = performance.now();
    const deltaTime = now - lastTime;
    lastTime = now;

    updatePlayer(deltaTime);
    updateLimbo();

    requestAnimationFrame(gameLoop);
}

gameLoop();
