# Dr.liumusu 的笔记

这里是我的个人站点。Hugo 搭的，PaperMod 主题。

线上地址 https://liumusuOuO.github.io/

主要放 ctf 和网络安全的学习记录。也放一些别的 想到什么放什么。

## 现在有什么

第一篇是 gnp.1 的 writeup。一张 2.4MB 的 png 里套了六层 从尾部 zip 一路挖到 flag。

后面慢慢补。取证方向的笔记优先 其余看心情。

## 关于公开

不全部开源。

只放愿意分享的那部分。比赛完整推理日志和私人记录留在本地 不上来。

## 本地跑起来

需要 Hugo extended 0.168.0 以上。

```powershell
cd F:\blog\site
hugo server -D
```

打开 http://localhost:1313 就能看。改完文章刷新即生效。

## 发新文章

写进 `content/posts/<名字>/index.md`。开头带上：

```markdown
---
title: "标题"
date: 2026-12-28
tags: ["CTF", "Misc"]
summary: "一句话说清这篇讲什么"
---
```

配图放同一目录 正文里直接写文件名。

然后三条：

```powershell
git add .
git commit -m "post: 标题"
git push
```

push 之后 GitHub Actions 自动构建 一两分钟上线。不用手动跑 hugo。

首次部署用的脚本在 `F:\blog\deploy.ps1` 不在本仓库里。需要做一份干净版的话后面补上来。

## 目录

```
content/posts/      文章和配图
themes/PaperMod/    主题
.github/workflows/  自动部署
hugo.toml           站点配置
```

## 还在弄

想做一个独立的小页面。

一只特蕾西娅 头会跟着鼠标转 点一下会有反应。纯前端 不依赖模型 挂在 pages 的某个路径下。

做好了放链接在这里。

---

用了 PaperMod 主题。Hugo 很好用。
