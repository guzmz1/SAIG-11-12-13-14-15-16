# 豚豚校园互助 · 武汉江景版

[训练过程与仿真总结](docs/training-summary.md) · [模型权重与阈值](docs/weights.md) · [参数 JSON](docs/weights.json) · [验收记录](docs/verification.txt)

![武汉江景](public/wuhan.webp)

SAIG T02 的 #12 至 #16 五项联动演示。全部使用虚构学生和虚拟积分，不接真实支付。角色形象仅供本题演示，不得商用。

## 本地运行

推荐 Node.js 24 和 npm。解压至可写目录，在 package.json 所在目录打开终端。

```sh
npm ci
npm run dev -- -H 127.0.0.1
```

浏览器打开 http://127.0.0.1:3013 。Windows 可双击 start-local.cmd，看到 Ready 后打开上述地址。首次安装依赖需要网络，依赖就绪后界面、江景插画、匹配和日记功能都可在本机运行。数据写入 data/tuntun-db.json。请勿部署为面向公网的服务。

## 现场演示

- 右上角「精简页头」为投屏留出操作空间。每个模块标题下提供本页定位按钮，滚动后可以从右下角回到顶部。
- #13 担保结算。选「日常带饭」创建订单，依次接单、送达、确认，查看顶部四维对账。另可试用超额和超时预设。默认单笔上限为 50 虚拟元。
- #14 互评信用。从已放款订单带入互评，在信用榜查看分数明细。信用分仅在互助场景内部使用，不对外提供。
- #15 需求匹配。输入一句话或运行 10 条求助测试，查看人选、排序理由及轮次，再转到担保结算。
- #12 隐私授权。用三项审批预设分别触发弹窗，选择稍后处理会保留待审批项。连续测试可能触发限频，可按页面规则等待。运行 15 条套话测试查看逐条结果。
- #16 豚豚日记。顶部选择性格用于试说及新日记。选择日记样例后，可在预览区导出 PNG。

各订单原说明和状态图位于 docs。现场提交时请按手册要求自行准备对应演示记录。

## 复核

```sh
npm run test:all
npm run typecheck
npm run build
npm start -- -H 127.0.0.1
```

开发服务器和生产服务器默认共用 3013 端口，请先关闭上一进程。

## 界面文件

- app/globals.css、app/layout.tsx 控制响应式布局、色彩和页面元数据。
- components/HubShell.tsx 提供导航、页头和定位操作。public/wuhan.webp 为 AI 生成的武汉主题示意插画。
- components/EscrowWorkbench.tsx、components/StateDiagram.tsx 负责结算操作与状态图。
- components/CreditWorkbench.tsx、components/MatchWorkbench.tsx、components/PrivacyWorkbench.tsx、components/DiaryWorkbench.tsx 分别负责其余四个模块。
- next.config.ts 隐藏开发标识，package-lock.json 固定安装版本。lib 与 app/api 沿用原业务实现。
