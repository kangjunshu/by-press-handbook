import { chapter as chapter1 } from "./content/chapters/01-workflow";
import { chapter as chapter2 } from "./content/chapters/02-camera";
import { chapter as chapter3 } from "./content/chapters/03-rig-safety";
import { chapter as chapter4 } from "./content/chapters/04-framing";
import { chapter as chapter5 } from "./content/chapters/05-lighting";
import { chapter as chapter6 } from "./content/chapters/06-aerial-fpv";
import { chapter as chapter7 } from "./content/chapters/07-shooting";
import { chapter as chapter8 } from "./content/chapters/08-audio-interview";
import { chapter as chapter9 } from "./content/chapters/09-selection";
import { chapter as chapter10 } from "./content/chapters/10-packaging";
import { chapter as chapter11 } from "./content/chapters/11-editing";
import { chapter as chapter12 } from "./content/chapters/12-davinci";
import { chapter as chapter13 } from "./content/chapters/13-premiere";
import { chapter as chapter14 } from "./content/chapters/14-obs-live";
import { chapter as chapter15 } from "./content/chapters/15-delivery";

export type { Chapter, Section } from "./content/types";

export const chapters = [
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  chapter5,
  chapter6,
  chapter7,
  chapter8,
  chapter9,
  chapter10,
  chapter11,
  chapter12,
  chapter13,
  chapter14,
  chapter15,
];

// === 第 1 章：接单对话模拟 + 出活任务单 ===
export type BriefingItem = {
  id: string;
  question: string;
  essential: boolean;
  reply: string;
  risk?: string;
};

export const briefingItems: BriefingItem[] = [
  {
    id: "time",
    question: "请问几点开场、我们提前多久进场踩点、走哪个门？",
    essential: true,
    reply: "9 点整开始，8:20 展厅东门进场就能踩点拍空镜。",
  },
  {
    id: "moments",
    question: "现场有没有“只有一次”的关键节点？大概在几点？",
    essential: true,
    reply: "有！9:15 揭牌仪式和 9:22 签约，错过确实不能重来。",
  },
  {
    id: "ratio",
    question: "成片发哪个平台？要横屏 16:9 还是竖屏 9:16？",
    essential: true,
    reply: "公众号要横屏 90 秒，视频号还要一条 45 秒竖屏快剪。",
  },
  {
    id: "names",
    question: "出席领导和嘉宾的准确姓名职务，能提前发文字版名单吗？",
    essential: true,
    reply: "好，晚上把核对过的 Word 名单发群里。",
  },
  {
    id: "deadline",
    question: "什么时候要初审样片？发稿前给哪位老师审？",
    essential: true,
    reply: "明天中午 12 点前发 V01，先给王老师过目。",
  },
  {
    id: "lunch",
    question: "明天中午活动结束学校食堂有什么菜？",
    essential: false,
    reply: "哈哈先不管啦，你们先把拍摄时间对好。",
    risk: "这是闲聊干扰项，不解决现场拍摄风险。",
  },
  {
    id: "fx",
    question: "需要给每个镜头都加上旋转转场吗？",
    essential: false,
    reply: "不用花哨转场，稳当、清楚、节奏舒服最重要。",
    risk: "正式新闻片切忌乱加炫酷转场。",
  },
];

export type EventPreset = {
  id: string;
  label: string;
  title: string;
  place: string;
  format:
    | "横屏 16:9（公众号 / B站 / 大屏）"
    | "竖屏 9:16（抖音 / 视频号）"
    | "横竖都要（先保横屏）";
  duration: string;
  moments: string;
};

export const eventPresets: EventPreset[] = [
  {
    id: "opening",
    label: "开幕 / 揭牌",
    title: "校园艺术展开幕式",
    place: "展厅大厅",
    format: "横屏 16:9（公众号 / B站 / 大屏）",
    duration: "90 秒",
    moments: "开场致辞、揭牌瞬间、领导观展、观众交流",
  },
  {
    id: "lecture",
    label: "会议 / 讲座",
    title: "专题讲座记录",
    place: "学术报告厅",
    format: "横屏 16:9（公众号 / B站 / 大屏）",
    duration: "60–90 秒",
    moments: "开场引入、主讲人核心观点、现场提问、合影",
  },
  {
    id: "sports",
    label: "运动会",
    title: "田径运动会集锦",
    place: "田径场",
    format: "横竖都要（先保横屏）",
    duration: "90 秒",
    moments: "起跑、冲线、接力棒交接、看台欢呼、领奖",
  },
  {
    id: "promo",
    label: "宣传片",
    title: "社团年度宣传片",
    place: "多场地（按脚本顺场）",
    format: "横屏 16:9（公众号 / B站 / 大屏）",
    duration: "2–3 分钟",
    moments: "按已确认分镜脚本逐场拍摄，绝不盲拍",
  },
];

export const shootChecks = [
  "活动时间、地点、进场踩点时间已确认",
  "只有一次的关键节点（揭牌/签字/冲线）已标出",
  "横屏 / 竖屏、时长、发布平台和交片时间已明确",
  "主办方已提供最终文字版领导/嘉宾名单",
  "主机位至少备 3 块满电电池，其他电池已充满",
  "存储卡至少 V30/V60（禁用 V10 以下），备用卡已清空",
  "三脚架快拆板在云台上、提壶锁扣已拉扯确认、USB4 线已装包",
  "收音麦与 3.5mm 音频线试过有声，现场已试录 5 秒确认无频闪",
];

