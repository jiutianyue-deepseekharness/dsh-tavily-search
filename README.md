# Tavily 搜索

用 Tavily 搜索 API 为 DSH 的 `web_search` 提供搜索结果，并附带一个可在 Web GUI 中打开的密钥管理页面。

## 安装

### 从 GitHub 安装

在 DSH Web GUI 打开 **插件（Plugins）→ 添加插件（Add plugin）**，粘贴仓库地址：

```
https://github.com/jiutianyue-deepseekharness/dsh-tavily-search
```

也可以填包名或本地目录路径。装好后在插件页确认「Tavily 搜索」这一行是启用状态。

### 装完先填自己的 key

本插件**不附带任何密钥**，装完必须填入你自己的 Tavily API 密钥，否则每次 `web_search` 都会返回一条「到配置页添加密钥」的错误：

**插件（Plugins）→ Tavily 搜索 → 「配置 Tavily 搜索」→ 填 key → 添加**

密钥在 <https://app.tavily.com> 的 API Keys 页面获取。填好后点「测试搜索」可以确认 key 可用、网络通畅（每测一次计费一次）。

## 页面位置

**插件（Plugins）→ 已安装插件（Installed plugins）→ Tavily 搜索 → 「配置 Tavily 搜索」**。

页面可以：

- 添加多个 Tavily API 密钥（可写备注）；
- 查看每个密钥的掩码、添加时间；
- 打开页面时自动查询额度，也可单独或全部重新查询（调用 Tavily 的 `/usage`）；
- 删除密钥（先点「删除」，再点「确认删除」）。

页面只显示掩码，完整密钥保留在 Host 上，仅用于请求 Tavily。

## 密钥存储与轮换

- 每个密钥是 DSH 凭据库中的一条 `grant` 记录，作用域 `tavily-search`，保存在 `$DSH_HOME/.credentials.yaml`；不会写入 `cordis.patch.yml` 或任何配置文件。
- 没有存储任何密钥时，回退使用环境变量 `TAVILY_API_KEY`（页面会把它标记为「环境变量」，且不能删除）；已保存密钥时该变量不生效，页面会提示这一点。
- 搜索按添加顺序轮换使用密钥；遇到 401/403/429/432/433 或 5xx 时自动换下一个密钥重试（单次搜索最多尝试 3 个密钥）。
- 搜索请求：`POST https://api.tavily.com/search`，`search_depth=basic`，返回的 `results[]` 映射为 `web_search` 的来源（标题、摘要、发布时间）。

## 搜索提供方的选择

本 bundle 的补丁把 `web` 行的配置写为：

```yaml
- id: web
  name: '@deepseek-ai/dsh-web'
  config:
    fetchProvider: http
    searchProvider: tavily
```

因此只要本 bundle 处于启用状态，搜索就走 Tavily。想换回 DeepSeek 搜索或其它提供方：打开 **插件 → 内置插件配置 → 网页搜索与获取**（Web search and fetch），在「网页搜索提供方」菜单中选择并保存；用户 patch 层的写入优先于本 bundle 的补丁。关闭本 bundle 的整层会连同这条固定值一起移除；只关掉其中的行会留下指向缺失提供方的固定值，此时搜索会报 `WEB_PROVIDER_CONFIGURED_MISSING`。

## 管理接口

页面通过同源的 `/tavily-search/admin` 路由读写密钥与额度：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/tavily-search/admin/state` | 重新读取存储并返回密钥列表（掩码）、提供方与环境变量状态 |
| POST | `/tavily-search/admin/keys` | 添加密钥 `{ label, key }`，返回新密钥 id |
| POST | `/tavily-search/admin/keys/delete` | 删除密钥 `{ id }` |
| POST | `/tavily-search/admin/quota` | 查询额度 `{ id? }`，省略 id 查全部 |
| POST | `/tavily-search/admin/test` | 用指定密钥跑一次真实搜索 `{ id?, query? }`，返回耗时、条数与前三条来源 |

该路由只回环地址、只接受同源写请求，且从不返回完整密钥。

页面上的「测试搜索」用当前启用的密钥真实执行一次 Tavily 搜索（一次计费），用来确认密钥可用、网络通畅；结果会注明是否正在使用该密钥、耗时、结果条数与前三条来源。测试失败不会触发密钥轮换，也不推进「当前使用」的位置。

## 已知限制

- 额度来自 Tavily 的账户套餐：同一账户下的多个密钥显示相同的剩余额度。
- Tavily 的 `/usage` 是聚合数据，有分钟级以上的延迟：刚做完的搜索不会立刻反映到额度数字上，页面上看到的用量可能滞后。
- 页面需要由本机 Web 服务加载；通过其它方式打开的静态副本无法访问管理接口。
- 没有密钥时该提供方仍声明可用（否则模型拿不到可解释的错误），因此 `web_search` 会被提供给模型，但每次调用会返回一条指出「到哪个页面添加密钥」的错误。
- 关闭插件行后 `web_search` 会因为固定提供方缺失而失败，需先改选提供方。
- 本插件不改变 `web_fetch`，抓取仍由 `http` 提供方负责。

## 维护

源码就在本目录（profile 以 `link:` 引用它）：

- `index.js` — Host 半：搜索提供方、凭据库密钥池、`/tavily-search/admin` 路由；
- `client.js` — 浏览器半：Plugins 页面里的密钥与额度页；
- `cordis.patch.yml` — bundle 补丁（固定 `searchProvider`、插入插件行）；
- `scripts/verify-test-endpoint.mjs` — 不启动界面、直接验证 `/state` 与 `/test` 的自检脚本；
- `locale/*.json` — 插件卡片标题与说明；
- `icon.svg` — 插件图标。

改完文件后，在「插件」页关闭再打开本插件行（或重启 DSH）即可加载新代码；浏览器半由客户端模块图热更新。
