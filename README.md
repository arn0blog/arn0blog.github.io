# arn0.org

Arn0 的个人主页，通过 GitHub Pages 发布，自定义域名为 [arn0.org](https://arn0.org)。

纯静态、零构建、无第三方运行时依赖。首页是一台与 blog.arn0.org 同源的 RhineLab「ANALYSIS OS」档案终端：在可交互的三维档案阵列中抽取档案，按 `ACCESS FILE` 跳转到 [blog.arn0.org](https://blog.arn0.org) 的精选文章。

## 结构

| 路径 | 说明 |
| --- | --- |
| `index.html` | 首页：档案终端、精选文章索引、操作员档案 |
| `404.html` | 自定义 404 页面 |
| `assets/style.css` | 全站样式（取自 MIT 许可的 RhineLab Hugo 主题：main/hero/archive/modals/responsive） |
| `assets/hero.js` | 档案阵列渲染与手势（适配自 RhineLab 主题 `hero.js`，MIT） |
| `assets/home.js` | 档案数据、开场序列、检索与偏好设置 |
| `assets/rhine-lab-card*.svg` | 卡片贴图（RhineLab 主题，MIT；署名改为 ARN0, LLC.） |
| `assets/LICENSE-rhinlab-theme.txt` | RhineLab Hugo 主题 MIT 许可 |
| `favicon.ico` | 站点图标 |
| `CNAME` | GitHub Pages 自定义域名 |
| `robots.txt` | 爬虫规则 |
| `.htmlvalidate.json` | HTML 校验配置 |
| `.github/workflows/ci.yml` | CI：HTML 校验 + 外链检查 |

## 交互

- `←` `→` 切换分类，`↑` `↓` 前后翻阅档案，`Enter` 读取当前档案，`/` 打开档案检索。
- 移动端：左右滑动切换分类，点按箭头或档案卡片翻阅与抽取，`ACCESS FILE` 跳转阅读。
- 右上角 `SYSTEM` 可切换暗色终端、减少动态效果与纸面颗粒，并重播开场序列；偏好保存在本机。

## 本地预览

```sh
python -m http.server 8000
# 打开 http://localhost:8000/
```

## 发布

推送 `master` 分支后由 GitHub Pages 自动发布仓库根目录内容。CI 只做校验，不产出构建物。

## 校验

本地运行 HTML 校验：

```sh
npx --yes html-validate@9 "*.html"
```

外链检查由 CI 中的 [lychee](https://lychee.cli.rs/) 完成；`twitter.com` / `x.com` 对爬虫返回 403，已在检查中排除。