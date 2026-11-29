# Wind V0.30 permanent offline release path
Canonical development branch: wind-ui-v3-rc; app ID com.xs.winderosion.
Delivered source: d9723c34b7721328d5f67d817588d619b062d044. Build run 46296668205, artifact 15324740263. Android versionCode 3, versionName 0.30-rc1.
Delivered APK SHA256: 1ace241fa477e3b13b98e84acba84e999ea2c107f3df5a654365f21576550950.
Permanent release certificate SHA256: 33dc6a76064d322a011e8ec4e53c3a7acd5bfd9b0ae73b9e01762e09ff30080d.
One-time certificate migration was authorized by the owner. This is the candidate delivered for manual installation, not proof of installation; old installed certificate remains historical evidence.
## Subsequent builds
1. Resume this branch and increment versionCode from 3. Do not regenerate the final release key. Run wind-offline-build.yml; base GLB inputs are retained in Release wind-base-assets-v030 with pinned hashes.
2. Download wind-offline-candidate artifact. The temporary build-only APK is NOT distributable. Restore the encrypted original PKCS12 and recovery credential from owner-private custody as documented in the private project registry. The public repo never contains passwords or private keys.
3. Use the archived sign_apk.py with the restored key, verify the permanent certificate, APK alignment and ZIP, and archive final APK/hash. If key is unavailable or mismatched, fail closed. The key is project-specific; reuse the workflow, not the key, across projects.
4. Test device installation, data preservation and scene updates. Publish to the existing client manifest only after approval, device verification and verified release download. Resource-only GLB release uses the unchanged manifest and independent channel.
5. Record source SHA, workflow run, artifact, exact APK hash, certificate and approval in private project registry. Never mistake a build candidate for a published APK. No live client manifest change in this handoff.
## Durable materials
- Base assets: https://github.com/xinminyu168-spec/blender-cycles-render/releases/tag/wind-base-assets-v030
- Offline build workflow: .github/workflows/wind-offline-build.yml
- Owner-private project registry: 跨会话工程协同中心 / 项目注册表 / 风蚀之境 (separate private signing custody).
- Legacy Wind Android APK workflow is no longer triggered by pushes to this development branch; it must not be used for this new baseline.
