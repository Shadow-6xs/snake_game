const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const gridSize = 21;
const canvasSize = Math.floor(canvas.width / gridSize);

const liveScore = document.getElementById("liveScore");
const screenScore = document.getElementById("screenScore");
const bestScore = document.getElementById("bestScore");
const gameStatus = document.getElementById("gameStatus");
const screenMode = document.getElementById("screenMode");
const screenSpeed = document.getElementById("screenSpeed");
const snakeLength = document.getElementById("snakeLength");
const foodCount = document.getElementById("foodCount");
const modeSelect = document.getElementById("mode");
const mobileModeSelect = document.getElementById("mobileMode");
const colorSelect = document.getElementById("snakeColor");
const startBtn = document.getElementById("startBtn");
const soundToggle = document.getElementById("soundToggle");
const themeToggle = document.getElementById("themeToggle");
const mobileScore = document.getElementById("mobileScore");

let snake = [{ x: 10, y: 10 }];
let direction = "right";
let nextDirection = "right";
let food = randomCell();
let score = 0;
let best = Number(localStorage.getItem("brickSnakeBest") || 0);
let eaten = 0;
let lastTime = 0;
let speed = 150;
let snakeColor = "green";
let isGameRunning = false;
let animationFrameId = null;
let audioContext = null;
let soundEnabled = localStorage.getItem("brickSnakeSound") !== "off";

const colors = {
    green: "#1d3b22",
    blue: "#203e65",
    red: "#7d241e",
    purple: "#4b2b69",
    orange: "#8b4c1d"
};

const speedByMode = {
    easy: 200,
    medium: 150,
    hard: 80
};

const modeLabels = {
    easy: "MODE EASY",
    medium: "MODE MED",
    hard: "MODE HARD"
};

function randomCell() {
    return {
        x: Math.floor(Math.random() * canvasSize),
        y: Math.floor(Math.random() * canvasSize)
    };
}

function pad(value) {
    return String(value).padStart(3, "0");
}

function ensureAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function tone(frequency, duration = 0.08, delay = 0, volume = 0.08) {
    if (!soundEnabled) {
        return;
    }

    ensureAudio();

    const startAt = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
}

function playSound(name) {
    const sounds = {
        start: () => {
            tone(392, 0.07, 0);
            tone(523, 0.08, 0.08);
            tone(784, 0.1, 0.17);
        },
        move: () => tone(196, 0.035, 0, 0.045),
        eat: () => {
            tone(659, 0.055, 0, 0.09);
            tone(988, 0.075, 0.065, 0.085);
        },
        end: () => {
            tone(294, 0.09, 0, 0.08);
            tone(220, 0.11, 0.1, 0.08);
            tone(147, 0.16, 0.23, 0.08);
        },
        toggle: () => tone(440, 0.055, 0, 0.06)
    };

    sounds[name]?.();
}

function syncSoundButton() {
    soundToggle.textContent = soundEnabled ? "SOUND" : "MUTE";
    soundToggle.classList.toggle("is-muted", !soundEnabled);
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
}

function setTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    themeToggle.textContent = isDark ? "DARK" : "LIGHT";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    localStorage.setItem("brickSnakeTheme", isDark ? "dark" : "light");
    draw();
}

function syncGameOptions(source = modeSelect) {
    const mode = source.value;
    modeSelect.value = mode;
    mobileModeSelect.value = mode;
    speed = speedByMode[mode];
    snakeColor = colorSelect.value;
    screenMode.textContent = modeLabels[mode];
    screenSpeed.textContent = `${speed}MS`;
    draw();
}

function updateStats() {
    liveScore.textContent = pad(score);
    mobileScore.textContent = pad(score);
    screenScore.textContent = `SCORE ${pad(score)}`;
    bestScore.textContent = pad(best);
    snakeLength.textContent = pad(snake.length);
    foodCount.textContent = pad(eaten);
}

function setStatus(status) {
    gameStatus.textContent = status;
}

function startGame() {
    playSound("start");
    cancelAnimationFrame(animationFrameId);
    syncGameOptions();
    snake = [{ x: 10, y: 10 }];
    direction = "right";
    nextDirection = "right";
    score = 0;
    eaten = 0;
    placeFood();
    updateStats();
    setStatus("LIVE");
    isGameRunning = true;
    lastTime = 0;
    animationFrameId = requestAnimationFrame(gameLoop);
}

function gameLoop(timestamp) {
    if (!isGameRunning) {
        return;
    }

    if (timestamp - lastTime >= speed) {
        direction = nextDirection;
        updateGame();
        lastTime = timestamp;
    }

    animationFrameId = requestAnimationFrame(gameLoop);
}

