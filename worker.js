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

  <footer><a href="/dns">DNS 解析</a> · <a href="/split-tunnel">网站分流</a> · <a href="/http-status">HTTP 状态码</a> · <a href="/availability">可用性</a> · <a href="/ct">证书透明度</a> · <a href="https://cdn.nyxel.me">CDN 节点</a><br>© 2026 ip.nyxel.me · 数据来自 Cloudflare 与公开接口，仅供参考</footer>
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


// ---- 工具子页面：DNS / 分流规则 / HTTP 状态码 / 可用性 / 证书透明度 ----
const TOOLS = [
  ["/dns", "DNS 解析"],
  ["/split-tunnel", "网站分流"],
  ["/http-status", "HTTP 状态码"],
  ["/availability", "网站可用性"],
  ["/ct", "证书透明度"],
];
function toolPage(title, sub, body, script) {
  const nav = TOOLS.map(([p, n]) =>
    `<a href="${p}"${p === "/" + title.path ? ' class="on"' : ""}>${n}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title.name} | ip.nyxel.me</title>
<style>
:root{--bg:#0a0a0b;--card:#161618;--border:#26262a;--text:#f5f5f4;--muted:#9c9ca3;--accent:#4ade80;--red:#f87171}
html.light{--bg:#fafaf9;--card:#fff;--border:#e7e7e4;--text:#1a1a18;--muted:#8a8a84;--accent:#16a34a;--red:#dc2626}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
.wrap{max-width:880px;margin:0 auto;padding:24px 20px 60px}
nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:30px}
nav a{color:var(--muted);text-decoration:none;font-size:14px;padding:7px 14px;border:1px solid var(--border);border-radius:999px}
nav a.on{color:var(--text);border-color:var(--accent)}
h1{font-size:30px;font-weight:800;margin-bottom:8px}
.sub{color:var(--muted);margin-bottom:24px;line-height:1.7}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:22px;margin-bottom:16px}
.row{display:flex;gap:10px;flex-wrap:wrap}
input,select{flex:1;min-width:180px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:11px 14px;font-size:14px}
button{background:var(--accent);color:#06280f;border:none;border-radius:10px;padding:11px 22px;font-weight:650;cursor:pointer}
table{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}
th{text-align:left;color:var(--muted);padding:8px;border-bottom:1px solid var(--border)}
td{padding:9px 8px;border-bottom:1px solid var(--border);vertical-align:top}
.mono{font-family:ui-monospace,Menlo,monospace;font-size:13px;word-break:break-all}
.muted{color:var(--muted)} .ok{color:var(--accent)} .bad{color:var(--red)}
pre{background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:14px;overflow:auto;font-size:13px;line-height:1.7}
footer{text-align:center;color:var(--muted);font-size:13px;margin-top:36px}
footer a{color:var(--muted)}
</style></head><body><div class="wrap">
<nav><a href="/">本机 IP</a>${nav}<a href="https://cdn.nyxel.me">CDN 节点</a></nav>
<h1>${title.name}</h1><p class="sub">${sub}</p>
${body}
<footer>© 2026 ip.nyxel.me</footer></div>
<script>
if(localStorage.getItem("theme")==="light"||(!localStorage.getItem("theme")&&matchMedia("(prefers-color-scheme: light)").matches))document.documentElement.classList.add("light");
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
${script}
</script></body></html>`;
}

const DNS_PAGE = () => toolPage({ path: "dns", name: "DNS 解析查询" },
  "同时用 Google 与 Cloudflare 的 DoH 查询，对比两家解析结果是否一致。",
  `<div class="card"><div class="row">
     <input id="d" placeholder="输入域名，如 example.com">
     <select id="t"><option>A</option><option>AAAA</option><option>CNAME</option><option>MX</option><option>TXT</option><option>NS</option><option>SOA</option><option>CAA</option></select>
     <button id="go">查询</button></div>
   <div id="out"></div></div>`,
  `async function doh(base,name,type,headers){
     const r=await fetch(base+"?name="+encodeURIComponent(name)+"&type="+type,{headers});
     const j=await r.json(); return j.Answer||[];
   }
   $("go").onclick=async()=>{
     const name=$("d").value.trim(),type=$("t").value;
     if(!name)return;
     $("out").innerHTML='<p class="muted" style="margin-top:14px">查询中…</p>';
     try{
       const [g,c]=await Promise.all([
         doh("https://dns.google/resolve",name,type,{}),
         doh("https://cloudflare-dns.com/dns-query",name,type,{accept:"application/dns-json"}),
       ]);
       const row=(src,a)=>a.length?a.map(x=>'<tr><td>'+src+'</td><td class="mono">'+esc(x.name)+'</td><td>'+x.TTL+'</td><td class="mono">'+esc(x.data)+'</td></tr>').join("")
         :'<tr><td>'+src+'</td><td class="muted" colspan="3">无记录</td></tr>';
       const same=JSON.stringify(g.map(x=>x.data).sort())===JSON.stringify(c.map(x=>x.data).sort());
       $("out").innerHTML='<p style="margin:14px 0 4px" class="'+(same?"ok":"bad")+'">'+(same?"两家解析一致":"两家解析不一致，注意污染或分区域解析")+'</p>'
         +'<table><tr><th>来源</th><th>名称</th><th>TTL</th><th>记录</th></tr>'+row("Google",g)+row("Cloudflare",c)+"</table>";
     }catch(e){$("out").innerHTML='<p class="bad" style="margin-top:14px">查询失败：'+esc(e.message)+"</p>";}
   };
   $("d").onkeydown=e=>{if(e.key==="Enter")$("go").click();};`);

const SPLIT_PAGE = () => toolPage({ path: "split-tunnel", name: "网站分流测试" },
  "使用分流代理或 Split Tunnel VPN 时，查看访问不同网站所用的出口 IP，验证分流规则是否按预期生效。打开自动检测。",
  `<div class="card"><div id="out"><p class="muted">检测中…</p></div></div>`,
  `const SITES=[
    ["阿里巴巴","www.alibaba.com","国内"],["网易","www.163.com","国内"],["字节跳动","www.bytedance.com","国内"],
    ["腾讯","www.tencent.com","国内"],["哔哩哔哩","www.bilibili.com","国内"],["百度","www.baidu.com","国内"],
    ["Cloudflare","www.cloudflare.com","国际"],["Discord","discord.com","国际"],["X","x.com","国际"],
    ["Medium","medium.com","国际"],["GitLab","gitlab.com","国际"],["Node.js","nodejs.org","国际"],
    ["ChatGPT","chatgpt.com","AI"],["OpenAI","openai.com","AI"],["Claude","claude.ai","AI"],
    ["Grok","grok.com","AI"],["Perplexity","www.perplexity.ai","AI"],
    ["Coinbase","www.coinbase.com","Crypto"],["OKX","www.okx.com","Crypto"],
    ["jsDelivr","cdn.jsdelivr.net","Static"],["cdnjs","cdnjs.cloudflare.com","Static"],
    ["npm","registry.npmjs.org","Static"],["unpkg","unpkg.com","Static"],
  ];
  const tagColor={"国内":"#f472b6","国际":"#2dd4bf","AI":"#a78bfa","Crypto":"#fb923c","Static":"#9ca3af"};
  $("out").innerHTML='<table><tr><th>网站</th><th>分类</th><th>出口 IP</th><th>地理位置</th></tr>'
    +SITES.map((s,i)=>'<tr><td><b>'+esc(s[0])+'</b><br><span class="muted mono">'+esc(s[1])+'</span></td>'
      +'<td><span style="color:'+tagColor[s[2]]+'">'+s[2]+'</span></td>'
      +'<td class="mono" id="ip-'+i+'">检测中…</td><td id="geo-'+i+'" class="muted"></td></tr>').join("")+"</table>";
  const geoCache={};
  async function geo(ip){
    if(geoCache[ip])return geoCache[ip];
    try{
      const j=await (await fetch("https://ipinfo.io/"+ip+"/json")).json();
      geoCache[ip]=[j.country,j.region,j.city,j.org].filter(Boolean).join(" ");
    }catch{geoCache[ip]="";}
    return geoCache[ip];
  }
  async function probe(site,i){
    const host=site[1];
    try{
      const r=await fetch("https://"+host+"/cdn-cgi/trace",{signal:AbortSignal.timeout(5000),cache:"no-store"});
      const t=await r.text();
      const ip=(t.match(/^ip=(.+)$/m)||[])[1];
      if(!ip)throw new Error("no trace");
      $("ip-"+i).textContent=ip;
      $("geo-"+i).textContent=await geo(ip);
    }catch{
      // 非 Cloudflare 站点拿不到回显，退化为连通与延迟
      const t0=performance.now();
      const img=new Image();
      const done=ok=>{
        $("ip-"+i).innerHTML=ok?'<span class="muted">已连通 '+Math.round(performance.now()-t0)+' ms</span>':'<span class="bad">Load failed</span>';
      };
      img.onload=()=>done(true);
      img.onerror=()=>done(performance.now()-t0<3000);
      setTimeout(()=>done(false),6000);
      img.src="https://"+host+"/favicon.ico?t="+Date.now();
    }
  }
  SITES.forEach(probe);`);

const STATUS_CODES = [
  [100,"Continue","继续"],[101,"Switching Protocols","切换协议"],[102,"Processing","处理中"],[103,"Early Hints","早期提示"],
  [200,"OK","成功"],[201,"Created","已创建"],[202,"Accepted","已接受"],[203,"Non-Authoritative Information","非权威信息"],
  [204,"No Content","无内容"],[205,"Reset Content","重置内容"],[206,"Partial Content","部分内容"],[207,"Multi-Status","多状态"],
  [208,"Already Reported","已报告"],[226,"IM Used","IM 已使用"],
  [300,"Multiple Choices","多种选择"],[301,"Moved Permanently","永久重定向"],[302,"Found","临时重定向"],
  [303,"See Other","查看其他"],[304,"Not Modified","未修改"],[307,"Temporary Redirect","临时重定向（保方法）"],
  [308,"Permanent Redirect","永久重定向（保方法）"],
  [400,"Bad Request","请求错误"],[401,"Unauthorized","未授权"],[402,"Payment Required","需付费"],[403,"Forbidden","禁止访问"],
  [404,"Not Found","未找到"],[405,"Method Not Allowed","方法不允许"],[406,"Not Acceptable","不可接受"],
  [407,"Proxy Authentication Required","需代理认证"],[408,"Request Timeout","请求超时"],[409,"Conflict","冲突"],
  [410,"Gone","已消失"],[411,"Length Required","需长度"],[412,"Precondition Failed","前置条件失败"],
  [413,"Payload Too Large","载荷过大"],[414,"URI Too Long","URI 过长"],[415,"Unsupported Media Type","媒体类型不支持"],
  [416,"Range Not Satisfiable","范围不可满足"],[417,"Expectation Failed","期望失败"],[418,"I'm a teapot","我是茶壶"],
  [421,"Misdirected Request","请求误导"],[422,"Unprocessable Content","内容不可处理"],[423,"Locked","已锁定"],
  [424,"Failed Dependency","依赖失败"],[425,"Too Early","过早"],[426,"Upgrade Required","需升级"],
  [428,"Precondition Required","需前置条件"],[429,"Too Many Requests","请求过多"],[431,"Request Header Fields Too Large","请求头过大"],
  [451,"Unavailable For Legal Reasons","因法律原因不可用"],
  [500,"Internal Server Error","服务器内部错误"],[501,"Not Implemented","未实现"],[502,"Bad Gateway","网关错误"],
  [503,"Service Unavailable","服务不可用"],[504,"Gateway Timeout","网关超时"],[505,"HTTP Version Not Supported","HTTP 版本不支持"],
  [507,"Insufficient Storage","存储不足"],[511,"Network Authentication Required","需网络认证"],
];
const STATUS_PAGE = () => toolPage({ path: "http-status", name: "HTTP 状态码查询" },
  "输入状态码或关键词搜索，1xx 信息、2xx 成功、3xx 重定向、4xx 客户端错误、5xx 服务器错误。",
  `<div class="card"><div class="row"><input id="q" placeholder="搜索，如 404 或 重定向"></div>
   <div id="out"></div></div>`,
  `const CODES=${JSON.stringify(STATUS_CODES)};
   function render(q){
     const list=CODES.filter(c=>!q||String(c[0]).includes(q)||c[1].toLowerCase().includes(q.toLowerCase())||c[2].includes(q));
     $("out").innerHTML='<table><tr><th>状态码</th><th>英文</th><th>中文</th></tr>'
       +list.map(c=>'<tr><td class="mono"><b>'+c[0]+'</b></td><td>'+esc(c[1])+'</td><td>'+esc(c[2])+'</td></tr>').join("")+"</table>";
   }
   render(""); $("q").oninput=e=>render(e.target.value.trim());`);

const AVAIL_PAGE = () => toolPage({ path: "availability", name: "网站可用性检测" },
  "从 Cloudflare 边缘节点检测目标网站状态码与响应时间。仅支持公网 http/https 地址。",
  `<div class="card"><div class="row">
     <input id="u" placeholder="输入网址，如 https://example.com">
     <button id="go">检测</button></div>
   <div id="out"></div></div>`,
  `$("go").onclick=async()=>{
     let u=$("u").value.trim(); if(!u)return;
     if(!/^https?:\\/\\//.test(u))u="https://"+u;
     $("out").innerHTML='<p class="muted" style="margin-top:14px">检测中…</p>';
     try{
       const j=await (await fetch("/api/check?url="+encodeURIComponent(u))).json();
       if(j.error)throw new Error(j.error);
       $("out").innerHTML='<table><tr><th>项目</th><th>结果</th></tr>'
         +'<tr><td>状态</td><td class="'+(j.ok?"ok":"bad")+'">'+(j.ok?"可用":"异常")+" · HTTP "+j.status+"</td></tr>"
         +'<tr><td>响应时间</td><td>'+j.ms+" ms</td></tr>"
         +'<tr><td>最终地址</td><td class="mono">'+esc(j.finalUrl)+"</td></tr>"
         +'<tr><td>服务器</td><td class="mono">'+esc(j.server||"未知")+"</td></tr></table>";
     }catch(e){$("out").innerHTML='<p class="bad" style="margin-top:14px">检测失败：'+esc(e.message)+"</p>";}
   };
   $("u").onkeydown=e=>{if(e.key==="Enter")$("go").click();};`);

const CT_PAGE = () => toolPage({ path: "ct", name: "证书透明度日志" },
  "查询域名在证书透明度日志（crt.sh）中的证书签发记录，可发现子域名与异常签发。",
  `<div class="card"><div class="row">
     <input id="d" placeholder="输入域名，如 example.com">
     <button id="go">查询</button></div>
   <div id="out"></div></div>`,
  `$("go").onclick=async()=>{
     const d=$("d").value.trim(); if(!d)return;
     $("out").innerHTML='<p class="muted" style="margin-top:14px">查询中，crt.sh 较慢请稍候…</p>';
     try{
       const j=await (await fetch("/api/ct?domain="+encodeURIComponent(d))).json();
       if(j.error)throw new Error(j.error);
       if(!j.length){$("out").innerHTML='<p class="muted" style="margin-top:14px">无记录</p>';return;}
       $("out").innerHTML='<p class="muted" style="margin:14px 0 4px">共 '+j.length+' 条（显示最近 100 条）</p>'
         +'<table><tr><th>域名</th><th>签发机构</th><th>签发时间</th><th>到期</th></tr>'
         +j.slice(0,100).map(c=>'<tr><td class="mono">'+esc(c.name_value)+'</td><td>'+esc(c.issuer_name)+'</td><td>'+esc((c.not_before||"").slice(0,10))+'</td><td>'+esc((c.not_after||"").slice(0,10))+"</td></tr>").join("")+"</table>";
     }catch(e){$("out").innerHTML='<p class="bad" style="margin-top:14px">查询失败：'+esc(e.message)+"</p>";}
   };
   $("d").onkeydown=e=>{if(e.key==="Enter")$("go").click();};`);

function isPrivateHost(host) {
  return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1\]?)/.test(host)
    || host.endsWith(".local") || host.endsWith(".internal");
}
async function checkSite(url) {
  let target;
  try { target = new URL(url); } catch { return { error: "网址格式不正确" }; }
  if (!/^https?:$/.test(target.protocol)) return { error: "只支持 http/https" };
  if (isPrivateHost(target.hostname)) return { error: "不检测内网地址" };
  const t0 = Date.now();
  try {
    const r = await fetch(target.toString(), {
      redirect: "follow",
      headers: { "user-agent": "ip.nyxel.me availability check" },
      signal: AbortSignal.timeout(10000),
    });
    return {
      ok: r.status < 400, status: r.status, ms: Date.now() - t0,
      finalUrl: r.url, server: r.headers.get("server"),
    };
  } catch (e) {
    return { error: "连接失败：" + e.message, ms: Date.now() - t0 };
  }
}
async function ctLookup(domain) {
  if (!/^[a-z0-9.-]+$/i.test(domain)) return { error: "域名格式不正确" };
  try {
    const r = await fetch("https://crt.sh/?q=" + encodeURIComponent(domain) + "&output=json", {
      headers: { "user-agent": "ip.nyxel.me ct lookup" },
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) return { error: "crt.sh 返回 " + r.status };
    const list = await r.json();
    const seen = new Set(); const out = [];
    for (const c of list.sort((a, b) => (b.not_before || "").localeCompare(a.not_before || ""))) {
      const key = c.name_value + c.not_before;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        name_value: c.name_value,
        issuer_name: (c.issuer_name || "").replace(/^.*CN=/, ""),
        not_before: c.not_before, not_after: c.not_after,
      });
    }
    return out;
  } catch (e) { return { error: e.message }; }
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
    const toolPages = {
      "/dns": DNS_PAGE, "/split-tunnel": SPLIT_PAGE, "/rules": SPLIT_PAGE, "/http-status": STATUS_PAGE,
      "/availability": AVAIL_PAGE, "/ct": CT_PAGE,
    };
    if (toolPages[url.pathname]) {
      return new Response(toolPages[url.pathname](), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" },
      });
    }
    if (url.pathname === "/api/check" || url.pathname === "/api/ct") {
      const data = url.pathname === "/api/check"
        ? await checkSite(url.searchParams.get("url") || "")
        : await ctLookup(url.searchParams.get("domain") || "");
      return new Response(JSON.stringify(data), {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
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
