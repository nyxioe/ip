# ip.nyxel.me 本机 IP 查询

参照 ip.skk.moe 风格的单文件 Cloudflare Worker。

- GET / 页面：本机 IPv4/IPv6、国旗、Location/ISP/ASN、多来源对照、隐藏开关、连通性探测、暗亮主题
- GET /api JSON 接口（兼容旧版字段，另加 isp/asOrg/timezone/colo）
- 部署：Cloudflare 后台打开现有 ip Worker，Edit code 全选粘贴 worker.js 后 Deploy；
  或建 GitHub 仓库连接部署，部署命令 npx wrangler deploy
