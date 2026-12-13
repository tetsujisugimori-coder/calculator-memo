# Calculator Memo BP / BS / BT / BU / BV / BW 公開管理
2026-12-13 JST 20:53–20:57。Dot Cloud の別担当・隔離ディレクトリ、Git 2.56.1 / Node 24。GitHubへの一切の変更、CI、公開、再実行なし。
## 固定版
|対象|HEAD|tree|CI|
|---|---|---|---|
|main|31e667e891e98b699372ef8b6ee39811d60f0644|81a4a01486b9670654d59927b17a566141bbbef5|公開履歴は別|
|#147|585cfb322e2b216cc4b60f48cd8e9b320a418b7f|f94534c3339e88cf11f4bce117da19693644c3d6|14成功・1条件外|
|#151|73d2ddfd6cc841abbb3b5e328f742b591a5e1122|74cc7d93af43fb337070f5b9c2634c3cf49de890|13成功・1条件外|
|#152|9b83e54c7c1096d6cf64d592e940e044aef60a76|2017d75f9ff391929f90145282801d2245fbd00a|14成功・1条件外|
|#153|08b48074b3f1fa24827dc2349fda378856c15624|39e320ba736a2c0d88b60925f44142881263c0fe|0、意図的skip|
全PR open Draft/mergeable、未統合。試算treeは各HEADと一致。#147連携表示の旧base ffd99fcに対し現行試算aeac70dの実第1親は31e667e、第2親585cfb3。#151/#153はmain、#152は#151上に#147修正を取込済み（既存mainへの統合を意味しない）。#147→#152の差分はログ・端末試験等11パス。#153はログ及び非登録研究資料のみ4件。
#148はOPEN。#149の現行文書3件のみの訂正はmainに存在。旧履歴・旧コメント・共有停止・外部匿名取得可否は別条件。旧拒否操作の再試行や保全参照の引用はしない。
## 実効公開
現main登録18件。Deploy GitHub Pages の push:main と workflow_dispatch は build→artifact→github-pages→Pages、deploy jobでpages:write/id-token:write。他の診断手動3本・PR CIはPagesへの接続なし、登録定義にschedule/workflow_run/repository_dispatch/workflow_callなし。最新掲載の[既存run 44085807587](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/44085807587)はattempt1、push、main31e667e、2026-11-17 12:47:23 UTC終端、buildとDeploy成功。親が実公開ページのJSファイル名を観測したが、全バイトや現時点の公開SHAは未確定。
旧run再実行は[GitHub公式](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs?tool=webui)によれば元イベントのref/SHAと元主体の権限を使う。現行YAMLを書き換えるだけでは実効停止を証明しない。再実行は発火せず。
現行Pages設定、Environment保護・管理者バイパス、GitHub Apps・PAT・Deploy Key等と外部ホスティングの実効経路、待機公開の網羅はUNKNOWN。匿名Pages API 404、hooks 401、Environmentなど接続タイムアウトは「無し」ではない。#153の履歴にあるmain限定・必須レビュアーなし・管理者bypassあり・Appあり等も、現在の値に転用しない。
## 模型と承認票
#153固定コードの既存対照9/9を別担当で再実行。新規インターロック16/16（初回14/16はテスト呼出2箇所でfixture state省略、初回原票保持）。承認後の版・artifact ID・digest・宛先変更、旧run、外部経路未確認、承認失効、応答不明の再送、別承認なしの巻戻しを拒否。単一メモリの模型で、分散排他やGitHub上の効力を保証しない。
1. GitHub Settings → Pages / Environments / Actions、Apps/Webhooks、外部CI/CD、保留run、公開中の版と不変artifact ID/digestを読取照合。秘密値の採集不要。目安10分＋外部側。未確認ならHOLD。
2. 操作前後の固定版と時刻を記録し、別承認の後に現公開を維持する切替。新main更新、履歴ref、旧run、外部App経由からの実効公開停止を確認。既存用途のあるAppの一律停止はしない。既存環境保護の変更は別承認。
3. 新CIからPages権限を分離。固定HEAD/tree・実バイト認証・実行主体・attempt・公開環境・現在の配信ID・期限・一回限りの承認を照合。正式GUI・原ログ保存と別担当照合に合格するまで受入しない。
4. 公開失敗時は旧サイト維持。応答不明時は再送前にdeployment ID/digest照合。復旧は旧自動公開workflowの再有効化ではなく旧不変artifactに対する別許可。保全先または正当な旧版がなければ復旧自体をHOLD。
判定：BP固定確認PASS／公開実効経路PARTIAL／隔離模型PASS／#153正式受入・設定適用・#147統合・Stage3B-12限定完成・本番公開HOLD。#151/#152の既存限定結果は別版や実機結果に転用しない。
