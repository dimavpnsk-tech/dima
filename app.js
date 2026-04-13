// ===== Tab navigation =====
const tabs = document.querySelectorAll('.tab-btn');
const sections = document.querySelectorAll('.law-section');

tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    const law = btn.dataset.law;
    tabs.forEach(b => b.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`law-${law}`).classList.add('active');
  });
});

// ===== Demo 1: Sliding block (Law of Inertia) =====
const block1 = document.getElementById('block1');
const pushBtn = document.getElementById('push-btn');
const resetBtn1 = document.getElementById('reset-btn1');
const frictionSelect = document.getElementById('friction-select');
const demo1Result = document.getElementById('demo1-result');
const demoArea = document.getElementById('demo1-area');

let animId1 = null;
let blockPos = 20;
const AREA_WIDTH = () => demoArea.clientWidth - 50;

function resetDemo1() {
  cancelAnimationFrame(animId1);
  animId1 = null;
  blockPos = 20;
  block1.style.left = blockPos + 'px';
  block1.style.transition = 'none';
  demo1Result.textContent = '';
  pushBtn.disabled = false;
}

function runDemo1() {
  const friction = parseFloat(frictionSelect.value);
  let velocity = 5; // px per frame
  const deceleration = friction * 0.4;

  pushBtn.disabled = true;
  demo1Result.textContent = '';

  function step() {
    blockPos += velocity;
    velocity = Math.max(0, velocity - deceleration);
    block1.style.transition = 'none';
    block1.style.left = blockPos + 'px';

    if (blockPos >= AREA_WIDTH()) {
      blockPos = AREA_WIDTH();
      block1.style.left = blockPos + 'px';
      velocity = 0;
    }

    if (velocity > 0 && blockPos < AREA_WIDTH()) {
      animId1 = requestAnimationFrame(step);
    } else {
      if (friction === 0) {
        demo1Result.textContent = 'Нет трения — блок движется бесконечно (по I закону Ньютона).';
      } else {
        const dist = Math.round(blockPos - 20);
        demo1Result.textContent = `Блок остановился через ~${dist} пикселей (сила трения = ${friction}).`;
      }
      pushBtn.disabled = false;
    }
  }

  animId1 = requestAnimationFrame(step);
}

pushBtn.addEventListener('click', () => {
  resetDemo1();
  setTimeout(runDemo1, 50);
});
resetBtn1.addEventListener('click', resetDemo1);

// ===== Demo 2: Calculator (F = m * a) =====
const calcF = document.getElementById('calc-f');
const calcM = document.getElementById('calc-m');
const calcA = document.getElementById('calc-a');
const calcResult = document.getElementById('calc-result');
const calcBtn = document.getElementById('calc-btn');
const calcClear = document.getElementById('calc-clear');

calcBtn.addEventListener('click', () => {
  const f = parseFloat(calcF.value);
  const m = parseFloat(calcM.value);
  const a = parseFloat(calcA.value);

  [calcF, calcM, calcA].forEach(el => el.classList.remove('highlighted'));

  const hasF = !isNaN(f) && calcF.value !== '';
  const hasM = !isNaN(m) && calcM.value !== '';
  const hasA = !isNaN(a) && calcA.value !== '';

  if (!hasF && hasM && hasA) {
    const result = +(m * a).toFixed(4);
    calcF.value = result;
    calcF.classList.add('highlighted');
    calcResult.textContent = `Сила F = ${m} кг × ${a} м/с² = ${result} Н`;
  } else if (hasF && !hasM && hasA) {
    if (a === 0) { calcResult.textContent = 'Ускорение не может быть нулевым для вычисления массы.'; return; }
    const result = +(f / a).toFixed(4);
    calcM.value = result;
    calcM.classList.add('highlighted');
    calcResult.textContent = `Масса m = ${f} Н ÷ ${a} м/с² = ${result} кг`;
  } else if (hasF && hasM && !hasA) {
    if (m === 0) { calcResult.textContent = 'Масса не может быть нулевой.'; return; }
    const result = +(f / m).toFixed(4);
    calcA.value = result;
    calcA.classList.add('highlighted');
    calcResult.textContent = `Ускорение a = ${f} Н ÷ ${m} кг = ${result} м/с²`;
  } else if (hasF && hasM && hasA) {
    calcResult.textContent = 'Оставьте одно поле пустым — оно будет вычислено.';
  } else {
    calcResult.textContent = 'Заполните два поля, третье будет вычислено.';
  }
});

