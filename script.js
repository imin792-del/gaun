const state = {
  connectionMode: 'series',
  voltage: 6,
  resistance: 100,
  numResistors: 2,
};

const diagramCanvas = document.getElementById('diagramCanvas');

function createSVGElement(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  return el;
}

function createRect(svg, x, y, width, height, rx = 4, fill = '#f5a623') {
  const rect = createSVGElement('rect', {
    x, y, width, height, rx, fill,
  });
  return rect;
}

function createLine(svg, x1, y1, x2, y2, stroke = '#4a90d9', strokeWidth = 2) {
  const line = createSVGElement('line', { x1, y1, x2, y2, stroke, 'stroke-width': strokeWidth });
  return line;
}

function createText(svg, x, y, text, fontSize = 10, fill = 'white', anchor = 'middle') {
  const textEl = createSVGElement('text', {
    x, y, 'text-anchor': anchor, 'font-size': fontSize, fill,
  });
  textEl.textContent = text;
  return textEl;
}

function createCircle(svg, cx, cy, r, fill) {
  return createSVGElement('circle', { cx, cy, r, fill });
}

function renderCircuit() {
  const { connectionMode, voltage, resistance, numResistors } = state;
  const w = 500;
  const h = 160;

  const svg = createSVGElement('svg', {
    viewBox: `0 0 ${w} ${h}`,
    width: '100%',
    height: '100%',
  });

  let batteryX, batteryY, batteryWidth = 30;
  let circuitY;
  let componentSpacing;
  let componentOffset;
  let componentY;

  if (connectionMode === 'series') {
    batteryX = 30;
    batteryY = h / 2;
    circuitY = batteryY;
    componentSpacing = (w - 100) / (numResistors + 1);
    componentOffset = 60;
    componentY = circuitY;
  } else {
    batteryX = 20;
    batteryY = h / 2;
    circuitY = batteryY;
    componentSpacing = (w - 80) / (numResistors + 1);
    componentOffset = 50;
    componentY = circuitY;
  }

  // Wire color
  const wireColor = '#4a90d9';
  const batteryColor = '#e74c3c';
  const groundColor = '#27ae60';
  const resistorColor = '#f5a623';
  const resistorColor2 = '#e8961e';

  // Draw top and bottom wires
  if (connectionMode === 'series') {
    // Battery position at left
    // Top wire from battery to first resistor
    createLine(svg, batteryX + batteryWidth, batteryY, componentOffset, batteryY, wireColor, 2);
    
    // Bottom wire from last resistor to battery
    const lastCompX = componentOffset + (numResistors) * componentSpacing;
    createLine(svg, lastCompX + 20, batteryY, batteryX, batteryY, wireColor, 2);
  } else {
    // Parallel: top wire and bottom wire
    const wireWidth = w - 60;
    const wireX1 = 40;
    // Top wire
    createLine(svg, wireX1, batteryY - 25, wireX1 + wireWidth, batteryY - 25, wireColor, 2);
    // Bottom wire
    createLine(svg, wireX1, batteryY + 25, wireX1 + wireWidth, batteryY + 25, wireColor, 2);
  }

  // Draw battery
  if (connectionMode === 'series') {
    const batt = createSVGElement('rect', {
      x: batteryX, y: batteryY - 15, width: batteryWidth, height: 30, rx: 4, fill: batteryColor,
    });
    svg.appendChild(batt);
    createText(svg, batteryX + batteryWidth / 2, batteryY - 20, '+', 12, batteryColor);
    createText(svg, batteryX + batteryWidth / 2, batteryY + 25, '-', 12, groundColor, 'middle');
    createText(svg, batteryX + batteryWidth / 2, batteryY + 4, `${voltage}V`, 10, 'white');
  } else {
    // Parallel battery at top
    const battWidth = 40;
    const batt = createSVGElement('rect', {
      x: batteryX, y: batteryY - 20, width: battWidth, height: 15, rx: 3, fill: batteryColor,
    });
    svg.appendChild(batt);
    createText(svg, batteryX + battWidth / 2, batteryY - 12, `${voltage}V`, 10, 'white');
    // Vertical wire down to top circuit wire
    createLine(svg, batteryX + battWidth, batteryY - 12, batteryX + battWidth, batteryY - 25, wireColor, 2);
    // Bottom connection
    const battBottom = createSVGElement('rect', {
      x: batteryX, y: batteryY + 5, width: battWidth, height: 15, rx: 3, fill: groundColor,
    });
    svg.appendChild(battBottom);
    createLine(svg, batteryX + battWidth, batteryY + 12, batteryX + battWidth, batteryY + 25, wireColor, 2);
    createText(svg, batteryX + battWidth / 2, batteryY + 18, 'GND', 10, 'white');
  }

  // Draw resistors
  if (connectionMode === 'series') {
    for (let i = 0; i < numResistors; i++) {
      const rx = componentOffset + i * componentSpacing;
      const resistor = createRect(svg, rx, componentY - 12, 20, 24, 3, resistorColor);
      svg.appendChild(resistor);
      createText(svg, rx + 10, componentY + 4, `R${i + 1}`, 9, 'white');
      
      // Connect wires between resistors
      if (i < numResistors - 1) {
        const nextRx = rx + componentSpacing;
        createLine(svg, rx + 20, componentY, nextRx, componentY, wireColor, 2);
      }
    }
    
    // Final wire from last resistor back to battery
    const lastRx = componentOffset + (numResistors - 1) * componentSpacing;
    createLine(svg, lastRx + 20, componentY, batteryX + batteryWidth, componentY, wireColor, 2);
  } else {
    // Parallel connection
    const compWidth = 30;
    const wireStartX = 50;
    const wireEndX = w - 30;
    
    for (let i = 0; i < numResistors; i++) {
      const gap = 25;
      const yOffset = -((numResistors - 1) * gap) / 2 + i * gap;
      const ry = batteryY + yOffset;
      
      // Vertical wire from top to resistor
      createLine(svg, wireStartX, batteryY - 25, wireStartX, ry - 10, wireColor, 2);
      // Vertical wire from resistor to bottom
      createLine(svg, wireEndX, ry - 10, wireEndX, batteryY + 25, wireColor, 2);
      
      // Resistor
      const resistor = createRect(svg, wireStartX + 5, ry - 8, compWidth, 16, 3, i === 0 ? resistorColor : resistorColor2);
      svg.appendChild(resistor);
      createText(svg, wireStartX + compWidth / 2 + 5, ry + 3, `R${i + 1}`, 9, 'white');
      
      // Connect top to resistor left
      createLine(svg, wireStartX, ry - 10, wireStartX + 5, ry - 8, wireColor, 2);
      // Connect resistor right to bottom wire
      createLine(svg, wireStartX + compWidth + 5, ry - 8, wireEndX, ry - 10, wireColor, 2);
    }
    
    // Top wire
    createLine(svg, 40, batteryY - 25, wireEndX, batteryY - 25, wireColor, 2);
    // Bottom wire
    createLine(svg, 40, batteryY + 25, wireEndX, batteryY + 25, wireColor, 2);
  }

  diagramCanvas.innerHTML = '';
  diagramCanvas.appendChild(svg);
}