function updateGame() {
    const head = { x: snake[0].x, y: snake[0].y };

    if (direction === "up") head.y--;
    if (direction === "left") head.x--;
    if (direction === "down") head.y++;
    if (direction === "right") head.x++;

    if (
        head.x < 0 ||
        head.x >= canvasSize ||
        head.y < 0 ||
        head.y >= canvasSize ||
        snake.some((segment) => segment.x === head.x && segment.y === head.y)
    ) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 1;
        eaten += 1;
        best = Math.max(best, score);
        localStorage.setItem("brickSnakeBest", String(best));
        playSound("eat");
        placeFood();
    } else {
        snake.pop();
    }

    updateStats();
    draw();
}

function endGame() {
    isGameRunning = false;
    cancelAnimationFrame(animationFrameId);
    setStatus("ENDED");
    playSound("end");
    draw();
}

function placeFood() {
    do {
        food = randomCell();
    } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
}

function changeDirection(newDirection) {
    const isOpposite =
        (newDirection === "up" && direction === "down") ||
        (newDirection === "left" && direction === "right") ||
        (newDirection === "down" && direction === "up") ||
        (newDirection === "right" && direction === "left");

    if (!isOpposite) {
        nextDirection = newDirection;
        playSound("move");
    }
}

function getCanvasTheme() {
    const isDark = document.body.classList.contains("dark");

    return {
        screen: isDark ? "#81976c" : "#9ead78",
        screenDark: isDark ? "#172717" : "#2f3c2f",
        grid: isDark ? "rgba(23, 39, 23, 0.28)" : "rgba(47, 60, 47, 0.24)",
        food: isDark ? "#65211d" : "#7f2a23"
    };
}

function draw() {
    const theme = getCanvasTheme();
    ctx.fillStyle = theme.screen;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid(theme.grid);
    drawFood(theme.food);
    drawSnake(colors[snakeColor] || colors.green, theme.screenDark);

    if (!isGameRunning && score > 0) {
        drawMessage("GAME OVER");
    }
}

function drawGrid(color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    for (let i = 0; i <= canvasSize; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize + 0.5, 0);
        ctx.lineTo(i * gridSize + 0.5, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * gridSize + 0.5);
        ctx.lineTo(canvas.width, i * gridSize + 0.5);
        ctx.stroke();
    }
}

function drawSnake(color, outline) {
    snake.forEach((segment, index) => {
        const inset = index === 0 ? 2 : 4;
        const x = segment.x * gridSize + inset;
        const y = segment.y * gridSize + inset;
        const size = gridSize - inset * 2;

        ctx.fillStyle = color;
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);

        if (index === 0) {
            drawSnakeEyes(segment, outline);
        }
    });
}

function drawSnakeEyes(head, color) {
    const baseX = head.x * gridSize;
    const baseY = head.y * gridSize;
    const eyes = {
        right: [[13, 6], [13, 13]],
        left: [[6, 6], [6, 13]],
        up: [[6, 6], [13, 6]],
        down: [[6, 13], [13, 13]]
    }[direction];

    ctx.fillStyle = color;
    eyes.forEach(([x, y]) => {
        ctx.fillRect(baseX + x, baseY + y, 3, 3);
    });
}

function drawFood(color) {
    const pulse = Math.floor(Date.now() / 250) % 2;
    const offset = pulse ? 5 : 4;
    const size = pulse ? 11 : 13;

    ctx.fillStyle = color;
    ctx.fillRect(food.x * gridSize + offset, food.y * gridSize + offset, size, size);
}

function drawMessage(message) {
    ctx.fillStyle = "rgba(47, 60, 47, 0.76)";
    ctx.fillRect(48, 183, 324, 54);
    ctx.fillStyle = "#d7e3a4";
    ctx.font = "28px 'Share Tech Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
}

document.addEventListener("keydown", (event) => {
    const keyMap = {
        w: "up",
        ArrowUp: "up",
        a: "left",
        ArrowLeft: "left",
        s: "down",
        ArrowDown: "down",
        d: "right",
        ArrowRight: "right"
    };

    const newDirection = keyMap[event.key];

    if (newDirection) {
        event.preventDefault();
        changeDirection(newDirection);
    }
});

document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => changeDirection(button.dataset.direction));
});

startBtn.addEventListener("click", startGame);

soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem("brickSnakeSound", soundEnabled ? "on" : "off");
    syncSoundButton();
    playSound("toggle");
});

themeToggle.addEventListener("click", () => {
    playSound("toggle");
    setTheme(!document.body.classList.contains("dark"));
});

modeSelect.addEventListener("change", () => syncGameOptions(modeSelect));
mobileModeSelect.addEventListener("change", () => syncGameOptions(mobileModeSelect));
colorSelect.addEventListener("change", syncGameOptions);

setTheme(localStorage.getItem("brickSnakeTheme") === "dark");
syncSoundButton();
syncGameOptions();
updateStats();
setStatus("READY");
draw();
