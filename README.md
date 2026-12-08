# 青云防线 / 师庆耀个人网站

这是一个纯前端静态网站，包含四个页面：

- `index.html`：个人主页
- `about.html`：个人介绍、诗稿、衡水与学习方向
- `projects.html`：英语单词塔防作品《青云防线》
- `contact.html`：联系我

## 本地预览

不需要服务器，直接双击根目录的 `index.html`，或把整个 `personal-site` 文件夹放到浏览器里打开。游戏使用 Canvas、Web Audio 和 localStorage，均不需要后端。

## 手机查看 / GitHub Pages

`localhost:8080` 只能在本机访问，手机打开会指向手机自己，因此手机看不到电脑上的本地服务。最稳妥的方式是部署到 GitHub Pages：

1. 在 GitHub 新建一个公开仓库。
2. 上传本文件夹根目录的四个 HTML、`assets` 文件夹和这个 `README.md`。
3. 打开仓库的 **Settings → Pages**。
4. Source 选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`，保存。
5. 等 GitHub 生成 `https://你的用户名.github.io/仓库名/`，在手机上打开。

不要把 `work`、`.codex`、API Key 或其他本地工具一起上传。

正确上传后的目录应该长这样：

```text
仓库根目录/
  index.html
  about.html
  projects.html
  contact.html
  README.md
  assets/
    style.css
    game.css
    main.js
    game.js
    words.js
    avatar.jpg
    poems/
    hometown/
```

如果线上页面变成没有样式的纯文本、照片只显示“师庆耀的照片”这类文字，通常不是 GitHub Pages 坏了，而是 `assets` 没有传到仓库根目录。可以直接在浏览器打开下面的地址确认：

`https://你的用户名.github.io/assets/style.css`

如果这个地址是 404，请在仓库里用 **Add file → Upload files** 把 `assets` 文件夹连同四个 HTML 一起上传。不要只上传 HTML，也不要把 `assets` 放在 `personal-site/assets` 这样多套一层。

## 存档说明

游戏存档保存在当前浏览器的 localStorage 中，不会自动同步到另一台设备。电脑和手机各自有独立的最高击杀、收容所和存档位。

## 公开展示前的隐私检查

当前页面包含姓名、班级、学号和联系邮箱，这是按作者本人要求保留的内容。如果网站要公开传播，建议先把学号和邮箱替换成占位内容或隐藏，避免不必要的骚扰。

游戏没有后端，不调用 DeepSeek API，也没有密钥；背景音乐由 Web Audio 实时合成，无语音播报。
