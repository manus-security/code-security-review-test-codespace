# KMS 与 Secrets Manager 托管接入指南

服务启动时按 `security-cr-${STAGE}-runtime-${KEY}` 从 Secrets Manager 读取凭据，并使用专用 KMS CMK 解密。

- 禁止在源码、YAML 或 `.env` 中写入明文 `API_KEY`、`DB_PASSWORD` 或私钥。
- 本地调试仅在 `.env` 中使用 `${KEY}` 占位引用，由进程环境注入。
- 生产实例通过 IAM Role 的最小权限策略按精确 Secret ARN 读取。
