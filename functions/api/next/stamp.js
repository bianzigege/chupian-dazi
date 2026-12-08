// POST /api/next/stamp {image, place} — 地名花字（试验版，不属于参赛版 /pian）.
// 百炼 qwen3-vl-plus looks at the photo and says where lettering can sit without covering the subject,
// whether the lettering should be light or dark there, one accent colour taken from the photo, and two short
// English lines that fit what is actually in the picture. The page does the drawing; nothing is stored.
// Shares the "look" hourly budget so the shared limiter file stays untouched.
import { chat, guard, json } from "../../_lib/bailian.js";
import { clip, parseLoose } from "../../_lib/pian.js";

const pickOf = (v, list, d) => (list.includes(v) ? v : d);
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };

export async function onRequestPost({ request, env }) {
  const blocked = await guard(request, env, "look");
  if (blocked) return blocked;
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: "请求格式不对" }, 400); }
  const image = typeof b.image === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(b.image) && b.image.length < 1.6e6 ? b.image : null;
  if (!image) return json({ error: "先选一张照片" }, 400);
  const place = clip(b.place, 40);

  try {
    const r = await chat(env, {
      model: "qwen3-vl-plus", temperature: 0.3, max_tokens: 400, timeout: 30000,
      messages: [{ role: "user", content: [
        { type: "image_url", image_url: { url: image } },
        { type: "text", text: `要在这张旅行照片上压一行大字和几行小字，不能挡住主体（人脸、建筑的尖顶、食物）。只根据画面判断。${place ? `地点：${place}。` : ""}
输出 JSON，不要别的文字：
{"subject":"主体是什么、在画面哪里，≤16字","cx":主体中心的横向位置（0 到 1 的小数，0 是最左，1 是最右）,"cy":主体中心的纵向位置（0 是最上，1 是最下）,"r":主体大致半径占画面短边的比例（0.1 到 0.6）,"band":"top 或 bottom（哪一条横带更空、更适合压一行大字）","corner":"tl、tr、bl、br 之一（哪个角最空，适合放小标签；不要和主体重叠）","text":"light 或 dark（压字的那块区域偏暗就用 light 白字，偏亮就用 dark 深色字）","accent":"从照片里取一个最有代表性的颜色，#RRGGBB","lines":["两句英文短句，每句 2–4 个单词，全大写，只写画面里看得到的东西或气氛（要具体到这张照片：光线、颜色、天气或主体的样子，不要用套话），不要出现任何地名、寺庙名、人名和品牌，不要标点"],"why":"为什么放这里，≤20字"}` },
      ] }],
    });
    const j = parseLoose(r.text);
    if (!j) return json({ error: "没看清这张照片，换一张试试" }, 422);
    const lines = (Array.isArray(j.lines) ? j.lines : []).map(x => String(x || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim()).filter(x => x && x.length <= 28).slice(0, 2);
    return json({
      subject: clip(j.subject, 30), why: clip(j.why, 36),
      cx: num(j.cx, 0.1, 0.9, 0.5), cy: num(j.cy, 0.1, 0.9, 0.42), r: num(j.r, 0.1, 0.6, 0.3),
      band: pickOf(j.band, ["top", "bottom"], "bottom"),
      corner: pickOf(j.corner, ["tl", "tr", "bl", "br"], "bl"),
      text: pickOf(j.text, ["light", "dark"], "light"),
      accent: /^#[0-9a-fA-F]{6}$/.test(j.accent || "") ? j.accent.toUpperCase() : "#D99A1E",
      lines,
    });
  } catch (e) {
    return json({ error: e.message || "没看清，再试一次" }, 502);
  }
}
