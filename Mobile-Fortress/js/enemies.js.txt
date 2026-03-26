// js/enemies.js
let nextEnemySpawnTime = 0;

function scheduleNextEnemy(isNight) {
    let spawnDelay = 0;
    if (gameTime < 30) spawnDelay = randomRange(2.5, 5);
    else if (gameTime < 60) spawnDelay = randomRange(1.5, 3);
    else spawnDelay = Math.max(0.1, 1.5 - Math.floor((gameTime - 60) / 10) * 0.1);
    
    if (isNight) spawnDelay /= 2;
    nextEnemySpawnTime = gameTime + spawnDelay;
}

function killEnemy(index) {
    let e = enemies[index];
    createParticles(e.x, e.y, '#95a5a6', 8);
    player.kills++; player.coins += 5;
    floatingTexts.push({ text: "+5", x: e.x - 10, y: e.y - 20, vy: -40, life: 1.0, maxLife: 1.0, color: '#f1c40f', fixed: false });
    enemies.splice(index, 1);
}

function updateEnemies(dt) {
    let isNight = (gameTime % 240) >= 120;
    if (gameTime >= nextEnemySpawnTime) {
        enemies.push({
            x: cameraX + canvas.width + 50, y: floorY - 20,
            radius: 16, vx: -60, vy: 0, hp: 20,
            color: isNight ? '#c0392b' : '#e74c3c', flashTimer: 0
        });
        scheduleNextEnemy(isNight);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
        let e = enemies[i];
        if (e.flashTimer > 0) e.flashTimer -= dt;
        e.vy += gravity * 20; e.x += e.vx * dt; e.y += e.vy * dt;

        if (e.y + e.radius >= floorY) {
            e.y = floorY - e.radius; e.vy = -randomRange(200, 450); 
        }

        let hitUnit = false;
        for (let u of units) {
            if (u.state === 'dying') continue;
            let dx = e.x - u.x; let dy = e.y - u.y;
            if (Math.sqrt(dx*dx + dy*dy) < e.radius + u.radius) {
                u.hp -= 5; u.flashTimer = 0.15;
                createParticles(e.x, e.y, '#e74c3c', 10);
                hitUnit = true;
                if (u.hp <= 0) killUnit(u);
                break; 
            }
        }
        if (hitUnit) { enemies.splice(i, 1); continue; }

        if (e.x - e.radius < base.x + base.width && e.x + e.radius > base.x &&
            e.y + e.radius > base.y && e.y - e.radius < base.y + base.height) {
            player.hp -= 5; base.flashTimer = 0.15; 
            createParticles(e.x, e.y, '#e74c3c', 10); 
            enemies.splice(i, 1);
            if (player.hp < 0) player.hp = 0;
        }
    }
}

function drawEnemies() {
    ctx.save(); ctx.translate(-cameraX, 0);
    enemies.forEach(e => {
        if (e.flashTimer > 0) drawCircle(e.x, e.y, e.radius, '#ffffff'); 
        else drawCircle(e.x, e.y, e.radius, e.color);
        ctx.fillStyle = '#000'; ctx.fillRect(e.x - 6, e.y - 4, 4, 4); ctx.fillRect(e.x + 2, e.y - 4, 4, 4);
    });
    ctx.restore();
}