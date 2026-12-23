// 최신 AFTERIMAGE 설치 파일로 보냄: /api/get?os=mac | win  (버전이 올라가도 메일 속 링크가 그대로 살아 있음)
// GitHub API는 시간당 횟수 제한이 있어서, 제한 없는 "최신 릴리스" 주소가 넘겨주는 버전 번호를 씀
const REL = "https://github.com/nodnxd/afterimage-releases/releases";
module.exports = async (req, res) => {
  const win = String((req.query || {}).os || "") === "win";
  let to = REL + "/latest";
  try {
    const r = await fetch(REL + "/latest", { method: "HEAD", redirect: "manual" });
    const v = (String(r.headers.get("location") || "").match(/\/tag\/v(\d+\.\d+\.\d+)$/) || [])[1];
    if (!v) throw new Error("no version " + r.status);
    to = `${REL}/download/v${v}/AFTERIMAGE_${win ? "win_setup" : "mac"}_${v}.${win ? "exe" : "pkg"}`;
    res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
  } catch (e) { console.error("get", e.message); }
  res.setHeader("Location", to); res.statusCode = 302; res.end();
};
