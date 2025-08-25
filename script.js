// Game constants
const gridSize = 4;

// DOM elements
const gameContainer = document.querySelector('.game-container');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const restartButton = document.getElementById('restart');
const undoButton = document.getElementById('undo');
const messageElement = document.getElementById('message');

// Game variables
let tiles = [];
let score = 0;
let highScore = parseInt(localStorage.getItem('2048-highScore')) || 0;
let previousState = null;

// Get CSS variables for responsive layout
const root = document.documentElement;
let cellSize = parseFloat(getComputedStyle(root).getPropertyValue('--cell-size'));
let cellGap = parseFloat(getComputedStyle(root).getPropertyValue('--cell-gap'));

// Tile class
class Tile {
    constructor(x, y, value) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.div = document.createElement('div');
        this.div.classList.add('tile', `tile-${value}`);
        this.div.textContent = value;
        this.updatePosition();
        gameContainer.appendChild(this.div);
    }

    updatePosition() {
        const posX = cellGap + this.y * (cellSize + cellGap);
        const posY = cellGap + this.x * (cellSize + cellGap);
        this.div.style.transform = `translate(${posX}px, ${posY}px)`;
    }

    remove() {
        this.div.remove();
    }
}

// Helper functions
function getTileAt(x, y) {
    return tiles.find(t => t.x === x && t.y === y);
}

function isEmpty(x, y) {
    return !getTileAt(x, y);
}

function addTile() {
    const emptyPositions = [];
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            if (isEmpty(i, j)) {
                emptyPositions.push({ x: i, y: j });
            }
        }
    }
    if (emptyPositions.length === 0) return;
    const pos = emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    const newTile = new Tile(pos.x, pos.y, value);
    newTile.div.classList.add('tile-new');
    tiles.push(newTile);
}

function getState() {
    return {
        score: score,
        tiles: tiles.map(t => ({ x: t.x, y: t.y, value: t.value }))
    };
}

function updateScore() {
    scoreElement.textContent = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('2048-highScore', highScore);
    }
    highScoreElement.textContent = highScore;
}

function checkWin() {
    if (tiles.some(t => t.value === 2048)) {
        messageElement.textContent = 'You win!';
    }
}

function checkLose() {
    if (tiles.length < gridSize * gridSize) return;
    let canMerge = false;
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const t = getTileAt(i, j);
            if (j + 1 < gridSize && t.value === getTileAt(i, j + 1)?.value) canMerge = true;
            if (i + 1 < gridSize && t.value === getTileAt(i + 1, j)?.value) canMerge = true;
        }
    }
    if (!canMerge) {
        messageElement.textContent = 'Game over!';
    }
}

// Movement functions
function moveLeft() {
    let moved = false;
    for (let i = 0; i < gridSize; i++) {
        const row = tiles.filter(t => t.x === i).sort((a, b) => a.y - b.y);
        let targetY = 0;
        let k = 0;
        while (k < row.length) {
            if (k + 1 < row.length && row[k].value === row[k + 1].value) {
                const current = row[k];
                const next = row[k + 1];
                current.y = targetY;
                current.updatePosition();
                next.y = targetY;
                next.updatePosition();
                const mergedValue = current.value * 2;
                score += mergedValue;
                const newTile = new Tile(i, targetY, mergedValue);
                newTile.div.classList.add('tile-merged');
                tiles.push(newTile);
                setTimeout(() => {
                    tiles = tiles.filter(t => t !== current && t !== next);
                    current.remove();
                    next.remove();
                }, 100);
                moved = true;
                k += 2;
            } else {
                const current = row[k];
                if (current.y !== targetY) moved = true;
                current.y = targetY;
                current.updatePosition();
                k++;
            }
            targetY++;
        }
    }
    return moved;
}

function moveRight() {
    let moved = false;
    for (let i = 0; i < gridSize; i++) {
        const row = tiles.filter(t => t.x === i).sort((a, b) => b.y - a.y);
        let targetY = gridSize - 1;
        let k = 0;
        while (k < row.length) {
            if (k + 1 < row.length && row[k].value === row[k + 1].value) {
                const current = row[k];
                const next = row[k + 1];
                current.y = targetY;
                current.updatePosition();
                next.y = targetY;
                next.updatePosition();
                const mergedValue = current.value * 2;
                score += mergedValue;
                const newTile = new Tile(i, targetY, mergedValue);
                newTile.div.classList.add('tile-merged');
                tiles.push(newTile);
                setTimeout(() => {
                    tiles = tiles.filter(t => t !== current && t !== next);
                    current.remove();
                    next.remove();
                }, 100);
                moved = true;
                k += 2;
            } else {
                const current = row[k];
                if (current.y !== targetY) moved = true;
                current.y = targetY;
                current.updatePosition();
                k++;
            }
            targetY--;
        }
    }
    return moved;
}

