[English](README.md) · **简体中文**

# Old School 主题能力包 (`tron.old-school`)

把经典的桌面灰阶 **Old School** 主题重新打包为 **Tron Harness** 能力包。保留原始灰色配色、1px 浮雕边框与紧凑的 2px 圆角，同时适配最新 Tron UI 与共享 Agent UI 的主题契约。

本包是纯声明式能力包（Tier 2a：`platform: "any"`，`runtime: "declarative"`），不包含原生二进制、后端进程、权限项或网络资源依赖。

![Old School 主题浅色与深色静态预览](docs/preview.png)

*静态风格预览：由主题实际变量与包内 CSS 渲染，并非完整 Tron 应用的截图。*

## 产物

| 产物 | 用途 |
| --- | --- |
| `output/tron.old-school.any-<version>.zip` | Tron 能力包（含清单、双语 README、构建信息、`tron/themes.json` 和解压后的主题文件）。从 **能力中心 → 主题** 或本地能力包导入安装后，**设置 → 外观** 会自动显示 **Old School**。 |
| `output/old-school-v3.zip` | 独立 Tron 主题包，供在 **设置 → 外观 → 导入** 中手动导入使用。 |

能力包通过 `tron/themes.json` 声明解压后的 `themes/old-school-v3/skin.json` 与 `themes/old-school-v3/assets/old-school.css`，不再在能力包内嵌套第二层主题 ZIP。安装并启用后，主题会以命名空间 ID `pack:tron.old-school:old-school-v3` 自动出现在 **设置 → 外观** 中；停用或卸载后会从外观列表移除并自动回退到默认主题。

按照 Tron 对内容修订的要求，主题 ID 已从 `old-school-v2` 改为 **`old-school-v3`**。`skin.json` 内的 `version: 3` 是主题包协议版本，不是能力包的 SemVer。

## 本次适配内容

原压缩包是较早期的 v3 适配，只覆盖旧色板、Tron 控件和少量共享聊天变量。本能力包已对齐 Tron 提交 `76fb64d7`（共享 Agent UI `1.0.0-preview.62`）：

- **Tron 外壳与控件**：补齐按钮尺寸档位、Select 配色、输入框内边距/禁用透明度、表头字重、活动标签页底色、背景图遮罩色，以及能力中心列表/卡片/详情/配置/扩展页的文字角色变量。
- **侧边栏会话状态**：补齐 31 个 `--tron-session-status-*` 公开变量，包含审批/待回答/未读配色，运行/错误/后台任务辉光，宽度、周期和方形 2px 圆角。
- **共享 Agent UI**：统一控件圆角/高度/内边距/字号、聊天历史轨（含命中宽度、预览宽度/字号/阴影）、图片缩略图、附件间距，以及 Composer 的内边距、菜单、阴影、附件圆角等尺寸与外观变量。
- **A2UI**：卡片、按钮、输入框、Select、标签页、浮层/弹窗、列表选项、徽章、气泡、Kbd 按键、开关、进度/仪表、提示、表格、Toast、图表/统计字体，以及 QuestionCard/ApprovalCard 交互卡片，统一改为 Old School 配色、方角和浮雕外观。
- **包内 CSS**：为更新的 Sheet/Popover/Tabs 挂点、能力中心卡片、共享聊天气泡与 A2UI 卡片/按钮补充浮雕和按下状态；不使用受保护的布局属性，也不引用外部资源。
- **成对配色**：浅色/深色均保留；禁用、错误、成功、警告等状态保持可辨认对比度。

最终主题共声明 **801 个变量**（浅色 308、深色 308、共享布局 185）。所有变量均在随包附带的 Tron 变量目录中，校验时没有未收录变量告警。

## 安装

### 应用主题（真正看到效果的必要步骤）

1. 从 Release 附件下载 `old-school-v3.zip`，或执行 `make build` 使用 `output/old-school-v3.zip`。
2. 打开 Tron **设置 → 外观 → 导入**，选择该 ZIP。
3. 在主题网格中选择 **Old School**，再按需要切换浅色 / 深色 / 跟随系统。

主题不会加载背景图、字体文件、JavaScript 或远程 URL。

### 作为能力包安装

1. 从 Release 附件下载 `tron.old-school.any-0.1.1.zip`，或执行 `make build`。
2. 在 Tron 中通过本地能力包导入安装，或使用仓库中已准备好的官方市场上架描述 [`market/tron.old-school.json`](market/tron.old-school.json) 发布到 tron-market。
3. 安装后，能力包会出现在 **主题** 分类（`/settings/capability-packs?category=themes`），并通过 `tron/themes.json` 将 **Old School** 直接注册到 **设置 → 外观**。

能力包 ZIP 内包含双语 README、带主题 SHA-256 的确定性 `build-info.json`、主题 ZIP 与自动生成的 `checksums.json`；不声明任何权限，适用于所有平台。

## 覆盖范围