// === 第 2 章：相机参数速查（6 场景 × 5 设备） ===
export type CameraScenarioId =
  | "meeting"
  | "ceremony"
  | "sun"
  | "cloudy"
  | "stage"
  | "night";

export type CameraDeviceId = "s5m2" | "sony" | "pocket4" | "drone" | "phone";

export type CameraAdvice = {
  resFps: string;
  shutter: string;
  aperture: string;
  iso: string;
  wb: string;
  color: string;
  pitfall: string;
  rescue: string;
};

export const cameraScenarios: { id: CameraScenarioId; label: string; hint: string }[] = [
  { id: "meeting", label: "礼堂 / 报告厅", hint: "LED 屏与顶灯混光" },
  { id: "ceremony", label: "室内揭牌 / 签约", hint: "抓动作 + 多人同框" },
  { id: "sun", label: "晴天户外", hint: "阳光直射易过曝" },
  { id: "cloudy", label: "阴天 / 校园树荫", hint: "光线柔和但偏冷" },
  { id: "stage", label: "晚会 / 舞台演出", hint: "明暗反差剧烈" },
  { id: "night", label: "傍晚 / 校园夜景", hint: "暗部噪点与路灯" },
];

export const cameraDevices: { id: CameraDeviceId; label: string }[] = [
  { id: "s5m2", label: "松下 S5M2" },
  { id: "sony", label: "索尼微单" },
  { id: "pocket4", label: "Pocket 4 Pro" },
  { id: "drone", label: "大疆 Air 3" },
  { id: "phone", label: "手机" },
];

const scenarioBase: Record<
  CameraScenarioId,
  Omit<CameraAdvice, "iso" | "color" | "aperture" | "rescue">
> = {
  meeting: {
    resFps: "4K · 30fps",
    shutter: "1/50 秒（防频闪）",
    wb: "固定 4000K–4500K",
    pitfall: "报告厅 LED 大屏和顶灯容易出现滚动横条，开自动白平衡人脸也会随 PPT 变色。",
  },
  ceremony: {
    resFps: "4K · 30fps",
    shutter: "1/50 或 1/60 秒",
    wb: "固定 4500K–5200K",
    pitfall: "光圈开太大（F1.4–F2）会让站成一排的几位嘉宾有的清楚、有的糊掉。",
  },
  sun: {
    resFps: "4K · 30fps",
    shutter: "1/60 秒（加 ND 镜）",
    wb: "固定 5400K–5600K",
    pitfall: "没有 ND 镜就直接把快门拉到 1/4000 秒，人物跑动和挥手会显得干硬卡顿。",
  },
  cloudy: {
    resFps: "4K · 30fps",
    shutter: "1/60 秒",
    wb: "固定 6000K–6500K",
    pitfall: "用日光 5200K 会把阴天皮肤拍得发青发灰，人物脸色不好看。",
  },
  stage: {
    resFps: "4K · 30fps（慢动作 60fps）",
    shutter: "1/50 秒（60fps 用 1/100）",
    wb: "固定 3800K–4200K",
    pitfall: "用平均测光盯着黑背景，聚光灯一打在演员脸上瞬间爆白成一张纸。",
  },
  night: {
    resFps: "4K · 30fps（禁开 60fps）",
    shutter: "1/50 秒（保进光）",
    wb: "固定 3400K–4000K",
    pitfall: "大晚上开 60fps 会让快门变快、进光减半，画面黑糊且满是噪点。",
  },
};

