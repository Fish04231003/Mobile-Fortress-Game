// js/player.js
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseScreenX = e.clientX - rect.left; mouseScreenY = e.clientY - rect.top;
});

function confirmAim() {
    let u = player.aimingUnit;
    u.shootVx = ((mouseScreenX + cameraX) - u.x) * u.shootFactor;
    u.shootVy = (mouseScreenY - (u.y - u.radius)) * u.shootFactor;
    u.isAiming = false; u.lastShootTime = gameTime - u.cooldown;
    player.aimingUnit = null;
}

function handleUIClick(x, y) {
    if (y > canvas.height - 70 && y < canvas.height - 10) {
        if (x > 20 && x < 100) { player.selectedUnit = 1; player.deleteMode = false; return true; }
        if (x > 110 && x < 190) {
            if (player.unlockedCannon) { player.selectedUnit = 2; player.deleteMode = false; } 
            else if (player.coins >= 100) {
                player.coins -= 100; player.unlockedCannon = true; player.selectedUnit = 2;
                floatingTexts.push({ text: "UNLOCKED!", x: 110, y: canvas.height - 80, vy: -40, life: 2.0, maxLife: 2.0, color: '#3498db', fixed: true });
            }
            return true;
        }
    }
    return false;
}

canvas.addEventListener('mousedown', (e) => {
    if (player.hp <= 0) return;
    if (e.button === 2) {
        if (player.aimingUnit) confirmAim();
        else { player.deleteMode = !player.deleteMode; if (player.deleteMode) player.selectedUnit = 0; }
        return;
    }
    if (e.button === 0) {
        if (handleUIClick(mouseScreenX, mouseScreenY)) return;
        const mWorldX = mouseScreenX + cameraX; const mWorldY = mouseScreenY;

        if (player.deleteMode) {
            for (let i = 0; i < units.length; i++) {
                let u = units[i];
                if (u.state !== 'dying' && Math.sqrt(Math.pow(mWorldX - u.x, 2) + Math.pow(mWorldY - u.y, 2)) < u.radius + 15) {
                    killUnit(u); player.deleteMode = false; break;
                }
            }
            return;
        }

        if (player.aimingUnit) confirmAim();
        else {
            let unitData = null;
            if (player.selectedUnit === 1 && player.energy >= player.archerCost && player.unitCount < player.maxUnits) {
                player.energy -= player.archerCost;
                unitData = { type: 'archer', radius: 12, color: '#2ecc71', shootFactor: 2.0, gravityMult: 600, damage: 10, cooldown: 1.0, aoeRadius: 0, hp: 15 };
            } else if (player.selectedUnit === 2 && player.energy >= player.cannonCost && player.unitCount < player.maxUnits) {
                player.energy -= player.cannonCost;
                unitData = { type: 'cannon', radius: 14, color: '#34495e', shootFactor: 1.5, gravityMult: 1000, damage: 10, cooldown: 2.0, aoeRadius: 40, hp: 20 };
            }
            if (unitData) {
                player.unitCount++;
                let newUnit = { ...unitData, state: 'active', x: mWorldX, y: mWorldY, vx: 0, vy: 0, isOnBase: false, isAiming: true, shootVx: 0, shootVy: 0, lastShootTime: gameTime, squishY: 1, flashTimer: 0, maxHp: unitData.hp };
                units.push(newUnit); player.aimingUnit = newUnit;
            }
        }
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key === '1') { player.selectedUnit = 1; player.deleteMode = false; } 
    else if (e.key === '2' && player.unlockedCannon) { player.selectedUnit = 2; player.deleteMode = false; }
});

