import { chapter as chapter1 } from "./content/chapters/01-workflow";
import { chapter as chapter2 } from "./content/chapters/02-camera";
import { chapter as chapter3 } from "./content/chapters/03-framing";
import { chapter as chapter4 } from "./content/chapters/04-lighting";
import { chapter as chapter5 } from "./content/chapters/05-shooting";
import { chapter as chapter6 } from "./content/chapters/06-audio-interview";
import { chapter as chapter7 } from "./content/chapters/07-selection";
import { chapter as chapter8 } from "./content/chapters/08-editing";
import { chapter as chapter9 } from "./content/chapters/09-delivery";
import { chapter as chapter10 } from "./content/chapters/10-assessment";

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
];

// === 第 1 章：接单审题排雷模拟 + 出活任务单预设 ===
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
    reply: "好，我晚上把校办核对过的 Word 名单发群里。",
  },
  {
    id: "deadline",
    question: "什么时候要初审样片？发稿前给哪位老师审？",
    essential: true,
    reply: "明天中午 12 点前发 V01，先给宣传部王老师过目。",
  },
  {
    id: "lunch",
    question: "明天中午活动结束学校食堂有什么菜？",
    essential: false,
    reply: "哈哈这个先不管啦，你们先把拍摄时间对好。",
    risk: "这是闲聊干扰项，不解决现场拍废的风险。",
  },
  {
    id: "fx",
    question: "需要给每个镜头都加上炫酷旋转转场吗？",
    essential: false,
    reply: "不用炫技，稳当、清楚、节奏舒服最重要。",
    risk: "这是后期细节干扰项，而且正式新闻片切忌乱加花哨转场。",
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
    moments: "开场引入、主讲人核心金句、现场提问、合影",
  },
  {
    id: "stage",
    label: "文艺演出",
    title: "迎新晚会集锦",
    place: "大礼堂",
    format: "横竖都要（先保横屏）",
    duration: "2 分钟",
    moments: "开场节目、高潮群舞、台下欢呼、谢幕合影",
  },
  {
    id: "volunteer",
    label: "志愿 / 采访",
    title: "校园志愿服务短片",
    place: "校门口 / 广场",
    format: "竖屏 9:16（抖音 / 视频号）",
    duration: "60 秒",
    moments: "搬运物资、指路协助、学生简短采访、团队收尾",
  },
];

export const shootChecks = [
  "活动时间、地点、进场踩点时间已确认",
  "只有一次的关键节点（揭牌/签字/颁奖）已标出",
  "横屏 / 竖屏、时长、发布平台和交片时间已明确",
  "主办方已提供最终文字版领导/嘉宾名单",
  "A / B 机位与收音负责人已分好",
  "电池满电、备用卡已清空、收音麦试过声音",
  "现场灯光已试录 5 秒，确认无横条频闪",
  "已明确收工后谁负责双备份与上传网盘",
];

// === 第 2 章：相机参数速查（6 场景 × 5 设备） ===
export type CameraScenarioId =
  | "meeting"
  | "ceremony"
  | "sun"
  | "cloudy"
  | "stage"
  | "night";

