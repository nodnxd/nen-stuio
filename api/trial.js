// 폰에서 이메일을 남기면 컴퓨터에서 열 다운로드 링크를 보냄 (Resend).
// 필요한 환경변수: RESEND_API_KEY (Full access). 소식 메일에 동의한 사람만 Resend 연락처에 저장
const SITE = "https://www.nen-audio.com";
const T = {
  en: { s: "Your AFTERIMAGE download links", h: "Open this on your computer", p: "AFTERIMAGE runs on a Mac or a Windows PC, so here are the installers. The first 14 days are free with every feature. No card, no account.", mac: "Download for Mac", win: "Download for Windows", r: "Mac: Apple silicon (M1 or later). Windows: 10 or 11, 64-bit.", w: "You get this mail because this address was typed in at nen-audio.com. If it wasn't you, ignore it. Nothing else will come." , n: "You also asked for news. Reply \"stop\" any time and we'll take you off the list." },
  ko: { s: "AFTERIMAGE 다운로드 링크예요", h: "컴퓨터에서 열어 주세요", p: "AFTERIMAGE는 맥이나 윈도우 컴퓨터에서 돌아가요. 아래에서 설치 파일을 받으세요. 첫 14일은 모든 기능이 무료예요. 카드도 계정도 필요 없어요.", mac: "맥용 받기", win: "윈도우용 받기", r: "맥: 애플 실리콘(M1 이후). 윈도우: 10 · 11, 64비트.", w: "nen-audio.com에서 이 주소가 입력돼서 보낸 메일이에요. 직접 하신 게 아니라면 무시하세요. 더 보내지 않아요.", n: "소식 메일도 신청하셨어요. 그만 받고 싶으면 이 메일에 \"그만\"이라고 답장해 주세요." },
  ja: { s: "AFTERIMAGE のダウンロードリンク", h: "パソコンで開いてください", p: "AFTERIMAGE は Mac と Windows のパソコンで動きます。下のボタンからインストーラーをどうぞ。最初の 14 日間は全機能が無料です。カードもアカウントも要りません。", mac: "Mac 版をダウンロード", win: "Windows 版をダウンロード", r: "Mac:Apple シリコン(M1 以降)。Windows:10 / 11、64 ビット。", w: "nen-audio.com でこのアドレスが入力されたため送信しました。お心当たりがなければ無視してください。これ以上は届きません。", n: "お知らせメールも申し込まれています。停止はこのメールに「停止」と返信してください。" },
};
const seen = new Map();   // 같은 곳에서 마구 보내는 것 막기 (서버 한 대 기준)
function limited(key, max, ms) { const now = Date.now(), a = (seen.get(key) || []).filter((t) => now - t < ms); a.push(now); seen.set(key, a); if (seen.size > 5000) seen.clear(); return a.length > max; }
module.exports = async (req, res) => {
  const out = (c, o) => { res.statusCode = c; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(o)); };
  if (req.method !== "POST") return out(405, { ok: false });
  const origin = String(req.headers.origin || ""); if (origin && !/^https:\/\/(www\.)?nen-audio\.com$|^https:\/\/nen-stuio[a-z0-9-]*\.vercel\.app$/.test(origin)) return out(403, { ok: false });
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  if (b.site) return out(200, { ok: true });   // 사람 눈에 안 보이는 칸이 채워졌으면 봇
  const email = String(b.email || "").trim().toLowerCase(), t = T[b.lang] || T.en;
  if (email.length > 200 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(email)) return out(400, { ok: false, why: "email" });
  const key = process.env.RESEND_API_KEY; if (!key) return out(503, { ok: false, why: "off" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0];
  if (limited("ip" + ip, 5, 3600e3) || limited("m" + email, 2, 3600e3)) return out(429, { ok: false, why: "many" });
  const btn = (os, l) => `<a href="${SITE}/api/get?os=${os}" style="display:inline-block;background:#ffb21f;color:#16120a;text-decoration:none;font-weight:700;padding:14px 20px;margin:0 8px 8px 0">${l}</a>`;
  const html = `<div style="font-family:Helvetica,Arial,sans-serif;max-width:520px;color:#16120a;line-height:1.6"><p style="font-weight:900;letter-spacing:.02em">NEN AUDIO</p><h1 style="font-size:22px;margin:0 0 8px">${t.h}</h1><p>${t.p}</p><p>${btn("mac", t.mac)}${btn("win", t.win)}</p><p style="color:#666;font-size:13px">${t.r}</p>${b.news === true ? `<p style="color:#666;font-size:13px">${t.n}</p>` : ""}<p style="color:#888;font-size:12px;border-top:1px solid #ddd;padding-top:12px">${t.w.replace(/ (Nothing else will come\.|더 보내지 않아요\.)$|これ以上は届きません。$/, b.news === true ? "" : "$&")}</p></div>`;
  const text = `${t.h}\n\n${t.p}\n\n${t.mac}: ${SITE}/api/get?os=mac\n${t.win}: ${SITE}/api/get?os=win\n\n${t.r}\n${b.news === true ? "\n" + t.n : ""}`;
  const H = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: H, body: JSON.stringify({ from: "NEN AUDIO <hello@send.nen-audio.com>", reply_to: "contact@nen-audio.com", to: [email], subject: t.s, html, text }) });
    if (!r.ok) { console.error("resend", r.status); return out(502, { ok: false, why: "send" }); }
    if (b.news === true) {
      const c = await fetch("https://api.resend.com/contacts", { method: "POST", headers: H, body: JSON.stringify({ email, unsubscribed: false }) }).catch(() => null);
      if (!c || !c.ok) console.error("contact", c ? c.status : "net");
    }
    return out(200, { ok: true });
  } catch (e) { console.error("trial", e.message); return out(502, { ok: false, why: "send" }); }
};
