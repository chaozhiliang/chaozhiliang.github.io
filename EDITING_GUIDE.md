# 本地网站编辑指南

这是一个静态网站。HTML 决定页面结构，CSS 决定外观，JavaScript 处理导航、语言切换和部分内容，`assets/` 存放数据与媒体。

## 文件结构

```text
个人网站/
├─ index.html                    首页
├─ engineering.html             工程作品集
├─ research.html                科研项目
├─ publications.html            论文与专利
├─ commercialisation.html       技术商业化
├─ education.html               教育与教学
├─ project-*.html               四个项目详情页
├─ assets/
│  ├─ site.css                   全站样式，包括手机布局
│  ├─ site.js                    导航、语言按钮、首页主视觉
│  ├─ content.json               部分页和项目的文字数据
│  ├─ content-local.js           content.json 的本地预览副本
│  ├─ content.js                 用 content.json 生成列表页
│  ├─ project.js                 项目页文字和图片／视频选项卡
│  └─ *.jpg / *.png / *.mp4      网站媒体
├─ admin/                        可选的在线内容编辑器
├─ tests/                        简单检查脚本
├─ MEDIA.md                      已使用媒体的线上地址
└─ sync-content.ps1              更新本地预览副本
```

## 改哪里

| 想改的内容 | 主要文件 |
| --- | --- |
| 首页新闻 | `index.html` 中的 `Last news` |
| 首页大标题、简介、背景视频 | `assets/site.js` |
| 工程、科研、商业化、教育页面的文字与项目卡片 | `assets/content.json` |
| 项目详情页的标题、介绍 | `assets/content.json` 中 `projects` 对应的 `id` |
| 项目详情页的状态、数字、论文／专利链接、图片／视频选项卡 | 对应的 `project-*.html` |
| 论文与专利清单 | `publications.html` |
| 所有页面的排版、字号、颜色、手机尺寸 | `assets/site.css` |
| 左侧导航、社交链接、语言按钮 | `assets/site.js` |

`engineering.html`、`research.html`、`commercialisation.html` 和 `education.html` 打开后会由 `assets/content.js` 根据 `content.json` 重新生成主要内容。因此，改这些 HTML 中的占位文字不会改变最终显示。项目详情页的标题和介绍也会被 `assets/project.js` 用 `content.json` 中的内容更新。`content.json` 中的 `pages.index`、`pages.publications` 和 `pages.contact` 目前不控制对应的公开页面。

## 手动修改文字

1. 用 VS Code 打开这个文件夹，编辑 `assets/content.json`。英文是对象的普通字段，中文在同一对象的 `zh` 字段中。
2. 保存后，在项目文件夹的 PowerShell 中运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\sync-content.ps1
   ```

   这会检查 JSON，并更新供双击 HTML 本地预览使用的 `assets/content-local.js`。不要单独编辑这个副本。
3. 双击对应的 HTML 页面检查效果。项目详情页、论文页和首页中直接写在 HTML 的文字，可在对应 HTML 文件中修改；注意首页大标题和简介由 `site.js` 设置。

## 修改图片和视频

网页使用 `assets/文件名`，例如 `src="assets/motor-disassembly-cell.jpg"`。你把素材上传到 GitHub 的 `assets` 后，先同步本地仓库，再改页面；这样本地预览和线上网页会使用同名文件。已接入的 motor 项目只需保持现有三个文件名。

## 发布顺序

1. 如果刚在 GitHub 上传了素材，先在本地项目文件夹执行 `git pull --ff-only origin main`。
2. 修改文字或排版，检查本地页面。
3. 提交并推送改动；GitHub Pages 随后更新。未改动的媒体不需要重新上传。

如果 `git pull --ff-only` 报错，先保留文件原样并检查差异；它不会强行覆盖本地改动。
