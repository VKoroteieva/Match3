const gridElement = document.getElementById('grid');
const scoreElement = document.getElementById('score');
const levelDisplay = document.getElementById('level-display');

const fruits = [
  {
    name: 'apple',
    svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="35" r="25" fill="#ff4d4d"/><path d="M32 10 c0 0 2 10-5 10" stroke="#4a2c2c" stroke-width="3" fill="none"/></svg>`,
  },
  {
    name: 'lemon',
    svg: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="25" ry="18" fill="#ffd93d"/><circle cx="55" cy="32" r="4" fill="#ffd93d"/></svg>`,
  },
  {
    name: 'grape',
    svg: `<svg viewBox="0 0 64 64"><circle cx="25" cy="25" r="8" fill="#9b59b6"/><circle cx="39" cy="25" r="8" fill="#9b59b6"/><circle cx="32" cy="39" r="8" fill="#9b59b6"/></svg>`,
  },
  {
    name: 'melon',
    svg: `<svg viewBox="0 0 64 64"><path d="M10 20 Q 32 60 54 20 Z" fill="#2ecc71"/><path d="M15 22 Q 32 50 49 22 Z" fill="#ff7675"/></svg>`,
  },
  {
    name: 'cherry',
    svg: `<svg viewBox="0 0 64 64"><circle cx="20" cy="45" r="12" fill="#d63031"/><circle cx="44" cy="45" r="12" fill="#d63031"/><path d="M20 33 L32 15 L44 33" stroke="#2d3436" stroke-width="3" fill="none"/></svg>`,
  },
];

const flowerSVG = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" fill="#f1c40f"/><path d="M32 5 Q 40 20 32 32 Q 24 20 32 5 Z" fill="#fd79a8" transform="rotate(0 32 32)"/><path d="M32 5 Q 40 20 32 32 Q 24 20 32 5 Z" fill="#fd79a8" transform="rotate(72 32 32)"/><path d="M32 5 Q 40 20 32 32 Q 24 20 32 5 Z" fill="#fd79a8" transform="rotate(144 32 32)"/><path d="M32 5 Q 40 20 32 32 Q 24 20 32 5 Z" fill="#fd79a8" transform="rotate(216 32 32)"/><path d="M32 5 Q 40 20 32 32 Q 24 20 32 5 Z" fill="#fd79a8" transform="rotate(288 32 32)"/></svg>`;

let squares = [];
let score = 0;
let currentLevelFruits = [];

function showLevels() {
  document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
  document.getElementById('level-menu').classList.remove('hidden');
}

function showMain() {
  document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
  document.getElementById('main-menu').classList.remove('hidden');
}

function startGame(level) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
  document.getElementById('game-screen').classList.remove('hidden');
  levelDisplay.innerText = level;
  score = 0;
  scoreElement.innerText = score;
  currentLevelFruits = fruits.slice(0, 3 + level);
  createBoard();
}

function createBoard() {
  gridElement.innerHTML = '';
  squares = [];
  for (let i = 0; i < 64; i++) {
    const square = document.createElement('div');
    square.classList.add('cell');
    square.setAttribute('draggable', true);
    square.setAttribute('id', i);
    setRandomFruit(square);

    square.addEventListener('dragstart', dragStart);
    square.addEventListener('dragover', (e) => e.preventDefault());
    square.addEventListener('drop', dragDrop);

    gridElement.appendChild(square);
    squares.push(square);
  }

  if (window.gameInterval) clearInterval(window.gameInterval);
  window.gameInterval = setInterval(() => {
    checkMatches();
    moveDown();
  }, 150);
}

function setRandomFruit(square) {
  const fruit = currentLevelFruits[Math.floor(Math.random() * currentLevelFruits.length)];
  square.innerHTML = fruit.svg;
  square.setAttribute('data-type', fruit.name);
}

let draggedIdx, draggedType, draggedImg;

function dragStart() {
  draggedIdx = parseInt(this.id);
  draggedType = this.getAttribute('data-type');
  draggedImg = this.innerHTML;
}

function dragDrop() {
  let targetIdx = parseInt(this.id);
  let targetType = this.getAttribute('data-type');
  let targetImg = this.innerHTML;
  let adj = [draggedIdx - 1, draggedIdx + 1, draggedIdx - 8, draggedIdx + 8];

  if (adj.includes(targetIdx)) {
    this.innerHTML = draggedImg;
    this.setAttribute('data-type', draggedType);
    squares[draggedIdx].innerHTML = targetImg;
    squares[draggedIdx].setAttribute('data-type', targetType);
  }
}

// Функція автоматичної активації бонусу
function triggerAutoBonus(type, originIdx) {
  // Візуальний ефект появи квітки на мить
  squares[originIdx].innerHTML = flowerSVG;
  squares[originIdx].classList.add('bonus-flash');

  setTimeout(() => {
    squares.forEach((s) => {
      if (s.getAttribute('data-type') === type) {
        s.innerHTML = '';
        s.setAttribute('data-type', 'empty');
        score += 10;
      }
    });
    squares[originIdx].classList.remove('bonus-flash');
    scoreElement.innerText = score;
  }, 200);
}

function checkMatches() {
  for (let i = 0; i < 64; i++) {
    let type = squares[i].getAttribute('data-type');
    if (type === 'empty' || !type) continue;

    // Перевірка на 4 (Автоматичний бонус)
    let row4 = [i, i + 1, i + 2, i + 3];
    if (i % 8 < 5 && row4.every((idx) => squares[idx].getAttribute('data-type') === type)) {
      triggerAutoBonus(type, i);
      row4.forEach((idx) => {
        squares[idx].innerHTML = '';
        squares[idx].setAttribute('data-type', 'empty');
      });
      score += 100; // Бонусні очки
      return;
    }

    // Перевірка на 3 (Звичайний)
    let row3 = [i, i + 1, i + 2];
    if (i % 8 < 6 && row3.every((idx) => squares[idx].getAttribute('data-type') === type)) {
      row3.forEach((idx) => {
        squares[idx].innerHTML = '';
        squares[idx].setAttribute('data-type', 'empty');
      });
      score += 10;
      scoreElement.innerText = score;
    }

    let col3 = [i, i + 8, i + 16];
    if (i < 48 && col3.every((idx) => squares[idx].getAttribute('data-type') === type)) {
      col3.forEach((idx) => {
        squares[idx].innerHTML = '';
        squares[idx].setAttribute('data-type', 'empty');
      });
      score += 10;
      scoreElement.innerText = score;
    }
  }
}

function moveDown() {
  for (let i = 55; i >= 0; i--) {
    if (squares[i + 8].getAttribute('data-type') === 'empty') {
      squares[i + 8].innerHTML = squares[i].innerHTML;
      squares[i + 8].setAttribute('data-type', squares[i].getAttribute('data-type'));
      squares[i].innerHTML = '';
      squares[i].setAttribute('data-type', 'empty');
    }
  }
  for (let i = 0; i < 8; i++) {
    if (squares[i].getAttribute('data-type') === 'empty') {
      setRandomFruit(squares[i]);
    }
  }
}
