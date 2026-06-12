## 1. Architecture Design

```mermaid
graph TD
    A["React 应用层"] --> B["状态管理层 (Zustand)"]
    A --> C["UI 组件层 (React + Tailwind)"]
    A --> D["3D 渲染层 (R3F)"]
    D --> E["场景组件"]
    D --> F["物理模拟"]
    D --> G["控制系统"]
    B --> H["游戏状态 Store"]
    C --> I["HUD 界面"]
    C --> J["游戏结束弹窗"]
    E --> K["天空"]
    E --> L["草地"]
    E --> M["风筝"]
    E --> N["风筝线"]
    E --> O["云朵"]
    F --> P["风力系统"]
    F --> Q["拉力计算"]
    F --> R["断线检测"]
    G --> S["键盘控制"]
    G --> T["鼠标控制"]
```

## 2. Technology Description

### 2.1 核心技术栈
- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **3D 渲染**: Three.js + @react-three/fiber + @react-three/drei
- **后处理**: @react-three/postprocessing
- **状态管理**: Zustand
- **样式方案**: TailwindCSS 3
- **物理模拟**: 自定义实现（基于 Verlet 积分）

### 2.2 技术选型理由
- **R3F (React Three Fiber)**: 声明式的 Three.js 封装，与 React 生态完美融合，便于组件化开发 3D 场景
- **Zustand**: 轻量级状态管理，API 简洁，性能优秀，非常适合游戏状态管理
- **TailwindCSS**: 快速构建 UI 界面，响应式设计支持良好
- **自定义物理**: 游戏物理逻辑相对简单，不需要完整的物理引擎，自定义实现更轻量且可控

## 3. Route Definitions

| Route | Purpose |
|-------|---------|
| / | 游戏主页面，包含完整的 3D 场景和 UI 界面 |

## 4. 核心模块设计

### 4.1 目录结构
```
src/
├── components/
│   ├── GameCanvas.tsx       # 3D 场景容器
│   ├── HUD/                 # HUD 界面组件
│   │   ├── AltitudeMeter.tsx
│   │   ├── LineLengthMeter.tsx
│   │   ├── WindIndicator.tsx
│   │   ├── ScorePanel.tsx
│   │   └── ControlHint.tsx
│   ├── Scene/               # 3D 场景组件
│   │   ├── Sky.tsx
│   │   ├── Ground.tsx
│   │   ├── Kite.tsx
│   │   ├── KiteLine.tsx
│   │   └── Clouds.tsx
│   └── GameOverModal.tsx    # 游戏结束弹窗
├── hooks/
│   ├── usePhysics.ts        # 物理模拟 Hook
│   ├── useControls.ts       # 控制系统 Hook
│   └── useTricks.ts         # 特技检测 Hook
├── store/
│   └── useGameStore.ts      # 游戏状态 Store
├── types/
│   └── game.ts              # 类型定义
├── utils/
│   └── physics.ts           # 物理计算工具函数
├── App.tsx
├── main.tsx
└── index.css
```

### 4.2 游戏状态定义
```typescript
interface GameState {
  // 游戏状态
  status: 'ready' | 'playing' | 'gameover';
  score: number;
  combo: number;
  
  // 风筝状态
  kitePosition: Vector3;
  kiteVelocity: Vector3;
  kiteRotation: Euler;
  
  // 线状态
  lineLength: number;
  lineTension: number;
  lineBroken: boolean;
  
  // 环境状态
  windSpeed: number;
  windDirection: Vector3;
  
  // 控制输入
  reelInput: number;  // -1 放线, 0 保持, 1 收线
  horizontalInput: number;  // -1 左, 0 中, 1 右
  
  // 方法
  startGame: () => void;
  endGame: () => void;
  addScore: (points: number) => void;
  resetCombo: () => void;
  updateInputs: (reel: number, horizontal: number) => void;
  updateKiteState: (pos: Vector3, vel: Vector3, rot: Euler) => void;
  updateWind: (speed: number, direction: Vector3) => void;
  updateLineState: (length: number, tension: number) => void;
  breakLine: () => void;
  resetGame: () => void;
}
```

### 4.3 物理模拟核心算法
```typescript
// 每帧更新物理状态
function updatePhysics(dt: number) {
  // 1. 更新风力 (带随机波动)
  const windNoise = Math.sin(time * 0.5) * 0.3 + Math.sin(time * 1.3) * 0.1;
  windSpeed = baseWind + windNoise;
  
  // 2. 计算空气动力 (升力 + 阻力)
  const relativeVelocity = kiteVelocity.sub(windVector);
  const liftForce = calculateLift(relativeVelocity, kiteAngle);
  const dragForce = calculateDrag(relativeVelocity);
  
  // 3. 计算线拉力
  const lineDir = kitePosition.sub(playerPosition).normalize();
  const springForce = lineDir.multiplyScalar((lineLength - currentLength) * springK);
  const dampingForce = lineVelocity.dot(lineDir) * damping;
  const tension = springForce.length() + damping;
  
  // 4. 合力计算
  const totalForce = liftForce.add(dragForce).add(springForce).add(gravity);
  
  // 5. Verlet 积分更新位置
  const newPosition = kitePosition.multiplyScalar(2)
    .sub(prevPosition)
    .add(totalForce.multiplyScalar(dt * dt / mass));
  
  // 6. 断线检测
  if (tension > MAX_TENSION) {
    breakLine();
  }
}
```

## 5. 关键组件说明

### 5.1 Kite.tsx (风筝组件)
- 使用 Three.js 自定义几何体构建菱形风筝
- 带彩色条纹材质和轻微的摆动动画
- 支持特技动作时的旋转效果
- 暴露位置和旋转状态给物理系统

### 5.2 KiteLine.tsx (风筝线组件)
- 使用 LineGeometry 动态绘制风筝线
- 根据拉力大小改变颜色（白色 → 黄色 → 红色）
- 带轻微的下垂和摆动效果

### 5.3 usePhysics.ts (物理 Hook)
- 封装所有物理计算逻辑
- 使用 requestAnimationFrame 驱动物理更新
- 管理风力、拉力、风筝运动状态

### 5.4 useTricks.ts (特技检测 Hook)
- 追踪风筝的运动轨迹和姿态变化
- 检测急升、俯冲、横滚、摆尾等特技动作
- 管理连击系统和分数加成

## 6. 性能优化策略

### 6.1 渲染优化
- 使用 InstancedMesh 渲染草地和远处云朵
- 风筝线使用 LineSegments 而非 TubeGeometry
- 限制像素比为 2，避免高 DPI 屏幕性能损耗
- 启用 Frustum Culling

### 6.2 物理优化
- 物理更新帧率独立于渲染帧率（固定 60Hz）
- 使用简单的 Verlet 积分而非复杂的物理引擎
- 风力计算使用噪声函数预计算

### 6.3 内存优化
- 复用 Vector3、Euler 等对象，避免频繁 GC
- 游戏状态变化时正确清理事件监听器
- 使用 useMemo 和 useCallback 优化 React 渲染
