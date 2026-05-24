/* ==========================================
   AetherForge Physics & Economic Deduction Engine
   ========================================== */

// 🌿 1. 技术演进树节点模型
const TechNodes = [
    { id: 'planar', name: '平面晶体管', x: 80, y: 100, factor: 1.0, desc: '早期平面晶体管工艺，栅极单面控制。由于源漏间距过短，亚阈值物理漏电流极其严重。' },
    { id: 'hkmg', name: 'HKMG 金属栅', x: 200, y: 100, factor: 0.82, desc: '引入高介质常数金属栅极，增加了等效物理栅极厚度，成功遏制量子隧穿漏电。' },
    { id: 'finfet', name: 'FinFET 鳍式', x: 320, y: 100, factor: 0.65, desc: '将沟道制成三维鳍片，栅极三面包裹沟道，大幅增强静电控制力，延续微缩至5nm。' },
    { id: 'gaafet', name: 'GAAFET 纳米片', x: 440, y: 100, factor: 0.45, desc: '四环绕栅极（Gate-All-Around），纳米片多通道层叠，为亚3nm工艺提供绝佳静电屏障。' },
    { id: 'cfet', name: 'CFET 垂直堆叠', x: 560, y: 100, factor: 0.28, desc: '垂直层叠 N/P 型晶体管，省去传统横向绝缘间距，实现密度再次翻倍，迈进亚1nm。' },
    { id: 'optical', name: '硅光子一体计算', x: 680, y: 100, factor: 0.10, desc: '利用光子在部分核心通路取代电子传输，彻底消除铜导线延迟与结电容漏电。' }
];

let activeNodeId = 'gaafet'; // 默认激活节点

// 🚀 2. 初始化加载
document.addEventListener('DOMContentLoaded', () => {
    initTechTree();
    bindEvents();
    calculateAndRender();
    updateDateTime();
});

// 🌿 3. 动态绘制 SVG 技术演进树
function initTechTree() {
    const svg = document.getElementById('tech-tree-svg');
    svg.innerHTML = ''; // 清空

    // 绘制贝塞尔连接线
    for (let i = 0; i < TechNodes.length - 1; i++) {
        const n1 = TechNodes[i];
        const n2 = TechNodes[i+1];
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const d = `M ${n1.x} ${n1.y} C ${(n1.x + n2.x)/2} ${n1.y}, ${(n1.x + n2.x)/2} ${n2.y}, ${n2.x} ${n2.y}`;
        path.setAttribute('d', d);
        path.setAttribute('class', 'svg-link active-link');
        path.setAttribute('id', `link-${n1.id}-to-${n2.id}`);
        svg.appendChild(path);
    }

    // 绘制节点圆形与标签
    TechNodes.forEach((node) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `node-group ${node.id === activeNodeId ? 'active-node' : ''}`);
        g.setAttribute('id', `node-${node.id}`);
        g.addEventListener('click', () => selectTechNode(node.id));

        // 节点圈
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', node.x);
        circle.setAttribute('cy', node.y);
        circle.setAttribute('r', '14');
        circle.setAttribute('class', 'node-circle');
        g.appendChild(circle);

        // 核心亮点
        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', node.x);
        dot.setAttribute('cy', node.y);
        dot.setAttribute('r', '5');
        dot.setAttribute('fill', 'var(--tech-cyan)');
        g.appendChild(dot);

        // 节点标签
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', node.x);
        text.setAttribute('y', node.y + 32);
        text.setAttribute('class', 'node-text');
        text.textContent = node.name;
        g.appendChild(text);

        svg.appendChild(g);
    });
}

// 🌿 4. 节点选择与因子修改状态机
function selectTechNode(nodeId) {
    activeNodeId = nodeId;
    const node = TechNodes.find(n => n.id === nodeId);
    
    // 更新高亮样式
    document.querySelectorAll('.node-group').forEach(el => {
        el.classList.remove('active-node');
    });
    document.getElementById(`node-${nodeId}`).classList.add('active-node');

    // 更新详情卡片
    document.getElementById('card-node-name').textContent = node.name;
    document.getElementById('card-node-desc').textContent = node.desc;
    document.getElementById('card-node-factor').textContent = `${Math.round(node.factor * 100)} %`;

    // 终端消息打印
    printTerminal(`切换技术底座至【${node.name}】，工艺修正因子设置为 ${node.factor}。重新推演芯片漏电极限...`);

    // 重新计算
    calculateAndRender();
}

