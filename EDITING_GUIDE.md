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
├─ project-ev-battery.html       电动汽车电池模组拆解
├─ project-pm-motor.html         永磁电机拆解
├─ project-welding.html          硅钢片焊接与收卷产线
├─ project-construction.html     建筑机器人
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
├─ prepare-project-media.ps1     按视频比例处理项目图片和视频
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

## 四个项目分别在哪里

所有项目都在 `assets/content.json` 的 `projects` 数组中。用 `id` 找到对应项目；这个记录的 `title` 和 `text` 同时用于项目列表卡片和项目详情页。中文写在同一记录的 `zh.title` 和 `zh.text` 中。

目前列表卡片与详情页共用同一段 `text`。如果你希望列表显示短摘要、详情页显示较长介绍，需要先把这两个字段拆开。

| 项目 | `id` | 详情页 HTML | 所属列表 | 当前素材 |
| --- | --- | --- | --- | --- |
| EV battery disassembly（电池模组拆解） | `ev-battery` | [project-ev-battery.html](project-ev-battery.html) | Research | 3D 图、工作站照片、视频 |
| Permanent-magnet motor disassembly | `pm-motor` | [project-pm-motor.html](project-pm-motor.html) | Research | 3D 图、工作站照片、视频 |
| Automated welding and recoiling line | `welding` | [project-welding.html](project-welding.html) | Engineering Portfolio | 3D 图、产线照片、视频 |
| Construction robotics | `construction` | [project-construction.html](project-construction.html) | Engineering Portfolio | 目前没有展示素材 |

新项目使用统一模板 `project-template.html?project=项目ID`。复制 [`assets/project-record-template.json`](assets/project-record-template.json) 中的对象，粘贴到 `assets/content.json` 的 `projects` 数组并替换文字和素材文件名即可，不需要新建 HTML 或 JS。列表卡片和详情页会自动生成；详情页固定有三个标签：`3D model`、`Project overview`、`In operation`。

项目页面的内容分两处：

```text
assets/content.json → 项目标题、介绍、状态、媒体，以及列表卡片文字
project-*.html      → 现有旧项目的专用布局
project-template.html → 新项目统一的单框标签模板
assets/site.css    → 四个项目共用的排版样式
```

### 例子：修改电池模组拆解项目

1. 在 `assets/content.json` 中搜索 `"id": "ev-battery"`，编辑同一项目对象里的 `title`、`text`、`zh.title` 和 `zh.text`。这也会改变 Research 页面中的该项目卡片。
2. 运行 `powershell -ExecutionPolicy Bypass -File .\sync-content.ps1`，让本地预览使用新的文字。
3. 打开 `project-ev-battery.html`：`case-period` 是项目阶段和时间；`case-showcase` 中有 3D 图、照片、视频三个选项卡；`case-results` 是 TRL、时间缩短和回收期；`case-reference` 是论文与专利。
4. 如果只想调整这些内容的大小或间距，编辑 `assets/site.css` 中以 `.case-` 开头的规则。这个样式会影响其他项目页，改完后也打开它们检查。

另外三个项目按表格中的 `id` 和 HTML 文件操作。`project-construction.html` 目前只有文字与结果数字；要加入图片或视频，需要在这个 HTML 页面增加素材区。

项目 HTML 中的部分标签有 `data-en`、`data-zh` 两种文字。修改这类标签时，两种属性都要更新；只改标签中间的文字，页面加载后仍可能显示旧内容。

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

### 重复使用的素材处理命令

`prepare-project-media.ps1` 接收一段视频、一张 3D/CAD 图片和一张实景图片。它以视频的横竖比例确定输出画面；图片完整放入画面，空余位置使用原图的模糊背景，不拉伸设备。视频压缩到适合 GitHub 网页上传的大小，保持原播放时长。默认输出到桌面 `1` 文件夹。

```powershell
powershell -ExecutionPolicy Bypass -File .\prepare-project-media.ps1 `
  -ProjectSlug battery-disassembly `
  -VideoFile "D:\input\operation.mp4" `
  -ModelImage "D:\input\cad.png" `
  -OverviewImage "D:\input\overview.jpg"
```

上例会产生 `battery-disassembly-cad.png`、`battery-disassembly-overview.jpg`、`battery-disassembly-operation.mp4`。脚本需要 FFmpeg 和 FFprobe；如果没有自动找到，可用 `-FfmpegDirectory "C:\path\to\ffmpeg\bin"` 指定。默认不会覆盖同名成品；明确要替换时才加 `-Overwrite`。

云端文件夹的共享链接需要先下载或通过连接的云盘读取到本地，脚本再处理这些文件。脚本只负责处理和命名，不会上传文件或修改网页。上传前还需要在对应的 `project-*.html` 中预接这三个文件名；我可以在每次处理素材时一起完成，因此你上传后页面就会自动显示。

## 发布顺序

1. 如果刚在 GitHub 上传了素材，先在本地项目文件夹执行 `git pull --ff-only origin main`。
2. 修改文字或排版，检查本地页面。
3. 提交并推送改动；GitHub Pages 随后更新。未改动的媒体不需要重新上传。

如果 `git pull --ff-only` 报错，先保留文件原样并检查差异；它不会强行覆盖本地改动。
