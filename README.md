# MacroMate

离线优先的饮食记录和宏量营养计划 PWA。

## 功能

- 记录热量、蛋白质、碳水、脂肪
- 按训练日调整碳水目标
- 手动记录、自然语言识别、照片 AI 草稿入口
- 食物库和餐谱推荐
- JSON / CSV 导出

## 本地预览

```bash
python3 -m http.server 4190
```

打开：

```text
http://localhost:4190/macro-mate/
```

## AI 接入

前端不会保存 OpenAI API key。推荐架构：

1. PWA 调用你自己的后端 `/analyze-meal`
2. 后端持有 OpenAI API key
3. 后端返回结构化 JSON：`items: [{ name, grams, kcal, protein, carbs, fat }]`

更多接口细节见 [AI_BACKEND.md](AI_BACKEND.md)。