// 🎛️ 事件绑定
function bindEvents() {
    const inputs = [
        'input-vdd', 'input-freq', 'input-transistors',
        'input-cores', 'input-p', 'input-wafer-cost',
        'input-die-area', 'input-defect',
        'input-stack-layers', 'input-tsv-density', 'input-tim-k'
    ];

    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', () => {
            updateSliderLabels();
            calculateAndRender();
        });
    });

    document.getElementById('select-mem').addEventListener('change', calculateAndRender);
}

// 标签数值实时回显
function updateSliderLabels() {
    document.getElementById('val-vdd').textContent = document.getElementById('input-vdd').value;
    document.getElementById('val-freq').textContent = document.getElementById('input-freq').value;
    document.getElementById('val-transistors').textContent = document.getElementById('input-transistors').value;
    document.getElementById('val-cores').textContent = document.getElementById('input-cores').value;
    document.getElementById('val-p').textContent = document.getElementById('input-p').value;
    document.getElementById('val-wafer-cost').textContent = parseFloat(document.getElementById('input-wafer-cost').value).toLocaleString();
    document.getElementById('val-die-area').textContent = document.getElementById('input-die-area').value;
    document.getElementById('val-defect').textContent = parseFloat(document.getElementById('input-defect').value).toFixed(2);
    
    document.getElementById('val-stack-layers').textContent = document.getElementById('input-stack-layers').value;
    document.getElementById('val-tsv-density').textContent = document.getElementById('input-tsv-density').value;
    document.getElementById('val-tim-k').textContent = parseFloat(document.getElementById('input-tim-k').value).toFixed(1);
}