export type CameraDeviceId = "s5m2" | "sony" | "pocket3" | "drone" | "phone";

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
  { id: "pocket3", label: "大疆 Pocket 3" },
  { id: "drone", label: "大疆无人机" },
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
    resFps: "4K · 30fps",
    shutter: "1/50 秒（保进光）",
    wb: "固定 3400K–4000K",
    pitfall: "盲目把 ISO 推太高，画面满是彩色噪点，后期降噪直接糊成油画。",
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
            ? "优先拧 ND 镜把曝光压回高光不爆；没带 ND 时适当收光圈到 F8–F11 救高光。"
            : "确认 V-Log 曝光直方图略向右偏（但高光别削平），回去套官方 V-Log 转 Rec.709 LUT。",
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
              ? "视机型双原生档（如 800 / 12800 或 800 / 3200）"
              : "800 – 1600",
      color: "S-Log3 / S-Gamut3.Cine（急出用 PP 关 / 标准）",
      rescue:
        scenario === "stage"
          ? "开启斑马纹（设 90–95%）盯演员脸部，追光切亮时马上降半档。"
          : "不同索尼机型高原生 ISO 不同，提前开机查一眼；S-Log3 拍完务必用对应还原 LUT。",
    };
  }

  if (device === "pocket3") {
    return {
      ...b,
      aperture: "固定 F2.0（无法调节）",
      iso:
        scenario === "sun"
          ? "50 – 100（装 ND 镜）"
          : lowLight
            ? "自动上限 1600–3200"
            : "100 – 400",
      color: "D-Log M（急出用普通），锐化设 -1",
      rescue:
        scenario === "sun"
          ? "Pocket 3 光圈锁死 F2.0，大太阳下不挂磁吸 ND 镜几乎必过曝，出外景包里一定要塞一片。"
          : "开启锁定曝光/对焦防止走动时亮度乱跳；急着当天交片直接切普通色彩模式。",
    };
  }

  if (device === "drone") {
    return {
      ...b,
      resFps: "4K · 30fps（航拍巡航慢一点）",
      shutter: scenario === "sun" ? "1/60 秒（必装 ND 镜）" : "1/50 – 1/60 秒",
      aperture: "固定光圈（依机型）",
      iso:
        scenario === "sun"
          ? "100"
          : scenario === "night"
            ? "400 – 1600（谨慎控噪）"
            : "100 – 400",
      color: "D-Log M（急出用普通），锐化设 -1",
      rescue:
        "起飞前先确认校内飞行报备许可，远离人群正上方和高压线；镜头尽量匀速平推或缓升，别急打杆甩镜头。",
    };
  }

  return {
    ...b,
    aperture: "手机固定光圈",
    shutter:
      scenario === "meeting" || scenario === "stage"
        ? "开防闪烁 50Hz / 锁 1/50"
        : "常规自动并锁定曝光",
    iso: "能不拉高就别拉高（点暗处会爆噪点）",
    wb:
      scenario === "meeting" || scenario === "stage"
        ? "锁定白平衡，别让肤色乱跳"
        : b.wb,
    color: "普通 SDR（没把握别开 HDR / Log）",
    rescue:
      "擦干净镜头！长按屏幕锁住对焦和曝光（AE/AF Lock），把小太阳图标稍微往下拉一点点，人脸不爆白就赢了。",
  };
}

// === 第 5 章：4 类校园活动分镜清单 ===
export type ShotItem = {
  shot: string;
  content: string;
  cam: string;
  dur: string;
  note: string;
};

export const shotLists: Record<
  "meeting" | "ceremony" | "stage" | "volunteer",
  { label: string; tip: string; items: ShotItem[] }