function calculateResults() {
  const { connectionMode, voltage, resistance, numResistors } = state;
  const R = resistance;
  const V = voltage;

  let totalResistance, totalCurrent, voltagePerResistor, currentPerResistor;
  let voltageDesc = '';
  let currentDesc = '';
  let formulaContent = '';

  if (connectionMode === 'series') {
    totalResistance = R * numResistors;
    totalCurrent = V / totalResistance;
    voltagePerResistor = totalCurrent * R;
    currentPerResistor = totalCurrent;

    voltageDesc = `각 저항에 걸리는 전압 (${numResistors}개 동일)`;
    currentDesc = '모든 저항에 동일한 전류가 흐름';
    formulaContent = `
      <p class="formula-eq">R_total = R₁ + R₂ + ... = ${totalResistance} Ω</p>
      <p class="formula-desc">직렬: 저항 값의 단순 합</p>
      <p class="formula-eq" style="margin-top: 8px;">I = V / R_total = ${V} / ${totalResistance} = ${(totalCurrent * 1000).toFixed(2)} mA</p>
      <p class="formula-desc">전체 전류는 모든 저항에 동일하게 흐릅니다</p>
      <p class="formula-eq" style="margin-top: 8px; font-size: 1rem;">V_R = I × R = ${(totalCurrent * 1000).toFixed(2)} × ${R} = ${voltagePerResistor.toFixed(2)} V (각 저항)</p>
    `;
  } else {
    totalResistance = R / numResistors;
    totalCurrent = V / totalResistance;
    voltagePerResistor = V;
    currentPerResistor = V / R;

    voltageDesc = '모든 저항에 동일한 전압이 걸림';
    currentDesc = `각 저항에 흐르는 전류 (${numResistors}개 동일)`;
    formulaContent = `
      <p class="formula-eq">1/R_total = 1/R₁ + 1/R₂ + ... = ${numResistors} / ${R}</p>
      <p class="formula-desc">병렬: 역수 합의 역수</p>
      <p class="formula-eq" style="margin-top: 8px; font-size: 1rem;">R_total = ${R} / ${numResistors} = ${totalResistance} Ω</p>
      <p class="formula-desc">전체 저항은 개별 저항보다 작아집니다</p>
      <p class="formula-eq" style="margin-top: 8px;">I_total = V / R_total = ${V} / ${totalResistance} = ${(totalCurrent * 1000).toFixed(2)} mA</p>
      <p class="formula-desc">각 저항 전류 = V / R = ${V} / ${R} = ${(currentPerResistor * 1000).toFixed(2)} mA</p>
    `;
  }

  document.getElementById('totalResistance').textContent = `${totalResistance} Ω`;
  document.getElementById('totalCurrent').textContent = `${(totalCurrent * 1000).toFixed(2)} mA`;
  document.getElementById('voltageAcross').textContent = `${voltagePerResistor.toFixed(2)} V`;
  document.getElementById('currentThrough').textContent = `${(currentPerResistor * 1000).toFixed(2)} mA`;

  document.getElementById('voltageDesc').textContent = voltageDesc;
  document.getElementById('currentDesc').textContent = currentDesc;

  document.getElementById('formulaContent').innerHTML = formulaContent;
}