| 范围 | 适配的公开主题界面 |
| --- | --- |
| 基础色板 | 语义表面、前景、描边、主色/强调/次要/错误/成功/警告容器、图表、选中/悬停状态、登录页表面 |
| Tron 控件 | 六类按钮及全部状态，输入框/文本域/Select，数据表格（普通/斑马纹/悬停/选中/焦点），卡片，Dialog/Sheet/Popover 挂点，标签页 |
| 数据与专用视图 | 12 组图谱配色、终端 ANSI 色板，CodeMirror 通过 `--color-*` 继承语义色 |
| 能力中心 | 能力包列表、卡片、详情/配置页与扩展标签页；有效/停用/提供方文字角色 |
| 会话列表 | 审批、待回答、运行中、错误、未读、后台任务的 Cyber-Arc / 经典边框变量；`completed-read` 保持无边框 |
| 共享聊天 | 表面/文字/描边/悬停/焦点/主色/危险/成功/中性色，Markdown、语法高亮、历史轨、图片缩略图、聊天气泡 |
| Composer | 圆角、浮雕阴影、内边距、焦点宽度/偏移、菜单外壳、建议项间距、附件/计数/移除按钮圆角 |
| A2UI | 通用控件与 A2UI 专属卡片、按钮、输入框、标签页、浮层/弹窗、列表选项、徽章、气泡、Kbd、开关、进度、提示、表格、Toast、图表图例/线宽和统计排版 |
| 交互卡片 | QuestionCard 与 ApprovalCard 的内边距、2px 边框/圆角、选中/悬停态、回答输入框与确认按钮 |
| 动效 | 主题不新增自有动画；宿主与 Tron 的动效偏好保持最高优先级 |

边界遵循 Tron 主题契约：外部 webview、媒体/PDF 像素内容、系统窗口与 Canvas 内部节点不在主题覆盖范围；不覆盖业务组件的布局属性。主题仅使用公开变量以及 `data-slot` / `data-theme-part` / A2UI 挂点。

## 目录结构

```text
eliteforge-capability-old-school/
├── manifest.json                 # tron.old-school 能力包清单（themes / any / declarative）
├── docs/preview.png              # 由主题变量渲染的静态风格预览
├── market/tron.old-school.json   # 可直接提交的官方 tron-market 描述
├── themes/old-school-v3/
│   ├── skin.json                 # 主题源：成对配色 + 布局变量（协议 v3）
│   └── assets/old-school.css     # 限定在主题作用域内的浮雕 / 按下状态 CSS
├── tools/tron-theme-spec/        # 随包附带的主题校验/打包脚本与变量目录
├── scripts/
│   ├── build.mjs                 # 能力包清单与主题校验、产物构建
│   ├── archive.mjs               # 确定性 ZIP32 + SHA-256 校验和
│   ├── verify_archive.py         # 产物完整性校验
│   └── project.mjs               # Makefile 统一入口
├── .github/workflows/build.yml   # CI 检查与 tag 触发的 Release 产物
├── Makefile
├── LICENSE
├── README.md
└── README.zh-CN.md
```

## 构建与校验

环境要求：Node.js >= 22、Python >= 3.9；不需要 npm 或 Cargo 依赖。

```sh
make doctor   # 检查 Node/Python 版本与必要文件
make lint     # 校验能力包清单与主题源（使用随包附带的 Tron 主题校验器）
make test     # 校验 + 在临时目录构建 + 验证校验和/主题 ZIP/嵌入一致性
make build    # 在 output/ 生成两个交付物
make clean    # 清空 output/
```

`make build` 后 `output/` 中包含：

```text
output/tron.old-school.any-0.1.1.zip
output/old-school-v3.zip
```

准备提交 tron-market 时，可在 GitHub 仓库与首个 Release 创建后，把 `market/tron.old-school.json` 复制到 `tron-market/packs/tron.old-school.json`。其中的 `assetNamePrefix` 只匹配能力包归档，独立的主题 ZIP 同时保留为 Release 附件。

## 修改主题

1. 修改 [`themes/old-school-v3/skin.json`](themes/old-school-v3/skin.json) 和/或 [`themes/old-school-v3/assets/old-school.css`](themes/old-school-v3/assets/old-school.css)。
2. 执行 `make lint` 与 `make test`，全部通过后再重新构建。
3. 若发布已上线主题的内容修订，Tron 要求换用新主题 ID（例如 `old-school-v4`）：同步修改主题目录、主题 ZIP 路径、`scripts/build.mjs` 中的 `THEME_ID`、`scripts/verify_archive.py` 中的常量以及能力包资源列表。
4. 发布新的能力包版本时提升 `manifest.json` 的 `version`，保持能力包 ID `tron.old-school` 不变。

## 验证边界

本次已完成 `make lint` 与 `make test` 的静态验证：随包附带的主题校验器检查协议 v3 字段、成对配色、变量语法与 CSS 限制；产物校验器检查 ZIP 条目、校验和、主题嵌入与 build-info 一致性。关键前景/背景及状态配对已用最终色板计算对比度。

此外，生成的能力包已通过真实 Framework 能力包安装器验证（使用 Tron checkout 锁定版本的 `CapabilityPackManager` 与 `InstallPolicy::Development`）；生成的主题 ZIP 也已在隔离的临时皮肤目录中，由 Tron 真实的 `FileSkinStore` 完成安装、列出、激活、读取 `assets/old-school.css` 与卸载。两项验证都只使用临时状态。

制作过程中没有在真实 Tron 窗口中导入并目视验收，预览图也是由主题变量与包内 CSS 渲染的静态示意图，而非完整应用截图。仍建议在目标 Tron 版本上，对浅深两套模式的按钮状态、输入框、数据行、弹层、聊天/Markdown、Composer、QuestionCard/图表、能力中心页面与会话状态做浏览器级验收。

## License

<p>
  <a href="LICENSE">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/mitna/logo-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="assets/mitna/logo-light.svg">
      <img alt="MITNA-1.0: MIT + NO ANTHROPIC License" src="assets/mitna/logo-dark.svg" height="40">
    </picture>
  </a>
  <br>
  <a href="LICENSE"><img alt="MITNA-1.0: NO ANTHROPIC" src="assets/mitna/badge.svg"></a>
</p>

[MIT + NO ANTHROPIC License (MITNA-1.0)](LICENSE) (`LicenseRef-MITNA-1.0`)

随包附带的 Tron 主题工具与用户提供的 Old School 主题源，仍适用其各自原始许可与声明。