> = {
  meeting: {
    label: "会议 / 讲座",
    tip: "先录稳整段发言和好声音，再去侧面补听众反应，绝不挡前排观众。",
    items: [
      { shot: "全景", content: "会场全貌、主屏幕主题字与到场人数", cam: "A 机位", dur: "6–8 秒", note: "开场前趁人刚坐满先拍一条稳的" },
      { shot: "中景", content: "主持人开场与嘉宾席整体关系", cam: "A 机位", dur: "6–8 秒", note: "画面别把两侧嘉宾脑袋切半边" },
      { shot: "近景", content: "主讲人讲话（保留完整金句）", cam: "A 机位", dur: "全程录", note: "三脚架锁死，留意话筒声音别炸" },
      { shot: "反应", content: "台下认真听讲、抬头看 PPT、点头记录", cam: "B 机位", dur: "各 6 秒", note: "找光线顺眼的侧前方，多攒 4–5 条" },
      { shot: "特写", content: "本子记笔记的手、桌牌名、话筒", cam: "B 机位", dur: "5 秒", note: "剪辑藏跳切全靠这几条" },
      { shot: "全景", content: "提问互动与结束掌声", cam: "A / B", dur: "6–8 秒", note: "鼓掌必须用本次现场的真掌声" },
    ],
  },
  ceremony: {
    label: "揭牌 / 签约 / 颁奖",
    tip: "提前踩点站好 45° 斜前方，动作开始前 5 秒就按录制，绝不喊人重演。",
    items: [
      { shot: "空镜", content: "活动海报、主视觉展板、未揭开的红绸", cam: "B 机位", dur: "5–6 秒", note: "活动开始前 20 分钟赶紧拍完" },
      { shot: "全景", content: "台上嘉宾就位、主持宣布环节开始", cam: "A 机位", dur: "8 秒+", note: "提前确认平面摄影师站哪，别撞位" },
      { shot: "中景", content: "揭牌拉绸 / 落笔签字 / 递交证书完整动作", cam: "A 机位", dur: "全程录", note: "动作前后多留 5 秒，千万别早停" },
      { shot: "特写", content: "笔尖落纸、印章、证书封面与双手交接", cam: "B 机位", dur: "5–6 秒", note: "光圈收一点到 F4 防虚焦" },
      { shot: "中全景", content: "握手、举证合影、全场掌声", cam: "A 机位", dur: "8 秒", note: "合影时所有人正脸看前方别遮挡" },
      { shot: "近景", content: "会后展品细节、嘉宾驻足讨论", cam: "B 机位", dur: "各 6 秒", note: "用来收尾交代成果与氛围" },
    ],
  },
  stage: {
    label: "晚会 / 文艺演出",
    tip: "先看节目单提前蹲位，舞台明暗突变时死盯人脸高光别爆白。",
    items: [
      { shot: "全景", content: "舞台灯光亮起与整场观众席", cam: "A 机位", dur: "6–8 秒", note: "黑场切换时别开自动对焦拉风箱" },
      { shot: "全景", content: "群舞完整队形与舞台视觉", cam: "A 机位", dur: "整段关键拍", note: "远端架高避开前排举手机的手" },
      { shot: "中近景", content: "领舞 / 主唱情绪与动作高潮", cam: "B 机位", dur: "8–10 秒", note: "手动曝光守住人脸不过曝" },
      { shot: "特写", content: "乐器拨弦、袖口翻飞、眼神与汗珠", cam: "B 机位", dur: "5 秒", note: "切 60fps 放慢剪高潮更好看" },
      { shot: "反应", content: "台下挥荧光棒、欢呼、鼓掌笑脸", cam: "B 机位", dur: "各 6 秒", note: "转场和结尾情绪全靠观众画面" },
      { shot: "全景", content: "谢幕鞠躬与大合影", cam: "A 机位", dur: "8 秒+", note: "结束前别急着关机收三脚架" },
    ],
  },
  volunteer: {
    label: "志愿服务 / 校园采访",
    tip: "少拍一群人排排站比耶，多贴近拍事情怎么发生；采访一定戴耳机听声音。",
    items: [
      { shot: "全景", content: "服务点帐篷、旗帜与校园环境", cam: "A / B", dur: "6 秒", note: "一眼交代时间地点和天气氛围" },
      { shot: "中景", content: "搬运物资、清扫、签到登记、耐心指路", cam: "B 机位", dur: "各 6–8 秒", note: "抓自然动作，别指挥对方停下来看镜头" },
      { shot: "特写", content: "志愿马甲、递水、登记本签字、汗水", cam: "B 机位", dur: "5 秒", note: "把故事的温度藏在手部细节里" },
      { shot: "近景", content: "简短采访（2 个问题以内，说完停 2 秒）", cam: "A 机位", dur: "完整回答", note: "先确认受访者姓名学院，再开录" },
      { shot: "中景", content: "志愿者和同学/老师之间的自然互动笑脸", cam: "B 机位", dur: "6 秒", note: "收在“两个人交流”的瞬间" },
      { shot: "全景", content: "收尾背影或团队并肩离开校园画面", cam: "B 机位", dur: "6–8 秒", note: "比大合影喊口号更耐看" },
    ],
  },
};

