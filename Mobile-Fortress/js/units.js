// js/units.js
function killUnit(u) {
    if (u.state === 'dying') return;
    u.state = 'dying'; u.isOnBase = false; u.hp = 0;
    player.unitCount--;
    const angle = Math.PI + Math.PI / 6; // 左上擊飛
    const force = 300;
    u.vx = Math.cos(angle) * force; u.vy = Math.sin(angle) * force;
    if (player.aimingUnit === u) player.aimingUnit = null;
}

function updateUnits(dt) {
    const baseMoveDist = base.speed * dt;
    for (let i = units.length - 1; i >= 0; i--) {
        let u = units[i];
        u.squishY += (1 - u.squishY) * 0.1;
        if (u.flashTimer > 0) u.flashTimer -= dt;

        if (u.state === 'dying') {
            u.vy += gravity * 20; u.y += u.vy * dt; u.x += u.vx * dt;
            if (u.y + u.radius >= floorY) {
                createParticles(u.x, floorY, u.color, 15);
                units.splice(i, 1);
            }
            continue;
        }

        if (!u.isOnBase) {
            u.vy += gravity; u.y += u.vy; u.x += u.vx;
            if (u.vy > 0 && u.y + u.radius >= base.y && u.y - u.radius <= base.y + base.height) {
                if (u.x > base.x && u.x < base.x + base.width) {
                    u.isOnBase = true; u.y = base.y - u.radius; u.vy = 0; u.squishY = 0.5;
                }
            }
            if (u.y + u.radius >= floorY) killUnit(u);
        } else {
            u.x += baseMoveDist;
            if (u.x < base.x || u.x > base.x + base.width) u.isOnBase = false;

            if (!u.isAiming && gameTime - u.lastShootTime >= u.cooldown) {
                u.lastShootTime = gameTime;
                u.squishY = u.type === 'cannon' ? 1.5 : 1.3;
                arrows.push({
                    type: u.type, x: u.x, y: u.y - u.radius,
                    vx: u.shootVx + base.speed, vy: u.shootVy,
                    damage: u.damage, gravityMult: u.gravityMult, aoeRadius: u.aoeRadius, active: true
                });
            }
        }
    }
}

function updateProjectiles(dt) {
    for (let i = arrows.length - 1; i >= 0; i--) {
        let a = arrows[i];
        a.vy += a.gravityMult * dt; a.x += a.vx * dt; a.y += a.vy * dt;

        let hitEnemy = false;
        // 偵測是否打到敵人 (利用全域變數 enemies)
        for (let j = enemies.length - 1; j >= 0; j--) {
            let e = enemies[j];
            const dx = a.x - e.x; const dy = a.y - e.y;
            if (Math.sqrt(dx*dx + dy*dy) < e.radius + 5) {
                hitEnemy = true;
                if (a.type !== 'cannon') {
                    e.hp -= a.damage; e.flashTimer = 0.1;
                    if (e.hp <= 0) killEnemy(j); // 呼叫 enemies.js 中的函數
                }
                break;
            }
        }

        if (hitEnemy || a.y >= floorY) {
            if (a.y > floorY && !hitEnemy) a.y = floorY; 
            if (a.type === 'cannon') {
                createParticles(a.x, a.y, '#e67e22', 15);
                explosions.push({ x: a.x, y: a.y, radius: 0, maxRadius: a.aoeRadius, life: 0.2, maxLife: 0.2 });
                for (let j = enemies.length - 1; j >= 0; j--) {
                    let e = enemies[j];
                    let dx = a.x - e.x; let dy = a.y - e.y;
                    if (Math.sqrt(dx*dx + dy*dy) <= a.aoeRadius + e.radius) {
                        e.hp -= a.damage; e.flashTimer = 0.1;
                        if (e.hp <= 0) killEnemy(j);
                    }
                }
            } else {
                if (!hitEnemy) createParticles(a.x, floorY, '#f1c40f', 3);
            }
            arrows.splice(i, 1);
        }
    }
}

function drawUnitsAndProjectiles() {
    ctx.save(); ctx.translate(-cameraX, 0);
    
    // 畫單位
    units.forEach(u => {
        let drawColor = u.flashTimer > 0 ? '#ffffff' : u.color;
        if (u.type === 'cannon') {
            drawCircle(u.x, u.y, u.radius, drawColor, 1.2, u.squishY * 0.8);
            ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
            let angle = u.isAiming ? Math.atan2(mouseScreenY - (u.y - u.radius), (mouseScreenX + cameraX) - u.x) 
                      : (u.state === 'dying' ? Math.atan2(u.vy, u.vx) : Math.atan2(u.shootVy, u.shootVx));
            ctx.moveTo(u.x, u.y - u.radius * 0.5);
            ctx.lineTo(u.x + Math.cos(angle) * 16, u.y - u.radius * 0.5 + Math.sin(angle) * 16); ctx.stroke();
        } else {
            drawCircle(u.x, u.y, u.radius, drawColor, 1, u.squishY);
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(u.x, u.y - 2);
            let angle = u.isAiming ? Math.atan2(mouseScreenY - (u.y - u.radius), (mouseScreenX + cameraX) - u.x) 
                      : (u.state === 'dying' ? Math.atan2(u.vy, u.vx) : Math.atan2(u.shootVy, u.shootVx));
            ctx.lineTo(u.x + Math.cos(angle)*10, u.y - 2 + Math.sin(angle)*10); ctx.stroke();
        }
    });

    // 畫預覽線
    if (player.aimingUnit) {
        let u = player.aimingUnit;
        let simVx = ((mouseScreenX + cameraX) - u.x) * u.shootFactor + (u.isOnBase ? base.speed : 0);
        let simVy = (mouseScreenY - (u.y - u.radius)) * u.shootFactor;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        let px = u.x; let py = u.y - u.radius; let simDt = 0.033; 
        for(let i=0; i<50; i++) {
            simVy += u.gravityMult * simDt; px += simVx * simDt; py += simVy * simDt;
            if (py > floorY) {
                ctx.fillStyle = 'rgba(231, 76, 60, 0.8)'; ctx.fillRect(px - 10, floorY - 2, 20, 4); break;
            }
            ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI*2); ctx.fill();
        }
    }

    // 畫投射物與爆炸
    arrows.forEach(a => {
        if (a.type === 'cannon') {
            ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.arc(a.x, a.y, 7, 0, Math.PI*2); ctx.fill();
        } else {
            ctx.fillStyle = '#f1c40f'; ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(a.vy, a.vx));
            ctx.fillRect(-6, -2, 12, 4); ctx.fillStyle = '#fff'; ctx.fillRect(6, -3, 4, 6); ctx.restore();
        }
    });
    explosions.forEach(exp => {
        ctx.fillStyle = `rgba(230, 126, 34, ${exp.life/exp.maxLife * 0.7})`;
        ctx.beginPath(); ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI*2); ctx.fill();
    });

    ctx.restore();
}