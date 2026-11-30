# API 中转站（本地测试版）

**11-29 起正式运行的那份在 Windows 算力机上**（desktop-ahpct75，`D:\keyly-api\`，SYSTEM 开机任务 `keyly-api`，只监听它自己的 127.0.0.1:3300，没接 Cloudflare 隧道、外网访问不到）。启动、停止、升级、回退见那边的 `D:\keyly-api\README.txt`（副本在 `dist-win/README.txt`）。和同机的线上 Keyly（D:\keyly，端口 3210）互不相干。

- **iMac 这份已停用**：数据库和 `secrets.env` 已于 11-29 原样拷到 Windows。之后别再 `./start.sh`，否则两份数据会分叉；本地 `data/` 只当备份。
- **iMac 怎么访问**：直接打开 http://127.0.0.1:3300（下面的 launchd 任务常驻转发到 Windows）。
- **MacBook 怎么访问**：MacBook 的 127.0.0.1:3300 → iMac 的 3300 → Windows 的 3300，靠 iMac 上两个常驻的 launchd 任务（11-30 起，替代原来手开的两条 ssh）：
  - `com.keyly-api.tunnel-win`：`ssh -N -L 127.0.0.1:3300:127.0.0.1:3300 Administrator@100.109.83.35`
  - `com.keyly-api.tunnel-mbp`：`ssh -N -R 127.0.0.1:3300:127.0.0.1:3300 mbp`
  - 两个都是登录后自启、`KeepAlive`：ssh 一断（含 Windows 周三断电、MacBook 合盖、断网），launchd 每 30 秒重开一次，对方回来就自动连上，不用人管。前提是 iMac 的 Tailscale 在线。
  - 文件：`~/Library/LaunchAgents/com.keyly-api.tunnel-*.plist`（副本在 `ops/`），日志 `logs-tunnel/win.log`、`mbp.log`。
  - 看状态：`launchctl list | grep keyly-api`；停：`launchctl bootout gui/$(id -u)/com.keyly-api.tunnel-win`（mbp 同理）；再启：`launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.keyly-api.tunnel-win.plist`。
- **本地预览改动**：`./start-test.sh` / `./stop-test.sh` → http://127.0.0.1:3302（数据是 `data-test/` 副本，不是正式那份）。iMac 的 3300 已经给隧道用了，别再在 iMac 上起 3300。
- **升级 Windows 那份**：先编前端（见下面「重新编译」），再 `cd src && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -ldflags "-s -w -X 'github.com/QuantumNous/new-api/common.Version=$(cat VERSION)'" -o ../dist-win/new-api.exe`，然后照 README.txt 换文件。

下面是 iMac 本地版的说明，留作参考。

- 方案：`方案.md`
- 源码仓库（公开）：https://github.com/QiuQiuNB666/keyly-api ，开源许可页里的「获取修改后的源码」指向它
- 界面：11-27 用户定了 C 版「轻编辑」（样张在 `样张v2/c-轻编辑/`），已改进 `src/` 并在 3300 上跑；改了哪些文件见 `前端改动清单.md`
- B 版（网关）只做过对比：源码 `src-b/`、程序 `bin/new-api-b`、数据 `data-b/`，用 `./start-b.sh` 起在 3301，现在已停；确认不要了可以整块删掉

## 启动 / 停止

```bash
./start.sh   # 启动，pid 写在 run.pid，日志在 logs/
./stop.sh    # 停止
```

- 地址：http://127.0.0.1:3300
- 数据库：`data/one-api.db`（SQLite）。删掉它就回到全新安装。
- 会话和加密密钥：`secrets.env`（权限 600，别外传；换了它，已登录的会话会失效，库里加密的渠道 Key 也会读不出来）。

## 管理员

- 登录页：http://127.0.0.1:3300/login
- 用户名和密码在本地文件 `admin.local.txt`（权限 600），README 里不写。

## 重新编译

官方 macOS 安装包只有 Apple 芯片版，这台 iMac 是 Intel，所以从源码编译（`src/` 是 v1.0.0-rc.51 的源码）：

```bash
cd src/web && DISABLE_ESLINT_PLUGIN=true VITE_REACT_APP_VERSION=$(cat ../VERSION) bun run build
```

```bash
cd src && go build -ldflags "-s -w -X 'github.com/QuantumNous/new-api/common.Version=$(cat VERSION)'" -o ../bin/new-api
```

前端会打包进二进制，所以改了前端也要重新编译 Go。

## 上游 Key

DeepSeek 的 Key 存在本地 `deepseek.key`（权限 600，用户在隐藏输入框里粘贴），只用来在后台建渠道，不写进日志和对话。

## 以后接 Keyly 卖兑换码

1. 管理后台 → 兑换码 → 批量生成（例如 ¥50 面额）→ 导出成文本。
2. Keyly 后台新建商品「AI API 额度 ¥50」（普通卡密发货），用现成的「导入卡密」（`keyly/src/app/admin/actions.ts` 里的 `importCards`）把码粘进去。
3. 买家在 Keyly 付款拿码，到中转站「钱包」里兑换。

自动补货（库存低时用 new-api 的管理 token 调接口生成兑换码）等卖得动再做，见 `方案.md` §4。

## 待定

品牌名（现在用占位名「Keyly API」）、用谁的名义、要不要公开卖、VPS、正式定价。
