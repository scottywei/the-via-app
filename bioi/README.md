# BIOI VIA

在本地用 Node.js 24 从仓库根目录运行以下命令。Bun 版本和锁文件与 Vercel 安装命令一致。

```sh
npx --yes bun@1.3.14 install --frozen-lockfile
npm run dev:bioi
npm run build:bioi
```

开发路径为 /via/。生产构建生成 dist/via，最后运行 bioi/check.mjs 校验资源路径、缓存哈希、设备索引和 BIOI 矩阵。单独复查可运行 `node bioi/check.mjs`。使用 `npm run preview -- --base /via/ --outDir dist/via` 预览。

## 日常开发与同步上游

日常开发使用 `bioi-develop`，生产发布使用 `bioi`。保留 `main` 跟踪上游。新克隆的仓库先执行一次 `git remote add upstream https://github.com/the-via/app.git`。在工作区干净时同步并验证。

```sh
git fetch upstream main
git switch main
git merge --ff-only upstream/main
git switch bioi-develop
git pull --ff-only origin bioi-develop
git merge main
npx --yes bun@1.3.14 install --frozen-lockfile
npm run build:bioi
git push origin bioi-develop
```

主题变量在 theme.css，对应固件仓库 web/src/css/custom.css。Header.tsx 使用 web/static/img/bioi-logo.svg 和 web/static/fonts/agency-fb-bold.ttf 的本地副本。导航栏和设置页共用同一明暗模式。启动时固定使用 BIOI 键帽和 2D 渲染，忽略早期版本保存的主题和渲染模式。两个站点分别保存明暗偏好。

合并上游后检查 src/index.tsx 的样式和路由、src/utils 下的主题注册与定义加载、manifest 的相对图标路径，以及导航、授权按钮、加载动画、子菜单和 2D/3D 键盘背景的主题接入点。检查上游是否新增路由、协议版本或定义字段。

## 更新键盘

keyboards 是 qmk-ble-firmware/via/keyboards/bioi 的 JSON 快照。按原目录结构同步新增和变更文件，删除前核对固件是否仍需支持旧型号。无需把固件仓库上传至 Vercel。

definitions.mjs 使用锁定的 via-keyboards 源数据及官方 @the-via/reader 转换器。先加载上游，再按协议版本和 USB VID/PID 覆盖。Windows 下直接扫描相对路径，避免上游 glob 产生空索引。public/definitions 是构建时重建的临时目录。

G60 Bluefruit、DuoChord 分别使用全布局版本。精简版与同系列全布局版共用 ID，可在 VIA 设计页手动导入。Morgan65 和 S65 保留 v2，同时从 lighting 生成 v3 对应的菜单和键码。发布前用真机检查布局选项、改键和灯效。

G60 的两份全布局定义还会生成关闭灯光查询的 v2 版本。旧 DuoChord 与 Bluefruit 共用 PID `0x6080`，自动加载 4 个共用键码。修正后的 DuoChord 使用 `0x8080`，v2 和 v3 均提供 11 个键码。

## 发布

生产站 https://bioi.io/via 由独立 Vercel 项目 bioi-via 提供，稳定域名为 https://bioi-via.vercel.app 。项目已关联 GitHub 仓库 `scottywei/the-via-app`，Production Branch 为 `bioi`：将变更合入并推送到 `origin/bioi` 即自动触发生产构建与上线；推送 `bioi-develop` 会生成 Preview 预览部署；Ignore Command 会自动跳过 `main` 及不含 `vercel.json` 的分支。云端构建使用项目默认的 Node.js 26，本地验证使用 Node.js 24。

```sh
git switch bioi
git merge --ff-only bioi-develop
git push origin bioi
```

如需临时通过 CLI 手动发布，可在仓库根目录先关联项目再执行生产部署（会上传本地工作区，排除 .vercelignore 中列出的内容）：

```sh
git status -sb
npx vercel link --yes --scope scott-wei-s-projects --project bioi-via
npx vercel deploy --prod --scope scott-wei-s-projects
```

主站 bioi.io 的 Vercel 项目路由已配置以下两条外部重写。常规更新只需部署 bioi-via，无需重新发布主站或变更 DNS。可用 `npx vercel routes list --production --expand -p bioi.io` 核对线上规则。

| 名称 | 匹配方式 | 来源 | 目标 |
| --- | --- | --- | --- |
| BIOI VIA entry | 精确 | `/via` | `https://bioi-via.vercel.app/via` |
| BIOI VIA pages and assets | 正则 | `^/via/(.*)$` | `https://bioi-via.vercel.app/via/$1` |

保留正则捕获和 $1 替换。在项目级路由中使用 /via/:path* 作为目标会导致资源返回 404。发布后复查主站根路径、/via、/via/、/via/test、/via/settings 和 /via/definitions/supported_kbs.json。应用回滚只需恢复 bioi-via 之前的生产部署。