calcClear.addEventListener('click', () => {
  calcF.value = '';
  calcM.value = '';
  calcA.value = '';
  calcResult.textContent = '';
  [calcF, calcM, calcA].forEach(el => el.classList.remove('highlighted'));
});

// ===== Demo 3: Cart collision (Law 3) =====
const cartLeft = document.getElementById('cart-left');
const cartRight = document.getElementById('cart-right');
const spring3 = document.getElementById('spring3');
const launchBtn = document.getElementById('launch-btn');
const resetBtn3 = document.getElementById('reset-btn3');
const demo3Result = document.getElementById('demo3-result');
const massASlider = document.getElementById('mass-a');
const massBSlider = document.getElementById('mass-b');
const massAVal = document.getElementById('mass-a-val');
const massBVal = document.getElementById('mass-b-val');

massASlider.addEventListener('input', () => { massAVal.textContent = massASlider.value; });
massBSlider.addEventListener('input', () => { massBVal.textContent = massBSlider.value; });

let animId3 = null;
let leftOffset = 0;
let rightOffset = 0;
let launched = false;

function resetDemo3() {
  cancelAnimationFrame(animId3);
  animId3 = null;
  leftOffset = 0;
  rightOffset = 0;
  launched = false;
  cartLeft.style.transform = 'translateX(0)';
  cartRight.style.transform = 'translateX(0)';
  spring3.style.transform = 'scaleX(1)';
  spring3.textContent = '|—|';
  demo3Result.textContent = '';
  launchBtn.disabled = false;
}

function runDemo3() {
  const mA = parseFloat(massASlider.value);
  const mB = parseFloat(massBSlider.value);

  // By conservation of momentum (both start at rest, impulse is equal):
  // mA * vA = mB * vB  =>  vA / vB = mB / mA
  const totalMass = mA + mB;
  const vLeft = -(mB / totalMass) * 4;   // px per frame, left cart goes left
  const vRight = (mA / totalMass) * 4;   // right cart goes right

  launchBtn.disabled = true;

  // Spring compression animation first
  let springFrame = 0;
  const springAnim = setInterval(() => {
    springFrame++;
    if (springFrame < 5) {
      spring3.style.transform = `scaleX(${1 - springFrame * 0.1})`;
    } else {
      clearInterval(springAnim);
      spring3.textContent = '';
      moveCarts();
    }
  }, 40);

  function moveCarts() {
    const MAX_OFFSET = 200;
    function step() {
      leftOffset += vLeft;
      rightOffset += vRight;
      cartLeft.style.transform = `translateX(${leftOffset}px)`;
      cartRight.style.transform = `translateX(${rightOffset}px)`;

      if (Math.abs(leftOffset) < MAX_OFFSET && Math.abs(rightOffset) < MAX_OFFSET) {
        animId3 = requestAnimationFrame(step);
      } else {
        const speedA = Math.abs(vLeft).toFixed(2);
        const speedB = Math.abs(vRight).toFixed(2);
        if (mA === mB) {
          demo3Result.textContent = `Одинаковые массы → одинаковые скорости (${speedA} и ${speedB} у.е./кадр). Силы равны!`;
        } else {
          demo3Result.textContent = `Тележка А (${mA} кг): ${speedA} у.е./кадр | Тележка B (${mB} кг): ${speedB} у.е./кадр. Импульсы равны (III закон)!`;
        }
        launchBtn.disabled = false;
      }
    }
    animId3 = requestAnimationFrame(step);
  }
}

launchBtn.addEventListener('click', () => {
  resetDemo3();
  setTimeout(runDemo3, 50);
});
resetBtn3.addEventListener('click', resetDemo3);