function moveUp() {
    let moved = false;
    for (let j = 0; j < gridSize; j++) {
        const col = tiles.filter(t => t.y === j).sort((a, b) => a.x - b.x);
        let targetX = 0;
        let k = 0;
        while (k < col.length) {
            if (k + 1 < col.length && col[k].value === col[k + 1].value) {
                const current = col[k];
                const next = col[k + 1];
                current.x = targetX;
                current.updatePosition();
                next.x = targetX;
                next.updatePosition();
                const mergedValue = current.value * 2;
                score += mergedValue;
                const newTile = new Tile(targetX, j, mergedValue);
                newTile.div.classList.add('tile-merged');
                tiles.push(newTile);
                setTimeout(() => {
                    tiles = tiles.filter(t => t !== current && t !== next);
                    current.remove();
                    next.remove();
                }, 100);
                moved = true;
                k += 2;
            } else {
                const current = col[k];
                if (current.x !== targetX) moved = true;
                current.x = targetX;
                current.updatePosition();
                k++;
            }
            targetX++;
        }
    }
    return moved;
}

function moveDown() {
    let moved = false;
    for (let j = 0; j < gridSize; j++) {
        const col = tiles.filter(t => t.y === j).sort((a, b) => b.x - a.x);
        let targetX = gridSize - 1;
        let k = 0;
        while (k < col.length) {
            if (k + 1 < col.length && col[k].value === col[k + 1].value) {
                const current = col[k];
                const next = col[k + 1];
                current.x = targetX;
                current.updatePosition();
                next.x = targetX;
                next.updatePosition();
                const mergedValue = current.value * 2;
                score += mergedValue;
                const newTile = new Tile(targetX, j, mergedValue);
                newTile.div.classList.add('tile-merged');
                tiles.push(newTile);
                setTimeout(() => {
                    tiles = tiles.filter(t => t !== current && t !== next);
                    current.remove();
                    next.remove();
                }, 100);
                moved = true;
                k += 2;
            } else {
                const current = col[k];
                if (current.x !== targetX) moved = true;
                current.x = targetX;
                current.updatePosition();
                k++;
            }
            targetX--;
        }
    }
    return moved;
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (messageElement.textContent === 'Game over!') return; // Prevent moves after lose, but allow after win
    const key = e.key;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return;

    const tempState = getState();
    let moved = false;
    if (key === 'ArrowLeft') moved = moveLeft();
    else if (key === 'ArrowRight') moved = moveRight();
    else if (key === 'ArrowUp') moved = moveUp();
    else if (key === 'ArrowDown') moved = moveDown();

    if (moved) {
        previousState = tempState;
        undoButton.disabled = false;
        addTile();
        updateScore();
        checkWin();
        checkLose();
    }
});

undoButton.addEventListener('click', () => {
    if (!previousState) return;
    tiles.forEach(t => t.remove());
    tiles = [];
    previousState.tiles.forEach(ts => {
        const t = new Tile(ts.x, ts.y, ts.value);
        tiles.push(t);
    });
    score = previousState.score;
    updateScore();
    messageElement.textContent = '';
    previousState = null;
    undoButton.disabled = true;
});

restartButton.addEventListener('click', resetGame);

// Initialization
function createGridCells() {
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            const posX = cellGap + j * (cellSize + cellGap);
            const posY = cellGap + i * (cellSize + cellGap);
            cell.style.transform = `translate(${posX}px, ${posY}px)`;
            gameContainer.appendChild(cell);
        }
    }
}

function resetGame() {
    tiles.forEach(t => t.remove());
    tiles = [];
    score = 0;
    updateScore();
    messageElement.textContent = '';
    previousState = null;
    undoButton.disabled = true;
    addTile();
    addTile();
}

highScoreElement.textContent = highScore;
createGridCells();
resetGame();

// Handle window resize for responsive variables
window.addEventListener('resize', () => {
    cellSize = parseFloat(getComputedStyle(root).getPropertyValue('--cell-size'));
    cellGap = parseFloat(getComputedStyle(root).getPropertyValue('--cell-gap'));
    // Re-create grid cells and re-position tiles
    gameContainer.innerHTML = '';
    createGridCells();
    tiles.forEach(t => {
        const newDiv = t.div.cloneNode(true);
        gameContainer.appendChild(newDiv);
        t.div = newDiv;
        t.updatePosition();
    });
});