// 🧪 5. 核心计算与可视化渲染逻辑
function calculateAndRender() {
    // 5.1 获取输入参数
    const Vdd = parseFloat(document.getElementById('input-vdd').value);
    const freq = parseFloat(document.getElementById('input-freq').value); // GHz
    const transistorsBillions = parseFloat(document.getElementById('input-transistors').value);
    const totalCores = parseInt(document.getElementById('input-cores').value);
    const p = parseFloat(document.getElementById('input-p').value) / 100.0;
    const selectMem = document.getElementById('select-mem').value;
    const waferCost = parseFloat(document.getElementById('input-wafer-cost').value);
    const dieArea = parseFloat(document.getElementById('input-die-area').value);
    const defectD0 = parseFloat(document.getElementById('input-defect').value);

    const stackLayers = parseInt(document.getElementById('input-stack-layers').value);
    const tsvDensityPower = parseInt(document.getElementById('input-tsv-density').value); // 10^tsvDensityPower
    const timK = parseFloat(document.getElementById('input-tim-k').value);

    // 获取当前节点的工艺因子
    const activeNode = TechNodes.find(n => n.id === activeNodeId);
    const nodeFactor = activeNode.factor;

    // 5.2 功耗基准解算 (每一层)
    const C_total = transistorsBillions * 0.08;
    const P_active_base = C_total * Vdd * Vdd * freq * 5.0; // 基准有功功耗
    const baseLeakageCurrent = 0.035 * Math.exp(2.8 * (1.1 - Vdd)); // 漏电电流与电压的反向偏置泄漏
    const P_leakage_base = transistorsBillions * baseLeakageCurrent * Vdd * 25.0 * nodeFactor;

    // 3D 垂直堆叠下，功耗随层数线性增加
    const P_active_total = P_active_base * stackLayers;
    const P_leakage_total = P_leakage_base * stackLayers;
    const P_total_unthrottled = P_active_total + P_leakage_total;

    // 🔮 3D 垂直传热与一维傅里叶热阻解算
    // 硅片与 TIM 热导率考虑 TSV 铜通孔的等效并联导热加成 (通孔密度越高，加成越大)
    const k_eff_silicon = 149.0 + (tsvDensityPower - 2) * 20.0;
    const k_eff_tim = timK + (tsvDensityPower - 2) * 1.5;

    const t_silicon = 50e-6; // Thin Silicon layer thickness (50 um)
    const t_tim = 10e-6;     // TIM layer thickness (10 um)
    const A_die = dieArea * 1e-6; // mm² -> m²

    // 计算各层垂直热阻
    const R_silicon = t_silicon / (k_eff_silicon * A_die);
    const R_tim = t_tim / (k_eff_tim * A_die);
    const R_unit = R_silicon + R_tim; // 单层芯片及TIM的复合垂直阻抗
    const R_heatsink = 0.22; // 高效铜热槽的散热对流热阻 (K/W)

    const T_ambient = 25.0; // 环境温度 (°C)
    
    // 计算未降频时的各层结温
    let T_base = T_ambient + P_total_unthrottled * R_heatsink;
    let tempAccumulator = T_base;
    const P_layer_unthrottled = P_total_unthrottled / stackLayers;
    const initialTemps = [];
    for (let i = 0; i < stackLayers; i++) {
        const flowPower = P_layer_unthrottled * (stackLayers - i);
        tempAccumulator += flowPower * R_unit;
        initialTemps.push(tempAccumulator);
    }
    const Tj_initial = initialTemps[initialTemps.length - 1];

    // 动态温度上限惩罚 (DFS 自动限流降频机制)
    let throttlingPercent = 0.0;
    let throttledFreq = freq;
    if (Tj_initial > 105.0) {
        // 超出105°C的部分，每超出1°C降频5%，封顶80%
        throttlingPercent = Math.min(80.0, (Tj_initial - 105.0) * 5.0);
        throttledFreq = freq * (1.0 - throttlingPercent / 100.0);
    }

    // 重新解算降频后的稳态功耗与散热温度平衡点
    const P_active_throttled = C_total * Vdd * Vdd * throttledFreq * 5.0 * stackLayers;
    const P_total = P_active_throttled + P_leakage_total;

    let T_base_throttled = T_ambient + P_total * R_heatsink;
    let tempAccumulatorThrottled = T_base_throttled;
    const P_layer_throttled = P_total / stackLayers;
    const finalTemps = [];
    for (let i = 0; i < stackLayers; i++) {
        const flowPower = P_layer_throttled * (stackLayers - i);
        tempAccumulatorThrottled += flowPower * R_unit;
        finalTemps.push(tempAccumulatorThrottled);
    }
    const Tj = finalTemps[finalTemps.length - 1];

    // 功耗与温控警告系统
    const alertStatus = document.getElementById('power-wall-status');
    if (P_total > 150.0) {
        alertStatus.textContent = 'CRITICAL OVERHEAT';
        alertStatus.className = 'alert-status danger';
        printTerminal(`🚨 功耗熔断：总功耗达 ${P_total.toFixed(1)}W 刺穿物理 TDP 热墙！触发安全防护锁死！`);
    } else if (Tj > 105.0) {
        alertStatus.textContent = 'THERMAL THROTTLING';
        alertStatus.className = 'alert-status danger';
        printTerminal(`⚠️ 温控限流：结温达 ${Tj.toFixed(1)}°C 突破临界点！DFS 温控强制降频 ${throttlingPercent.toFixed(0)}%！`);
    } else {
        alertStatus.textContent = 'NORMAL';
        alertStatus.className = 'alert-status';
    }

    // 5.3 多核暗硅与扩展 Amdahl 定律解算
    const TDP = 150.0; // 系统热极限
    const P_per_core = P_total / totalCores;
    
    // 在 TDP 下最大允许激活核数
    let maxActiveCores = Math.floor(TDP / P_per_core);
    if (maxActiveCores > totalCores) maxActiveCores = totalCores;
    if (maxActiveCores < 1) maxActiveCores = 1;

    // 暗硅比例
    const darkSiliconPercent = Math.round((1.0 - (maxActiveCores / totalCores)) * 100);

    // 存储延迟墙引入
    let memLatencyFactor = 1.2; // DDR5 传统通道延迟
    if (selectMem === 'hbm3') memLatencyFactor = 0.3; // HBM3
    if (selectMem === 'optical') memLatencyFactor = 0.05; // 硅光子通道

    // 系统并行通信开销
    const commOverhead = 0.0004 * maxActiveCores * maxActiveCores;
    
    // 加速比 S (受降频比率惩罚)
    const speedupScale = throttledFreq / freq;
    const speedup = (1.0 / ((1.0 - p) + (p / maxActiveCores) + commOverhead + memLatencyFactor)) * speedupScale;

    // 5.4 晶圆经济学与 Swin-Yield 良率解算
    const D_wafer = 300.0; // 300mm 晶圆直径
    const DPW = Math.floor((Math.PI * D_wafer * D_wafer) / (4.0 * dieArea) - (Math.PI * D_wafer) / Math.sqrt(2.0 * dieArea));

    // 良率 Yield 负二项式公式 (参数 alpha = 3.0)
    const areaSqCm = dieArea / 100.0; // mm² 转换为 cm²
    const alpha = 3.0;
    const yield = Math.pow(1.0 + (areaSqCm * defectD0) / alpha, -alpha);

    // 单片可用 Good Die 成本 (3D堆叠因增加键合工艺，WAFER加工费每增加一层乘 1.15)
    const stackedWaferCost = waferCost * (1.0 + (stackLayers - 1) * 0.15);
    const goodDieCost = (stackedWaferCost + 1200 * stackLayers) / (DPW * yield); // 测试封装费随层数按比例增长

    // 5.5 数据绑定与实时 UI 渲染
    document.getElementById('txt-active-cores').textContent = maxActiveCores;
    document.getElementById('txt-dark-percent').textContent = `${darkSiliconPercent}%`;
    document.getElementById('val-dpw').textContent = DPW;
    document.getElementById('val-yield').textContent = `${(yield * 100).toFixed(1)} %`;
    document.getElementById('val-good-cost').textContent = `$ ${goodDieCost.toFixed(1)}`;
    document.getElementById('val-speedup').textContent = `${speedup.toFixed(1)} x`;

    // 动态控制圆形进度仪表盘 (半径 r=40，总周长 251.2)
    const circ = 251.2;
    const activeCorePercent = (maxActiveCores / totalCores) * 100;
    const coresOffset = circ - (activeCorePercent / 100) * circ;
    document.getElementById('cores-radial').style.strokeDasharray = `${circ}`;
    document.getElementById('cores-radial').style.strokeDashoffset = `${coresOffset}`;

    // 暗硅比例
    const darkOffset = circ - (darkSiliconPercent / 100) * circ;
    document.getElementById('dark-radial').style.strokeDasharray = `${circ}`;
    document.getElementById('dark-radial').style.strokeDashoffset = `${darkOffset}`;

    // 🔮 渲染 3D 晶片立体层叠视觉
    render3DStack(stackLayers, finalTemps);

    // 渲染 3D 统计标签
    const maxTjEl = document.getElementById('val-max-tj');
    maxTjEl.textContent = `${Tj.toFixed(1)} °C`;
    const throttlingEl = document.getElementById('val-throttling');
    if (Tj > 105.0) {
        maxTjEl.className = 'val-stat-glow warn';
        throttlingEl.textContent = `${throttlingPercent.toFixed(0)}% (温控限流降频中)`;
        throttlingEl.className = 'val-stat-glow warn';
    } else {
        maxTjEl.className = 'val-stat-glow';
        throttlingEl.textContent = `0% (工作频率稳定)`;
        throttlingEl.className = 'val-stat-glow';
    }

    // 5.6 渲染物理功耗墙折线图
    renderPowerChart(C_total, baseLeakageCurrent, Vdd, throttledFreq, nodeFactor, stackLayers);
}

