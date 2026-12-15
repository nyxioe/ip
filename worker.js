// ip.nyxel.me — 本机 IP 查询
// 风格参照 ip.skk.moe：极简卡片、暗/亮双主题、多来源对照、连通性探测
// 接口：GET /api 返回 JSON（兼容旧版字段）；GET / 返回页面

const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>本机 IP 查询 | ip.nyxel.me</title>
<meta name="description" content="查看你当前网络的 IP 地址、位置信息和网络连通性">
<style>
:root{
  --bg:#0a0a0b;--card:#161618;--border:#26262a;--text:#f5f5f4;--muted:#9c9ca3;
  --blue:#93b8ff;--blue-bg:rgba(80,130,255,.16);
  --teal:#5eead4;--teal-bg:rgba(45,212,191,.14);
  --green:#4ade80;--yellow:#facc15;--red:#f87171;--shadow:0 8px 30px rgba(0,0,0,.35);
}
html.light{
  --bg:#ffffff;--card:#ffffff;--border:#e7e7e4;--text:#1a1a18;--muted:#8a8a84;
  --blue:#2563eb;--blue-bg:rgba(37,99,235,.1);
  --teal:#0d9488;--teal-bg:rgba(13,148,136,.1);
  --green:#16a34a;--yellow:#ca8a04;--red:#dc2626;--shadow:0 8px 30px rgba(0,0,0,.06);
}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--text);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  -webkit-font-smoothing:antialiased;transition:background .3s,color .3s}
.wrap{max-width:680px;margin:0 auto;padding:0 20px 60px}
header{position:sticky;top:14px;z-index:10;display:flex;justify-content:space-between;align-items:center;
  padding:12px 18px;margin:14px 0 8px;border:1px solid transparent;border-radius:999px;transition:all .3s}
header.scrolled{background:var(--card);border-color:var(--border);box-shadow:var(--shadow)}
.logo{font-weight:700;font-size:16px;letter-spacing:.02em}
.logo span{color:var(--muted);font-weight:400;font-size:13px;margin-left:8px}
.icon-btn{background:none;border:1px solid var(--border);color:var(--text);width:36px;height:36px;
  border-radius:50%;cursor:pointer;font-size:16px;line-height:1}
h1{font-size:34px;font-weight:800;letter-spacing:.01em;margin:36px 0 8px}
.sub{color:var(--muted);font-size:15px;margin-bottom:30px}
.card{background:var(--card);border:1px solid var(--border);border-radius:16px;
  box-shadow:var(--shadow);padding:22px;margin-bottom:18px}
