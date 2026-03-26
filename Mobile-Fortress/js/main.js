// js/main.js
function update(dt) {
    if (player.hp <= 0) return;

    gameTime += dt;
    player.energy = Math.min(player.maxEnergy, player.energy + 5 * dt);

    // 呼叫各個模組的更新函數
    updateWorld(dt);
    updateUnits(dt);
    updateProjectiles(dt);
    updateEnemies(dt);

    // 更新特效與浮動文字
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i]; p.life -= dt;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.alpha = p.life / p.maxLife;
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        let ft = floatingTexts[i]; ft.life -= dt;
        if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
        if (!ft.fixed) ft.y += ft.vy * dt;
    }
    for(let i = explosions.length - 1; i >= 0; i--){
        let exp = explosions[i]; exp.life -= dt;
        exp.radius = exp.maxRadius * (1 - exp.life/exp.maxLife);
        if(exp.life <= 0) explosions.splice(i, 1);
    }
}

function draw() {
    // 呼叫各個模組的繪圖函數
    drawWorld();
    drawUnitsAndProjectiles();
    drawEnemies();

    // 畫特效
    ctx.save(); ctx.translate(-cameraX, 0);
    particles.forEach(p => { ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 6, 6); });
    ctx.globalAlpha = 1.0;
    ctx.restore();

    floatingTexts.forEach(ft => {
        ctx.globalAlpha = ft.life / ft.maxLife; ctx.fillStyle = ft.color;
        ctx.font = 'bold 20px "Courier New"'; ctx.textAlign = ft.fixed ? 'left' : 'center';
        ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1.0;

    // 畫 UI (必須蓋在所有東西最上面)
    drawUI();
}

function gameLoop(timestamp) {
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    
    update(dt);
    draw();
    
    requestAnimationFrame(gameLoop);
}

// 啟動第一次敵人生成計時器並開始遊戲
scheduleNextEnemy(false);
requestAnimationFrame(gameLoop);