// 📊 6. SVG 曲线动态渲染 (无三方库平滑绘制)
function renderPowerChart(C_total, baseLeakageCurrent, Vdd, freq, nodeFactor, stackLayers = 1) {
    const chart = document.getElementById('power-chart');
    chart.innerHTML = ''; // 清空

    const width = chart.clientWidth || 360;
    const height = 150;
    const padding = 20;

    // 我们画电压 Vdd 从 0.4V 到 2.2V 时的功耗曲线
    const vMin = 0.4;
    const vMax = 2.2;
    const pointsActive = [];
    const pointsLeakage = [];
    const pointsTotal = [];

    const numPoints = 12;
    let maxVal = 200.0; // 自适应最大功耗高度

    for (let i = 0; i < numPoints; i++) {
        const v = vMin + (i / (numPoints - 1)) * (vMax - vMin);
        const pAct = C_total * v * v * freq * 5.0 * stackLayers;
        const leakCurrent = 0.035 * Math.exp(2.8 * (1.1 - v));
        const transistors = parseFloat(document.getElementById('input-transistors').value);
        const pLeak = transistors * leakCurrent * v * 25.0 * nodeFactor * stackLayers;
        const pTot = pAct + pLeak;

        pointsActive.push({ v, power: pAct });
        pointsLeakage.push({ v, power: pLeak });
        pointsTotal.push({ v, power: pTot });

        if (pTot > maxVal) maxVal = pTot;
    }

    // 映射坐标
    const mapX = (v) => padding + ((v - vMin) / (vMax - vMin)) * (width - 2 * padding);
    const mapY = (p) => height - padding - (p / maxVal) * (height - 2 * padding);

    // 绘制网格背景线
    const gridY = [50, 100, 150];
    gridY.forEach(yVal => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        const y = mapY(yVal);
        line.setAttribute('x1', padding);
        line.setAttribute('y1', y);
        line.setAttribute('x2', width - padding);
        line.setAttribute('y2', y);
        line.setAttribute('stroke', 'rgba(255,255,255,0.03)');
        chart.appendChild(line);
    });

    // 绘制 TDP 热墙限值红线 (150W)
    const tdpY = mapY(150.0);
    const tdpLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    tdpLine.setAttribute('x1', padding);
    tdpLine.setAttribute('y1', tdpY);
    tdpLine.setAttribute('x2', width - padding);
    tdpLine.setAttribute('y2', tdpY);
    tdpLine.setAttribute('stroke', 'var(--warn-red)');
    tdpLine.setAttribute('stroke-dasharray', '4');
    tdpLine.setAttribute('stroke-width', '1.5');
    chart.appendChild(tdpLine);

    // 生成折线路径
    const createPathD = (pts) => {
        return pts.map((pt, idx) => {
            const x = mapX(pt.v);
            const y = mapY(pt.power);
            return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
        }).join(' ');
    };

    // 绘制有功功耗 (蓝色)
    const pathAct = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathAct.setAttribute('d', createPathD(pointsActive));
    pathAct.setAttribute('fill', 'none');
    pathAct.setAttribute('stroke', 'var(--tech-cyan)');
    pathAct.setAttribute('stroke-width', '2');
    chart.appendChild(pathAct);

    // 绘制泄漏功耗 (金色)
    const pathLeak = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pathLeak.setAttribute('d', createPathD(pointsLeakage));
    pathLeak.setAttribute('fill', 'none');
    pathLeak.setAttribute('stroke', 'var(--tech-gold)');
    pathLeak.setAttribute('stroke-width', '2');
    chart.appendChild(pathLeak);

    // 绘制当前 Vdd 位置指示器
    const currentVdd = parseFloat(document.getElementById('input-vdd').value);
    const currX = mapX(currentVdd);
    const currLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    currLine.setAttribute('x1', currX);
    currLine.setAttribute('y1', padding);
    currLine.setAttribute('x2', currX);
    currLine.setAttribute('y2', height - padding);
    currLine.setAttribute('stroke', 'rgba(255,255,255,0.25)');
    currLine.setAttribute('stroke-dasharray', '2');
    chart.appendChild(currLine);
}

