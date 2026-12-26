# BY PRESS · 视频制作培训手册

面向校园媒体新队员的 **15 章实操培训手册 + 全屏 PPT 教学演示 + 10 组交互实验室**。

线上地址：<https://kangjunshu.github.io/by-press-handbook/>

## 四阶段 15 章课程结构

1. **准备、器材与安全**
   - `01` 接任务与电源纪律（五项必问、大型活动 3 块满电电池红线、四人分工）
   - `02` 松下 S5M2 M 档、双原生 ISO（640 / 4000）、Synchro Scan 与三大滤镜（配实机俯视 / 背面图）
   - `03` DJI RS4 三轴调平与提壶锁扣防摔、三脚架安全与 Pocket 4 Pro Z 轴控制
2. **拍摄、光影、航拍与收音**
   - `04` 五景别搭配、运镜三段式、180° 轴线与新闻摄影规范
   - `05` 窗光 45°、三点布光与混合色温锁定
   - `06` 航拍 DJI Fly 夜间 30fps / 避障失效 & Avata 2 穿越机（无前/侧避障、鸡腿控 SOP）
   - `07` 六大校园场景（含田径运动会 45° 安全线）与宣传片分镜脚本
   - `08` 现场收音、DJI Mic 3.5mm TRS 接红色 MIC 孔、-6 dB 安全音轨与采访提问
3. **选片、包装规范与剪映 AU**
   - `09` A/B/C/X 四档筛选、形象与敏感性排查、真实性红线
   - `10` 透明校徽 5%–6% 边距、正黑体与克制投影、央视新闻节奏与抖音每月 4 次共创
   - `11` 剪映多机位自动音频同步、AU 人声三步曲（降噪 / 压限 / `-14.0 LUFS`）与 Mini LED/OLED + iPhone 对色
4. **达芬奇、PR、OBS 直播与终检自测**
   - `12` DaVinci Resolve 基础剪辑、CST 色彩空间转换、5 节点调色树与三大示波器
   - `13` Premiere Pro 工程防离线、4K Proxy 代理工作流、多机位源序列与快捷键
   - `14` OBS Studio 直播推流（Clean HDMI、假电池、CBR 固定码率、关键帧 2 秒、拍手测 Sync Offset）
   - `15` SD 卡 V 等级换算（禁用 V10）、雷电 4/USB4、安全推出磁盘、带缩写命名与 18 道自测

## 主要模块

- `src/content/types.ts`：`Section` 支持 `incident`（亲历踩坑红线）、`steps`（编号菜单 SOP）、`table`（参数/快捷键对照表）、`image`（内联实图说明）
- `src/GearAndSpecLabs.tsx`：S5M2 俯视 / 背面实机热点 + M 档 LCD 模拟器、RS4/脚架/Pocket 防摔、DJI Fly/Avata 2、大疆麦、校徽规范、AU/对色、存储硬件卡片
- `src/ProWorkflowLabs.tsx`：达芬奇 5 节点调色树与实时 Canvas 示波器（Waveform / RGB Parade）、PR Proxy 卡顿对比与快捷键键盘、OBS 直播导播模拟台
- `src/PresentationMode.tsx`：全屏深色演示模式（键盘翻页、总览 `G`、深浅 `T`、内嵌 9 组交互演示）
- 本地进度键名：`by-press-handbook-v6`

## 本地开发

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
```

## 部署

推送至 `main` 后由 `.github/workflows/deploy.yml` 自动构建并发布至 GitHub Pages。