function updateUI() {
  renderCircuit();
  calculateResults();
}

document.getElementById('btnSeries').addEventListener('click', () => {
  state.connectionMode = 'series';
  document.getElementById('btnSeries').classList.add('active');
  document.getElementById('btnParallel').classList.remove('active');
  updateUI();
});

document.getElementById('btnParallel').addEventListener('click', () => {
  state.connectionMode = 'parallel';
  document.getElementById('btnParallel').classList.add('active');
  document.getElementById('btnSeries').classList.remove('active');
  updateUI();
});

document.getElementById('voltageSlider').addEventListener('input', (e) => {
  state.voltage = parseFloat(e.target.value);
  document.getElementById('voltageValue').textContent = `${state.voltage.toFixed(1)} V`;
  updateUI();
});

document.getElementById('resistanceSlider').addEventListener('input', (e) => {
  state.resistance = parseInt(e.target.value);
  document.getElementById('resistanceValue').textContent = `${state.resistance} Ω`;
  updateUI();
});

document.getElementById('numResistors').addEventListener('input', (e) => {
  state.numResistors = parseInt(e.target.value);
  document.getElementById('numResistorsValue').textContent = `${state.numResistors}개`;
  updateUI();
});

document.addEventListener('DOMContentLoaded', updateUI);
