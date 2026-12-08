# 地名花字（试验版）

> 这是试验分支 `pian-next`，**不属于参赛作品「出片搭子」的提交版本**。参赛版本是 main 分支的提交 [`9d59527`](https://github.com/bianzigege/chupian-dazi/commit/9d59527)，评审期间不改动；这个功能计划在评审结束后再考虑并入。

在线试用：https://bianzithai.pages.dev/pian-next （手机浏览器打开，免登录）

给旅行照片压上地名花字。阿里云百炼 `qwen3-vl-plus` 先看照片：主体在哪、哪一侧更空、取一个照片里的强调色，再起两句贴合画面的英文短句。排版和出图都在手机上用 canvas 完成；只有缩小的副本会发给百炼，用完就丢，不保存。

## 四种样式

| 样式 | 说明 |
|---|---|
| 环绕大字（默认） | 粗窄大字绕着主体排成 U 形：一侧往下、沿底边、另一侧往上。短地名贴着开阔的一侧往上爬，把主体让出来 |
| 弧形大字 | 地名沿一条弧线压在画面上方或下方，下面一行泰文地名和日期 |
| 小标签 | 角落三行小字：英文地名、泰文地名、城市和日期 |
| 票根角标 | 米色小票根，带泰国国旗色条、地名、日期和「BKK」 |

大字可以选地名、`BANGKOK`，或者 AI 起的短句；也可以自己输入英文地名。白字还是深色字由页面按照片像素亮度判断。

## 文件

```
pian-next.html                试验页面（原生 HTML/JS + canvas），路径 /pian-next
functions/api/next/stamp.js   POST /api/next/stamp：百炼看图，返回主体位置、空位、强调色和两句短句
```

接口复用 main 分支里的 `functions/_lib/bailian.js`（百炼调用、按 IP 限流，共用「看构图」的额度）和 `functions/_lib/pian.js`，这两个文件在本分支没有改动。

## 字体

「环绕大字」优先用手机自带的粗窄字体（`@font-face` 的 `local()`：Helvetica Neue Condensed Black、Futura Condensed ExtraBold、Avenir Next Condensed Heavy、Impact 等，iPhone、Mac、Windows 一般都有），不下载字体文件。没有这类字体的手机（多数安卓）会退回成压窄并加描边的 Mitr 圆体字。

## 已知不足

- 只用飞猪景点图测过，还没有用人像照片和真机测试，「字不挡脸」还没验证。
- 安卓手机的退回字体冲击力弱一些（见下方示例最后一张）。
- 字会压在建筑底座和墙面上；参考的杂志封面排版也是这样，但不一定每张照片都合适。

## 示例

示例输入是飞猪的景点图片，不是游客实拍；版面位置和短句由百炼实时返回。

| 郑王庙 | 水门寺（主体在右，字从左侧走） |
|---|---|
| ![](screenshots/next/arun-sweep.jpg) | ![](screenshots/next/paknam-sweep.jpg) |

| 大皇宫（竖图） | 安卓退回字体 |
|---|---|
| ![](screenshots/next/palace-sweep-portrait.jpg) | ![](screenshots/next/arun-sweep-android.jpg) |
