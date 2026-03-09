# ASM Quick Ref

> x86-64 汇编速查手册 — 为 CTF 选手设计

## 功能

- **指令速查** — 50+ 条 x86-64 常用指令，涵盖数据传送、算术、逻辑、移位、跳转、栈操作、串操作、控制/系统
- **标志位详解** — ZF / CF / SF / OF / PF / AF / DF 完整说明与关联跳转
- **调用约定** — System V AMD64、Microsoft x64、cdecl、stdcall、fastcall、thiscall、Linux syscall 等 8 种约定对比
- **位运算计算器** — AND / OR / XOR / NOT / NEG / SHL / SHR / SAR / ROL / ROR，支持 8/32/64 位宽，十六进制 / 二进制 / 十进制输入，实时标志位计算
- **位运算真值表** — AND / OR / XOR / NOT / NAND / NOR / XNOR
- **全词匹配搜索** — 精确查找，搜 `MOV` 不会出现 MOVZX

## 技术栈

纯前端，零依赖，无需构建：

- HTML5 + CSS3 + Vanilla JavaScript
- Google Fonts (JetBrains Mono + Noto Sans SC)
- 全 SVG 图标，无 emoji

## 使用

直接用浏览器打开 `index.html` 即可。

```
# 或者用本地服务器
npx serve .
python -m http.server 8080
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `/` | 聚焦搜索框 |
| `Esc` | 取消搜索焦点 |
| `Alt+W` | 切换全词匹配 |

## 文件结构

```
asm/
├── index.html   # 主页面
├── style.css    # 样式
├── data.js      # 指令数据库 / 调用约定 / 真值表
├── app.js       # 应用逻辑
├── README.md    # 说明文档
└── LICENSE      # MIT 许可证
```

## 开发者

**Euarno**

## 许可证

[MIT](./LICENSE)