export function getCameraAdvice(
  scenario: CameraScenarioId,
  device: CameraDeviceId,
): CameraAdvice {
  const b = scenarioBase[scenario];
  const lowLight = scenario === "stage" || scenario === "night" || scenario === "meeting";

  if (device === "s5m2") {
    return {
      ...b,
      aperture:
        scenario === "ceremony"
          ? "F4 – F5.6（多人清晰）"
          : scenario === "sun"
            ? "F4 – F8"
            : "F2.8（稳妥）",
      iso:
        scenario === "sun"
          ? "640（V-Log 低原生）"
          : scenario === "cloudy"
            ? "640"
            : scenario === "stage"
              ? "640 或 4000（高原生）"
              : scenario === "night"
                ? "4000（高原生）"
                : "640 – 1600 / 必要直接跳 4000",
      color: "V-Log（急出改标准）",
      rescue:
        scenario === "meeting" || scenario === "stage"
          ? "试录 5 秒回放看横条；S5M2 可用 Synchro Scan 微调快门彻底消频闪。暗场直接跳双原生 ISO 4000，别卡 2500。"
          : scenario === "sun"
            ? "优先拧 ND 镜压曝光；别拧重黑柔拍正式新闻。"
            : "确认电子水平仪居中，直方图高光别削平，回去套官方 V-Log 转 Rec.709 LUT。",
    };
  }

  if (device === "sony") {
    return {
      ...b,
      aperture:
        scenario === "ceremony"
          ? "F4 – F5.6（多人清晰）"
          : scenario === "sun"
            ? "F5.6 – F8"
            : "F2.8",
      iso:
        scenario === "sun"
          ? "800（S-Log3 低原生）"
          : scenario === "cloudy"
            ? "800"
            : lowLight
              ? "视机型高原生档（如 800 / 3200 / 12800）"
              : "800 – 1600",
      color: "S-Log3（急出用标准）",
      rescue:
        scenario === "stage"
          ? "开斑马纹（90–95%）盯演员脸部，追光亮时马上压半档。"
          : "不同索尼机型高原生 ISO 不同，开机先查；拍完务必用对应还原 LUT。",
    };
  }

  if (device === "pocket4") {
    return {
      ...b,
      aperture: "固定光圈（非必要不用作主拍）",
      iso: scenario === "sun" ? "低 ISO（装 ND 镜）" : lowLight ? "自动上限 1600–3200" : "100 – 400",
      color: "统一对齐主机位色温与曲线，锐化设 -1",
      rescue:
        "多机位混剪必须统一色温，别跟微单差太远；走路放慢脚步控制 Z 轴（上下方向）晃动。",
    };
  }

  if (device === "drone") {
    return {
      ...b,
      resFps: scenario === "night" ? "4K · 30fps（严禁夜间 60fps）" : "4K · 30fps（C 档平稳推进）",
      shutter: scenario === "sun" ? "1/60 秒（必装 ND 镜）" : "1/50 – 1/60 秒",
      aperture: "固定光圈（依机型）",
      iso: scenario === "sun" ? "100" : scenario === "night" ? "400 – 1600" : "100 – 400",
      color: "D-Log M（急出用普通），锐化 -1",
      rescue:
        "全程切 C 档慢慢推杆，严禁猛打杆。夜间注意 DJI Fly 弱光避障失效提示，避开电线和细树枝。",
    };
  }

  return {
    ...b,
    aperture: "手机固定光圈",
    shutter:
      scenario === "meeting" || scenario === "stage"
        ? "开防闪烁 50Hz / 锁 1/50"
        : "常规自动并锁定曝光",
    iso: "能不拉高就别拉高",
    wb: scenario === "meeting" || scenario === "stage" ? "锁定白平衡，别让肤色乱跳" : b.wb,
    color: "普通 SDR（没把握别开 HDR / Log）",
    rescue: "擦干净镜头！长按屏幕锁住对焦曝光，把小太阳稍微往下拉一点防止人脸爆白。",
  };
}

// === 第 7 章：6 类校园活动分镜清单 ===
export type ShotItem = {
  shot: string;
  content: string;
  cam: string;
  dur: string;
  note: string;
};

export const shotLists: Record<
  "meeting" | "ceremony" | "stage" | "volunteer" | "sports" | "promo",
  { label: string; tip: string; items: ShotItem[] }