function drawUI() {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#000'; ctx.fillRect(20, 20, 204, 24); ctx.fillRect(20, 50, 204, 24);
    ctx.fillStyle = '#3498db'; ctx.fillRect(22, 22, (player.energy / player.maxEnergy) * 200, 20);
    ctx.fillStyle = '#e74c3c'; ctx.fillRect(22, 52, (player.hp / player.maxHp) * 200, 20);
    
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px "Courier New"';
    ctx.fillText(`Energy: ${Math.floor(player.energy)}/100`, 25, 37);
    ctx.fillText(`Base HP: ${player.hp}/${player.maxHp}`, 25, 67);
    ctx.fillText(`Units: ${player.unitCount}/${player.maxUnits}`, 20, 95);

    ctx.fillStyle = '#f1c40f'; ctx.fillText(`Coins: ${player.coins}`, 240, 37);
    ctx.fillStyle = '#fff'; ctx.fillText(`Kills: ${player.kills}`, 240, 67);

    let isNight = (gameTime % 240) >= 120;
    ctx.fillStyle = isNight ? '#9b59b6' : '#f1c40f'; ctx.font = 'bold 20px "Courier New"'; ctx.textAlign = 'center';
    ctx.fillText(`Day ${Math.floor(gameTime / 240) + 1} - ${isNight ? "NIGHT (x2 Zombies)" : "DAY"}`, canvas.width / 2, 40);

    const uiY = canvas.height - 80;
    function drawSummonBox(x, type, name, cost, unlocked) {
        let isSelected = player.selectedUnit === type && !player.deleteMode;
        let affordable = player.energy >= cost;
        ctx.fillStyle = !unlocked || !affordable ? '#bdc3c7' : (isSelected ? '#2ecc71' : '#ffffff');
        ctx.fillRect(x, uiY, 80, 70); ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 3; ctx.strokeRect(x, uiY, 80, 70);
        ctx.fillStyle = '#2c3e50'; ctx.font = 'bold 12px "Courier New"'; ctx.textAlign = 'left'; ctx.fillText(name, x + 5, uiY + 15);
        ctx.fillStyle = affordable ? '#2980b9' : '#c0392b'; ctx.fillText(cost + 'E', x + 55, uiY + 15);
        ctx.save(); ctx.translate(x + 40, uiY + 45);
        if (type === 1) { drawCircle(0, 0, 12, '#2ecc71'); ctx.strokeStyle = '#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-2); ctx.lineTo(8,-8); ctx.stroke(); } 
        else if (type === 2) { drawCircle(0, 5, 14, '#34495e', 1.2, 0.8); ctx.strokeStyle = '#2c3e50'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(12,-8); ctx.stroke(); }
        ctx.restore();
        if (!unlocked) {
            ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, uiY, 80, 70);
            ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 30px "Courier New"'; ctx.textAlign = 'center'; ctx.fillText('X', x + 40, uiY + 45);
            ctx.font = 'bold 12px "Courier New"'; ctx.fillStyle = '#f1c40f'; ctx.fillText('100$', x + 40, uiY + 65);
        }
    }
    drawSummonBox(20, 1, 'Archer', player.archerCost, true); drawSummonBox(110, 2, 'Cannon', player.cannonCost, player.unlockedCannon);

    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Courier New"'; ctx.textAlign = 'right';
    ctx.fillText(player.aimingUnit ? `Right Click: CONFIRM AIM` : `Right Click: DELETE MODE`, canvas.width - 20, canvas.height - 20);

    if (player.deleteMode) {
        ctx.fillStyle = 'rgba(231, 76, 60, 0.4)'; ctx.beginPath(); ctx.arc(mouseScreenX, mouseScreenY, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 2; ctx.stroke(); canvas.style.cursor = 'none';
    } else canvas.style.cursor = 'crosshair';

    if (player.hp <= 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 50px "Courier New"'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2 - 20);
        ctx.font = '20px "Courier New"'; ctx.fillStyle = '#fff'; ctx.fillText(`Kills: ${player.kills} | Survived: ${Math.floor(gameTime)}s`, canvas.width/2, canvas.height/2 + 20);
    }
}