// 🔮 7. 渲染 3D 晶片立体层叠视觉
function render3DStack(layers, temps) {
    const canvas = document.getElementById('stack-3d-canvas');
    canvas.innerHTML = ''; // 清空

    // 绘制底座散热片基底
    const heatsink = document.createElement('div');
    heatsink.className = 'heatsink-base-3d';
    heatsink.textContent = 'HEATSINK BASE (COPPER)';
    canvas.appendChild(heatsink);

    // 绘制立体层叠 Die Layers
    for (let i = 0; i < layers; i++) {
        const die = document.createElement('div');
        die.className = 'die-layer-3d';
        die.style.setProperty('--layer-idx', i);

        const temp = temps[i];
        // 色调映射：亮靛蓝(220)到熔岩红(0)
        const hue = Math.max(0, Math.min(220, 220 - (temp - 25.0) * 2.2));
        
        die.style.backgroundColor = `rgba(255, ${hue * 0.7}, ${hue * 0.25}, 0.15)`;
        die.style.borderColor = `hsl(${hue}, 100%, 50%)`;
        die.style.boxShadow = `0 0 12px hsla(${hue}, 100%, 50%, 0.4), inset 0 0 12px hsla(${hue}, 100%, 50%, 0.18)`;

        const label = document.createElement('span');
        label.className = 'die-layer-label';
        label.textContent = `CHIPLET LAYER ${i + 1} : ${temp.toFixed(1)} °C`;
        
        die.appendChild(label);
        canvas.appendChild(die);
    }
}

// 🖥️ 8. 实时终端消息输出
function printTerminal(msg) {
    const term = document.getElementById('terminal-marquee');
    if (term) term.textContent = msg;
}

// 🕒 9. 时间格式化更新
function updateDateTime() {
    const dtEl = document.getElementById('date-time');
    setInterval(() => {
        const now = new Date();
        dtEl.textContent = `UTC-TIME: 2026-05-24 ${now.toTimeString().split(' ')[0]}`;
    }, 1000);
}