> = {
  meeting: {
    label: "会议 / 讲座",
    tip: "先录稳整段发言和好声音，再去侧面补听众反应，绝不挡前排观众。",
    items: [
      { shot: "全景", content: "会场全貌、主屏幕主题字与到场人数", cam: "A 机位", dur: "6–8 秒", note: "开场前趁人刚坐满先拍一条稳的" },
      { shot: "中景", content: "主持人开场与嘉宾席整体关系", cam: "A 机位", dur: "6–8 秒", note: "别把两侧嘉宾脑袋切半边" },
      { shot: "近景", content: "主讲人讲话（保留完整观点）", cam: "A 机位", dur: "全程录", note: "三脚架调平，盯紧录音电平" },
      { shot: "反应", content: "台下认真听讲、抬头看 PPT、点头记录", cam: "B 机位", dur: "各 6 秒", note: "找顺光侧前方多攒几条" },
      { shot: "特写", content: "记笔记的手、桌牌名、话筒", cam: "B 机位", dur: "5 秒", note: "用来藏跳切" },
      { shot: "全景", content: "提问互动与结束掌声", cam: "A / B", dur: "6–8 秒", note: "鼓掌必须用本次现场的真掌声" },
    ],
  },
  ceremony: {
    label: "揭牌 / 签约",
    tip: "提前踩点站好 45° 斜前方，动作开始前 5 秒先按录制，不喊人重演。",
    items: [
      { shot: "空镜", content: "海报、展板、未揭开的红绸", cam: "B 机位", dur: "5–6 秒", note: "提前 20 分钟拍完" },
      { shot: "全景", content: "台上嘉宾就位、主持报幕", cam: "A 机位", dur: "8 秒+", note: "和平面摄影错开站位" },
      { shot: "中景", content: "揭牌 / 签字 / 颁奖完整动作", cam: "A 机位", dur: "全程录", note: "前后多留 5 秒" },
      { shot: "特写", content: "笔尖落纸、印章、双手交接证书", cam: "B 机位", dur: "5–6 秒", note: "光圈收到 F4 防虚焦" },
      { shot: "中全景", content: "握手合影、全场掌声", cam: "A 机位", dur: "8 秒", note: "正脸清楚不遮挡" },
      { shot: "近景", content: "展品细节、嘉宾驻足讨论", cam: "B 机位", dur: "各 6 秒", note: "收尾交代成果" },
    ],
  },
  stage: {
    label: "文艺晚会",
    tip: "看节目单提前蹲位，舞台明暗突变时手动曝光守住人脸高光。",
    items: [
      { shot: "全景", content: "舞台灯光亮起与整场观众席", cam: "A 机位", dur: "6–8 秒", note: "黑场切换锁住对焦" },
      { shot: "全景", content: "群舞完整队形与舞台视觉", cam: "A 机位", dur: "关键整段", note: "控台旁架高避开前排手机" },
      { shot: "中近景", content: "领舞 / 主唱情绪与动作", cam: "B 机位", dur: "8–10 秒", note: "手动测光防爆白" },
      { shot: "特写", content: "乐器拨弦、袖口翻飞、眼神", cam: "B 机位", dur: "5 秒", note: "切 60fps 放慢更好看" },
      { shot: "反应", content: "台下荧光棒、欢呼、鼓掌笑脸", cam: "B 机位", dur: "各 6 秒", note: "适合做转场与收尾" },
      { shot: "全景", content: "谢幕鞠躬与大合影", cam: "A 机位", dur: "8 秒+", note: "结束前别急着收脚架" },
    ],
  },
  volunteer: {
    label: "志愿 / 采访",
    tip: "少拍排排站比耶，多贴近拍事情怎么发生；采访戴耳机听声音。",
    items: [
      { shot: "全景", content: "服务点帐篷、旗帜与校园环境", cam: "A / B", dur: "6 秒", note: "交代地点与天气" },
      { shot: "中景", content: "搬运物资、清扫、签到、指路", cam: "B 机位", dur: "各 6–8 秒", note: "抓自然动作" },
      { shot: "特写", content: "递水、登记本签字、手部细节", cam: "B 机位", dur: "5 秒", note: "增加真实感" },
      { shot: "近景", content: "简短采访（2 个具体问题以内）", cam: "A 机位", dur: "完整回答", note: "先确认姓名和学院" },
      { shot: "中景", content: "志愿者与同学自然交流", cam: "B 机位", dur: "6 秒", note: "形象得体积极" },
      { shot: "全景", content: "收尾背影或并肩离开校园", cam: "B 机位", dur: "6–8 秒", note: "耐看自然" },
    ],
  },
  sports: {
    label: "运动会",
    tip: "站在终点 45° 安全线外，严禁横穿跑道；户外暴晒多备电池与 ND 镜。",
    items: [
      { shot: "全景", content: "田径场全景、看台方阵、彩旗", cam: "高机位 / 航拍", dur: "6–8 秒", note: "航拍切 C 档缓推" },
      { shot: "特写", content: "起跑蹬地、发令枪、紧张表情", cam: "B 机位", dur: "5 秒", note: "60fps 配 1/120s" },
      { shot: "中景", content: "终点 45° 冲线瞬间", cam: "A 机位", dur: "全程连拍/录", note: "长焦抓面部用力瞬间" },
      { shot: "特写", content: "接力棒交接、跳高过杆、铅球出手", cam: "B 机位", dur: "5 秒", note: "注意远离落区警戒线" },
      { shot: "反应", content: "看台挥旗加油、队友拥抱递水", cam: "B 机位", dur: "各 6 秒", note: "情绪最饱满的画面" },
      { shot: "中全景", content: "颁奖台挂奖牌与合影", cam: "A 机位", dur: "8 秒", note: "防大太阳过曝" },
    ],
  },
  promo: {
    label: "宣传片脚本",
    tip: "宣传片禁止带机器盲拍，先填好一页分镜表再按场地光线顺场拍。",
    items: [
      { shot: "前置", content: "确定主题、目标时长（90s–3min）和受众", cam: "导演 / 编导", dur: "前期", note: "别边拍边改主题" },
      { shot: "脚本", content: "写出分镜表：场次 / 景别 / 画面 / 台词 / 音乐", cam: "全组", dur: "前期", note: "每人拿一份纸质或手机版" },
      { shot: "踩点", content: "提前看光线方向（晨光/黄昏）和噪音情况", cam: "摄影 / 灯光", dur: "提前一天", note: "合并同场地镜头顺场拍" },
      { shot: "选人", content: "提前沟通出镜人员服装、发型与台词", cam: "制片", dur: "提前一天", note: "着装清爽自然、契合校园" },
      { shot: "声音", content: "同步定好旁白配音、采访麦位和选歌风格", cam: "收音 / 后期", dur: "拍摄前", note: "外文歌先核对歌词" },
      { shot: "备份", content: "当晚全员按姓名缩写交卡双备份并安全推出", cam: "全组", dur: "收工后", note: "检查齐了再清卡" },
    ],
  },
};

// === 第 8 章：收音核对 & 选麦 & 采访提问 ===
export const audioChecks = [
  "RX 接收端用 3.5mm TRS 线插进了相机红色 MIC 孔（非耳机孔）",
  "相机机内录音增益已压低，并开启了 -6 dB 安全音轨",
  "监听耳机已插紧，亲耳确认无底噪和电流声",
  "领夹麦别在胸口正中衣领，户外已套毛绒防风套",
  "受访者试讲一句，峰值稳定在 -12 dB 左右",
  "换场地前已安静录 10 秒房间空气底噪",
];

