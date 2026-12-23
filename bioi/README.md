# BIOI VIA

在本地用 Node.js 24 从仓库根目录运行以下命令。Bun 版本和锁文件与 Vercel 安装命令一致。

```sh
npx --yes bun@1.3.14 install --frozen-lockfile
npm run dev:bioi
npm run build:bioi
```

开发路径为 /via/。生产构建生成 dist/via，最后运行 bioi/check.mjs 校验资源路径、缓存哈希、设备索引和 BIOI 矩阵。单独复查可运行 `node bioi/check.mjs`。使用 `npm run preview -- --base /via/ --outDir dist/via` 预览。

## 同步上游

main 只跟踪上游，bioi 保存定制。新克隆的仓库先执行一次 `git remote add upstream https://github.com/the-via/app.git`。在工作区干净时同步并验证。

```sh
git fetch upstream main
git switch main
git merge --ff-only upstream/main
git switch bioi
git merge main
npx --yes bun@1.3.14 install --frozen-lockfile
npm run build:bioi
```

主题变量在 theme.css，对应固件仓库 web/src/css/custom.css。Header.tsx 使用 web/static/img/bioi-logo.svg 和 web/static/fonts/agency-fb-bold.ttf 的本地副本。导航栏和设置页共用同一明暗模式。启动时固定使用 BIOI 键帽和 2D 渲染，忽略早期版本保存的主题和渲染模式。两个站点分别保存明暗偏好。

合并上游后检查 src/index.tsx 的样式和路由、src/utils 下的主题注册与定义加载、manifest 的相对图标路径，以及导航、授权按钮、加载动画、子菜单和 2D/3D 键盘背景的主题接入点。检查上游是否新增路由、协议版本或定义字段。

## 更新键盘

keyboards 是 qmk-ble-firmware/via/keyboards/bioi 的 JSON 快照。按原目录结构同步新增和变更文件，删除前核对固件是否仍需支持旧型号。无需把固件仓库上传至 Vercel。

definitions.mjs 使用锁定的 via-keyboards 源数据及官方 @the-via/reader 转换器。先加载上游，再按协议版本和 USB VID/PID 覆盖。Windows 下直接扫描相对路径，避免上游 glob 产生空索引。public/definitions 是构建时重建的临时目录。

G60 Bluefruit、DuoChord 分别使用全布局版本。精简版与同系列全布局版共用 ID，可在 VIA 设计页手动导入。Morgan65 和 S65 保留 v2，同时从 lighting 生成 v3 对应的菜单和键码。发布前用真机检查布局选项、改键和灯效。

## 发布

将 bioi 分支作为独立 Vercel 项目的生产分支，使用 Node.js 24 和根目录 vercel.json。先验证该项目的稳定生产域名能打开 /via、/via/settings 和 /via/definitions/supported_kbs.json。

在持有 bioi.io 的主站项目增加以下两条外部 rewrite，保留主站其他路由。将 VIA_HOST 换成已经验证且归自己控制的稳定生产域名。不要把 bioi.io 整个域名转给 VIA 项目。

```json
[
  {"source": "/via", "destination": "https://VIA_HOST/via"},
  {"source": "/via/:path*", "destination": "https://VIA_HOST/via/:path*"}
]
```

主站上线后复查根路径、/via、/via/test、/via/settings 和定义 JSON。回滚时移除主站这两条规则，或将 VIA 项目回滚至之前的生产部署。
