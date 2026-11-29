# 风蚀之境 · 跨会话发布唯一入口
更新日期：2026-11-30（亚洲/首尔）
项目：com.xs.winderosion；Godot 4.4.1；工程 wind-runtime；仓库 xinminyu168-spec/blender-cycles-render。
## 恢复基线（先读，不重复搭建）
- 手机实测包信息：0.14 / code 1；已能启动。不要把仓库版本当成手机已安装版本。
- 正式场景：云阙 V17，28,182,936 字节，SHA256 f9b56048fae298ca8adca60273d21b26f3af394c3dc5704328135f85ec8d67ed；发布任务 46281362901。清单 wind-updates/manifest.json；真机加载仍未验收。
- 前端候选分支 wind-ui-v3-rc，0.30 RC；最近场景库测试 46284911903 成功。原生 APK 正式签名仍被阻止。
- 失败 46282742706：Permanent signing secrets missing。历史成功任务 46262331206 使用临时生成 Debug keystore，不能等同于永久签名或覆盖安装验证。
## 双通道
GLB-only：原 wind-scene-publish.yml / 已验证的 GitHub Release；验证 GLB 头、字节、SHA256、下载成功后才更新清单。保持文件 ID；不要重建 APK。
APK：原 wind-android.yml。固定引擎、包名、版本递增、原密钥、签名指纹一致；CI 通过后测试安装、启动、场景库、保存和更新；用户批准后才发布 client 条目。不把测试包当正式包。
## 签名托管
原私钥未找到；禁止临时 keytool 生成替代密钥用于覆盖。恢复后配置仓库 Secrets WIND_KEYSTORE_B64 / WIND_KEYSTORE_PASSWORD / WIND_KEY_ALIAS，证书基线固定在 wind-updates/installed-baseline.json；CI 从该文件读取而非要求每个会话重设变量。密码与私钥不得写入 Git、日志、公开 artifact 或技能。保留加密离线备份及独立恢复验证；仅有公钥证书/指纹不能恢复私钥。若最终确证密钥遗失，须用户批准并先验证完整数据迁移方案，再做一次性签名迁移；禁止直接卸载、清数据或强行绕过系统签名。
## 当前阻塞与下一步
1. 从已授权的历史签名存储恢复原私钥；云盘检索未发现。确认历史 APK/已安装证书并比对。
2. 手机工具 app 权限可查包路径，run-as 权限不足，shell provider 不可用；不声称已备份私有数据。
3. 若无法恢复，评估经授权的数据导出/备份、用户确认的一次性迁移；正式发布门禁未满足之前保持原 APP 与资源更新正常。
4. 不为 UI 升级重复制作场景，不因新聊天改包名、工作流、服务器。
## 证据
- 原生测试 https://github.com/xinminyu168-spec/blender-cycles-render/actions/runs/46284911903
- 失败构建 https://github.com/xinminyu168-spec/blender-cycles-render/actions/runs/46282742706
- 场景发布 https://github.com/xinminyu168-spec/blender-cycles-render/releases/tag/scene-yunque-v17
- Android 签名规范 https://developer.android.com/studio/publish/app-signing

## 2026-11-30 手机实包核验（优先于历史版本推断）
- 设备实际 base.apk：72,791,048 字节；SHA256 ed6f14685a55215ce9009689aa4cab912a5fef15d98346917f1a5ab46380ac36。
- 从该 APK 的 PKCS#7 JAR 签名直接提取 DER 证书，SHA256 46a4f709b1a2f6b069633904da9678dd83fb42b3a998e4d45153f7ad4e14d4af（不是私钥）。发布前需用 apksigner 验证 Android 签名块与该证书一致。
- APK 实际包含 assets/scene_updates.gdc 与 remap，虽显示 0.14/code1，不能仅凭版本名判断更新功能缺失。未确认真实客户端已下载云阙。
- 近五次成功构建 46280813377 / 46279633906 / 46279339019 / 46277304262 / 46277297883 均使用不同临时证书且与手机不匹配。没有找到原私钥。
- 现已把证书基线及签名检查前置，缺密钥时在资产与 Godot 下载前停止；不允许替换原签名。仅资源更新仍走现有清单。当前 APK 覆盖验收 0/3。

## 2026-11-30 基础资源永久归档
归档任务 46290641856 成功，GLB 完整性及发布后逐字节比对通过。固定发布：https://github.com/xinminyu168-spec/blender-cycles-render/releases/tag/wind-runtime-baseline-assets-v1 。原 Android workflow 使用固定版本、SHA256 和大小校验，替换两个会过期的 artifact 依赖。签名门禁保持不变。原私钥在已查的历史文件、云盘和手机共享目录未找到；其他项目密钥不得混用。一次性迁移须获用户授权并先验证数据备份与长期密钥托管。