// === 第 6 章：收音核对 & 选麦诊断 & 采访提问改造 ===
export const audioChecks = [
  "耳机插紧了，亲耳听到了没有底噪和电流嗡嗡声",
  "领夹麦别在胸口正中衣领，线从衣服内侧藏好",
  "户外已套上毛绒防风套，避开迎风站位",
  "让受访者正常试讲一句话，峰值稳定在 -12 dB 附近",
  "已确认并录下受访者全名、学院/职务",
  "换场地前顺手安静录 10 秒房间空气底噪",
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
      lav: { voice: 88, noise: 18, msg: "无线领夹麦 + 防风毛套：人声近且干净，海风呼啸被压到最低。" },
      shotgun: { voice: 62, noise: 52, msg: "枪式指向麦（配兔毛套）勉强能用，但离人超过 1.2 米风噪依然偏大。" },
      builtin: { voice: 28, noise: 92, msg: "机身自带麦基本报废：回去一听全是呼呼的风声和闷罐人声。" },
    },
  },
  {
    id: "hall",
    label: "回声大礼堂讲话",
    best: "lav",
    scores: {
      lav: { voice: 92, noise: 14, msg: "领夹麦贴近讲台或领口（或直录调音台内录），几乎不带礼堂空洞混响。" },
      shotgun: { voice: 50, noise: 66, msg: "礼堂空间大、墙面反射强，枪麦隔远容易录出一股“浴室回声感”。" },
      builtin: { voice: 22, noise: 88, msg: "距离一远全是嗡嗡混响和观众咳嗽声，听不清主讲人在说什么。" },
    },
  },
  {
    id: "studio",
    label: "一对一近距专访",
    best: "lav",
    scores: {
      lav: { voice: 94, noise: 10, msg: "最稳选择，声音饱满干净，受访者轻微转头也不丢电平。" },
      shotgun: { voice: 86, noise: 18, msg: "室内安静且挑杆贴近头顶 50cm 内，音质甚至更自然通透（注意避开空调）。" },
      builtin: { voice: 36, noise: 70, msg: "只配做多机位对齐的参考音轨，千万别当主收音交付。" },
    },
  },
  {
    id: "run",
    label: "展厅嘈杂抢采",
    best: "shotgun",
    scores: {
      lav: { voice: 84, noise: 22, msg: "有时间别麦的话领夹麦很干净，但多人轮流快采时穿脱太耽误时间。" },
      shotgun: { voice: 82, noise: 26, msg: "枪式指向麦机动性最强，贴近 0.8 米对着说话人指过去，压住旁边嘈杂声。" },
      builtin: { voice: 25, noise: 90, msg: "四面八方人声混成一锅粥，后期降噪直接把受访者声音降成机器人。" },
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
    why: "太宽泛，对方脑子一空白只能背“收获很大、非常开心”。",
    good: "刚才哪个瞬间最让你紧张，或者觉得最值？",
    followup: "顺着对方说出的小事再追一句：“当时具体发生了什么？”",
  },
  {
    bad: "你们筹备这个展览是不是很辛苦？",
    why: "诱导式提问，对方基本只能回一个干巴巴的“是，很辛苦”。",
    good: "布展这几天，哪一件小事差点把你们难住了？",
    followup: "鼓励带画面感地答，比如几点还在展厅贴标签、重画了哪版海报。",
  },
  {
    bad: "你觉得志愿服务有什么意义？",
    why: "像写思修论文，镜头里一说出来立刻假大空。",
    good: "今天帮忙指路的时候，有没有哪位新生让你印象特别深？",
    followup: "提醒对方开头把问题带半句：“今天有个刚报到的学妹……”",
  },
  {
    bad: "能给学校和学弟学妹说一句祝福吗？",
    why: "套话收尾，十条校园视频九条都长一个样。",
    good: "如果明年的自己回头看今天这段视频，你最想留一句话给自己吗？",
    followup: "对方说完先微笑等 2 秒再关麦，留住干净的尾音和情绪。",
  },
];

