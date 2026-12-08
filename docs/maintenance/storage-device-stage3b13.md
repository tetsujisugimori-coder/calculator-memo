# Stage 3B-13A 実機試験原票の受入準備
再読取りの検査は、固定配布物と試行の帰属、各起動内の連番、同じトランザクションの完了、別トランザクションでの読取りを照合する。収集側への到着順は検査に使わない。ここで扱うのは合成原票のオフライン検査で、端末や配信元への接続は発生しない。

## 実行
```sh
node --test e2e/device-evidence.node-test.mjs
node e2e/device-evidence.mjs fixed-trial.json capture.json
```

原票と固定入力は別ファイルにする。固定入力は試行前に別途作成して保全し、対象の配布物、合成payload、オリジンの同一性を独立に確認する。原票の自己申告から固定入力を作ると、混入や取り違えを判定できない。テストファイルのfixtureに両ファイルの構造がある。

| 対象 | 入力と検査 |
| --- | --- |
| 固定入力 | `version: 1`、`trialId`（試行UUID v4）、`head`、`tree`、`buildDigest`、`payloadDigest`、試験用HTTPS `origin`、`scenario`（`save-read`、`reload-read`、`reopen-read`）。同一性フィールドは原票の `identity` と一致させる。digestは小文字SHA-256。 |
| 原票の終端 | `version: 1`、`identity`、収集完了時の `complete: true`、`boots`、`events`。各bootに `phase`、`bootId`（UUID v4）、`lastSequence` を記録。1から最終連番まで各1件を要求。 |
| 保存直後 | `write` bootの `start → write-requested → request-succeeded → transaction-complete → readback`。書込みの3イベントは同一 `transactionId`、その後の読取りは別ID。 |
| 再接続 | 読込み直し・閉じて開き直しでは、別の `attach` bootで `start → attach-readonly → readback`。新規DB作成と書込みを拒否する。 |
| イベント | `phase`、`bootId`、`trialId`、`sequence`、`kind`。開始後は `operationId` で結合。読取りは `transactionId`、`generation: 1`、`currentDigest`、`receiptDigest` を記録。 |
| 判定 | `PASS` は原票契約の一致、`FAIL` は矛盾、`INCOMPLETE` は欠測または採取未完了、`UNKNOWN` は捕捉した中断等により結果が未確定。後3者の終了コードは1。運用許可は全判定で false。 |

## 実機試験への接続
[PR #147](https://github.com/tetsujisugimori-coder/calculator-memo/pull/147)の限定取込みおよび統合後CIを確認してから、実機ページの出力と、別途設計する実機証拠の照合契約を接続する。固定配布物の実バイト、試験用HTTPSオリジンとアクセス範囲は配布前に確認する。試行用に新規作成した合成DBだけを使い、未作成UUIDを読取り専用で指定した対照ではDB作成が発生しないことを観測する。実機の機種・OS・Safari版・実行形態・操作UTC・担当者と原票を一緒に保全し、原票読戻しは別担当が行う。
v1の判定は常に `scope: SYNTHETIC_CONTRACT`、`deviceEvidenceStatus: NOT_TESTED`。PASSは合成契約上の入力の整合性のみを表す。ポータルが出す手動観察原票の受入に転用しない。実機照合には試行ごとの未使用チャレンジ、元の合成データの再計算、承認済み配布物と端末の独立照合が必要。端末の同一性、収集元が申告した操作の実行、実配信バイト、媒体耐久は別の根拠が必要。起動をまたぐ操作順は別記する。UNKNOWN後は原票の保全と診断読取りで停止する。Stage 3B HOLDを適用し、実データ書込みを禁止する。

関連 [#150](https://github.com/tetsujisugimori-coder/calculator-memo/issues/150)。
