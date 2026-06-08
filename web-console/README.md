# 小红书管理台

这是一个本地运行的小红书管理台，前端使用 React + Vite，后端使用 FastAPI，并通过 `apps/xiaohongshu-skills/scripts/cli.py` 调用小红书自动化能力。

## 功能概览

- 管理台账号登录
- 检查和打开小红书登录流程
- 按关键词搜索笔记
- 查看笔记基础数据和封面
- 查询笔记详情
- 点赞、收藏、评论
- 图文发布表单填充与发布确认

## 目录说明

```text
web-console/
  apps/
    api/                 FastAPI 后端
    web/                 React + Vite 前端
    xiaohongshu-skills/  技能与自动化脚本
  docs/
    RUNNING.md           前后端运行文档
    USAGE.md             页面功能与使用文档
```

## 快速开始

```powershell
cd web-console
pnpm install
py -3.12 -m pip install -r apps\api\requirements.txt
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\api\auth.example.json apps\api\auth.json
pnpm run dev
```

默认访问地址：

```text
http://127.0.0.1:5173
```

## 文档

- 运行说明见 [docs/RUNNING.md](./docs/RUNNING.md)
- 使用说明见 [docs/USAGE.md](./docs/USAGE.md)

## 注意事项

- `apps/api/.env` 和 `apps/api/auth.json` 只保留在本地，不要提交到公开仓库
- 运行时上传文件和临时文本位于 `apps/api/runtime/`
- 搜索页封面图通过后端代理接口 `/api/xhs/image` 加载