.card h2{font-size:14px;color:var(--muted);font-weight:600;letter-spacing:.12em;margin-bottom:16px}
.ip-block{padding:14px 0;border-top:1px solid var(--border)}
.ip-block:first-of-type{border-top:none;padding-top:0}
.ip-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.flag{font-size:20px}
.tag{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;letter-spacing:.06em}
.tag.domestic{color:var(--blue);background:var(--blue-bg)}
.tag.intl{color:var(--teal);background:var(--teal-bg)}
.tag.ver{color:var(--muted);background:transparent;border:1px solid var(--border)}
.ip-addr{font-size:21px;font-weight:650;word-break:break-all;font-variant-numeric:tabular-nums}
.ip-addr.masked{filter:blur(7px);user-select:none}
.mini-btn{background:none;border:none;color:var(--muted);cursor:pointer;font-size:15px;padding:4px}
.mini-btn:hover{color:var(--text)}
.rows{margin-top:12px}
.row{display:flex;justify-content:space-between;gap:20px;padding:7px 0;font-size:14px}
.row .k{color:var(--muted);flex-shrink:0}
.row .v{text-align:right;word-break:break-word}
.src{padding:13px 0;border-top:1px solid var(--border)}
.src:first-of-type{border-top:none;padding-top:0}
.src-head{display:flex;align-items:center;gap:10px}
.src-name{font-weight:650;font-size:15px}
.src-ip{margin-top:6px;font-size:15px;font-variant-numeric:tabular-nums;word-break:break-all}
.src-info{color:var(--muted);font-size:13px;margin-top:3px}
.switch-row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;font-size:15px}
.switch{position:relative;width:48px;height:28px;flex-shrink:0}
.switch input{opacity:0;width:0;height:0}
.slider{position:absolute;inset:0;background:var(--border);border-radius:999px;cursor:pointer;transition:.25s}
.slider:before{content:"";position:absolute;width:22px;height:22px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.25s;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.switch input:checked + .slider{background:#2563eb}
.switch input:checked + .slider:before{transform:translateX(20px)}
.ping-row{display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid var(--border);font-size:15px}
.ping-row:first-of-type{border-top:none;padding-top:0}
.ping-name{flex:1}
.latency{font-variant-numeric:tabular-nums;font-weight:650;min-width:76px;text-align:right}
.latency.fast{color:var(--green)} .latency.mid{color:var(--yellow)} .latency.fail{color:var(--red)}
.dots{display:flex;gap:4px}
.dot{width:8px;height:8px;border-radius:50%;background:var(--border)}
.dot.ok{background:var(--green)} .dot.slow{background:var(--yellow)} .dot.bad{background:var(--red)}
footer{text-align:center;color:var(--muted);font-size:13px;margin-top:36px;line-height:1.9}
.skel{color:var(--muted)}
@media (max-width:560px){h1{font-size:27px}.ip-addr{font-size:17px}.dots{display:none}}
</style>
</head>
<body>
<div class="wrap">
  <header id="nav">
    <div class="logo">本机 IP 查询<span>ip.nyxel.me</span></div>
    <button class="icon-btn" id="theme-btn" title="切换主题" aria-label="切换主题">◐</button>
  </header>

  <h1>本机 IP 查询</h1>
  <p class="sub">查看你当前网络的 IP 地址、位置信息 和 网络连通性</p>

  <section class="card">
    <h2>本机 IP</h2>
    <div id="main-ips"><p class="skel">正在查询…</p></div>
  </section>

  <section class="card">
    <h2>多来源对照</h2>
    <div id="sources"><p class="skel">正在查询…</p></div>
  </section>

  <section class="card">
    <h2>隐藏信息</h2>
    <div class="switch-row"><span>隐藏 IP</span>
      <label class="switch"><input type="checkbox" id="hide-ip"><span class="slider"></span></label></div>
    <div class="switch-row"><span>隐藏国内信息</span>
      <label class="switch"><input type="checkbox" id="hide-domestic"><span class="slider"></span></label></div>
    <div class="switch-row"><span>隐藏国际信息</span>
      <label class="switch"><input type="checkbox" id="hide-intl"><span class="slider"></span></label></div>
  </section>

  <section class="card">
    <h2>网络连通性</h2>
    <div id="pings"></div>
  </section>

  <footer>© 2026 ip.nyxel.me<br>数据来自 Cloudflare 与公开 IP 接口，仅供参考</footer>
</div>

<script>
const $ = s => document.querySelector(s);

// 主题：跟随系统，可手动切换
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "light" || (!savedTheme && matchMedia("(prefers-color-scheme: light)").matches))
  document.documentElement.classList.add("light");
$("#theme-btn").onclick = () => {
  const light = document.documentElement.classList.toggle("light");
  localStorage.setItem("theme", light ? "light" : "dark");
};
addEventListener("scroll", () =>
  $("#nav").classList.toggle("scrolled", scrollY > 24), { passive: true });

const flag = cc => cc && cc.length === 2
  ? String.fromCodePoint(...[...cc.toUpperCase()].map(c => 127397 + c.charCodeAt())) : "🌐";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function ipBlock(ver, d) {
  if (!d || !d.ip) return "";
  const loc = [d.country, d.region, d.city].filter(Boolean).join(" / ") || "—";
  return \`<div class="ip-block">
    <div class="ip-head"><span class="flag">\${flag(d.countryCode)}</span>
      <span class="tag ver">\${ver}</span>
      <span class="ip-addr" data-ip="\${esc(d.ip)}">\${esc(d.ip)}</span>
      <button class="mini-btn" title="复制" onclick="navigator.clipboard.writeText('\${esc(d.ip)}');this.textContent='✓'">⧉</button>
    </div>
    <div class="rows">
      <div class="row"><span class="k">Location</span><span class="v">\${esc(loc)}</span></div>
      <div class="row"><span class="k">ISP</span><span class="v">\${esc(d.isp || "—")}</span></div>
      <div class="row"><span class="k">ASN</span><span class="v">\${d.asn ? "AS" + esc(d.asn) + (d.asOrg ? " · " + esc(d.asOrg) : "") : "—"}</span></div>
    </div></div>\`;
}

async function loadMain() {
  const box = $("#main-ips");
  try {
    const [v4, v6] = await Promise.all([
      fetch("https://api4.ipify.org?format=json").then(r => r.json()).catch(() => null),
      fetch("https://api6.ipify.org?format=json").then(r => r.json()).catch(() => null),
    ]);
    const detail = async ip => {
      if (!ip) return null;
      try {
        const d = await fetch("/api?ip=" + encodeURIComponent(ip)).then(r => r.json());
        return d;
      } catch { return { ip }; }
    };
    const [d4, d6] = await Promise.all([detail(v4?.ip), detail(v6?.ip)]);
    const self = await fetch("/api").then(r => r.json()).catch(() => null);
    const html = ipBlock("IPv4", d4) + ipBlock("IPv6", d6) ||
      ipBlock(self?.ip?.includes(":") ? "IPv6" : "IPv4", self);
    box.innerHTML = html || '<p class="skel">查询失败，请刷新重试</p>';
  } catch { box.innerHTML = '<p class="skel">查询失败，请刷新重试</p>'; }
  applyHide();
}

const SOURCES = [
  { name: "Cloudflare", kind: "intl", url: "/api",
    parse: d => ({ ip: d.ip, info: [d.country, d.region, d.city, d.isp].filter(Boolean).join(" · ") }) },
  { name: "IPinfo.io", kind: "intl", url: "https://ipinfo.io/json",
    parse: d => ({ ip: d.ip, info: [d.country, d.region, d.city, d.org].filter(Boolean).join(" · ") }) },
  { name: "ipify IPv4", kind: "intl", url: "https://api4.ipify.org?format=json",
    parse: d => ({ ip: d.ip, info: "IPv4 出口" }) },
  { name: "ipify IPv6", kind: "intl", url: "https://api6.ipify.org?format=json",
    parse: d => ({ ip: d.ip, info: "IPv6 出口" }) },
];

async function loadSources() {
  const box = $("#sources");
  const rows = await Promise.all(SOURCES.map(async s => {
    let body;
    try {
      const d = await fetch(s.url).then(r => r.json());
      const p = s.parse(d);
      body = \`<div class="src-ip">IP: <span class="ip-addr" style="font-size:15px">\${esc(p.ip)}</span></div>
              <div class="src-info">\${esc(p.info)}</div>\`;
    } catch { body = '<div class="src-info">查询失败</div>'; }
    return \`<div class="src" data-kind="\${s.kind}">
      <div class="src-head"><span class="src-name">\${s.name}</span>
      <span class="tag \${s.kind}">\${s.kind === "domestic" ? "国内" : "国际"}</span></div>\${body}</div>\`;
  }));
  box.innerHTML = rows.join("");
  applyHide();
}

// 隐藏开关
function applyHide() {
  const hideIp = $("#hide-ip").checked;
  document.querySelectorAll(".ip-addr").forEach(el =>
    el.classList.toggle("masked", hideIp));
  document.querySelectorAll('.src[data-kind="domestic"]').forEach(el =>
    el.style.display = $("#hide-domestic").checked ? "none" : "");
  document.querySelectorAll('.src[data-kind="intl"]').forEach(el =>
    el.style.display = $("#hide-intl").checked ? "none" : "");
}
["hide-ip", "hide-domestic", "hide-intl"].forEach(id =>
  document.getElementById(id).addEventListener("change", applyHide));

// 连通性探测：图片/favicon 加载计时
const TARGETS = [
  { name: "字节跳动", kind: "domestic", url: "https://www.bytedance.com/favicon.ico" },
  { name: "Bilibili", kind: "domestic", url: "https://www.bilibili.com/favicon.ico" },
  { name: "微信", kind: "domestic", url: "https://res.wx.qq.com/a/wx_fed/assets/res/NTI4MWU5.ico" },
  { name: "淘宝", kind: "domestic", url: "https://www.taobao.com/favicon.ico" },
  { name: "GitHub", kind: "intl", url: "https://github.githubassets.com/favicons/favicon.svg" },
  { name: "jsDelivr", kind: "intl", url: "https://cdn.jsdelivr.net/favicon.ico" },
  { name: "Cloudflare", kind: "intl", url: "https://www.cloudflare.com/favicon.ico" },
  { name: "YouTube", kind: "intl", url: "https://www.youtube.com/favicon.ico" },
];
function probe(url) {
  return new Promise(resolve => {
    const img = new Image();
    const t0 = performance.now();
    const done = ok => resolve(ok ? Math.round(performance.now() - t0) : null);
    img.onload = () => done(true);
    img.onerror = () => done(performance.now() - t0 < 3000);
    setTimeout(() => done(false), 5000);
    img.src = url + (url.includes("?") ? "&" : "?") + "t=" + Date.now();
  });
}
async function loadPings() {
  const box = $("#pings");
  box.innerHTML = TARGETS.map((t, i) => \`<div class="ping-row">
    <span class="ping-name">\${t.name}</span>
    <span class="tag \${t.kind}">\${t.kind === "domestic" ? "国内" : "国际"}</span>
    <span class="dots" id="dots-\${i}">\${"<span class='dot'></span>".repeat(8)}</span>
    <span class="latency" id="lat-\${i}">…</span></div>\`).join("");
  TARGETS.forEach(async (t, i) => {
    const lat = document.getElementById("lat-" + i);
    const dots = document.getElementById("dots-" + i).children;
    for (let round = 0; round < 8; round++) {
      const ms = await probe(t.url);
      dots[round].className = "dot " + (ms === null ? "bad" : ms < 300 ? "ok" : "slow");
      if (ms === null) { lat.textContent = "失败/超时"; lat.className = "latency fail"; }
      else {
        lat.textContent = ms + " ms";
        lat.className = "latency " + (ms < 300 ? "fast" : "mid");
      }
      await new Promise(r => setTimeout(r, 600));
    }
  });
}

loadMain(); loadSources(); loadPings();
</script>
</body>
</html>`;

async function ipDetail(request, url) {
  const cf = request.cf || {};
  const queryIp = url.searchParams.get("ip");
  // 查询指定 IP 时走 ipinfo 公开接口补充归属地；查本机用 Cloudflare 边缘数据
  if (queryIp && queryIp !== request.headers.get("cf-connecting-ip")) {
    try {
      const r = await fetch(`https://ipinfo.io/${encodeURIComponent(queryIp)}/json`);
      if (r.ok) {
        const d = await r.json();
        const org = d.org || "";
        const m = org.match(/^AS(\d+)\s*(.*)$/);
        return {
          ip: d.ip, country: d.country, countryCode: d.country,
          region: d.region, city: d.city,
          asn: m ? Number(m[1]) : null, asOrg: m ? m[2] : org,
          isp: m ? m[2] : org,
        };
      }
    } catch {}
    return { ip: queryIp };
  }
  return {
    ip: request.headers.get("cf-connecting-ip"),
    country: cf.country, countryCode: cf.country,
    region: cf.region, city: cf.city,
    asn: cf.asn, asOrg: cf.asOrganization, isp: cf.asOrganization,
    latitude: cf.latitude, longitude: cf.longitude,
    timezone: cf.timezone, colo: cf.colo,
  };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname === "/json") {
      const data = await ipDetail(request, url);
      return new Response(JSON.stringify(data, null, 2), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "access-control-allow-origin": "*",
          "cache-control": "no-store",
        },
      });
    }
    if (url.pathname === "/") {
      return new Response(HTML, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-cache",
        },
      });
    }
    return new Response("Not Found", { status: 404 });
  },
};