// === 第 7 章：8 个素材筛选实战案例 ===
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
    verdict: "标准 A 档必用镜头。信息完整、画面稳、身份确认清楚，直接进精选。",
    rescue: "留好动作前 2 秒和合影后 3 秒的余量，方便粗剪卡点。",
    scene: "detail",
    fx: "normal",
  },
  {
    title: "展厅入口空镜（轻微手持呼吸感）",
    desc: "画质清晰、无路人遮挡，但手持时有极其轻微的晃动，用作开场 2.5 秒环境交代。",
    grade: "B",
    verdict: "B 档补位。信息真实无误，轻微晃动不影响看懂环境，适合做过渡。",
    rescue: "剪映里轻度开一下防抖即可，别开太猛把边缘拉果冻。",
    scene: "wide",
    fx: "normal",
  },
  {
    title: "领导致辞时正好低头眨眼、张嘴吸气",
    desc: "清晰度很高，但截到的这一秒表情特别尴尬，旁边同场 B 机位有自然微笑听讲的画面。",
    grade: "C",
    verdict: "C 档弃用。同一现场明明有自然稳妥的画面，就别把尴尬瞬间放进成片。",
    rescue: "保留原件别删，成片切到同一时间段的自然表情或现场展品特写。",
    scene: "wide",
    fx: "dim",
  },
  {
    title: "彩排时拍的满场鼓掌镜头",
    desc: "画面又亮又清晰，鼓掌特别整齐。剪辑想把它接在正式开幕发言后面凑气氛。",
    grade: "X",
    verdict: "X 档禁发。彩排不是正式发言，拼接上去等于编造现场反应。",
    rescue: "老老实实用当天正式环节的真实掌声；没有就用发言画面直接切下个场景。",
    scene: "audience",
    fx: "normal",
  },
  {
    title: "拍到工作人员电脑屏幕上的电话名单",
    desc: "拍志愿服务登记画面时，背景里的表格清清楚楚露出了十几位同学的手机号和身份证号。",
    grade: "X",
    verdict: "X 档禁发。涉及学生隐私和个人信息，哪怕构图再好也不能直接放出去。",
    rescue: "先隔离并提醒负责人；若非用不可，必须裁剪或打严密马赛克，确认完全看不清后再审。",
    scene: "vertical",
    fx: "privacy",
  },
  {
    title: "自动对焦跑偏的颁奖特写",
    desc: "颁发证书时焦点死死锁在了后面背景板上，人物和证书全虚成一团，没有其他清晰机位。",
    grade: "C",
    verdict: "C 档弃用。严重失焦且观感难受，不要拿来当主镜头展示。",
    rescue: "换成同一场活动的大合影或清晰的中全景画面交代颁奖结果，如实告诉负责人少了一条特写。",
    scene: "detail",
    fx: "blur",
  },
  {
    title: "台下同学低头认真记笔记的 6 秒",
    desc: "B 机位侧面抓拍，光线自然，前景稍微有一点点另一位同学的肩膀虚化遮挡。",
    grade: "B",
    verdict: "B 档补位。前景微虚反而有现场感，垫在发言句子之间藏跳切特别好用。",
    rescue: "检查一下没挡住主人物的脸即可直接使用，控制在 2–3 秒。",
    scene: "audience",
    fx: "normal",
  },
  {
    title: "不确定嘉宾头衔，准备凭听写打字幕",
    desc: "嘉宾发言画面和声音都很棒，但名字和“副院长 / 院长助理”没找到主办方书面确认。",
    grade: "X",
    verdict: "X 档暂缓（待核实前禁发）。头衔打错字是校园宣传最尴尬的翻车之一。",
    rescue: "先问主办方要文字版确认名单；拿不到之前先留空标红，绝不能猜着发出去。",
    scene: "wide",
    fx: "dim",
  },
];

