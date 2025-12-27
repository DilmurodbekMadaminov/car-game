const score = document.querySelector('.score');
const startScreen = document.querySelector('.start-screen');
const gameArea = document.querySelector('.game-area');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

let player = { speed: 5, score: 0 };
let keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

// Mobil boshqaruv (Touch)
leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.ArrowLeft = true; });
leftBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.ArrowLeft = false; });
rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); keys.ArrowRight = true; });
rightBtn.addEventListener('touchend', (e) => { e.preventDefault(); keys.ArrowRight = false; });

// Sichqoncha bilan boshqaruv (Kompyuterda test qilish uchun)
leftBtn.addEventListener('mousedown', () => { keys.ArrowLeft = true; });
leftBtn.addEventListener('mouseup', () => { keys.ArrowLeft = false; });
rightBtn.addEventListener('mousedown', () => { keys.ArrowRight = true; });
rightBtn.addEventListener('mouseup', () => { keys.ArrowRight = false; });

function keyDown(e) {
    e.preventDefault();
    keys[e.key] = true;
}
function keyUp(e) {
    e.preventDefault();
    keys[e.key] = false;
}

function isCollide(a, b) {
    aRect = a.getBoundingClientRect();
    bRect = b.getBoundingClientRect();
    return !((aRect.bottom < bRect.top) || (aRect.top > bRect.bottom) || (aRect.right < bRect.left) || (aRect.left > bRect.right));
}

function moveLines() {
    let lines = document.querySelectorAll('.line');
    lines.forEach(function(item) {
        if (item.y >= 700) { item.y -= 750; }
        item.y += player.speed;
        item.style.top = item.y + "px";
    });
}

function moveTrees() {
    let trees = document.querySelectorAll('.tree');
    trees.forEach(function(item) {
        if (item.y >= 750) {
            item.y = -300;
            item.style.left = (Math.random() < 0.5 ? Math.floor(Math.random() * 50) - 30 : Math.floor(Math.random() * 50) + 350) + "px";
        }
        item.y += player.speed;
        item.style.top = item.y + "px";
    });
}

function endGame() {
    player.start = false;
    startScreen.classList.remove('hide');
    startScreen.innerHTML = `
        <h1>O'YIN TUGADI</h1>
        <p>Sizning hisobingiz: ${player.score}</p>
        <button class="btn-menu" onclick="start()">Qayta o'ynash</button>
        <button class="btn-menu" onclick="renderMenu()">Bosh menyu</button>
    `;
}

function moveEnemy(car) {
    let enemy = document.querySelectorAll('.enemy');
    enemy.forEach(function(item) {
        if (isCollide(car, item)) {
            endGame();
        }
        if (item.y >= 750) {
            item.y = -300;
            item.style.left = Math.floor(Math.random() * 350) + "px";
        }
        item.y += player.speed;
        item.style.top = item.y + "px";
    });
}

function moveFinishLine() {
    let finishLine = document.querySelector('.finish-line');
    let levelText = document.querySelector('.level-indicator');

    if (player.score >= player.levelThreshold && finishLine.y === -500) {
        finishLine.y = -100;
    }

    if (finishLine.y > -500) {
        finishLine.y += player.speed;
        finishLine.style.top = finishLine.y + "px";

        if (finishLine.y > 750) {
            finishLine.y = -500;
            player.level++;
            player.speed += 1;
            player.levelThreshold += 1000;
            levelText.innerText = "Level: " + player.level;
        }
    }
}

function gamePlay() {
    let car = document.querySelector('.car');
    let road = gameArea.getBoundingClientRect();

    if (player.start) {
        moveLines();
        moveEnemy(car);
        moveTrees();
        moveFinishLine();

        if (keys.ArrowUp && player.y > 0) { player.y -= player.speed; }
        if (keys.ArrowDown && player.y < (road.height - 80)) { player.y += player.speed; }
        if (keys.ArrowLeft && player.x > 0) { player.x -= player.speed; }
        if (keys.ArrowRight && player.x < (road.width - 50)) { player.x += player.speed; }

        car.style.top = player.y + "px";
        car.style.left = player.x + "px";

        window.requestAnimationFrame(gamePlay);
        player.score++;
        score.innerText = "Hisob: " + player.score;
    }
}

