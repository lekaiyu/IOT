---
type: project
category: Projects
status: active
tags: [Project, Kickoff, Hardware, Evolution, Simulator, AetherForge]
created: 2026-05-24
---

# 🛰️ project-硬件发展推演系统 (AetherForge Project Dashboard)

> **项目代号**：AetherForge (以太熔炉)
> **项目定位**：半导体微缩、系统集成架构与制造经济学的多维瓶颈与演进路径动态推演系统。
> **核心目标**：以高度视觉化的交互式前端，将高深晦涩的微缩物理学公式、系统散热限制、存储延迟瓶颈以及晶圆经济学曲线，转化为可直观拖拽调参、实时响应的可视化推演平台。

---

## 📅 1. WBS 任务分解与进度控制

| 阶段 | 核心任务模块 | 交付成果/文件 | 进度状态 |
| :--- | :--- | :--- | :--- |
| **阶段 1** | 立项论证与理论模型建构 | Project Dashboard / ADR-001 / Spec Note | 🟢 已就绪 |
| **阶段 2** | 交互式仿真单页应用开发 | HTML5 / CSS3 / JavaScript Standalone App | 🟡 实施中 |
| **阶段 3** | 仿真精度与动态交互渲染校验 | Browser 交互调试与 WebP 演示动画捕获 | ⚪ 待启动 |
| **阶段 4** | 全局语义导航索引整合 | Maps / 00-万物总图 / 02-全局索引双向链入 | ⚪ 待启动 |

---

## 🎯 2. 系统核心指标与功能需求 (KPIs & Requirements)

### 2.1 核心模拟器引擎 (Simulation Engines)
1.  **物理微缩与 Dennard 崩溃模拟**：
    *   *输入控制*：工艺节点（10um -> sub-1nm）、工作电压（$V_{dd}$）、翻转频率（$f$）、有功晶体管数量。
    *   *输出计算*：动态有功功耗、静态漏电功耗、总热流密度（$\text{W/cm}^2$）。
    *   *警报机制*：当热流密度超过 $150 \text{ W/cm}^2$ 时触发**“热墙 (Thermal Wall) 熔断”**。
2.  **多核暗硅与存储墙模拟**：
    *   *输入控制*：处理器总核数、任务并行化比例（$p$）、互连线开销系数、片上存储层次类型（SRAM/HBM/3D堆叠）。
    *   *输出计算*：暗硅比例、系统在当前 TDP 散热限制下的最大可开启核心数、以及结合存储墙延迟后的系统加速比 $S$。
3.  **制造成本与 Wright 学习曲线模拟**：
    *   *输入控制*：历史累计产量、晶圆工艺成本、Die 芯片面积、缺陷密度（$D_0$）。
    *   *输出计算*：芯片 Yield 屈服率、单芯片可用 Good Die 成本曲线。

### 2.2 UI/UX 视觉与交互要求
*   **黑客帝国/赛博朋克 HUD 风格**：毛玻璃层级（Glassmorphism）、霓虹高亮发光边框及刻度线。
*   **交互式工艺演进技术树 (SVG-based Tech-Tree)**：中央是一条发光的节点路径。点击 FinFET、GAAFET、CFET 或光子计算，将改变右侧模拟器的常数因子，推演未来的演进轨迹。
*   **纯前端零依赖**：整个推演应用全部编写在独立的 `index.html` + `style.css` + `app.js` 中，支持双击离线直接秒开，拥有极佳的帧率与动画过渡。

---
*Created by Antigravity on 2026-05-24 (AetherForge Project Protocol v1.0)*
