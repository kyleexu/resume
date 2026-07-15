# Resume 文档索引

本文件用于索引 `resume/` 目录中的文档与简历素材。

## 入口文档

- `README.md`：前端项目运行说明
- `guidelines/Guidelines.md`：设计/协作规范
- `ATTRIBUTIONS.md`：素材与版权归属说明

## 简历内容源

- `resume.md`：主简历内容
- `src/imports/resume.md`：前端导入副本

## 多版本简历素材

- `resource/kyle/zh/resume.md`：中文简历
- `resource/kyle/en/resume.md`：英文简历
- `resource/cybb/v1/cybb_resume.md`：历史版本
- `resource/cybb/index.txt`：索引文件

## 维护建议

- 保持一个主入口（建议 `resume.md`），其他文件按用途标记为导出稿、历史稿或导入稿。
- 变更简历内容后，同步检查 `src/imports/resume.md` 是否需要更新。
- 历史版本建议使用 `v1`, `v2` 后缀，避免同名覆盖。