function start() {
    startScreen.classList.add('hide');
    gameArea.innerHTML = "";

    player.start = true;
    player.score = 0;
    player.level = 1;
    player.levelThreshold = 1000;
    player.speed = difficulty === 'hard' ? 8 : 5;
    window.requestAnimationFrame(gamePlay);

    for (let x = 0; x < 5; x++) {
        let roadLine = document.createElement('div');
        roadLine.setAttribute('class', 'line');
        roadLine.y = (x * 150);
        roadLine.style.top = roadLine.y + "px";
        gameArea.appendChild(roadLine);
    }

    for (let x = 0; x < 6; x++) {
        let tree = document.createElement('div');
        tree.setAttribute('class', 'tree');
        tree.y = (x * 150);
        tree.style.top = tree.y + "px";
        tree.style.left = (Math.random() < 0.5 ? Math.floor(Math.random() * 50) - 30 : Math.floor(Math.random() * 50) + 350) + "px";
        gameArea.appendChild(tree);
    }

    let finishLine = document.createElement('div');
    finishLine.setAttribute('class', 'finish-line');
    finishLine.y = -500;
    finishLine.style.top = finishLine.y + "px";
    gameArea.appendChild(finishLine);

    let levelText = document.createElement('div');
    levelText.setAttribute('class', 'level-indicator');
    levelText.innerText = "Level: 1";
    gameArea.appendChild(levelText);

    let car = document.createElement('div');
    car.setAttribute('class', 'car');
    gameArea.appendChild(car);

    player.x = car.offsetLeft;
    player.y = car.offsetTop;

    for (let x = 0; x < 3; x++) {
        let enemyCar = document.createElement('div');
        enemyCar.setAttribute('class', 'enemy');
        enemyCar.y = ((x + 1) * 350) * -1;
        enemyCar.style.top = enemyCar.y + "px";
        enemyCar.style.backgroundColor = randomColor();
        enemyCar.style.left = Math.floor(Math.random() * 350) + "px";
        gameArea.appendChild(enemyCar);
    }
}

function randomColor() {
    // Realistik metallik ranglar
    const colors = ['#c0392b', '#2980b9', '#f39c12', '#7f8c8d', '#2c3e50', '#8e44ad', '#16a085'];
    return colors[Math.floor(Math.random() * colors.length)];
}

let difficulty = 'normal';

window.renderMenu = function() {
    startScreen.classList.remove('hide');
    startScreen.innerHTML = `
        <h1>POYGA</h1>
        <div class="menu-buttons">
            <button class="btn-menu" onclick="start()">Boshlash</button>
            <button class="btn-menu" onclick="showSettings()">Sozlamalar</button>
            <button class="btn-menu" onclick="showAbout()">Haqida</button>
        </div>
    `;
}

window.showSettings = function() {
    startScreen.innerHTML = `
        <h2>SOZLAMALAR</h2>
        <p style="margin: 20px 0;">Qiyinlik: <span id="diffValue" style="color: #f1c40f">${difficulty === 'normal' ? 'O\'rta' : 'Qiyin'}</span></p>
        <button class="btn-menu" onclick="toggleDifficulty()">O'zgartirish</button>
        <button class="btn-menu" onclick="renderMenu()">Orqaga</button>
    `;
}

window.toggleDifficulty = function() {
    difficulty = difficulty === 'normal' ? 'hard' : 'normal';
    document.getElementById('diffValue').innerText = difficulty === 'normal' ? 'O\'rta' : 'Qiyin';
}

window.showAbout = function() {
    startScreen.innerHTML = `
        <h2>HAQIDA</h2>
        <p style="margin: 20px 0;">Bu poyga o'yini.<br>Maqsad: Mashinalardan qochish.</p>
        <button class="btn-menu" onclick="renderMenu()">Orqaga</button>
    `;
}

renderMenu();