export type MicScenario = {
  id: string;
  label: string;
  best: "lav" | "shotgun" | "builtin";
  scores: Record<"lav" | "shotgun" | "builtin", { voice: number; noise: number; msg: string }>;
};

export const micScenarios: MicScenario[] = [
  {
    id: "wind",
    label: "户外大风口采访",
    best: "lav",
    scores: {
      lav: { voice: 88, noise: 18, msg: "无线领夹麦 + 防风毛套：人声近且干净，风噪压得最低。" },
      shotgun: { voice: 62, noise: 52, msg: "枪式指向麦配毛套勉强可用，超过 1.2 米风噪仍偏重。" },
      builtin: { voice: 28, noise: 92, msg: "机身自带麦基本全是风声和闷罐人声，不用于正式采访。" },
    },
  },
  {
    id: "hall",
    label: "回声大礼堂讲话",
    best: "lav",
    scores: {
      lav: { voice: 92, noise: 14, msg: "领夹麦贴领口（或直录调音台内录），几乎不带礼堂混响。" },
      shotgun: { voice: 50, noise: 66, msg: "礼堂墙面反射强，枪麦隔远容易录出明显回声。" },
      builtin: { voice: 22, noise: 88, msg: "距离一远全是嗡嗡混响和咳嗽声，很难听清。" },
    },
  },
  {
    id: "studio",
    label: "室内近距专访",
    best: "lav",
    scores: {
      lav: { voice: 94, noise: 10, msg: "最稳妥，受访者轻微转头也不丢电平。" },
      shotgun: { voice: 86, noise: 18, msg: "安静室内贴近头顶 50cm 内音色很自然（注意关空调）。" },
      builtin: { voice: 36, noise: 70, msg: "只适合当多机位音频对齐参考轨。" },
    },
  },
  {
    id: "run",
    label: "展厅边走边采",
    best: "shotgun",
    scores: {
      lav: { voice: 84, noise: 22, msg: "有时间别麦很干净，但多人快采来回穿脱太费时。" },
      shotgun: { voice: 82, noise: 26, msg: "指向麦机动性强，贴近 0.8 米指着说话人能压住旁边杂音。" },
      builtin: { voice: 25, noise: 90, msg: "四周人声全混在一起，后期降噪也发糊。" },
    },
  },
];

export type InterviewRewrite = {
  bad: string;
  why: string;
  good: string;
  followup: string;
};

export const interviewRewrites: InterviewRewrite[] = [
  {
    bad: "参加这次活动你有什么感受？",
    why: "太宽泛，对方容易只说“收获很大、非常开心”。",
    good: "刚才哪个环节最让你紧张，或者觉得最值？",
    followup: "顺着小事再追一句：“当时具体发生了什么？”",
  },
  {
    bad: "你们筹备这个展览是不是很辛苦？",
    why: "诱导提问，对方基本只能回“是，很辛苦”。",
    good: "布展这几天，哪一件小事差点把你们难住了？",
    followup: "让对方讲具体画面，比如几点还在贴标签、改哪版海报。",
  },
  {
    bad: "你觉得志愿服务有什么意义？",
    why: "像写论文，镜头里说出来太书面。",
    good: "今天帮忙指路时，有没有哪位新生让你印象特别深？",
    followup: "提醒对方把问题带半句进去，方便剪辑不插提问声。",
  },
  {
    bad: "能给学弟学妹说一句祝福吗？",
    why: "套话收尾，容易每条片子都一个样。",
    good: "如果明年回头看今天这段视频，你最想留一句话给自己吗？",
    followup: "对方说完先微笑等 2 秒再关麦，留住干净尾音。",
  },
];

// === 第 9 章：8 个挑素材实战案例 ===
export type ReviewCase = {
  title: string;
  desc: string;
  grade: "A" | "B" | "C" | "X";
  verdict: string;
  rescue: string;
  scene: "wide" | "detail" | "audience" | "vertical";
  fx?: "normal" | "blur" | "dim" | "privacy";
};

