# 实施计划：鹏城闯关号
- **Status**: VERIFIED
- **Approved**: 2026-12-26 用户要求分科编写、独立审核、修订存档
- **Type**: feature

## A 关卡与存档规则 `[VERIFIED]`
- **Objective**: 五题一关，首次答对计星，错题回练，保存中途状态与最佳成绩。
- **Definition of Done**: node --test tests/core.test.cjs 全绿
- **Files**: src/core.js, tests/core.test.cjs

## B 分科接力 `[VERIFIED]`
- **Objective**: 11 科各有独立作者、审核意见、修订版。
- **Definition of Done**: node --test tests/content.test.cjs 11 科通过
- **Files**: subjects, review, docs/author.md, tests/content.test.cjs

## C 浏览器游戏 `[VERIFIED]`
- **Objective**: 电脑与手机可选科、选关、作答、结算、重练、回看；单文件离线使用。
- **Definition of Done**: node build.cjs 生成 index.html，node tests/browser.cjs 全通过
- **Files**: src, build.cjs, index.html, tests/browser.cjs, README.md, docs/tests.md
