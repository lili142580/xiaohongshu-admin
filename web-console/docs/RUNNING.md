# 运行文档

这份文档说明如何在本地启动小红书管理台的前后端。

## 1. 环境要求

- Windows PowerShell
- Node.js 20+
- pnpm 10+
- Python 3.12
- 一份可用的 `xiaohongshu-skills` 本地目录

## 2. 项目结构

```text
web-console/
  apps/
    api/                 FastAPI 后端
    web/                 React + Vite 前端
    xiaohongshu-skills/  小红书自动化能力仓库
```

## 3. 安装依赖

在仓库根目录执行：

```powershell
cd web-console
pnpm install
py -3.12 -m pip install -r apps\api\requirements.txt
```

如果 `xiaohongshu-skills` 目录还没有 Python 依赖，也需要另外安装它自己的依赖。具体以它目录内的 `README.md` 为准。

## 4. 配置后端环境变量

复制示例配置：

```powershell
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\api\auth.example.json apps\api\auth.json
```

推荐至少修改以下配置：

```env
XHS_ADMIN_USERNAME=admin
XHS_ADMIN_PASSWORD=change-me-now
XHS_SESSION_SECRET=replace-with-a-long-random-secret
XHS_SKILL_DIR=..\..\xiaohongshu-skills
XHS_PYTHON=py -3.12
XHS_CORS_ORIGIN=http://localhost:5173
```

如果 `xiaohongshu-skills` 在其他目录，可以把 `XHS_SKILL_DIR` 改成绝对路径，例如：

```env
XHS_SKILL_DIR=D:\work\xiaohongshu-skills
```

## 5. 检查 skills 路径

运行：

```powershell
pnpm run check:skill
```

看到 `exists= True` 或等价结果，说明后端能找到 `scripts\cli.py`。

## 6. 启动方式

### 同时启动前后端

```powershell
pnpm run dev
```

默认端口：

- 前端：`http://127.0.0.1:5173`
- 后端：`http://127.0.0.1:8002`

### 单独启动后端

```powershell
cd apps\api
py -3.12 -m uvicorn main:app --host 127.0.0.1 --port 8002 --reload
```

### 单独启动前端

```powershell
cd apps\web
pnpm dev
```

前端已经在 Vite 中把 `/api` 代理到 `http://127.0.0.1:8002`。

## 7. 构建前端

```powershell
cd web-console
pnpm run build
```

## 8. 常见问题

### CLI 状态显示未就绪

- 检查 `apps\api\.env` 里的 `XHS_SKILL_DIR`
- 执行 `pnpm run check:skill`
- 确认 `xiaohongshu-skills\scripts\cli.py` 真实存在

### 登录后接口仍返回未登录

- 确认前端和后端都从本机地址打开
- 清理浏览器 Cookie 后重新登录
- 检查后端是否正常运行在 `8002` 端口

### 搜索结果图片显示失败

当前版本已经改为通过 `/api/xhs/image` 代理小红书封面图；如果仍失败，优先检查后端网络是否能访问小红书图片源站。
