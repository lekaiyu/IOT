---
type: note
category: Notes
status: active
tags: [Specification, UI, UX, Web, Render, SVG, HTML, CSS, AetherForge]
created: 2026-05-24
---

# 🎨 spec-前端渲染引擎与动态交互系统 (Frontend Styling & Render Spec)

本文件定义了 **AetherForge** 网页版仿真器的前端视觉体系结构与 SVG 拓扑渲染规则，确保界面在拥有 premium 级美感的同时，具备极速的物理响应。

---

## 🌈 1. 赛博朋克 HUD 配色系统与 CSS 变量

系统色彩系统均采用高对比度、基于 HSL 的发光科技色，通过 CSS 根变量统一控制：

```css
:root {
    --bg-dark: #08090C;            /* 纯黑科技背景 */
    --bg-card: rgba(13, 17, 23, 0.6); /* 半透明毛玻璃卡片背景 */
    --border-color: rgba(56, 139, 253, 0.15); /* 柔和科技蓝发光边框 */
    
    /* 核心调色板 */
    --tech-blue: hsl(200, 100%, 50%);  /* 电光蓝 - 平常状态/正常链路 */
    --tech-cyan: hsl(180, 100%, 45%);  /* 活性青 - 输入控件/活动状态 */
    --tech-gold: hsl(45, 100%, 55%);   /* 金色 - 技术选择/次要状态 */
    --warn-red: hsl(0, 100%, 50%);     /* 警告红 - 物理熔断/瓶颈警报 */
    --green-yield: hsl(120, 100%, 45%);/* 屈服绿 - 良率曲线 */
    
    /* 字体 */
    --font-cyber: 'Outfit', 'Inter', -apple-system, sans-serif;
}
```

---

## 🏛️ 2. 面板层级与布局规格 (Glassmorphism Hierarchy)

整体布局采用三栏式栅格响应式结构：
1.  **左侧控制面板 (Left Panel - Sliders & Controllers)**：
    *   玻璃效果：`backdrop-filter: blur(12px)` + `border: 1px solid var(--border-color)`。
    *   物理滑块采用定制发光轨道，鼠标悬停时边框渐变高亮。
2.  **中央拓扑演进区 (Central Tech-Tree Canvas)**：
    *   占据屏幕核心位置。承载一个大型 SVG 区域。
    *   **连线效果**：SVG `<path>` 运用 `stroke-dasharray` 配合 CSS `animation` 产生无线电波流动的物理粒子动效。
3.  **右侧多维瓶颈仪表区 (Right Panel - Multi-charts & Indicators)**：
    *   由 3 个微缩仪表盘与 SVG 实时波形曲线组成，图表路径在滑块更新时通过 `requestAnimationFrame` 进行平滑补间过渡。

---

## 🗺️ 3. 交互式技术树拓扑坐标与数据结构 (Tech-Tree Nodes)

动态 SVG 技术树由以下 6 个里程碑节点构成：

```
 (10um 平面) -> (HKMG 金属栅) -> (FinFET 鳍式) -> (GAAFET 纳米片) -> (CFET 堆叠) -> (硅光计算)
    100,200       250,200        400,200         550,200         700,200        850,200
```

### 3.1 节点配置结构 (JS Object Model)
```javascript
const TechTreeNodes = [
    { id: 'planar', name: '平面晶体管', x: 100, y: 200, factor: 1.0, desc: '早期10um制程' },
    { id: 'hkmg', name: 'HKMG 金属栅', x: 250, y: 200, factor: 0.85, desc: '高介电常数解决栅极漏电' },
    { id: 'finfet', name: 'FinFET 鳍式', x: 400, y: 200, factor: 0.70, desc: '三面控制，攻克22nm极限' },
    { id: 'gaafet', name: 'GAAFET 纳米片', x: 550, y: 200, factor: 0.55, desc: '四环绕栅极，锁定制程3nm' },
    { id: 'cfet', name: 'CFET 互补堆叠', x: 700, y: 200, factor: 0.40, desc: 'N/P极垂直堆叠，挺进1nm以下' },
    { id: 'optical', name: '硅光/光子计算', x: 850, y: 200, factor: 0.15, desc: '打破光电转换延迟屏障' }
];
```

### 3.2 节点连接计算与高阶 SVG 连线
渲染时，利用贝塞尔曲线 `<path d="M x1 y1 C (x1+50) y1, (x2-50) y2, x2 y2" />` 对相邻节点进行物理平滑拟合，创建出充满流线型韵律的电路演进图。
当节点被解锁激活时，其出向的连线颜色由 `rgba(255,255,255,0.05)` 瞬间发光过渡为 `var(--tech-cyan)`，展现极强的高亮动效反馈。

---

## 🏢 4. 3D 晶粒层叠视角与动态温度渲染规则 (3D Layer Perspective)

系统中央拓扑区下方部署了**交互式 3D 晶粒立体层叠区**，展示垂直多层堆叠结构。

### 4.1 3D 透视视域 CSS 规范
通过对容器设置高阶透视比，并利用 `transform-style: preserve-3d` 实现完美的物理透视倾斜：

```css
.stack-3d-canvas {
    perspective: 800px;
    perspective-origin: 50% 30%;
    transform-style: preserve-3d;
}

.die-layer-3d {
    transform: rotateX(60deg) rotateZ(-35deg) translateZ(calc(var(--layer-index) * 28px));
    transition: transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1), background-color 0.3s ease;
}
```

### 4.2 动态热量色彩映射算法 (Color Temp Mapping)
芯片每层的工作结温 $T_j$ 被实时转换为 HSL 色度值，展现从低温（靛蓝冷光）到高温（熔岩红光）的平滑过渡：
*   **计算公式**：
    $$\text{Hue} = \max\left( 0, \min\left( 220, 220 - (T_j - 25) \cdot 2.2 \right) \right)$$
    *当每层温度为 $25^\circ\text{C}$ 时，$\text{Hue} = 220$（亮靛蓝冷色）；当温度飙升至 $125^\circ\text{C}$ 以上时，$\text{Hue} = 0$（高亮熔岩红）。*
*   **面发光属性**：通过 `box-shadow` 与半透明径向渐变，打造具有硅片半透光感（Subsurface Scattering）的高端视觉反馈。

---
*Created by Antigravity on 2026-05-24 (AetherForge Visual Specifications)*