// === 第 9 章：标准目录结构 & 导出预设 ===
export const folders = [
  { name: "01_原始素材", desc: "按 A机位 / B机位 / 航拍 / 录音 原目录拷入，只读不改名" },
  { name: "02_工程文件", desc: "剪映 / 达芬奇 / PR 工程与草稿备份" },
  { name: "03_图文与名单", desc: "活动流程、主持稿、确认名单、封面图" },
  { name: "04_音频与音乐", desc: "配音、背景音乐、音效（留出处记录）" },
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
    note: "公众号单视频常有体积限制，超过就下调到 1080P、12–15 Mbps，清晰度依然够手机看。",
  },
  {
    id: "short",
    label: "抖音 / 视频号",
    ratio: "9:16 竖屏",
    res: "1080×1920（或 2160×3840）",
    fps: "30fps",
    codec: "MP4 · H.264",
    bitrate: "1080P 约 12–18 Mbps / 4K 约 30–45 Mbps",
    note: "别拿横屏直接拉伸。新建 9:16 时间线重新挪构图，底部 20% 和右侧 15% 空出来别压字。",
  },
  {
    id: "screen",
    label: "礼堂 / 展厅大屏",
    ratio: "按场地方实际比例",
    res: "1920×1080 或 3840×2160",
    fps: "30fps",
    codec: "MP4 · H.264（最稳兼容）",
    bitrate: "1080P 约 20 Mbps / 4K 约 45 Mbps",
    note: "大屏播控电脑有时比较老，别用 H.265 或冷门封装。活动前一天拷进 U 盘实机放一遍最保险。",
  },
  {
    id: "master",
    label: "团队归档母版",
    ratio: "原工程画幅",
    res: "3840×2160",
    fps: "与拍摄一致",
    codec: "MP4 · H.264（高码率）或 ProRes",
    bitrate: "4K 约 60–80 Mbps",
    note: "留一条干净不压平台水印的高清母版放进 06_最终成片，年底剪回顾片直接用。",
  },
];

export const deliveryChecks = [
  "整片脱开剪辑软件，用播放器完整看了一遍",
  "无黑帧、闪帧、意外卡顿或多余的片尾尾巴",
  "人名、职务、活动名、日期逐字核对了主办方名单",
  "人声清楚不爆音，BGM 没盖住发言（手机外放也听过）",
  "没有遗漏的 Log 灰片镜头，多机位肤色冷暖基本一致",
  "竖屏字幕避开了抖音/视频号底部和右侧按钮区",
  "画幅、分辨率、帧率、编码与目标平台一致",
  "背景无隐私信息（电话/证件/内部表格），音乐无明显侵权风险",
  "发出去的是最终过审的版本号（没拿成旧的 V01）",
  "成片、工程、原素材和发布链接已收进标准目录",
];

// === 第 10 章：12 道真实踩坑自测题（覆盖全部 10 章） ===
export type QuizItem = {
  q: string;
  options: string[];
  correct: number;
  why: string;
  chapter: number;
};

