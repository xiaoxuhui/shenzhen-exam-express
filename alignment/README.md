# 对标补练数据

七科的扩展表放在本目录的同名 CommonJS 文件中。`expansion/catalog.cjs` 先装入最初六关、再装入三十关，最后将本目录的关卡追加到第 37 关起。已发布的关卡、题目和数据组保持原顺序，避免错题本和续玩记录错位。每关五题，`topics` 按五题顺序标注。配图索引从零计，第一题的 37.1 在程序中记作 `math-36-0`。

## 编写与审阅

1. 先在[七科核对表](../docs/对标/README.md)里确认已有练习与缺口。注明使用哪年的深圳卷、题号或可辨任务，区分公开整理、回忆和考试通知。一个题材出现过不表示每个相关技能都练过。
2. 用 `expansion/kit.cjs` 提供的 L、s、m、o、f 和 v 编写题目。单选的第一项正确，双选前两项正确，排序按正确顺序保存。显示时原顺序会打乱，解析需直接说明内容。填空列出可接受的答案。变式保存题目、答案、解析的完整组合。涉及真实年份和法定数据时不得随意换数。
3. 同名 JSON 是单独的开放自测，包含情境、要求、示例和至少三条可核验的自评要点。英语第 37 关的听力原文保存在 `english-audio.json`，对应 `src/en11.wav` 到 `src/en15.wav`。
4. 运行 `node alignment/check.cjs` 检查七科，独立审核后由原作者回修。审稿范围、问题及修订记在 [review/v3](../review/v3/)。本版汇总和逐题清单从题库生成，勿手改统计量。

## 验证

- 构建依次运行 `node build.cjs`、`node expansion/index.cjs`、`node alignment/report.cjs`。
- `node --test tests/*.test.cjs` 校验题库、版本清单、初版与上版数据、音频及索引。`tests/baseline.json` 保存 1.1.0 各科关卡数据在注入音频前的 SHA-256，`tests/targets.json` 固定本次逐科关数。
- 安装 Playwright 和 Chromium 后，依次运行 `node tests/browser.cjs`、`node tests/topics.cjs` 和 `node tests/alignment.cjs`，验证网页端的完整流程。