export const reviewCases: ReviewCase[] = [
  {
    title: "揭牌红绸落下的完整 8 秒",
    desc: "A 机位三脚架拍稳，曝光和肤色都正常，嘉宾名字已拿到主办方最终名单。",
    grade: "A",
    verdict: "标准 A 档必用镜头。信息完整、画面稳、身份确认清楚。",
    rescue: "留好动作前 2 秒和合影后 3 秒余量，方便粗剪卡点。",
    scene: "detail",
    fx: "normal",
  },
  {
    title: "展厅入口空镜（轻微手持呼吸感）",
    desc: "画质清晰、无路人遮挡，手持略有一点晃动，用作开场 2.5 秒交代环境。",
    grade: "B",
    verdict: "B 档补位。信息真实，轻微晃动不影响观感，适合做过渡。",
    rescue: "剪映轻度开防抖即可，别开太猛拉伸边缘。",
    scene: "wide",
    fx: "normal",
  },
  {
    title: "领导致辞时正好低头眨眼、张嘴吸气",
    desc: "清晰度很高，但这一秒表情不好看，旁边同场 B 机位有自然微笑听讲镜头。",
    grade: "C",
    verdict: "C 档弃用。明明有自然稳妥的画面，别把尴尬瞬间放进成片。",
    rescue: "原件留着别删，成片切到同一时段的自然表情或展品特写。",
    scene: "wide",
    fx: "dim",
  },
  {
    title: "彩排时拍的满场鼓掌镜头",
    desc: "画面亮且鼓掌整齐，想接在正式开幕发言后面凑气氛。",
    grade: "X",
    verdict: "X 档禁发。彩排不是正式发言，拼上去等于编造现场反应。",
    rescue: "用当天正式环节的真实掌声；没有就直接切下一段画面。",
    scene: "audience",
    fx: "normal",
  },
  {
    title: "拍到工作人员电脑屏幕上的电话名单",
    desc: "背景表格清楚露出了十几位同学的手机号和学号。",
    grade: "X",
    verdict: "X 档禁发。涉及学生隐私，构图再好也不能直接发出。",
    rescue: "先隔离并提醒负责人；非用不可必须严密裁剪或打码。",
    scene: "vertical",
    fx: "privacy",
  },
  {
    title: "自动对焦跑偏的颁奖特写",
    desc: "焦点锁在了后面背景板上，人物和证书全虚。",
    grade: "C",
    verdict: "C 档弃用。严重失焦且难受，不要拿来当主镜头。",
    rescue: "换成同一场的大合影或清晰中全景交代结果。",
    scene: "detail",
    fx: "blur",
  },
  {
    title: "台下同学低头认真记笔记的 6 秒",
    desc: "B 机位侧面抓拍，着装自然得体，前景略带一点虚化肩膀。",
    grade: "B",
    verdict: "B 档补位。有现场感，垫在发言句子之间藏跳切很好用。",
    rescue: "没挡住主人物的脸即可使用，控制 2–3 秒。",
    scene: "audience",
    fx: "normal",
  },
  {
    title: "不确定嘉宾头衔，准备凭听写打字幕",
    desc: "发言画面声音都很稳，但没拿到“副院长 / 院长助理”的书面确认。",
    grade: "X",
    verdict: "X 档暂缓（核实前禁发）。头衔写错非常尴尬。",
    rescue: "先拿主办方文字版确认名单；拿不到前先留空标红。",
    scene: "wide",
    fx: "dim",
  },
];

// === 第 12 章：目录结构 / 导出预设 / 终检清单 ===
export const folders = [
  { name: "01_原始素材", desc: "按 A机位 / B机位 / 航拍 / 录音 原目录拷入，加姓名缩写区分机位" },
  { name: "02_工程文件", desc: "剪映 / 达芬奇 / PR / AU 工程与阶段备份" },
  { name: "03_图文与名单", desc: "活动流程、分镜脚本、确认名单、透明校徽、封面图" },
  { name: "04_音频与音乐", desc: "AU 精修人声、背景音乐、音效及出处/歌词核对记录" },
  { name: "05_交审样片", desc: "V01 / V02 / V03 递增命名，旧版保留" },
  { name: "06_最终成片", desc: "过审高清母版、平台发布版与发布链接" },
];

export type ExportPreset = {
  id: string;
  label: string;
  ratio: string;
  res: string;
  fps: string;
  codec: string;
  bitrate: string;
  note: string;
};

export const exportPresets: ExportPreset[] = [
  {
    id: "wx",
    label: "公众号 / B站",
    ratio: "16:9 横屏",
    res: "3840×2160（或 1920×1080）",
    fps: "30fps（与拍摄一致）",
    codec: "MP4 · H.264",
    bitrate: "4K 约 35–50 Mbps / 1080P 约 12–20 Mbps",
    note: "公众号单视频有体积限制时下调到 1080P、12–15 Mbps。",
  },
  {
    id: "short",
    label: "抖音 / 视频号",
    ratio: "9:16 竖屏",
    res: "1080×1920（或 2160×3840）",
    fps: "30fps",
    codec: "MP4 · H.264",
    bitrate: "1080P 约 12–18 Mbps / 4K 约 30–45 Mbps",
    note: "新建 9:16 时间线重调构图，底部 20% 和右侧 15% 空出来。留意抖音每月 4 次共创发起额度。",
  },
  {
    id: "screen",
    label: "礼堂 / 展厅大屏",
    ratio: "按场地方实际比例",
    res: "1920×1080 或 3840×2160",
    fps: "30fps",
    codec: "MP4 · H.264（最稳兼容）",
    bitrate: "1080P 约 20 Mbps / 4K 约 45 Mbps",
    note: "老电脑可能卡 H.265，提前一天拷进 U 盘实机放一遍。",
  },
  {
    id: "master",
    label: "团队归档母版",
    ratio: "原工程画幅",
    res: "3840×2160",
    fps: "与拍摄一致",
    codec: "MP4 · H.264（高码率）或 ProRes",
    bitrate: "4K 约 60–80 Mbps",
    note: "留一条不带平台水印的高清母版进 06_最终成片，方便年底剪回顾。",
  },
];

