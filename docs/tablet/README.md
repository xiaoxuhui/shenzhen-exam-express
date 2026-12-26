# Android 14 平板验证

2026-12-26 在专用 Android 14 模拟器中验证首个安装包，系统 WebView 113.0.5672.136，160 dpi，飞行模式开启。未连接用户的实物平板。

| 检查 | 操作与结果 |
| --- | --- |
| 安装 | adb install -r 返回 Success，am start -W 返回 Status ok，冷启动后显示[横屏大厅](lobby.png)。 |
| 旋转 | 在 1280 × 800 屏幕点开始闯关，切换到 800 × 1280，保留[第一题](question.png)，可看到作答区域与提交控件。 |
| 操作 | 点选并提交错误答案，错题计数变为 1。系统返回键回到[语文路线](route.png)。 |
| 持久化 | am force-stop 后恢复横屏，再次冷启动。点继续闯关进入[第二题](resume.png)，错题计数仍为 1。 |
| 安装包核验 | aapt2 dump badging 读出 com.xiaoxuhui.examexpress，1.0.0，版本码 1，最低 API 24，目标 API 34。apksigner 验证 v2 和 v3 通过。提取 v2 证书并与本机两次构建导出的公钥证书逐字节比较，一致。 |
| 资源 | 解包 assets/index.html，与已测试网页 2,144,040 字节逐字节一致。另用离线 Chromium 验证英语五段 WAV 均能读取并启动播放。未在实体设备上试听。 |

安装包 SHA-256 为 `8efa8925739e06e5f4efee7a3c4183717b0bc6cb70981b981c0d710984903d1a`。安装前请核对下载来源及文件。首次发布，尚未验证跨版本覆盖升级。
