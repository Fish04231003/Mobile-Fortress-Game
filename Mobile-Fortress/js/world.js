// js/world.js
function updateWorld(dt) {
    if (base.flashTimer > 0) base.flashTimer -= dt;

    // 日夜交替漸變邏輯
    let cycleTime = gameTime % 240;
    let isNight = cycleTime >= 120;
    let t = 0;
    if (cycleTime > 110 && cycleTime <= 120) {
        t = (cycleTime - 110) / 10;
        currentBgColor = lerpColor('#87CEEB', '#2c3e50', t);
    } else if (cycleTime > 230 && cycleTime <= 240) {
        t = (cycleTime - 230) / 10;
        currentBgColor = lerpColor('#2c3e50', '#87CEEB', t);
    } else {
        currentBgColor = isNight ? '#2c3e50' : '#87CEEB';
    }

    // 平台與鏡頭移動
    const baseMoveDist = base.speed * dt;
    cameraX += baseMoveDist;
    base.x = cameraX + 30; // 鎖死在畫面左側 30px
    base.wheelAngle += baseMoveDist * 0.1;
}

function drawWorld() {
    ctx.fillStyle = currentBgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(-cameraX, 0);

    let cycleTime = gameTime % 240;
    let isNight = cycleTime >= 120;
    
    // 背景山脈
    ctx.fillStyle = isNight ? '#7f8c8d' : '#bdc3c7';
    for(let i=0; i<10; i++) {
        let bgX = (i * 300) + (cameraX * 0.8);
        ctx.fillRect(bgX % (canvas.width * 2) + cameraX - canvas.width, floorY - 150, 100, 150);
    }

    // 地板
    ctx.fillStyle = isNight ? '#1e8449' : '#27ae60';
    ctx.fillRect(cameraX, floorY, canvas.width, canvas.height - floorY);
    ctx.fillStyle = isNight ? '#229954' : '#2ecc71';
    for(let i = Math.floor(cameraX/50)*50; i < cameraX + canvas.width; i += 50) {
        ctx.fillRect(i, floorY, 48, 10);
    }

    // 平台
    ctx.fillStyle = base.flashTimer > 0 ? '#ffffff' : '#c0392b';
    ctx.fillRect(base.x, base.y, base.width, base.height);
    if (base.flashTimer <= 0) {
        ctx.fillStyle = '#a93226';
        ctx.fillRect(base.x, base.y + 5, base.width, 3);
        ctx.fillRect(base.x, base.y + 12, base.width, 3);
    }

    // 輪子
    drawWheel(base.x + 40, base.y + base.height, 20, base.wheelAngle);
    drawWheel(base.x + base.width - 40, base.y + base.height, 20, base.wheelAngle);
    
    ctx.restore();
}