export const deliveryChecks = [
  "整片脱开剪辑软件，在电脑和 iPhone 上各完整看一遍、对一遍色彩",
  "无黑帧、闪帧、意外卡顿或多余片尾尾巴",
  "校徽使用透明底抠图放在左上角，留出约 5%–6% 边距，未顶边",
  "字体为干净正黑体，无重描边、无非必要白底黑字、阴影适中不脏",
  "人名、职务、活动名、日期逐字核对了主办方名单",
  "人声清楚不爆音（必要时经 AU 处理），选歌积极得体、外文歌已查歌词",
  "无漏还原灰片镜头，多机位（含 Pocket）肤色冷暖统一",
  "背景无隐私信息、着装形象得体，竖屏字幕未压底部和右侧按钮区",
  "存储卡与硬盘已双备份，并先点「安全推出磁盘」再拔线",
  "发出去的是过审版本，且确认抖音共创每月 4 次发起额度安排合理",
];

// === 第 12 章：15 道综合自测题（覆盖全部 12 章） ===
export type QuizItem = {
  q: string;
  options: string[];
  correct: number;
  why: string;
  chapter: number;
};

export const quizQuestions: QuizItem[] = [
  {
    q: "大型会议或全天运动会出发前，主机位电池应该怎么准备？",
    options: ["带一块 50% 电量的电池够用了", "至少备 3 块满电电池，收工当天及时充电归还", "不用充，到了现场再借", "空电池直接塞回箱子"],
    correct: 1,
    why: "长时间拍摄耗电快，至少 3 块满电电池才稳；谁借谁当天充满归还。",
    chapter: 1,
  },
  {
    q: "进学术报告厅试拍发现 LED 屏滚动黑横条，第一时间改哪个？",
    options: ["调低 ISO", "快门切到 1/50 或 1/100 秒", "帧率改成 60fps", "开自动白平衡"],
    correct: 1,
    why: "国内电网是 50Hz，切 1/50 或 1/100s 试录 5 秒就能消频闪。",
    chapter: 2,
  },
  {
    q: "正式新闻和会议拍摄时，关于黑柔滤镜的说法哪项对？",
    options: ["重黑柔常驻镜头显得高级", "非必要不用，严禁重黑柔把高光糊成灰白雾", "晚上用重黑柔可以降噪", "黑柔能代替 ND 镜"],
    correct: 1,
    why: "重黑柔会让正式新闻画面发脏发糊；大太阳用 ND 镜，消反光用 CPL 镜。",
    chapter: 2,
  },
  {
    q: "稳定器和三脚架日常使用，哪一项做法最安全规范？",
    options: ["提壶手柄插上直接拎起来跑", "抱着展开且顶着相机的三脚架跑步转场", "提壶锁扣二次拉扯确认锁死，脚架调平看电子水平仪，快拆板收好归位", "快拆板每次随手放裤兜"],
    correct: 2,
    why: "提壶没锁死和抱展开脚架跑步是最常见的摔机原因；快拆板固定归位才不丢。",
    chapter: 3,
  },
  {
    q: "关于 Pocket 4 Pro 的使用，下列哪项更符合团队规范？",
    options: ["所有正式主拍都首选 Pocket 4 Pro", "非必要不用作主拍；用时统一色彩并重点稳住 Z 轴上下起伏", "不用管色温直接和微单混剪", "走路大步跑更稳"],
    correct: 1,
    why: "Pocket 对上下起伏（Z 轴）敏感且小底宽容度有限，正式活动优先微单。",
    chapter: 3,
  },
  {
    q: "拍两位老师面对面交谈，突然跑到对面越轴拍摄会怎样？",
    options: ["画面会变暗", "两人看起来像朝同一方向看，观众方向感混乱", "声音变小", "画质下降"],
    correct: 1,
    why: "待在轴线同一侧拍正反打，视线一左一右才自然。",
    chapter: 4,
  },
  {
    q: "室内采访没有专业影视灯，怎么利用自然光拍人更自然？",
    options: ["让受访者背对大窗户", "正头顶打开一排日光灯垂直照", "带到窗边 45° 斜侧，让柔和自然光洒在脸上", "手机闪光灯对着鼻子直闪"],
    correct: 2,
    why: "背对窗户会拍成黑剪影，顶灯阴影重；窗边 45° 侧光过渡柔和。",
    chapter: 5,
  },
  {
    q: "大疆无人机在夜晚航拍时，哪项操作是正确的？",
    options: ["为了流畅全程开 60fps 并猛打杆", "切 C 档缓推杆、保持 30fps，留意 DJI Fly 弱光避障失效提示", "夜间完全依赖视觉避障贴树飞", "关闭卫星定位飞"],
    correct: 1,
    why: "夜景开 60fps 会导致画面发黑；弱光下视觉避障失效，必须缓推杆靠肉眼和 GPS。",
    chapter: 6,
  },
  {
    q: "关于 DJI Avata 2 穿越机的避障能力，哪项说法正确？",
    options: ["具备全向 360° 主动避障", "没有前视和侧向避障，仅下视/后视辅助定位且夜间失效", "晚上飞比白天避障更准", "不用练模拟器直接低空穿树林"],
    correct: 1,
    why: "Avata 2 没有前/侧向避障，千万别像普通航拍机那样依赖避障，务必先练模拟器。",
    chapter: 6,
  },
  {
    q: "大疆无线麦接到相机上时，下列哪项设置最防爆音？",
    options: ["插耳机孔，机内增益开满", "用 3.5mm TRS 线插红色 MIC 孔、压低机内增益并开 -6 dB 安全音轨", "只开相机自带麦就行", "不戴耳机直接录"],
    correct: 1,
    why: "接错孔会静音，双满增益易爆音；开启 -6 dB 安全音轨能多一道保险。",
    chapter: 8,
  },
  {
    q: "剪辑校园新闻视频，校徽和字幕的规范写法是？",
    options: ["白底校徽顶死左上角，用艺术字配粗黑边", "白底黑字满屏飞入", "透明底校徽留约 5%–6% 边距，正黑体配轻阴影，杜绝重描边和非必要白底黑字", "阴影调到 100% 浓黑一团"],
    correct: 2,
    why: "留白呼吸感、干净无衬线正黑和克制轻阴影，参考央视新闻版面更耐看。",
    chapter: 10,
  },
  {
    q: "关于抖音原生共创功能，主投稿人（发起方）每个自然月最多发起几次？",
    options: ["不限制次数", "最多 4 次", "最多 1 次", "最多 20 次"],
    correct: 1,
    why: "抖音原生共创发起方每个自然月最多 4 次（被邀请方不限），请留给重点作品。",
    chapter: 10,
  },
  {
    q: "剪映做双机位剪辑和 AU 降噪时，哪项做法正确？",
    options: ["对着波形手动瞎拖，AU 降噪拉 100%", "剪映用「视音频对齐 / 创建多机位序列」，AU 捕捉底噪后降噪 40%–60%", "剪映不支持音频同步", "人声直接不做处理"],
    correct: 1,
    why: "自动对齐省大量时间，AU 降噪拉太高会产生明显金属失真音。",
    chapter: 11,
  },
  {
    q: "调色完成后核对色彩，哪种做法更靠谱？",
    options: ["只在高饱和安卓手机上看一眼", "用偏绿的廉价笔记本屏调完直接发", "优先在 Mini LED / OLED 屏调色，导完在电脑和 iPhone 上各核对一遍", "拉高饱和度越艳越好"],
    correct: 2,
    why: "避免偏色屏或过度艳丽屏幕误导，双端对位以准确还原肤色和白平衡为准。",
    chapter: 11,
  },
  {
    q: "达芬奇调色时，把松下 S5M2 的 V-Log 灰片精准还原到 Rec.709，哪种做法更稳妥？",
    options: [
      "直接在第一个节点套来源不明的网红 LUT",
      "用 CST（Color Space Transform）选 Panasonic V-Gamut / V-Log → Rec.709，Tone Mapping 选 DaVinci",
      "拉满饱和度和对比度硬凑",
      "不用还原直接导灰片",
    ],
    correct: 1,
    why: "CST 是精确的色彩空间数学转换，能保留前面节点的动态范围弹性；标准 5 节点树为：降噪 → CST → 一级曝光 → 二级肤色/白平衡 → 风格 Look。",
    chapter: 12,
  },
  {
    q: "在 Premiere Pro（PR）里剪 4K 10bit H.265 素材卡顿，且想快速切多机位，应该怎么做？",
    options: [
      "把素材分辨率永久降到 720P 覆盖原片",
      "创建 ProRes Proxy 代理并点亮蓝色「切换代理」按钮；多机位选「音频同步」后按 1/2/3 实时切镜",
      "直接把原片删了重拍",
      "PR 分割快捷键和剪映一样都是 Ctrl+B",
    ],
    correct: 1,
    why: "代理模式只影响剪辑预览流畅度，导出时 PR 会自动读取 4K 原片；注意 PR 播放头切断是 Ctrl/Cmd+K。",
    chapter: 13,
  },
  {
    q: "用 OBS Studio 推流活动直播时，下列哪组设置最标准稳妥？",
    options: [
      "开相机信息显示、用 VBR 动态码率、关键帧自动、不测延迟",
      "微单开 Clean HDMI 并接假电池、高级输出选 CBR 固定码率、关键帧 2 秒，总码率不超过上行带宽 60%",
      "码率直接拉到 20000 kbps 越高越好",
      "声音比画面快时不用管",
    ],
    correct: 1,
    why: "Clean HDMI 防杂框入画，CBR+2s 关键帧防平台丢帧，拍手测延迟用 Sync Offset 把误差压进 ±80ms。",
    chapter: 14,
  },
  {
    q: "关于内存卡、传输线和拔卡习惯，哪一项正确？",
    options: ["用 V10 卡拍 4K，拷完直接一把扯掉线", "禁用 V10 及以下卡（至少 V30/V60），用 USB4/雷电 4 线传输，先点安全推出再拔线", "随便拿根旧充电线拷 100GB", "命名不用加姓名缩写"],
    correct: 1,
    why: "慢速卡断录、硬拔线极易损毁整张卡数据；带缩写命名方便溯源沟通。",
    chapter: 15,
  },
];
