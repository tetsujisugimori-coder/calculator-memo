# Calculator Memo Pages公開分離の試作

> **2026-12-20 JST・正式受入範囲**：以下は旧固定mainに対する履歴資料・合成対照です。#147未統合や当時のActions／Pages設定を前提とする記述は現用手順ではありません。研究YAMLを登録・起動せず、公開停止を維持します。受入対象は研究資料と隔離試験で、設定変更・再公開・HOLD解除を含みません。

固定main `31e667e891e98b699372ef8b6ee39811d60f0644`。本資料のYAMLは研究ディレクトリーに置くためGitHub Actionsには登録されない。中央の設計・承認台帳・故障判定は[Actions Reliability Lab Issue #13 / Draft #16](https://github.com/tetsujisugimori-coder/github-actions-reliability-lab/issues/13)を使用する。

## 現行経路

| 入口 | 起動主体と対象 | 公開・停止 |
| --- | --- | --- |
| mainのpush | 所有者のマージ、push可能な認証主体。イベントSHAをcheckout | `build:pages` → `upload-pages-artifact` → `github-pages` → `deploy-pages`。デプロイジョブに `pages: write` と `id-token: write`。build失敗・環境拒否時は先へ進まない |
| Pagesの手動/API dispatch | refを指定可能な書込主体。アクセス制御の実設定は要照合 | 同じPagesジョブ。現YAMLに所有者・main・attemptの条件式や対象artifactの独立照合がない |
| Pagesの再実行 | Actions書込主体。過去runのSHA・refと新attempt | 過去に有効な定義が残る。取消・履歴からの再実行・歴史refを切替前に確認する |
| PR、診断workflow | PRのHEADを検証する既存ジョブと手動診断3件 | テスト証拠・GUI previewのartifact。Pages実行権限への接続なし（固定mainの追跡ファイル18本） |
| workflow_run / schedule / workflow_call / repository_dispatch | 固定mainの定義に見当たらない | 外部側設定の有無は別の調査項目 |
| Pages設定・Environment・外部App | 管理画面の実効ルール、AppやWebhook、トークン、歴史refを照合 | SourceはGitHub Actions。Environmentはmainのみ・タグなし・必須レビュアーなし・管理者バイパス許可。リポジトリWebhookの一覧は空。Render/Vercel等のAppがインストール済みで、外部側の接続・起動設定の完全性はUNKNOWN。切替マージHOLD |

現mainの[実公開run](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/44085807587)でmain pushの連動を確認した。既存サイトは同じ公開先のまま保持する。接続先・証明書・Pages Sourceを変更する案は今回の切替から外す。

## 比較

| 方式 | 適合する役割 | 残る制約 |
| --- | --- | --- |
| workflow分離 | CIに検証専用の読取権限。公開権限のあるjobとジョブ継承を避ける | 旧run・外部経路は別に停止が必要 |
| 所有者の手動起動 | main統合後のCIを明示的に開始 | APIも同じイベントになる。認証主体・ref・SHA・attemptの確認が必要 |
| Environment承認 | 公開の前に保護 | モバイルで候補の実digestを別途確認。自己承認禁止時は起動主体と承認者が別に必要 |
| 固定SHA/treeとdigest | 実行時の対象を照合。別成果物や古い候補を拒否 | artifactの転送ZIP、内包tar、展開内容のどのdigestを契約に使うか固定。検証した実体の不変IDを公開APIへ結び付ける |
| 公開専用ブランチ | 公開への入口が別ref | ブランチ型Pagesの別トリガー、保護・更新経路の追加。既存サイトの切替を伴うため保留 |
| 候補と本番先の分離 | 非公開の候補artifactを独立照合 | 取得権限・期限を確認。公開repoのActions artifactを秘密保持先にしない |

当面は「現行配信を凍結した状態で、既存PR検証と統合後の明示CIを分離」。親2本と実際の統合treeを先に読む。`integrated-ci.yml` は明示起動時のmain SHAと承認入力を照合する最小候補。実行完了後の現mainは再確認する。既存の正式GUIマトリクスと原票採取はここに複製せず、統合対象を checkout できる再利用可能な呼出しへ移す別作業とする。この最小候補単独では正式な統合受入に足りない。

```mermaid
stateDiagram-v2
  [*] --> PR技術受入
  PR技術受入 --> 所有者統合
  所有者統合 --> 統合後CI
  統合後CI --> 公開候補
  公開候補 --> 独立照合
  独立照合 --> 所有者公開承認
  所有者公開承認 --> 公開要求
  公開要求 --> 公開後照合
  統合後CI --> 保留: 失敗・取消
  独立照合 --> 保留: SHA・実バイト不一致
  所有者公開承認 --> 保留: 期限切れ・対象変更
  公開要求 --> 保留: 応答不明
```

公開票は対象repo、commit、tree、統合CIのrun/attempt、最終公開バイトのSHA-256と不変ID、環境・URL、承認主体、発行・失効時刻、一度限りのIDを含める。実使用の直前に現在の失効状態・対象・バイトを再照合し、同じ宛先で承認を原子的に一度だけ消費する。公開APIの応答が不明なら再送前にリモートの公開IDと実公開digestを照合する。ダッシュボード初期表示は読み取り専用。最終確認時刻、対象版、理由、公開中の版、承認期限と履歴を同一画面に表示する。

## 最初の切替手順の受入条件

1. 所有者承認を得た上で、旧Deploy workflow・旧runの再実行・外部dispatch・Pages経由の実効起動を停止または拒否し、既存配信を保持できることを照合する。旧runの定義をYAML変更だけで置き換えた扱いはしない。
2. Pages設定、`github-pages`、保護、App／Webhook、有効な外部トークンの管理主体、全保留runとdeploymentの読み戻しを記録する。設定画面を確認できない項目はUNKNOWN。取消直後や別主体の変更の可能性も再読する。
3. 対象HEAD・tree、予算・原票保全・旧経路の実効停止を固定して、所有者がGitHubで切替PRをマージする。配信は開始しない。既存サイトを読取り確認する。旧YAMLへの切戻しは自動公開を復活させ得るため、停止状態を維持したまま別判断で実施する。
4. 切替後のmainから#147統合treeを再計算する。固定版が変われば正式CI、GUI、保全と範囲の再受入が必要。旧残存リスクの条件付き合意はそのまま参照する。
5. 実公開接続は別PR・別承認。GitHub Environmentの承認と配布artifact digestの厳密照合、再実行／外部経路、部分停止時の照会・復旧が成立してから検討する。

`node --test research/pages-release/verify.test.mjs` で現行経路と候補の境界および対象固定の対照を実行する。旧配信の消去・再配信や運用承認の消費はこの試作に含めない。
