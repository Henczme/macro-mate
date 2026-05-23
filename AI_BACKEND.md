# MacroMate AI Backend

MacroMate 的前端不会保存 OpenAI API key。推荐架构是：

1. iPhone PWA 调用你自己的后端。
2. 后端读取环境变量里的 `OPENAI_API_KEY`。
3. 后端调用 OpenAI 视觉模型识别餐食。
4. 后端返回结构化 JSON 给 PWA。

## Endpoint

前端当前会调用：

```text
POST /analyze-meal
Content-Type: application/json
```

请求体：

```json
{
  "image": "data:image/jpeg;base64,...",
  "date": "2026-05-23"
}
```

返回体：

```json
{
  "items": [
    {
      "name": "鸡胸肉",
      "grams": 180,
      "kcal": 297,
      "protein": 55.8,
      "carbs": 0,
      "fat": 6.5
    }
  ]
}
```

## Prompt Shape

让模型只返回 JSON，不要返回解释文字。建议字段：

- `name`: 食物名称
- `grams`: 估算重量
- `kcal`: 热量
- `protein`: 蛋白质克数
- `carbs`: 碳水克数
- `fat`: 脂肪克数
- `confidence`: 0 到 1，可选
- `notes`: 可选，说明估算依据

## Important

照片识别的热量只能估算。产品逻辑应该始终是：

```text
AI 生成草稿 -> 用户确认 -> 保存
```

不要让 AI 自动写入正式饮食记录。
