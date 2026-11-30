# 飞机百科 · Aircraft Atlas

1903 年至今的 50 架经典飞机图鉴：速度、机动、火力、航程四维评分，支持时间线浏览、多机对比与红蓝空战推演。技术栈与交互方式沿用同目录下的 `tank-atlas`（坦克图鉴）。

## 功能

- **图鉴**：50 架飞机，按国家、类型、状态、年代筛选，按年份/速度/机动/火力/航程排序。
- **时间线**：按年代分组，快速看航空技术演进。
- **对比**：最多 4 架，四轴雷达图 + 参数表并排比较。
- **空战推演**：双方各选 1–5 架，选择晴空/云层/雷暴/低空山地/远洋海上五种空域，回合制模拟并播放动画。
- **手机可用**：响应式布局、PWA 可安装、Service Worker 离线缓存，另有安卓 APK。
- **深链**：`?view=battle` 直达空战，`?detail=f-22a-1997` 直达机型详情。

## 安卓 APK

`release/飞机百科.apk`（约 1.3 MB，包名 `com.aircraftatlas.app`，minSdk 24 / targetSdk 34）是把 `dist/` 整套打包进 `android/assets/www`、由原生 WebView 加载的离线应用：装好后不需要网络，也不依赖任何服务器。

📥 [下载 v1.0 APK](https://github.com/maxco1919/Aircraft-Atlas/releases/download/v1.0/aircraft-atlas-1.0.apk) · [全部版本与更新记录](https://github.com/maxco1919/Aircraft-Atlas/releases)（手机打开链接即可下载安装）

```bash
bash android/build-apk.sh                    # 构建网页 + 打包签名
SKIP_WEB_BUILD=1 bash android/build-apk.sh   # 复用现有 dist，只打包
```

- 工具链复用 `D:/Workbuddy/.tools`（JDK 17 + Android SDK build-tools 34），可用 `AIRCRAFTATLAS_TOOLS` 覆盖。
- 流程不依赖 Gradle：aapt2 → javac → d8 → 写 dex 与 assets → zipalign → apksigner。
- 页面通过虚拟域名 `https://appassets.local/` 由 `shouldInterceptRequest` 提供，处于安全上下文；入口 URL 带 `?inapp=1`，前端据此跳过 Service Worker 注册并隐藏「安装」按钮。
- 签名用本机自动生成的 `android/debug.keystore`（已 gitignore），可侧载自用；上架应用商店需替换为正式证书。
- 脚本把 `dist/` 镜像同步到 `assets/www` 时逐文件清理旧产物（`rm -rf` 整目录在 Windows 上可能被"移入回收站"策略打断）。


## 快速开始

```bash
npm install
npm run dev        # 开发模式
npm start          # 本地预览（默认 3000 端口）
npm run build      # 类型检查 + 生产构建
npm run validate:data
npm test
```

> 构建会清空 `dist/`。若当前环境的权限策略不允许删除目录，可用
> `npx vite build --emptyOutDir=false` 增量构建。

## 目录结构

```
src/
  data/aircraft.json      50 架飞机数据（唯一数据源）
  data/countries.json     国家/地区代码 → 中文名与旗帜
  types/aircraft.ts       数据模型与 Four-dim 评分类型
  utils/scoring.ts        速度/机动/火力/航程归一化评分
  utils/filters.ts        筛选与排序
  utils/airbattle.ts      空域修正、回合制模拟、事件流
  components/             Header、卡片、详情、对比、空战等
  styles/                 variables / global / components / battle
public/
  images/planes/*.webp    50 张 640×480 插图
  icons/                  PWA 图标
  manifest.json / sw.js
scripts/
  generate-webp-placeholders.py  生成占位插图
  apply-generated-images.py      裁掉 AI 图角标 → WebP
  generate-pwa-icons.py          生成应用图标
  validate-data.mjs              数据结构校验
android/                         安卓工程（WebView 壳 + 无 Gradle 打包脚本）
  src/.../MainActivity.java      拦截 appassets.local，把 assets/www 当本地 https 资源返回
  build-apk.sh                   aapt2 → javac → d8 → zipalign → apksigner
release/飞机百科.apk              打包产物
```

## 数据模型

```ts
interface Aircraft {
  id: string                 // kebab-case，与图片文件名一致
  name: string
  nativeName?: string
  country: string            // 见 countries.json
  year: number               // 首飞年份
  endYear?: number
  role: 'pioneer' | 'fighter' | 'interceptor' | 'bomber' | 'attack'
      | 'transport' | 'airliner' | 'recon' | 'stealth'
  status: 'service' | 'retired' | 'prototype' | 'canceled'
  tier: 'A' | 'B' | 'C'
  built?: number             // 产量
  performance: {
    maxSpeedKmh: number
    cruiseKmh?: number
    rangeKm: number
    ceilingM: number
    climbMs?: number
    thrustToWeight?: number
  }
  powerplant: { name: string; count: number; thrustKn?: number; powerHp?: number }
  armament: { guns?: string; gunCaliberMm?: number; hardpoints?: number; payloadKg?: number; missiles?: string }
  weight: { emptyKg: number; maxTakeoffKg: number }
  crew: { count: number; roles?: string[] }
  dimensions: { spanM: number; lengthM: number; heightM: number }
  features: string[]
  image: { path: string; caption?: string; source: string; license: string; author?: string }
  references: { label: string; url: string }[]
  description?: string
}
```

新增机型：在 `aircraft.json` 末尾追加一条，把 `id.webp` 放进 `public/images/planes/`，然后跑
`npm run validate:data`。

## 评分口径

| 维度 | 计算方式 |
| --- | --- |
| 速度 | `log(1 + v/50) / log(1 + 3600/50)`，把 48 km/h 的双翼机与 3530 km/h 的黑鸟放进同一标尺 |
| 机动 | 推重比 0.02 → 1.15 线性映射；无推重比数据的早期机型记 0 |
| 火力 | 武器载荷 55% + 机炮口径 30% + 挂点数 15%；运输机/客机/侦察机的载重**不计入**火力 |
| 航程 | `log(1 + km/100) / log(1 + 16000/100)` |

评分只用于相对比较，不含雷达、电子战、隐身与飞行员因素。

## 空战规则

- 空域修正：晴空（火力+12%）、云层（规避+12%，隐身机额外+15%）、雷暴（机动-25%、火力-15%）、低空山地（攻击机火力+20%、机动-20%）、远洋海上（航程 <1500 km 火力-10%）。
- 单位属性：攻击 = 火力 × 空域 × 机种修正；规避 = (机动×0.55 + 速度×0.45) × 空域 × 机种修正。
- 每回合按「先手值」（机动×0.6 + 速度×0.4）混合排序依次开火，命中率随攻防差浮动，被击落即退出。
- 同一编队 + 同一空域使用固定随机种子，结果可复现。

## 插图说明

`public/images/planes/*.webp` 为 AI 生成的写实示意图（非真实历史照片），已裁掉右下角水印并统一为 640×480。
原图保留在 `source-images/generated/`（已加入 `.gitignore`）。