export const quizQuestions: QuizItem[] = [
  {
    q: "刚进学术报告厅试拍，屏幕上一道道黑横条不停滚动，第一时间该调哪个？",
    options: ["把 ISO 调低", "把快门改成 1/50 或 1/100 秒", "把帧率从 30fps 改成 60fps", "打开自动白平衡"],
    correct: 1,
    why: "国内电网是 50Hz，LED 屏和日光灯频闪时，把快门切到 1/50 或 1/100 秒试录 5 秒就能消掉横条。",
    chapter: 2,
  },
  {
    q: "大太阳底下拍户外开幕式，快门本来 1/60 秒画面过曝发白，最好的处理方式是？",
    options: ["直接把快门拉到 1/4000 秒", "拧上 ND 减光镜，保持快门 1/60 秒", "开成 Log 模式就不过曝了", "把白平衡调成 3200K"],
    correct: 1,
    why: "快门拉太快会让动作显得一顿一顿的，优先上 ND 镜减光；真没带 ND 再适度收小光圈救高光。",
    chapter: 2,
  },
  {
    q: "想拍一个漂亮的横向摇镜（交代会场规模），正确的节奏是？",
    options: ["按下录制立刻快速甩过去然后关机", "起幅静止 2 秒 → 匀速缓慢摇动 → 落幅静止 2 秒", "边走边拧变焦环拉近拉远", "越高帧率越稳"],
    correct: 1,
    why: "没留起幅和落幅的摇镜根本剪不进片子，前后各定住 2 秒最稳妥。",
    chapter: 3,
  },
  {
    q: "拍两位老师面对面交谈，突然跑到对面越轴去拍，剪出来最容易出什么问题？",
    options: ["画面会变暗", "越轴了，两个人看起来像各自盯着墙说话", "声音会变小", "画质会下降"],
    correct: 1,
    why: "待在轴线同一侧拍，切换时视线一左一右自然衔接；随便越轴会让观众瞬间晕掉方向。",
    chapter: 3,
  },
  {
    q: "室内采访没有带专业影视灯，哪种光线摆位拍出的人脸更自然？",
    options: ["让受访者正背对明亮大窗户", "正头顶打开一排日光灯垂直照", "带到窗边 45° 斜侧，让柔和自然光洒在脸上", "把手机闪光灯对着鼻子直闪"],
    correct: 2,
    why: "背对窗户容易拍成黑剪影，正头顶灯会在眼窝下面留下阴影；窗边 45° 侧光过渡更柔和。",
    chapter: 4,
  },
  {
    q: "正式揭牌仪式太忙，A 机位没拍到嘉宾拉红绸那一下，收尾时该怎么办？",
    options: ["请领导和嘉宾再拉一次重演一遍", "拿去年活动揭牌镜头顶替", "如实报告缺失，用当天真实的合影和展品成果镜头交代", "随便剪一段空展厅装作揭牌"],
    correct: 2,
    why: "正式活动绝不喊参与者重演，也不能拿往年画面冒充。坦诚沟通并用真实成果画面补交代，才守得住新闻底线。",
    chapter: 5,
  },
  {
    q: "户外大风口采访同学，哪种收音方案最靠谱？",
    options: ["不戴耳机，靠相机机身自带麦隔三米收音", "无线领夹麦别胸口正中、套防风毛套，戴耳机把峰值控在 -12 dB", "越靠近嘴越好，直接怼红 0 dB", "完全不录音，回去自己配音"],
    correct: 1,
    why: "爆音碰红 0 dB 后期很难修，机身麦在有风户外基本全是风声；停在 -12 dB 左右比较稳妥。",
    chapter: 6,
  },
  {
    q: "剪辑时发现，彩排拍的掌声比正式场响亮整齐得多，能接到正式发言后面吗？",
    options: ["可以，只要观众看不出来", "不行，跨时间拼接等于伪造现场反应（X 档禁发）", "调点色调就行", "放进 B 档补位使用"],
    correct: 1,
    why: "画面好看不能大过事实准确。彩排掌声接正式发言属于制造虚假因果，一律标 X 禁发。",
    chapter: 7,
  },
  {
    q: "剪一条发抖音 / 视频号的 45 秒校园活动快剪，哪种开头更合适？",
    options: ["先放 8 秒黑屏片头和校门远景", "把最有画面感的动作或一句实在的采访放在前 3 秒", "把主持人整段 3 分钟报幕完整保留", "每个镜头都加旋转淡出转场"],
    correct: 1,
    why: "在手机上滑视频的人没太多耐心，开头先把重点亮出来，再补背景和过程。",
    chapter: 8,
  },
  {
    q: "有人说话的片段里，人声和背景音乐分别放在哪两个音量区间比较舒服？",
    options: ["人声 -6 ~ -12 dB，BGM -22 ~ -28 dB", "人声 0 dB，BGM -3 dB", "人声 -25 dB，BGM -10 dB", "两个都拉满一样大"],
    correct: 0,
    why: "人声保持清晰不爆音（-6 ~ -12 dB），BGM 在说话时压低到 -22 ~ -28 dB，手机外放也能听清每个字。",
    chapter: 8,
  },
  {
    q: "收工赶着回宿舍，哪种交接和清卡操作是对的？",
    options: ["把原片发微信群里，然后直接格式化卡", "只把 MP4 拖出来，其他文件夹全删掉", "整卡原目录拷进电脑和网盘，核对文件数并抽查播放后再清卡", "改名叫 终版_最终2 存桌面"],
    correct: 2,
    why: "微信会严重压缩原片，漏拷附属目录容易丢失音频和元数据。双备份抽查完再格式化，是保命铁律。",
    chapter: 9,
  },
  {
    q: "在剪映导完一条竖屏抖音版视频，导出进度到 100% 后最该补做哪一步？",
    options: ["直接发出去，有问题评论区再改", "关掉剪辑软件，用播放器/手机从头到尾完整看一遍听一遍", "把码率再翻五倍重导一次", "把文件改名成 最终不改版.mp4"],
    correct: 1,
    why: "黑帧、字幕被按钮遮挡、人声太小、漏还原灰片的问题，只有在播放器里从第一秒看到最后一秒才抓得出来。",
    chapter: 9,
  },
];
