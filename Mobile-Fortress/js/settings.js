// js/settings.js
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 全域環境變數
let gameTime = 0;
let lastTime = performance.now();
let cameraX = 0;
const gravity = 0.4;
const floorY = 380;
let currentBgColor = '#87CEEB';

// 玩家滑鼠座標
let mouseScreenX = 0;
let mouseScreenY = 0;

// 玩家狀態
const player = {
    energy: 0, maxEnergy: 100, hp: 100, maxHp: 100,
    unitCount: 0, maxUnits: 10, selectedUnit: 1, 
    archerCost: 20, cannonCost: 50, coins: 0, kills: 0,
    unlockedCannon: false, aimingUnit: null, deleteMode: false
};

// 平台狀態
const base = {
    width: 240, height: 20, x: 30, y: floorY - 20,
    speed: 30, wheelAngle: 0, flashTimer: 0
};

// 實體陣列
let units = [];
let enemies = [];
let arrows = [];
let particles = [];
let floatingTexts = [];
let explosions = [];

// --- 輔助函數 ---
function randomRange(min, max) { return Math.random() * (max - min) + min; }

function hexToRgb(hex) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
}

function lerpColor(c1, c2, t) {
    const rgb1 = hexToRgb(c1); const rgb2 = hexToRgb(c2);
    const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * t);
    const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * t);
    const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * t);
    return `rgb(${r},${g},${b})`;
}

function drawCircle(x, y, radius, color, squishX = 1, squishY = 1) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, radius * squishX, radius * squishY, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath(); ctx.ellipse(x - radius*0.3, y - radius*0.3, radius * 0.3, radius * 0.3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawWheel(x, y, radius, angle) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7f8c8d'; ctx.fillRect(-radius+2, -2, radius*2-4, 4); ctx.fillRect(-2, -radius+2, 4, radius*2-4);
    ctx.restore();
}

function createParticles(x, y, color, count = 8) {
    for(let i=0; i<count; i++) {
        particles.push({
            x: x, y: y, vx: randomRange(-100, 100), vy: randomRange(-100, 100),
            life: 0.3, maxLife: 0.3, color: color, alpha: 1
        });
    }
}