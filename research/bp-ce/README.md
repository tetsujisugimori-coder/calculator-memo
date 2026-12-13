# Calculator Memo BP–CE（研究用。製品ルーティング・ワークフロー変更なし）
- Cloudで取得した固定mainの上に追加資料を分離。repoの製品と既設Workflow、LOG・既存試験原票には手を加えない。正式なDraftはPR起動条件未成立のため作らず、進捗は #146 に正式記録する。
- review/ に前回HTML・変更生成元。compose.py に BA-BO-baseline.html、center-status.json、任意のM01生成済みHTMLを渡すと単体版を作る。
- math/ の生成には、#152固定の lib/calculator.ts、lib/format.ts、lib/history.ts を同作業領域へコピーし、package-lock に固定された依存を入れる。node run-inventory.mjs、node emit-html.mjs。独立期待値でのみ判断し、実データ・本番に接続しない。
- storage/ は専用 IndexedDB 試作。start-generation.cjs はループバック専用。試作を実製品の保存保証と混同しない。
- iphone/ のLAN試験は既存の承認済みTLS・端末限定・時間枠と、同梱の固定 #152 合成ポータルが揃う場合だけ。未承認のネットワーク／Firewall／証明書変更はしない。本番公開用ではない。
