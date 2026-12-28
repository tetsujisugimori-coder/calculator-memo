# Calculator Memo 開発履歴・設計判断

## 2026-12-29 JST: PR #71 Backspace回帰検査の最新main統合候補

- PR #153統合済みmain `1038bc0de36c608b2e2f7ff5b2d9ceac2294be7d` にPR #71旧HEAD `3d76eed733fd29534a7e298813b3d7aaab760359` の試験・文書差分を移植。既存製品・保存実装、HOLD、公開停止、失敗記録、過去LOGは保持する。
- 現行正式GUIの期待値を1128→1134（6条件×1追加）とし、592 geometry、132 PNG、touch1344操作/条件を維持。集約・独立原票監査・契約試験の相互整合も更新。過去の試験数は当時値として保存する。正式CI・独立受入は候補作成時点で未確定。

## 2026-12-20 (JST): #153研究資料の現main向け統合候補
- #153の研究資料と隔離対照を採取し、READMEで履歴資料に限定。旧LOGは次の記録を含めて保持し、運用用workflow、製品、公開停止、既存HOLDに変更なし。正式CI・マージ未実施。

## 2026-12-11 (JST): Pages公開経路の分離試作
- 変更内容: #146およびActions Reliability Lab #13の初期適用として、現行の結合経路、切替手順、統合後CIの隔離YAML、故障対照を記録。
- 検証範囲: Work Cloudの合成・静的対照。現行公開経路の切替・実公開は別判断。#147の限定取込みはHOLD。

## 2026-12-20 (JST): #152 の #151 統合後候補
- 変更内容: #151の通常マージ後 main b9ff025d6d8b64301d3cf83cd4ed1e264151e6ba と #152固定旧HEAD 9b83e54c7c1096d6cf64d592e940e044aef60a76 を統合。共通4ファイルのblob一致を確認し、ポータル6ファイルとLOG両記録のみを保持する。製品・CI定義・既存oracleの変更なし。
- 検証範囲: Work Cloud/GitHub連携で3方向比較。旧正式CI14成功・対象外1 SKIPおよび旧原ZIP28本の保全は旧版実績として保持。新候補の正式CI・独立受入は未実施、PR Checksで確定する。
- 関連: #151、#152、#150、WebKit Compatibility Lab #36。#151の旧WebKit FAILと根因UNKNOWNを保持し、Stage 3B HOLD、実データ書込み禁止、実機Safari及び実HTTPS配信未検証、本番公開禁止を維持する。

## 2026-12-20 (JST): #151 異なるブラウザー間のcontext識別子重複の拒否
- 先行固定HEAD 6ce7152ac6944b037e0fe712136d4523a9b20b65 の14成功・対象外1 SKIP、既存FAIL、および原ZIP27本の同実行者による認定Drive直接再取得照合を旧版実績として保持。別担当原証拠独立読戻しは未完了。
- [独立技術審査](https://github.com/tetsujisugimori-coder/calculator-memo/pull/151#pullrequestreview-6427066454) で、正式原票コピーのWebKit context IDをChromium側と同一にした反例が誤受理された。実原票12 IDは全て一意。全engine共通の識別子登録を追加し、正例fixtureをengine別に一意化、同一反例の契約試験を追加。既存即時oracle、製品・ブラウザー実行コード・CI定義は変更なし。
- Work Cloud隔離環境・Node v24.24.0。旧正常原票を受理、同一変異を拒否、architecture＋device契約92/92。これは局所合成試験。所有者は追加正式CI1便を承認。正式CI結果・原証拠・独立受入はPR Checksと受領票で確定する。無根拠rerun、main直変更、原FAIL消去禁止。#152は#151正式統合後に再固定。Stage 3B HOLD、実データ書込み・本番公開禁止を維持。

## 2026-12-20 (JST): #151 即時読取りと有限反映観測の分離
- 正式第2便 [run 50544850740](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/50544850740) のWebKit ABA即時比較FAILを保持。独立診断 [run 50547349366](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/50547349366) はABA即時80/80、後続480/480一致、前段A→BはWebKit旧値1/40。元FAILの原因はUNKNOWNであり、通知欠落や実データ消失とは断定しない。
- 既存15ケース・即時B/A期待値を保持。即時の実値、期待値、判定を分離記録。元のFAIL時だけ同じcontextの後続読取りを行い、収束しても元FAILを維持。従来成功経路に追加sleep・ブラウザー読取りなし（ホスト側記録・処理順差はあり）。旧結果を追加試験前に別原票保存。
- 追加観測は各ブラウザー・各ケース3回、新規contextで独立実行。即時原票を先に保存し、その後を基準に0/10/50/100/250ms目標の両タブ読取りを最大2秒で観測。全サンプル一致と即時PASSが必要。ABA前段の旧値、未完了、重複context識別子、ページエラーは拒否。識別子や内容整合は原票真正性の証明ではない。即時は書込み完了後の最初の読み取り順序を指し、固定時間以内を保証しない。全体CI timeout、ブラウザー終了・評価の中断等は未観測をPASSにしない。
- Work Cloud隔離候補でNode v24.24.0の旧35＋新33契約試験68/68、構文と差分形式の検査PASS。ブラウザー実行は未実施。visibilitySchema 1は新原票専用、既存原票は当時の契約で評価。
- 製品・CI定義は不変。#151正式CI・原証拠保全・独立最終受入を経てマージ判定。#152は#151統合後に再固定。Stage 3B HOLD、実データ書込み・本番公開禁止を維持。

## 2026-12-20 (JST): #151 の #147 統合後候補
- 変更内容: 最新main f9f820c3480bc5b43afa07cedf01d2c156fbcf19 と #151 73d2ddfd6cc841abbb3b5e328f742b591a5e1122 を通常の統合候補にまとめる。LOGの3競合は両工程記録を維持し、旧取得参照2箇所はmainの非公開管理表記を維持。製品やCI定義の変更はない。
- 検証: Work Cloudの隔離環境、Node v24.24.0で合成CLI契約23/23成功。全体CI・正式GUIは最新候補のChecksで確認する。
- 関連: PR #147、#151、#152、Issue #150・#148。Stage 3B HOLD、実データ書込み・本番公開禁止を維持。

## 2026-12-11 (JST): Stage 3B-13 限定HTTPS実機試験キット試作
- 変更内容: #152の隔離ポータルに専用HTTPS起動条件、期限、固定版・試行の照合、端末申告、停止条件を追加。
- 検証範囲: Work Cloudで合成データとブラウザーを利用。実機・実配信は未実施。正式結果はGitHub Checksで候補SHA別に扱う。
- 関連: #146、#150、#151、#152。本番公開、実データ書込み、Stage 3B HOLDは従来の受入条件に従う。

## 2026-12-09 (JST): Stage 3B-13 通常Safari用の隔離試験ポータル
- Work Cloudで別担当がポータルを実装。Loading Museumの共通入口、試行ID、手順表示、未実施の区別を参照。loopback専用配信で合成IndexedDB、比較画面、自記式原票、停止・再開を実装。
- ChromiumのPC幅と390pxタッチ相当で、固定バイト、3起動での再読取り、1書込み、エクスポート、途中停止、版不一致の停止を検証。物理iPhone、実機原票の独立受入、HTTPS配信は未実施。Refs #150。

## 2026-12-09 (JST): Stage 3B-13A 独立審査と取引ID照合の修正
- Work Cloudで独立審査担当が v1 の P2 反例を固定。配列になった取引IDで重複または書込ID再利用が誤受理された。UUID・SHA識別子に文字列型を要求し、同じ原票を独立担当が再実行して2件とも拒否を確認。
- v1出力で合成契約と実機未試験を明示。実機原票の帰属・再利用防止・原データ照合は別契約として追跡する。
- #148で追跡する継承済みの保全ページ参照2箇所を現行ファイルから整理。Git履歴・証拠保管・共有設定に変更なし。Refs #148、#150。

## 2026-12-07 (JST): Stage 3B-13A 実機原票のオフライン受入（#150）
- 変更内容・理由: Work Cloudで固定入力と原票を別々に検査するCLIと合成対照を追加。PR #147の取込み待ちの間に、試験用配布や端末を使わず検証できる範囲を整備した。
- 検証: Node v24.22.3で原票契約とCLIの21試験を実行。正常、収集順逆転、欠落、採取未完了、トランザクション違い、再接続中の誤作成とUNKNOWNを区別。正式CI結果はDraft PRのChecksで確認する。
- 正式CI初回: [run 47788645708 の単体ジョブ](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/47788645708/job/146525085347)で、復旧コピー管理の読取り失敗対照が1件失敗。同じNode v22.13.0を使い、初回読取りがmock設定より先に終わる順序を基準mainの隔離worktreeで再現した。mockを描画前に設定して実呼出しも確認し、同じ順序対照、当該ファイル15件、原票契約21件が成功。製品と既存判定の期待値は変更していない。
- 未解決事項: PR #147の取込み・統合後CI、実機ページ接続、試験用HTTPSオリジン・権限の確定、実機試験。Stage 3B HOLD、実データ書込み禁止。関連 [#150](https://github.com/tetsujisugimori-coder/calculator-memo/issues/150)。
- 仕様と起動方法: [Stage 3B-13A](docs/maintenance/storage-device-stage3b13.md)。
## 2026-12-06 (JST): Stage 3B-12 の複数タブ原票と Actions 実行実体

- 変更内容: 合成試験fixtureの送受信を送信元bootと送信試行のsequenceで照合。タブ内の連番、ランナーが確認した処理境界、記録先への到着順を区別する。終了時にbootごとの採取済み上限を照合する。PR試験ジョブでcheckout直後・試験前後のHEAD/tree/statusと、実行workflowのSHA・原バイトを取得する。
- 変更理由: 受信の収集が先になった正常原票と送信欠落原票が旧検証器で同じ判定になる。既存PR workflowはPR HEADをcheckoutするため、統合済みの候補をPR HEADとして固定し、外部からtreeと実行実体を照合する。
- 検証結果: Work Cloudで旧候補の正常原票から両エンジン由来の対照を固定し、同一入力で修正前後を比較。正式CIの結果は今回の最終HEADのChecksを参照。旧失敗run 44085777109の原票・原因は未確認。
- 関連: PR #147、Issue #148。製品の保存経路、判定の権限、既存シナリオの期待値・時間制限は継続。正式GUI・原証拠保全・残存リスクの所有者判断を受入条件とする。
- 初回正式CIの追補: HEAD `db87c02956dddd4f9c8e5724787ae65f8e1ebe6f` の [IndexedDB run 47644811833](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/47644811833) は独立対照の出力13件が作業ツリーに生成され、試験後の実体採取で失敗。出力先を既存の `gui-evidence/` に移す。正式GUIの集約・独立監査もダウンロード先と結果出力先を同ディレクトリ配下に移し、採取条件と試験の期待値を維持する。

## 2026-11-15 (JST): Separate public-reference document correction (Refs #148)
- Change: replace only the private Space references in the two PR145 review records and the private Library identifier in the selective-plan verification record. Preserve all review findings, old failures, dates, public artifact hashes and Git history. No product, workflow or test changes.
- Reason: keep owner-only acquisition references and internal identifiers off current public document pages. This separately scoped branch starts at main ffd99fc404328c35bc365d8587c204e6174e5e66; Stage3B12 PR147 remains independent.
- Verification: exact byte replacement at one reference in each of three files; all other original document bytes preserved apart from existing Git checkout CRLF conversion. Initial raw Git-vs-checkout byte check failed on line endings; normalized check passed. Current worktree private-reference scan and git diff --check pass. New Draft PR and exact-HEAD CI pending at this record; their actual results belong to its Checks, not older PR145/147 success.
- Remaining: unmerged main, historic blobs/caches and two earlier-denied PR147 comment edits remain unresolved. No denied operation retried, source-side access revoked, original archive deleted or Git history rewritten. Owner/admin redaction/sharing assessment and external access verification remain UNKNOWN. Refs #148 and #146; closes neither. Stage3B HOLD and executionAllowed=false/writeAllowed=false/authority=NOT_ESTABLISHED remain.
- Decision: ordinary additive document commit preserves history; any historical sensitive-data purge requires an authorized administrator assessment and separate approval. Human review/merge only; no publication or merge performed.



## 2026-11-15 21:55 JST: PR147 repaired source implementation final CI/original signoff
- Implementation fa8cc7d4cc492322cf7fd78553412a11261c76c3/tree2504b622d575969734a65c50f45e043825f0ef10:14 successful workflows/1 conditional skip/0 fail or cancel. Node578, unit135files/3114, lint/type/normal+Pages builds PASS. FormalGUI6/1128/592/132 passed with original PNG validation; previous failed candidates remain separate.
- Original27 ZIP402,798,009bytes official digest/size/SHA/CRC/available manifests/trace/PNG independently PASS, unchanged originals reread locally. [Archive](docs/maintenance/storage-physical-stage3b12/fa8cc7d-original-artifact-receipt.json). [Semantic replay](docs/maintenance/storage-physical-stage3b12/fa8cc7d-semantic-replay-receipt.json):physical20/21,atomic56/12+16 intended acceptance/rejection; saved evidence replay is not fresh browser testing.
- [Independent source9/9](docs/maintenance/storage-physical-stage3b12/fa8cc7d-source-audit-receipt.json):487 selected first-party Git actual byte/blob/tree matches per source artifact;12822 actual loads;25 Vite builds/1147 input records/984 outputs;4798 actual browser responses and exact conditions. Independent original-clone source9/synthetic6 faults rejected, normal maintained; local controls37/37. Third-party/native/browser binary provenance and arbitrary FS reads are outside the first-party claim.
- This commit records already observed implementation results without code/expectation/timeout changes. Its own exact-head CI and original ZIP acceptance must be confirmed in PR147 latest report/Checks; do not apply fa8 success to this later HEAD. Previous PENDING/FAIL/logs/reviews/ZIPs retained, no repeat CI fishing.
- Public boundary UNRESOLVED: denied2 comments not retried, document cleanup Draft149/029e152 has13success/1skip but remains unmerged; historical versions/source access/revocation UNKNOWN. Refs#148; [public ledger](docs/maintenance/storage-physical-stage3b12/public-reference-followup.md). Current original ZIP preservation is Windows-local GitHub original readback, no new Library save/readback; older owner-only Library ledger current access/retention UNKNOWN.
- Overall PARTIAL/limited merge NO. Refs#146/#147. Stage3B HOLD,executionAllowed=false,writeAllowed=false,authority=NOT_ESTABLISHED,no automatic retry after UNKNOWN; physicalSafari/private/standalone/OS/media NOT_TESTED. No merge/main write/publication/product write/restore/migration.


## 2026-11-15 (JST): PR147 original GUI capture failures retained and repaired
- b326ee7/tree6f9decc:13 workflow success/1 GUI FAIL/1 conditional skip. Whole original27 ZIP402,143,526bytes digest/size/SHA/CRC independently PASS; physical20/21 and atomic56/12+16 semantic replay PASS, not new browser trials. Source original483files each physical/atomic/checks match Git plus loader/Vite/browser evidence; six formal source artifacts FAIL. [Original receipt](docs/maintenance/storage-physical-stage3b12/b326ee7-original-artifact-receipt.json), [independent source](docs/maintenance/storage-physical-stage3b12/b326ee7-source-audit-receipt.json), [semantic replay](docs/maintenance/storage-physical-stage3b12/b326ee7-semantic-replay-receipt.json).
- GUI completed original6/1128/592/132 ordinary PNG, then capture drain failed on missing dist __audit_storage_writer.html; six failure PNG also preserved. after rejected extra INCOMPLETE preview record. These are evidence-capture defects, not declared product failures, and original FAIL is not converted to PASS.
- Same-input repair: apply=build and buildStart capture exclude preview config from creating an unexecuted build; original INCOMPLETE refusal remains. Seven existing route.fulfill title-only documents are exact helper-literal/actual-response evidence, not dist assets; modified or injected-script responses and unknown paths remain rejected. Atomic constant HTML is additionally bound to its Git helper. Local source20/Vite12/browser5 PASS; initial test regex selecting an unrelated body was corrected as a test-harness error. No product/expected result/timeout relaxation.
- Public document cleanup is prepared in [Draft149](https://github.com/tetsujisugimori-coder/calculator-memo/pull/149), ref #148, not merged; main refs, denied2 comments and history/sharing UNKNOWN remain blockers. Original32596e3 multitab actual-send-required FAIL is independently preserved; next substantive b326 run passed unchanged multitab. Cause of prior recording order remains UNKNOWN; no unchanged rerun or assertion change.
- Initial GitHub app connector MCP handshake failed; direct authenticated GitHub CLI/API supplied all repository/Issue/PR/run reads and permitted operations. Private Library tools are unavailable here; current ZIP preservation is Windows-local GitHub original download/readback, not a new Library copy/readback. No private acquisition URLs/IDs published.
- Local typecheck initially included the separate document worktree under work/ and reported three worker/db environment type errors. Moved that clean worktree with git worktree move to the checked temporary directory, without deleting files or changing tsconfig; same typecheck then exit0. This local contamination failure is retained, not product failure or CI success.
- Overall PARTIAL/limited merge NO, refs #146/#147. This final source/document candidate's own exact-HEAD CI and original artifacts must be checked; earlier PENDING/FAIL remains history. No main write, force push, merge, publication, production writes/migration/restore, or automatic retry after UNKNOWN. Stage3B HOLD and false execution/write authority maintained.


## 2026-11-15 (JST): PR147 Vite input/output and browser-delivery source chain
- Added actual Vite transform/HTML input capture and generated chunk/asset bytes; raw inputs are compared to Git/snapshot, derived inputs remain distinct, output first-party module coverage is required. Actual browser response bytes bind physical HTML and fixture scripts / atomic fixture scripts / formal GUI built assets; all20 physical /56+16 atomic /exact GUI conditions require script receipts. Capture manifests remain original CI artifacts, later audit receipts are supplemental.
- Independent Node20/Vite11/browser3 controls PASS; actual earlier-transform1byte fault rejects UNKNOWN, HTML generation hook omission reproduced and fixed by post-order hook. Local Pages diagnostic115 raw inputs/1derived/138 outputs, no unknown input; Windows disk snapshot only, not formal Git equality. Typecheck0, target lint0. New exact-HEAD CI remains pending and cannot inherit old results.
- Candidate32596e3 atomic run43711730362 failed existing formal-split workflow-format contract after inline NODE_OPTIONS insertion. Corrected env layout without altering original regex/assertions; local formal-split11/11 PASS. Source after correctly failed because browser was not executed. [Original failed ZIP receipt](docs/maintenance/storage-physical-stage3b12/failed32596e3-artifact-receipt.json): artifact14160548766,7,983,755bytes, official digest/size/SHA/482CRC PASS. No unchanged-failure rerun.
- [Baseline a879 original27 ZIP receipt](docs/maintenance/storage-physical-stage3b12/baseline-original-artifact-receipt.json):176,377,841bytes; all original GitHub ZIP digest/size/SHA/CRC PASS, GUI6/1128/592/132 independently reaggregated. This is current GitHub download, not new private Library readback; old d679 set175,590,022bytes is separate. Original files retained in ignored work directory.
- P2 same original20/12 independently replayed; existing53 plus reconstructed extra47 Node cases total100PASS. Extra46 names/semantic reasons match historical receipt, but missing old mutation input bytes are not invented. Saved-evidence replay is not new browser execution.
- refs #146/#147, dependency #148. Public-boundary denial/owner-admin remedies remain unresolved, access UNKNOWN; PARTIAL/limited merge NO. No product writes, expected-value/timeout changes, merge or publication. Stage3B HOLD / false execution/write authority / no retry after UNKNOWN remain. [Source scope](docs/maintenance/storage-physical-stage3b12/SOURCE-PROOF.md).


## 2026-11-15 (JST): PR147 runtime source and public-boundary reacceptance
- Baseline a879727bfd4ec5701c6e8ce70ece3278a35b159d/tree ec8d816875aa8330aa1184485b6abf118cfbd519; latest main ffd99fc404328c35bc365d8587c204e6174e5e66; clean existing PR branch continued without replacing prior fixes. GitHub baseline14 success/conditional1skip directly confirmed; not new-source results.
- Added original pre/post selected source bytes/size/SHA256/Git blob receipts, PR/checkout/tree/workflow execution SHA distinction, actual ESM load/CJS compile bytes and required entrypoint checks in physical/atomic/formal workflows. [Scope and remaining UNKNOWN attribution](docs/maintenance/storage-physical-stage3b12/SOURCE-PROOF.md). No product or test expectation/timeout change.
- Independent source controls and original P2 regression are retained/run separately from new browser observations. Initial Windows checks: P2 normal20 and52 mutations accepted/rejected as expected; physical discovery symlink EPERM and existing Linux shell/timeout contracts fail in this environment. No changed expectations. Target ESLint succeeds. New exact-HEAD formal CI/artifact receipts remain PENDING and must be checked on this commit itself.
- [Public inventory](docs/maintenance/storage-physical-stage3b12/public-reference-followup.md): two previously denied comment edits remain untouched; separate three-document cleanup tracked in [Issue148](https://github.com/tetsujisugimori-coder/calculator-memo/issues/148). Supported owner/admin redaction/access-revocation routes researched, not completed. External access/history/private archive readback UNKNOWN. No private URLs/IDs copied.
- Prior PENDING, old FAIL, original ZIP and reviews retained. Independent reviewer identified preload-only/workflow/execution-binding false acceptance in initial new verifier; fixed binding and explicit load-set requirements before submission. Final independent results in source-review receipt. Whole bundle/browser attribution still UNKNOWN; PARTIAL/limited merge NO, Stage3B HOLD and false write/execution authority maintained.
- Related [Issue146](https://github.com/tetsujisugimori-coder/calculator-memo/issues/146), [Draft PR147](https://github.com/tetsujisugimori-coder/calculator-memo/pull/147). No merge/publication/real-data write. Revert this additive evidence change to roll back; no data conversion.


## 2026-11-15 (JST): PR147 physical auditor P2 three-part correction
- Previous limited YES at d679 is superseded by review5908839661: three evidence false-accepts, not observed product corruption. Start f643aaa added only review/LOG; old CI is not new-HEAD evidence.
- Fix: abort/quota protects current/head/receipts/copies while validating legitimate UNKNOWN reservation/HOLD; main/retry event identity/cardinality/order; reload persistent fields plus new boot/session readonly chain. No product fixture/storage path/timeout/expectation change.
- Original reviewer ZIP404671 bytes/SHA d3604e42f0e09baa56a90f30a5dcb75f86946b02d542bbcf8a4a38ac2a137583 retrieved/CRC verified. Exact original script+summary preserved;12 old FALSE_ACCEPT ->12 intended semantic rejections;20 originals accepted. Added53 Node regressions; full Node494, unit3114, lint/typecheck, normal/Pages builds PASS; original21 evidence controls PASS on copied old artifact (not new browser execution).
- Separate reviewer repeated12 RED/GREEN and added46 semantic counterexamples, all rejected; no blocking P1/P2 in locally reviewed correction. Final newHEAD CI/archive pending. Independent receipt under p2-regression.
- Public link inventory: former9 comments vs current8 explained by earlier successful removal from6886093027. Six remaining non-denied comments edited to remove URL only;6886627108/6886671946 remain BLOCKED after permission denial, no retry/bypass. Old review identifier removed via UI; all13 comments and6 reviews read back. Seven of former9 comments now clean, two blocked remain. PR/Issue bodies and submitted reviews contain no acquisition identifier. Private mapping stays outside repository.
- Real Safari/quota/eviction/OS/media NOT_TESTED/UNKNOWN; Stage3B HOLD; executionAllowed=false/writeAllowed=false/authority=NOT_ESTABLISHED. No new publication/merge. Limited merge NO until exact final CI and independent archive acceptance.
- Refs #146/#147. This commit's own CI remains to be checked; previous results remain historical.

## 2026-11-15 (JST): Stage 3B-12 独立レビューでP2を3件再現
- 対象HEAD d6790765a17e1f75a7597ffe8712f95c0f06975b。原physical20行の正常受理と、abort/quota後の状態破損・別操作/ページイベント・reload後receipt/head破損の6種類×2engine=12件誤受理を確認。総合PARTIAL、限定マージ推奨NOへ改訂。原実行の破損発生を意味しない。
- 原ZIP27本/175,590,022 bytesのサイズ・SHA/CRC、正式GUI6/1128/592/132、局所15Node成功を確認。実機・物理耐久NOT_TESTED、HOLD/実書込み禁止は継続。Library取得リンク残存は別の未完了項目。
- [レビュー本文](docs/reviews/pr-147-20261115-122418-JST.md)、関連Issue #146 / PR #147。今回は文書記録のみで実装修正なし。文書追加後HEADのCIはPR Checksを参照し、旧HEAD成功を流用しない。

## 2026-11-15 (JST): Stage 3B-11 negative-control winner binding
- Stage3B12 run43658397718 at017b succeeded20 cases/21 evidence controls. Existing Stage3B11 run43658397633 passed56 cases but its negative audit rejected Chromium early-success evidence: update-b won, while helper required update-a. Original runner and independent validator both correctly rejected missing readback. This was helper over-rejection, not product success or an undetected semantic fault.
- Preserve both actual engine diagnostics. Bind exactly one VERIFIED update-a/update-b call and its tx/page/boot/operation rather than assuming a scheduling winner; apply same binding to scope mutation. Zero/multiple/foreign/missing evidence stays rejected. No runner, product, expectation, timeout or browser skip changes. Same captured Chromium RED before/GREEN after; WebKit retained. Independent review and next exact-HEAD CI are separate requirements.
- Original physical/atomic ZIPs are retained in Library with API digest/CRC verification; final evidence and GUI acceptance remain pending. Draft/HOLD and physical NOT_TESTED unchanged. Refs #146/#147.

## 2026-11-15 (JST): Stage 3B-12 CI discovery failure correction
- PR #147 / Issue #146, HEAD613c run43653999264 attempt1: native Chromium/WebKit 10 cases each completed; evidence controls stopped before mutations because `physical-browser.log` and `physical-browser-timing.json` were counted as suite directories (3 != 1). Original failure ZIP14138556486 retained; SHA256 fc9c8e9a34869a7b663a6734a173b8f64903b6d337a596a8feb16270f346ebbd, 2,038,876 bytes, CRC60 verified.
- Correct directory discovery using Dirent.isDirectory; retain exactly-one constraint and reject zero/multiple/symlink-only candidates. Same CI sibling-file counterexample RED before correction, GREEN after. No case/timeout/expected outcome relaxed; no product changes. New exact-HEAD CI and artifact audit remain pending and must not inherit613c successes.
- Overall PARTIAL / physical NOT_TESTED / limited merge NO pending final evidence. Stage3B HOLD and real-data prohibition unchanged.

## 2026-11-15 (JST): Stage 3B-12 isolated physical observation foundation
- Base merge ffd99fc404328c35bc365d8587c204e6174e5e66 / tree 536ba2539a7c868a7d30bd237150c90f1d3c4b80 verified; clean dedicated clone. Refs #146. Draft PR not yet created.
- Reuse unchanged Stage3B11 native atomic fixture on a dedicated loopback origin. Add observation auditor, manual synthetic page/protocol, fixed 20 cloud cases and evidence faults. Product code, storage, existing CI budgets and formal GUI expectations unchanged.
- Physical Safari/private/standalone/background, real quota/eviction/OS interruption/media durability NOT_TESTED/UNKNOWN. Manual page namespace reopen support and public HTTPS availability remain incomplete; no publication authorized or performed.
- Initial node checks passed; exact final HEAD browser/CI/independent review/archive pending. Results must be read from final PR checks and raw evidence, not inferred here. Stage3B HOLD; executionAllowed=false; writeAllowed=false; authority=NOT_ESTABLISHED; UNKNOWN never authorizes replay.
- Revert only new test/docs/workflow files to undo. No real data changed. Limited merge recommendation pending, physical acceptance NO.



## 2026-11-14 (JST): Stage 3B-11 提出候補の受入とWindows原証拠保全

- 受入対象の実装HEAD `39f04dd8e0182e976b51422486a53f58be2f995b` / tree `6aa8df3a3bb60e86f4c60914098b5ee2871356b8`。保全候補2b750222と最新レビューf0c0c336を通常merge/commit/pushで保持しGitHubから読戻し。初回5141bfdと第2回0f98d652の負対照FAILは削除せず、主transactionの故障注入対象とnative診断理由の対応を局所修正。製品・validator・fixture本体・Node原試験・正式GUI条件・既存時間予算は不変更。
- 環境と通常回帰: GitHub Actions Ubuntu24.04 / Node22.13.0。全Node契約433/433・skip0、単体135files/3114tests、lint exit0（既存warning3）、型検査・通常build・Pages build exit0。Windows Node24.20.0の固定16局所試験と、原ZIP中の旧Node24.22.1実測は別証拠。
- [隔離atomic run43596639007/attempt1](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/43596639007): Chromium/WebKit各28正常、証拠変異12、実browser故障16を全実行。原artifact14114927100は6,566,965 bytes / SHA256 `c5ca7b895f95d7fad8604ed47129b2c067228f138368114f866a14307ae187ae`。別担当が206CRC、正常/故障72traceのhash/CRC、同一HEAD/tree/run/attempt、原票とsummary・ケース集合・cleanupを再照合PASS。
- Node正常準備0/200msと失敗exit誤成功・stageログ欠落各2条件は、各TAP blockの理由/actual/expected、原log hash、限定wrapper変異とcleanupを独立再確認。ready/stalled/closed124順序・TERM・timing124・fixture shell/子孫ESRCHは不変の試験本体がLinuxで成功。inner一時fixtureの原log/PIDは従来finallyで削除される限界を残す。過去無計測失敗の一意原因・外側watchdog発火時の全子孫停止は未確定。
- E-abortは同一主txの開始/読取/比較/書込要求/abortとcomplete不在、G-lost-ackはcomplete/receipt/独立readbackを両engine原票で確認。UNKNOWN・HOLDと自動再試行禁止を維持。観測結果と実commitを混同しない。
- [正式GUI run43596638947/attempt1](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/43596638947): 既存6条件/1128checks/592geometry/132PNG、成功trace0、touch各1344を維持。6原ZIP＋aggregate＋CI独立manifestを実取得し、別担当が既存監査器でWindows独立再集計PASS。PNG全hash/chunkCRC/decompress、geometry、inventory、provenance、配信HEAD/run/attemptが一致。originalsInventorySHA256 `a077bbfbb29c30c78c46d505a7e35ce406560994cbf1fc885aa2bb55722d71c0`。Windows監査の初回長パス展開失敗は元エラーを残し短い別領域で解消、原ZIP不変。
- 実装39f04ddの14workflowはterminal、13success・条件外PR113 diagnosticの1skip。独立レビューで今回範囲の未解決P1/P2なし。これは記録前実装HEADの結果であり、**本記録を含む新しい最終HEADのCI/原artifact監査は [PR #145 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/145/checks) と同PR/Issueの最終SHA/run付き追補を参照**。この記録自身の未確認成功を先取りしない。
- Windows保全先 `承認済みWindows保管先のPR-145専用領域`。原ZIP23,798,010 bytes/SHA9675c8bf...は独立コピー読戻し一致。旧候補ZIP・固定反例・全履歴・初回/第2回の失敗および修正pushによる旧正式GUI取消をHEAD別に保持。最終記録HEADの原artifact/履歴bundle・全hash台帳と別領域復元の完了結果もPR追補で報告する。作業cloneは `Windows上のStage3B11復元作業領域`（元ローカルmain未更新）。
- Refs [Issue #144](https://github.com/tetsujisugimori-coder/calculator-memo/issues/144) / [Draft PR #145](https://github.com/tetsujisugimori-coder/calculator-memo/pull/145)。戻し方はこの隔離試験/文書/追加CIだけを通常revertし原証拠を保持。実データ変更はない。
- Stage 3B HOLD / executionAllowed=false / writeAllowed=false / authority=NOT_ESTABLISHED。実データ・製品保存経路・移行/実復元・UNKNOWN後自動再試行は禁止。実機Safari/private/実quota/eviction/媒体耐久性/OS強制終了/非協調旧writer完全排他はUNKNOWN/NOT_TESTED。テスト・文書に限定したマージ推奨は最終記録HEADのCI・独立原証拠監査完了後に判断し、製品HOLD解除とは分ける。Draft解除/マージ/公開/ブランチ削除/main更新なし。

## 2026-11-14 (JST): Stage 3B-11 Windows復元と履歴を保持した正規提出

- Windows原ZIPをsize 23,798,010 bytes / SHA-256 `9675c8bf4432976cd8a934339e72b6bbe88a22aa56cb0226c4e44836b6fc14d0`、132 CRC、manifest131全サイズ/hashで照合。RESULT.mdに従い別cloneへ候補 `2b7502227228654857b2393936285a2cd76c50ad` / tree `d1334fb9af8ed13586745639e25a2978c28efb28` を復元しfsck --full成功。原ZIP・内包旧ZIP・原反例・失敗ログは変更しない。
- 最新レビュー文書HEAD `f0c0c3362860e57cf596058256c8852fff034a11` を通常merge `8763d928f291708a874204ad9f7bef32b50db296` で保持。Windows checkoutの改行変換を独立担当が検出し、当該cloneのautocrlfを停止してGit archiveから原バイトを復元。ローカルmainは更新しない。
- 第一希望は既存Linux環境での全受入。WindowsにはWSL distributionがないため、既存Actions Ubuntu24.04 / Node22.13.0を使用する。過去Node24結果は別の証拠。既存隔離atomic jobへ全Node契約と、同一0/200ms入力の正常対照・失敗exit誤成功・stageログ欠落各2条件（4故障検出）を追加。故障は専用一時コピーに限定し、原wrapper・製品・既存GUI・時間予算は不変更。
- 独立レビューで追加runnerの「片条件が別原因で失敗しても全体log中の理由で誤受理」を固定反例2件と診断付き4件で再現。各startup TAP blockのfailureType/reason/actual/expectedを個別検査へ修正。同じ6反例を拒否し正常GREEN2条件・意図RED4条件を維持する9局所検査を独立確認。原入力・旧RED・修正後監査を `independent/node-timeout-parser/` へ保持。
- 初回提出 `5141bfd1` / run43595322176/attempt1はNode契約とChromium/WebKit各28正常成功、負対照は `undetected-evidence:wrongScope` でFAIL。原artifact14113344348（SHA256 `16702139b83b00e985ff1329c6aedab51d4678d0905c7207925880df73426770`）を無変更取得。注入が予約txを対象にしていたため、主txをjournal結果txId/page/boot/operationで一意選択へ修正。同一原票の正常受理・旧注入見逃し・修正注入complete-store-scope拒否を3固定試験で確認。原raw/summary行と入力形式取り違えの初回ローカル失敗も保持。
- 修正候補 `0f98d652` / run43595932071/attempt1は全Node・両browser56正常成功、browser故障4件目abort-successで旧診断名期待と現行verified-native-chain:tx-completeが不一致。原artifact14114536673（SHA256 `a1c9d28bc146072101bc5890fa1b2670aa145f215e82156873950487c33e6d0f`）を保持。validator/fixture/正常期待を弱めず、abort/early-successの理由を現契約のcomplete/readback不在へ束縛し、同一主txのnative原票も確認する。失敗後のFAILラベルだけで拒否を確認せず、診断cloneで原票内容の独立再拒否を要求。全16browser変異の個別結果を完走保存する。元失敗と修正後は別HEADとして扱う。
- 検証結果: 原保全物の照合と復元PASS。提出後の全Node・単体・lint・型・両build・両browser28ケースと故障対照・正式GUI6/1128/592/132・原artifact独立監査は、この記録commitの最終HEAD ChecksとPRのSHA/run/attempt付き結果で確認する。現時点の未実行を成功としない。
- Refs [Issue #144](https://github.com/tetsujisugimori-coder/calculator-memo/issues/144) / [Draft PR #145](https://github.com/tetsujisugimori-coder/calculator-memo/pull/145)。原失敗と過去レビューを保持。Windows原ZIP: `Windows上のcalculator-stage3b11-node-reaccept-2b750222.zip`。最終原artifact保全・独立読戻しは確認待ち。
- Stage 3B HOLD / executionAllowed=false / writeAllowed=false / authority=NOT_ESTABLISHED。外側watchdog全子孫停止、過去無計測失敗の一意原因、実機Safari/媒体耐久性は未確定。実データ/製品接続/UNKNOWN自動再試行なし。全受入前のマージ推奨NO、Draft解除・マージ・公開・ブランチ削除なし。

## 2026-11-14 (JST): Stage 3B-11 Node timeout契約の準備境界

- Library保全ZIP（12,388,155 bytes、SHA-256 c04fae8f2d0dbd5213d7218dd23792b36aaf7d16c0db5880061be2892d40c318）を新領域で実取得。CRC198、manifest197、候補8cac179/tree664cab4、Git整合性を独立照合。remote c73ad183のレビュー文書を通常mergeし両履歴を保持。
- 旧timeout試験は単独再実行では成功。200msの固定起動遅延を100ms予算内へ置く対照で、marker前のTERM/124を再現。当時の失敗原因を一意に立証したものではない。production wrapperやCI時間制限は変更しない。
- 試験fixtureのNode準備を処理予算から分離。0/200ms準備、ready→stalled marker→GNU timeout 124、TERM、stage timing、shell/子孫の終了とreapを確認。100ms処理・200ms kill-after・内2s外5s上限を維持。外側watchdog発火経路の全子孫停止保証は未検証。
- 編集中局所検証: Node410/410、固定監査58/58、unit3114/3114、lint/type/Pages build成功。最終commit後の再受入と区別する。最終候補の結果はPR #145/Issue #144への実測追補を参照し、未確認CIを成功としない。
- 通常push dry-runはUsername不足、候補8cac179のGitHub commit objectは404。履歴を捨てるsquashやforce更新は行わない。正規の同一履歴提出はBLOCKED。WebKitは7共有ライブラリ不足でNOT_TESTED、正式GUI全6条件と最終HEAD CIは未完了。
- Stage 3B HOLD、executionAllowed=false、writeAllowed=false、authority=NOT_ESTABLISHED。製品接続・実データ書込みなし。限定マージNO。保全先: 本人限定保管先（取得先は非公開管理） 。旧失敗・原票・文書を保持。

## 2026-11-14 (JST): Stage 3B-11 原票保全とabort監査の再開

- Library保存・実再取得・独立hash/CRC/復元照合後、候補d03f44aを別作業領域へ復元。元領域は変更せず、remoteレビュー文書57b0c73を通常mergeで保持。
- 同一の未提出abort原票削除反例を修正前6 PASS/1 FAILで再現。主transactionの開始・scope・読取・照合・書込要求・native abort・complete不在と、page/boot/session/operation束縛を検査。write request成功をabortの必須条件にしない。
- Gの擬似ack消失はUNKNOWNと実commit・最終独立読戻しを別照合。実通信切断やOS停止の証明ではない。
- 局所監査35件と新規19件成功。全ブラウザ・正式GUI・最終CI・原artifact監査はこの記録時点で未完了、限定マージNO。Stage 3B HOLD、製品接続禁止を維持。
- Refs #144 / PR #145。保全と復元監査（本人限定記録。取得先は非公開管理）。旧失敗票・レビューは保持。


## 2026-11-14 (JST): Stage 3B-11 隔離原子更新検証の着手

- Issue #144。PR #143 のマージと最新 main 164dcaf0e630cc5a1464283b9847656d602fa734 を確認し専用枝を作成。
- [実行前計画](docs/maintenance/storage-atomic-stage3b11/README.md)を固定。既存 token/receipt と実ブラウザ原票基盤を調査し、同一 IDB transaction 内の再照合を隔離合成環境だけで検証する。
- Stage 3B HOLD・実データ書込み禁止は維持。製品保存方式・正式GUI契約は変更しない。
- 初期計画時点の実装・試験・独立レビュー・CI・保全は未実施。結果は実行対象SHAごとに記録し、既存成功を流用しない。

## 2026-11-11 (JST): Stage 3B-10 実ブラウザ複数タブ検証を開始

- 追加の独立反例で原因writer記録の全脱落、checking表示に隠れた通知失効漏れ、別条件traceの流用を確認。期待writer列・読取とcommitの対応・競合順序・通知失効・実validation中のchecking・条件別原票/traceの一対一対応を補強。19局所検査と未改変30原票の再照合が成功し、24原票変異を最終CIで検証する。WebKit正常系とChromiumのみの実ブラウザ変異検証を区別し、WebKit変異はNOT_TESTEDと明記。
- [Draft PR #143](https://github.com/tetsujisugimori-coder/calculator-memo/pull/143)。初期独立レビューで操作原票全体の脱落・未生成IDの途中復活を誤受理するP2を確認。元反例を保持し、必須操作履歴・ID生成・操作区間内の読取り・許可結果の対応を照合する修正と13局所検査を追加。最終HEADのCI・原票・独立再受入はPRの実測報告に分離する。
- [Issue #142](https://github.com/tetsujisugimori-coder/calculator-memo/issues/142)。PR #141 の merge と最新 main `6b7d46d2dd98058968860802c56eb2edd043dcf7` を確認し、`test/real-multitab-stage3b10` の専用 checkout を作成。既存 lifecycle・session・原票照合の基盤を再利用し、実 BroadcastChannel/Web Locks/IndexedDB を隔離合成領域で検証する。
- 製品保存経路・保存形式・既存正式 GUI の 6条件/1128 checks/592 geometry/132 PNG 契約は変更しない。専用原票で通信順序、資料失効、ABA、競合、ライフサイクル、異常系と検証器の負対照を確認する。
- [Stage 3B-11 設計候補比較](docs/design/storage-compare-use-stage3b11-research.md)は設計と検証条件のみ。製品実装は別 Issue・別 Draft PR。最終実測値・失敗履歴・CI・独立レビューは Issue/PR の対象 SHA 付き報告へ記載する。この時点で未実行・未完了の検査を成功扱いしない。
- Stage 3B HOLD、executionAllowed=false、writeAllowed=false、authority=NOT_ESTABLISHED。実ユーザーデータ非アクセス、実書込み・移行・保存先切替・マージなし。/tmp の容量不足を避け専用 workspace TMPDIR を使用し、共有成果物は変更しない。

## 2026-11-10 (JST): 判断資料の自動失効研究（Issue #138）

- PR #137のマージを確認し、main `6173c9a3507195b476a8c1db356e1611702802db` から独立ブランチを作成。既存reconcilerと判断資料builderをそのまま再利用する。
- 隔離合成fixtureにVALID／STALE／UNKNOWN、fingerprint・世代・authority・backup・選択条件照合、通知と利用直前再照合、非同期応答無効化、明示再生成を追加した。既存製品コード・保存領域・正式GUI契約は変更しない。
- 初版39単体と全3054単体・lint・型検査・両buildがローカル成功。独立レビューで、並行照合により観測済みABAを捨てるP2を再現し、同IDの照合を直列化。同じ反例の旧版REDを保全し、修正後再検証を追加。最終HEADの全CI・6条件原票・独立レビューはDraft PRのSHA付き結果で確認する。本記録では未完了を成功扱いしない。
- [Issue #138](https://github.com/tetsujisugimori-coder/calculator-memo/issues/138)。設計・再現手順は `docs/maintenance/storage-decision-lifecycle-stage3b8/README.md`。[Draft PR #139](https://github.com/tetsujisugimori-coder/calculator-memo/pull/139)。
- 未観測ABA、非協調writer、複数保存先の非原子的読取、照合後TOCTOU、実機Safariは保証対象外。Stage 3B HOLD、実書込み禁止、マージ禁止を維持する。


## 2026-11-10 (JST): PR #137 再開と最終HEAD再受入

- 最新mainを再取得し、`bfa35325c784d49cd8af520f9eb3cd6a47be2f92` が保全済み修正 `500f4a302a3a5eb926dc560233a7c8a61e5a27e5` の祖先であることを確認。PR #136側とPR #137側の記録は両方保持する。製品コード、builder、workflow、lockfileは再開時に変更していない。
- 検証fixtureと判断資料のGitHub保存を再開。過去の停止記録・旧HEAD失敗・ローカル原ログは削除せず保持する。READMEに試験専用層と未実装境界を追記。
- この記録を含む最終remote HEADの全CI、正式GUI原6成果物、別担当レビューの結果は [PR #137](https://github.com/tetsujisugimori-coder/calculator-memo/pull/137) のSHA・run付き追補へ記録する。本記録時点は再確認中で、過去HEADの成功を流用しない。
- [Issue #135](https://github.com/tetsujisugimori-coder/calculator-memo/issues/135) 全体は未完。Stage 3B HOLD、Draft維持、マージ・本番公開・実データ書込みなし。検証結果と限定マージ可否は別に判定する。

## 2026-11-09 (JST): PR #137 Stage 3B-7B fixture整合性修正

- 旧CI 42420517862の原票から候補2のraw9文字/length18の不整合を確定。builderの拒否は正しく、fixtureを原文由来のlength/hash/algorithmへ修正。旧反例拒否と実reconciler接続を含む16単体をローカルで確認。
- 最新mainのPR #136統合を既存枝へ取り込み、LOG競合は双方保全。製品・builder拒否条件・正式GUI契約は不変更。
- [原因・原失敗・再現と限界](docs/maintenance/storage-recovery-decision-stage3b7b/reacceptance-20261109/README.md)。全体CI・原GUI artifact照合・独立レビューはPR #137の最終HEAD記録で判定し、先取りしない。
- Issue #135 / PR #137。Stage 3B HOLD、executionAllowed=false、writeAllowed=false、authority=NOT_ESTABLISHED。hashの真正性、最新観測への失効、製品UI、実機環境は別の未検証範囲。Draft維持、merge/本番実書込みなし。

## 2026-11-09 (JST): PR #136 行内部分実行のP2局所修正

- 必須8ケースの名前・一意性・GREENと、engine/width必須8条件の完全一致を検査する。順序変更は許容し、欠落・重複・未知値・終了失敗は拒否。製品・保存形式の変更なし。
- 旧HEAD 91b0a7392a93193ad3af967472341870f35f8d02の原証拠を保持。独立再受入と最終CIは確認待ち。
- 関連 Issue #134 / PR #136。Stage 3B HOLD、executionAllowed=false、writeAllowed=false、authority=NOT_ESTABLISHEDを維持。実機Safari/private/実quota/媒体/OS強制終了はNOT_TESTED。


## 2026-11-07 (JST): Stage 3B-7A 未検証環境の安全確認（準備・原票補強）

- [Issue #134](https://github.com/tetsujisugimori-coder/calculator-memo/issues/134)。PR #133統合後のmainから独立branchで開始。実機Safari/private browsing/実quota/強制終了/媒体永続性は未検証（NOT_TESTED）、安全な隔離環境がないまま破壊的試験は行わない。
- [設計](docs/design/storage-environment-stage3b7a.md)・[検証台帳](docs/maintenance/storage-environment-stage3b7a/verification.md)。Stage 3B-6独立runnerの初期ロード失敗でrow/エラー/途中証拠が消えないよう局所修正し、未完走/欠落を成功にしない。
- 自動検証・独立再レビュー・正式GUI・最終CIはPR作成前時点で未実行。既存1128/592/132は期待契約のみ。executionAllowed=false、Stage 3B HOLD、実書込み/実移行/実救出NO。Draft PRで提出、マージ・公開なし。


## 2026-11-07 (JST): Stage 3B-7B 手動復旧判断資料の純粋生成（実行なし）

- [Issue #135](https://github.com/tetsujisugimori-coder/calculator-memo/issues/135)。PR #133統合後mainからStage 3B-7Aとは別branch。Stage 3B-6合成診断結果の全候補/全所見/未取得情報を落とさず復旧判断用資料に変換し、勝者選択/復旧実行はしない。
- [設計](docs/design/storage-recovery-decision-stage3b7b.md)・[検証台帳](docs/maintenance/storage-recovery-decision-stage3b7b/verification.md)。source/targetをsynthetic namespaceに制限し、CONSISTENTでもHOLD、executionAllowed=false、writeAllowed=false、authority=NOT_ESTABLISHED。環境未検証はNOT_TESTED、候補原文は判断資料から除外。
- 合成unit反例を追加。Vitest/型・lint/両build/正式GUI/最終HEAD CI・別担当独立レビューは実行前時点でNOT_TESTED。従来GUI1128/592/132は過去の契約期待値で、今回実施として数えない。製品保存経路不変更、マージ・公開なし。


## 2026-11-07 (JST): Stage 3B-6 読取り専用照合と手動復旧判断基盤

- [Issue #132](https://github.com/tetsujisugimori-coder/calculator-memo/issues/132)。PR #131統合main ce87b7cから専用branchで開始。既存records/journal形式とvalidatorを再利用し、製品差分・実データwriteなし。
- [設計](docs/design/storage-reconciliation-stage3b6.md)と[検証台帳](docs/maintenance/storage-reconciliation-stage3b6/verification.md)。複数所見を保持し、CONSISTENTと実行許可を分離。欠落receipt/全消失/巻戻り/ABA/捕捉gapをUNKNOWN等で保持し、勝者推測や未捕捉原文再構成をしない。
- 初期dirty局所29単体・26Node証拠契約・型検査成功。最終HEAD CI・正式GUI・独立レビュー前のためマージ推奨NO。既存1128/592/132の過去成功は加算しない。
- HOLD、executionAllowed=false、実移行/救出/統合/本番切替NO。Draft解除・merge・公開なし。

## 2026-11-06 (JST): Stage 3B-5 片方向移行・分岐救出の隔離検証を開始

- [Issue #130](https://github.com/tetsujisugimori-coder/calculator-memo/issues/130)。最新 main `eb8fd95bb28e992963aba3b47a14529949736058` と Stage 3B-4 #128 / #129、実装・レビュー・CI台帳を確認し、別 checkout / `feat/stage3b5-isolated-migration` を作成。同目的の Issue/PR/branch は見つからなかった。
- 目的は合成 localStorage snapshot から隔離 IDB への片方向移行、旧 writer 由来の分岐検出と非破壊保全。Stage 3B-4 原子的 adapter を再利用し、跨 backend の原子性は主張しない。状態と故障注入、読み取り専用 preview、独立レビュー、最終 HEAD CI・原 GUI 成果物監査を実施予定。
- [設計](docs/design/storage-migration-stage3b5.md) / [検証台帳](docs/maintenance/storage-migration-stage3b5/verification.md)。着手時点の実装・各検査は NOT_TESTED、Draft PR は未作成。過去 1,128 checks / 592 geometry / 132 PNG は期待契約であり今回成功ではない。
- 初期 local commit `feedd810` の独立反例で journal の namespace / genesis 照合不足と、救出後失敗＋診断保存失敗時の再起動 HOLD 欠落を発見。原 RED と修正後の独立4件 GREEN、旧／新 native driverを保持。証拠検査器も failed summary / null observation / dirty / 不正時刻を拒否へ修正。ローカル型・lint・両 build・既存 Node 契約261件・新 validator24件は成功。native はローカル IPC 拒否により未実行で、Actions を待つ。詳細と正確な対象は検証台帳へ記録する。
- 本番保存経路、実ユーザーデータ、選択復元 `executionAllowed=false` / Stage 3B HOLD を維持。旧原文の削除・自動統合・UNKNOWN 自動 retry・本番 authority 切替・Draft解除・merge・auto-merge・公開は行わない。隔離受入と限定 merge 推奨は別判定、実データ移行許可は必ず NO。

## 2026-11-06 (JST): Stage 3B-4 隔離IndexedDB基盤・authority/UNKNOWN停止

- [Issue #128](https://github.com/tetsujisugimori-coder/calculator-memo/issues/128)・[Draft PR #129](https://github.com/tetsujisugimori-coder/calculator-memo/pull/129)。開始HEAD `a68dd5a6ecb3ca1ad57015d835c84266f053d0a4`、main `f22b854c3ef564513b6aace8f0da1b48a47c461c`、cleanな別checkoutを確認。製品Facade/localStorage/全writerは不変更。
- [設計](docs/design/storage-idb-stage3b4.md)・[検証台帳](docs/maintenance/storage-idb-stage3b4/verification.md)。同期FacadeのPromise化を避け、試験領域に独立非同期adapterを追加。永続intent完了後、同一IDB transaction内でcurrent/token/copy/receipt/intentを検証・更新しcompleteで確定を観測。原文保持、8コピー上限、世代/operation/incarnation照合、read-only authorityと旧LS分岐検出を実装。
- 独立反例で外側lock失敗後のUNKNOWN再起動許可、矛盾intent、root-relative import迂回のREDを保全。永続診断・live instanceの観測分離・async境界fence・scanner正規化で修正し、修正後の独立再受入とCIを別記する。過去READBACK_MATCHだけでは新instanceを許可せずHOLD。復旧unlock APIは未実装。
- ローカル全既存2820試験/239 node契約、型、通常/Pages buildは成功。新規単体44件は成功。ローカル既設Chromiumはdirty source実測、WebKit取得は環境CDN拒否で未実施。初回専用CI42200515926は作者両engine成功・独立WKのDB列挙oracle失敗を記録。直接openのversion0/schemaなしと正常DB負対照へ改め、元FAILを保全。別環境レビューのclose後旧queue復活と遅延authorizeを独立RED再現し、固有session識別で遅延処理・結果返却もfence。Vite globの独立反例を追加して拒否、正常browser再起動とkeepalive付きnative transaction中の実page終了を4幅で追加検証。正式GUI原6artifactを別runnerで取得し公式集約器をimportせず再集約する独立監査jobを追加。PNG原bytesのCRC/展開/寸法/SHA256・元inventory・1128/592/132を照合し、22反例と既存79契約成功。全Node261件で追加job配置による旧4契約の文字列混入REDを検出し、条件を変えずjobを移動して261/261成功、原ログ保持。最終HEADの両browser/正式6条件/原artifact照合は最終CIと台帳・PR本文で実測を追記する。未完了を先取りしない。
- executionAllowed=false / Stage 3B HOLD / 選択復元実保存NOを維持。移行・二重write・本番authority切替・公開・main直接push・Draft解除・mergeなし。実機Safari/媒体永続化/実quota/transaction中の終了・復旧UX等は未検証または次工程。

## 2026-11-06 (JST): Stage 3B-3 全writerを共通Storage Facadeへ統合

- [Issue #126](https://github.com/tetsujisugimori-coder/calculator-memo/issues/126)・[Draft PR #127](https://github.com/tetsujisugimori-coder/calculator-memo/pull/127)。PR #125 merge後のmain `41c2c0db0ec2b7dde81ada15c98de5316ab690ce`を新規checkout、重複PRなしを確認し `feat/stage3b3-storage-facade` で実装。main直接変更・マージ・デプロイなし。最終HEADのCIとartifact確認はPRのChecks/最終本文へ実測を追記する。
- [設計・全writer追跡](docs/design/storage-facade-stage3b3.md)。6 sink / W1〜W16と未使用saveDataを共通Facadeへ接続。ordinary/reset/preserve/full-restore/recovery-deleteを区別し、read-only codec・既存queue/Web Locks・唯一のlocalStorage adapterへ分離。JSON v1/原文/保全8slot互換を保持。
- 従来のset返却後attempt記録と保存後不一致CONFLICTを変更し、mutation呼出前attempt・例外/不一致UNKNOWN・同Storage identityのruntime HOLDへ。初期化と保全失敗にもUNKNOWNを伝播する。同期delete迂回とlock例外の反例を独立確認対象にした。永続世代/receipt/再起動HOLD/IDB本番切替は未実装。
- [検証・原失敗・残件台帳](docs/maintenance/storage-facade-stage3b3/verification.md)。AST静的契約、隔離gitへ実writer追加のRED→GREEN、単体/故障注入、Chromium/WebKit追加8条件と既存正式6条件を別評価。局所結果を正式1128checks/592geometry/132PNGの代用にしない。
- 初回ローカル全単体2726中2709成功/17失敗（runtime HOLDを同じjsdomで継承するfixture等）を保持し、原因修正と最終回帰を別記する。初回npm既定cache作成不能は許可済tmp cacheへ変更。ローカルChromium起動EPERMは同一試験の承認済escalationでも継続し、起動0を成功扱いしない。CIの隔離runnerで最終確認する。
- 選択復元 executionAllowed=false / Stage 3B HOLD / 実書込み許可NO。旧タブ・非協調writer・ABA・TOCTOU、長期永続化は未解決。実機Safari等NOT_TESTED。独立レビュー・最終HEAD CI完了前のマージ推奨NO、Draftを維持する。
- 提出前再検証は全124files/2820tests、型、lint（error0/既存warning3）、通常/Pages buildが成功。静的/独立scanner/新harness計63契約、既存formal失敗伝播57契約も成功。独立R1の6escape・R2の外側lease喪失後遅延削除・R3のNode24同期lock callback回帰を修正し元REDとGREENを保存。正式GUIと追加8条件は最終PR headのCI原artifactを正本として別確認し、ローカル成功へ混ぜない。
- 初回CI `bec0c6b` の追加GUIは48context中32PASS/16FAIL。原artifact/hashを検証し、閉じたdetails内textboxを開かずfillしていたハーネス不備をtrace/製品sourceから特定。実summaryのclick/tapと可視ready待機を追加し、製品コード・保存oracle・timeoutは不変更。原REDを保存、独立再レビューと新6契約PASS。既存全体復元8条件/Stage3A8条件/Stage3B2隔離試験は同旧HEADで成功したが、新HEADの最終成功とは分離する。
- 第2回 `715808c` は追加GUI43/48。未保存中optional値のpoll不備3件と、765pxの既存sticky電卓がメモ作成を覆う実配置不具合2件を原trace/PNGで区別。中間幅だけstatic化し、展開入力のまま操作可能を検証する。正式6条件はquota後の旧retry期待で停止し、原ZIP/hash一致・144checks/154geometry/36PNGの部分結果と元集約FAILを保存。新UNKNOWN/HOLD・retry0を先に検査し、明示reload後の新操作へ旧確認assertを引き継ぐ。1128/592/132は維持し、増える実touch7回だけ契約へ反映。CI成功を得るため製品HOLDを解除しない。

## 2026-11-05 (JST): Stage 3B-2 全writer・旧タブ・世代管理設計と隔離PoC

- [独立最終限定レビュー](docs/maintenance/storage-architecture-20261105/independent-review/REVIEW-final-limited.md)でR2-1/R2-2再受入PASS。実summaryの厳密同入力RED→GREEN/独自192変種拒否/60試験成功、未実装controller等のscope訂正を確認。修正1df6f24の[専用CI41999757708](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/41999757708)はCh/WK各15、pageerrors0で原artifactを双方照合。総合PARTIAL/実保存NO。証拠commit自身の全CIはPR #125 Checksと最終報告で終端確認し、それを条件に試験/設計差分限定のマージ推奨YES。Draft/人間のマージ判断を維持。
- PoCのHOLD値は宣言でruntime gateではなく、UNKNOWN操作の永続intent/失敗保存・後続通常writerの停止controller・protocol gateは未実装と明記。独自反例でabort後の別commit/外側例外の非永続/任意writer labelを確認。設計状態図は次工程の製品facade要求で、coreのtx整合性観測と製品全体のUNKNOWN停止を混同しない。
- [Draft PR #125](https://github.com/tetsujisugimori-coder/calculator-memo/pull/125)。初回525c383のnative CIは成功したが、独立R2-1/P2で証拠validatorが同token2writerの二重commitを受理する誤PASSを検出。各15caseの観測oracleと負対照を追加し作者45/45成功。R2-2/P2の「削除後通知発火」誤記も現行呼出0へ訂正。原FAIL/初回run/別担当レビューを保全し、修正後固定HEADの独立再レビュー・全CIを別に確認する。製品差分0/実保存NOを維持。
- [Issue #124](https://github.com/tetsujisugimori-coder/calculator-memo/issues/124)。最新main `120a265f539c0e6762f9eae6eedb52d8b922fbf6`、cleanな専用cloneから`test/stage3b2-storage-architecture`を作成。既存Issue/PRに同一成果なし。Draft PRは作成前、最終SHA CI/独立レビューは確認待ち。
- [全writer表/呼出図](docs/design/storage-writers-stage3b2.md)を現行ソースから作成。通常/復元/保全は既に共通名Web Lockへ参加するが、API不在fallback・公開helper・旧タブ・永続世代/履歴未統合が残る。起動empty初期保存、登録式input自動保存、explicit memo/report、保全remove、opt-in D1例も区分。
- 従来のStage3B-1試験coordinatorを製品へ適用したものではない。今回の比較により、同IDB transactionへcurrent/token/copy/receiptを結合するBと、旧LSを自動再importしない明示的片方向移行Dを**条件付き推奨**。[方式比較/10判断/次工程](docs/design/storage-architecture-stage3b2.md)。旧タブの完全排除、移行中ABA/旧編集分岐、全消失・媒体永続化は未解決。Workerの名前だけで単一writerとは判断しない。
- 試験専用PoC・23件の合成/証拠契約をローカルで実行し成功。原失敗/訂正と[証拠台帳](docs/maintenance/storage-architecture-20261105/verification.md)を保存。Chromium/WebKitのnative複数page/transactionと故障注入は専用Actionsで区別して確認する。文書更新commit自身の最終CIはPR Checksを正本とし、成功を先取りしない。
- 製品writer/保存形式/lockfile/既存正式GUI契約は不変更。executionAllowed=false、Stage3B実保存HOLD、実選択復元の保存許可NO。P1全writer統合/旧側分岐/跨ぎ原子性、P2容量/復旧/互換adapter、P3実機・長期保存は残す。独立レビュー前はマージ推奨NO、Draft/未公開/未マージ。

## 2026-11-05 (JST): Stage 3B-1 保存安全性の隔離検証基盤

- 独立レビューR-1/P2を受入阻害として確認。従来はcallback内の永続OBSERVED_MATCHを信頼し、後の解放例外がメモリUNKNOWNだけとなって再構築後にwriterを許可した。旧「過去の一致」説明では安全性を満たさなかった。保存は非終端READBACK_MATCHまでとし、lock正常終了は当該インスタンスのvolatile結果へ分離。正常終了済みでも新インスタンスはUNKNOWN/HOLD。外側handlerの専用追記診断も失敗した場合はfirstFailure詳細を取得不能と明示し、成功やwriter許可へ昇格しない。製品形式・実保存経路は不変更。
- 独立原本は読取り専用・raw非公開。出力先だけを作業領域へ変更した同じ反例を自己再実行し、旧UNKNOWN→再構築OBSERVED_MATCH/追加write（2回）を再現、新版は再構築UNKNOWN/追加拒否（1回）、初回障害保持。独立再レビュー自体は別担当待ち。[R-1記録](docs/maintenance/storage-safety-20261105/r1-correction.md)。旧失敗とCIを保持し、新しい最終SHAの回帰/CIはPR Checksと後続報告で確認する。

- 追加点検でknown lock loss後の遅延callbackがterminal二重遷移する反例2件を検出。active fenceと初回failure保持で同条件GREEN、全固有49件。実Web Locks stealでもChromium/WebKitの遅延primary0を確認し、隔離受入は各15/計30へ追加。初回2799686のCI成功は後続SHAと別記録。原RED/初回CI/旧28件を保存し、製品実保存許可へ昇格しない。

- [Issue #122](https://github.com/tetsujisugimori-coder/calculator-memo/issues/122)を作成し[#121](https://github.com/tetsujisugimori-coder/calculator-memo/issues/121)へ相互参照。最新main a37eb9b/tree26c09e8から専用branchで開始。既存checkout・証拠は保持。
- 従来はStage3Aのpure準備と小さな合成故障モデル。保存順序・中断・通常writerとの整合を検査するため、4方式を比較し、製品と分離した試験専用共通coordinatorを採用。[設計比較・状態・保証限界・人手復旧](docs/design/selective-restore-storage-safety.md)。既存保全形式/8slot/容量/厳密読戻しを共有、同タブgateと同名Web Locks、単一write、intent/結果ledger、UNKNOWN HOLDと別復旧recordを実装。製品保存形式・実write経路は変更しない。
- 自己検証の初回固有44/45（容量fault前提の誤り）→serialized容量を実測した対照で45/45。型の二重Promiseを修正しtsc成功。ローカルbrowser初回はengine不在、取得時TLS検証失敗。全単体/回帰/CI/実browser/独立レビューは[台帳](docs/maintenance/storage-safety-20261105/verification.md)とPR後続記録へ実測を追記する。文書commit自身のCI成功は先取りしない。
- helper単独ではcaller通知ABAを見ない反例を新coordinatorが拒否。既存製品UIの欠陥とは断定しない。通知なしABA・非協調final gapでは上書きされ得る反例も保持し、OBSERVED_MATCHを安全性SUCCESSにしない。
- 実保存P1はCASなし/非協調/保全slot race/非原子的永続化/製品writer未統合。executionAllowed=false、Stage3B実保存HOLD。実データ・自動rollback/retry・公開・mergeなし。独立レビューは別担当。正式6job/fail-closed/1128/592/132を不変更。実機Safari/VoiceOver/OS拡大等NOT_TESTED、R1/R2根因UNKNOWN継続。


## 2026-11-03 (JST): PR #120 Space混在入力のactivation欠落を局所修正

- [Issue #119](https://github.com/tetsujisugimori-coder/calculator-memo/issues/119)／[Draft PR #120](https://github.com/tetsujisugimori-coder/calculator-memo/pull/120)を継続。元HEAD24bd7dfと固定B2f95a1d、過去成功b577b58の原CI・artifactとコードを確認。
- 確認済み機構は、Chromium141のtouch後に同じfocused/connectedボタンのactiveがSpace解放前に消失しnative clickが発生しないこと。Reactなしnative fixtureでも再現。内部のactive解除経路はUNKNOWN。CDP traceで150ms timer発火を認めず、その説は採用しない。旧R1は同じsignatureだが過去に未計測の内部原因まで同一と断定しない。
- 製品の候補ボタンのみSpace押下・同一要素での解放を明示管理。defaultを止め、既存onClickへ1回だけapp-generated clickを送る。blur/置換/disabled/修飾/取消/keyup単独は拒否、repeatは1回、Enter/touchはnative。状態管理・保存/復元禁止・Stage3B HOLDと正式6job/集約器は保全。
- 同一375px Chromium／16ms key-holdの有限比較：元120はkeyboard4/4・mixed0/4、Bと過去成功118はkeyboard4/4・mixed1/4、修正版keyboard4/4・mixed4/4。native対照keyboard4/4・mixed0/4。[調査・設計・原証拠・限界](docs/maintenance/selection-space-20261103/README.md)。sleep/timeout/retry/期待値緩和なし。
- 自己検証：単体2666/2666（120files）、新規部品10件、Node契約serial103/103、新規oracle10件、Chromium/WebKit各375/390×light/dark計8ケースと追加mixed/取消/Enter成功。全Node並列初回では既存0.1秒synthetic-process起動検査1件がFAIL、条件不変serial成功と分離記録。lint0error/既存3warning、型・通常build・Pages build成功。local Node24とCI pinned22は区別。
- 最終提出HEADの正式CI1128/592/132および独立レビューはPRの後続記録・Checks参照。このLOGのcommit自身の成功を先取りしない。マージ・公開なし、実機Safari/VoiceOver等NOT_TESTED、R2対象外。

## 2026-11-02 (JST): 選択復元 Stage 3A 原文保持・直前検証（実行禁止）

- [Draft PR #117](https://github.com/tetsujisugimori-coder/calculator-memo/pull/117)へ通常git commit/pushで提出し、PR本文/Issue進捗の読戻し一致。初回固有GUIの別タブ競合後はrawを戻しても既存保存保護が継続するため、PASSという試験前提を訂正し、保護継続・明示reloadと新規計画を検査。初回job/artifact/ログは別保全。上流の保護理由を一律未保存文で隠さず表示する局所改善と統合2件を追加（固有92件）。最終SHAのCIはPR Checksで確認する。

- 最新main `9a62ade53f1743d5728051dc52a17bb12bbefe44` / tree `36a0080c11caf4c28e5497de86daa9ad7039aa26`、clean、既存Issue/PR/Actionsを確認して隔離checkoutと専用branchで開始。[Issue #116](https://github.com/tetsujisugimori-coder/calculator-memo/issues/116)へ本人依頼全文を掲載し、読戻し完全一致。PR #115のPARTIALと正式GUI欠測を継続する。
- [実装前設計・受入とStage 3B引継ぎ](docs/design/selective-restore-execution-safety.md)。既存厳格JSON scannerに任意のUTF-16構文位置取得を追加し、元原文sliceだけを挿入/置換。全非変更区間を厳密比較し、候補を再解析・厳格構造/参照計画へ照合。既存libraryの追加や別parser、全体JSON再生成、欠落collection生成を見送った。未知値/参照は補完しない。
- 既存配列の親5種ADD/REPLACE/UNCHANGEDのみ。親子は親1操作、子単独/設定/未知/参照不明は拒否。バックアップ全文/識別情報・現在全文・選択集合・世代/規則/epoch・候補・未保存編集を二読/再生成で再検証。読み取り専用UIを追加し、Stage 2は変更せずexecutionAllowed=falseを維持。
- [自己検証と初回失敗の証拠](docs/maintenance/selective-safety-20261102/verification.md)。固有90件、全単体119files/2654件、全node契約82件、lint（既存warning2）/型/両buildは最終差分でexit0。隔離故障対照は二読省略で63成功/3失敗exit1→同一66試験すべて成功。元mainの既存欠陥REDとは称しない。
- 初回UI7失敗は表示撤回後の要素なしを文字列assertした試験誤り、型検査ではit.each配列展開の誤りを検出し、例外内容も厳格化。追加formula置換1失敗は既存参照の内容差をUNKNOWNにする正しい拒否であり、独立式の対応と参照付き拒否を別試験化。初回契約79中1失敗は0.1秒故障プロセスのメッセージ未出力（並列実行中）、無改変の診断49件と最終全82件を別記録。
- ローカルbrowser cacheは既定path作成不能、作業領域へ変更後は配布hostが403 Domain forbiddenで取得不可。ローカルGUIは起動0条件/exit1で誤成功しない。回避せずActionsの独立8条件へ。Draft PRは作成後にIssueと相互参照し、最終SHAのCI/GUI/正式GUIはPR本文・Checksに追記する。旧SHA成功の継承や先取りなし。
- 製品保存経路/全体復元/保全manager/他機能と正式GUI契約不変。試験用adapterはtests内だけ。実書込、実行ボタン、形式変更、自動rollback/retryなし。CASなし/非協調writer/通知なしABA/確認後競合が残り、Stage 3Bの実保存は未許可。実機Safari/VoiceOver/OS文字拡大/softkeyboardはNOT_TESTED。独立レビュー前のマージ推奨NO、Draftで停止する。

## 2026-11-02 (JST): PR #115 子の診断を選択親へ伝える局所修正

- [独立再レビュー](https://github.com/tetsujisugimori-coder/calculator-memo/pull/115#issuecomment-6564937628)で、R1/R2の直接条件は独立PASSだが、未明示選択の確認履歴UNKNOWNが親行/件数へ伝わらない項目別P2を確認。全体の偽PASSや保存欠陥とは扱わない。基準76f6535/treed404cd3、local/remote/PR一致・clean、main/base528a6a0a不変。
- 子の診断表示と参照inventoryを分離。種別/親scope/一意IDで親子を結び、子の直接診断と選択依存先の影響を出所付きで親へ保持。親子両選択・逆順でも参照を複製せず、UNKNOWNは選択表示行ごと一度。BLOCKED優先でも両根拠を保持、正常ADDは維持。memo/evidenceもscope分離を限定点検。計画規則version3、保存形式version1不変。
- 原Linux独自8probeは取得参照がなく親側も未取得。公開条件から再作成した8試験で6成功/2失敗(exit1)→8成功(exit0)、原本再実行とは称さない。基準core56自己再実行56成功、追加後core67/preview35/UI29の131成功。旧Windows原41の自己回帰41成功とは出典を分離。[方針・取得範囲・受入・実測記録](docs/maintenance/selective-plan-20261101/contained-diagnostics.md)。
- 全単体/契約/lint/type/両build/8GUIと最終固定HEAD CIは実測後に同記録またはPR最終本文/Checksへ記録する。初回失敗と診断補完を分け、成功を先取りしない。正式6/1128/592/132/3workers/30分は維持し、局所受入で代替しない。
- 提出前の最終core68/UI29は97成功（preview35を含む対象132）。全単体初回2559/2563・5秒timeout4件、該当4fileの単worker49成功を別保存。最後の表示上限対照追加後の全2564はCIで確認する。lint/error0・既存warning2、type/両build成功、Windows契約50/59は既存Linux経路差。形式上限超過fixtureとlint探索/証拠dir移動の初回失敗も保存し、補完を区別。
- 拡張GUIは初回8/8成功・88+224 native touch・64PNG、親のみ/親子/禁止併存のUNKNOWN1/2行と参照非二重計上・出所を確認。raw/backupfile/保全/他key不変、app保存0、STALE/明示更新/focus/横幅を確認。76基点dirty版と最終commitのCIを区別し、後者の終端・成果物はPRへ記録する。
- 旧76正式run41347113773は30分上限cancelled、5/6・1104/1128・581/592・130/132、未確認24/11/2、内部根因UNKNOWNとして別保全。新HEADへの流用や無根拠再実行はしない。自己点検を収束させてから一度pushし、docs追補だけで終盤CIを取消さない。
- 保存/実部分復元/backup/全体復元/保全/計算/Stage3不変更。Draft・未マージ・auto-mergeなし、main更新/Ready/merge/公開なし。実機Safari/VoiceOver等は未検証、修正後の独立再レビューへ引き渡す。

## 2026-11-02 (JST): PR #115 独立レビューR1/R2の局所修正

- 記録日2026-11-02 JST、元レビューは2026-11-01 UTC。[独立レビュー](https://github.com/tetsujisugimori-coder/calculator-memo/pull/115#issuecomment-6559360058)の製品P2二件を元実装担当が修正。Issue [#114](https://github.com/tetsujisugimori-coder/calculator-memo/issues/114) / Draft [#115](https://github.com/tetsujisugimori-coder/calculator-memo/pull/115)。着手HEAD d58d1a4/tree14a4286、local/remote/PR一致・clean、main/base528a6a0a不変を確認。
- R1: 確認履歴の固定bodyにも既存本文参照parserを適用。通常文はPASS、未知fence/壊れた構造はUNKNOWN、preview・確認・計画の件数整合を維持。本文/snapshotは変更しない。
- R2: 禁止子により全候補を構築できなくても、選択元の既知UNKNOWNを式と依存reportへ保持。禁止行を除外した候補を全体有効とせず、無関係な正常ADDは維持。BLOCKED優先表示でも両根拠を伝播・集計。計画規則version2、保存形式version1不変。
- 原独立41試験を読取取得・hash固定し、入力/期待/timeout不変で修正前38成功/3失敗(exit1)→修正後41成功(exit0)。core56/preview35/UI27の118成功。これは自己再実行であり独立再レビューではない。[原因・試験・原本hash・初回失敗](docs/maintenance/selective-plan-20261101/review-fixes.md)。
- ローカル既定全単体116files/2550中2541成功・既存5秒timeout9件(exit1)を保持。7該当fileの単worker診断107成功(exit0)。旧独立レビューの2539/2542・限定111件とは別記録。Windows契約50/59は既存Linux経路差9件、Ubuntu固定HEAD CIで別確認する。timeout/期待値を緩和しない。
- 型・lint(error0/既存warning2)・通常/Pages build成功。R1/R2追加8条件GUI、最終固定HEADの正式CI終端・全成果物は実測後PRへ記録する。既存正式6/1128/592/132/3workers/30分不変、局所成功で正式未完を補完しない。
- 提出前修正版GUIは既存受入とR1/R2を全8条件で成功、88+160 native touch・40PNG。backup実file/current/保全/他key不変、app set/remove/clear0、選択/raw STALE・明示再検証・Space/focus・横幅を確認。d58基点dirty修正版の結果であり、最終commit CIとは区別。初回のinput clear後の試験読取エラーを保存し、実file読戻しへ補正した。
- 旧d58正式run41307579092は30分上限cancelled、4/6・1071/1128・568/592・128/132。未確認57/24/4、内部遅延根因UNKNOWN。新HEADの結果へ流用しない。別タスクが同じWindowsで並行中の可能性を記録し、専用4195/合成contextを使い他プロセスを停止しない。CPU競合がtimeout原因とは断定しない。
- 保存/実復元/backup/全体復元/保全/計算機能は変更せず、Draft・未マージ・auto-mergeなしを維持。実機Safari/VoiceOver/OS文字拡大/softkeyboard未検証、修正後独立再レビューは未実施で引き継ぐ。

## 2026-11-01 (JST): 選択復元の実行計画・安全判定（第2段階）

- Issue [#114](https://github.com/tetsujisugimori-coder/calculator-memo/issues/114)へ承認済み依頼全492行を記録・読戻し一致。main528a6a0a/tree17ae5b55、#113 mergedを確認し隔離clone/専用枝で開始。[事前受入・型別規則](docs/design/selective-restore-plan.md)。
- 選択からADD/REPLACE/UNCHANGED/禁止/UNKNOWN、親子scope/ID衝突、3時点参照と残存項目への影響、version1仮構築をpure関数で検証。原文字句保持方式は未確立なので変更計画は実行BLOCKED。保存API・保全・評価・snapshot更新・実行承認を追加しない。
- 選択/file/比較/原文/世代/保存条件変更で旧計画をSTALEへ。明示再取得/再生成のみ。UIの一覧/参照/前後内容をページ分割し、タッチ入口のfocus復帰欠陥は単体RED→局所修正GREEN。[自己検証・初回失敗と限界](docs/maintenance/selective-plan-20261101/verification.md)。
- core43/UI23成功、最終全単体116files/2533成功、型・lint・両build成功。初回2531/2532は既存fixture CRLF差1件で保持。独立GUI8/8・88touch・16PNG成功（dirty提出前版）。正式契約のWindows経路差9件はUbuntu CIへ引継ぎ。最終commitの正式CI/独立GUI/成果物は確認待ち、Draft PR未作成。独立レビューは別工程で未実施。未検証を先取りしない。
- 正式6/1128/592/132/3workers/30分・既存workflow/scenarioは不変。WebKit遅延根因UNKNOWN、実機Safari/VoiceOver/OS文字拡大/softkeyboard未検証。main変更/merge/auto-merge/Ready/公開なし。第3段階はlossless編集・直前再照合・保全・承認・排他・読戻しを別途設計する。
- Draft [#115](https://github.com/tetsujisugimori-coder/calculator-memo/pull/115) を47eb804/tree1b77ea9fで提出。旧計画CI41303393061の8/8とZIP digest/CRC/16PNG/HEAD/treeを照合後、自己点検で未知の入れ子参照の偽PASS P2を3件REDで再現。計画専用の非対応検査と参照不明件数へ局所補正しGREEN。修正後116files/2538（core46/UI25）・lint/type/両build成功。最終HEADのCI・成果物はPRで別確認し、旧正式の進行中/中止を新成功へ置換しない。独立レビューは未実施。
- 同P2の追加対照でUNCHANGED選択項目の参照先がbackup/currentで異なる偽PASS1件もRED再現。選択出典を変更不要時もbackupとして照合する局所補正後、core47/UI25・全2539件成功。新HEADの正式/独立CI終端・成果物はPRで別確認する。旧47/764の成功や取消を混算しない。
- 依存影響の追加3対照で、全体禁止は維持されても、関連行のUNKNOWN伝播が選択順に依存することをRED再現。直接判定後の有限逆依存グラフへ局所補正し、core50/UI25・全2542件、lint/type/両build成功。最終候補のCI終端・成果物はPRへ追記し、旧候補の進行中/取消/成功を混算しない。
- 未知数値の既存4対照を予定操作まで強化し、実効UNKNOWNでも予定REPLACEを残す表示をRED検出。厳密検証valid時だけ予定を認定する1条件補正後、全2542・lint/type/両build成功。[参照7件・数値4件・focusの追跡表](docs/maintenance/selective-plan-20261101/negative-controls.md)を追加。旧bed取消はAPI注記で新pr-gui-115要求によるconcurrencyと確定し、18m44・保存562/282/64・欠測を保全。30分timeoutとは区別する。

## 2026-11-01 (JST): PR #113 WebKit actionability待機の継続診断

- 本人の再依頼により6e34a40から独立cloud checkoutで継続。main2549c8c・既存成果を保全。21ZIP/251,393,260bytesと21jobログを再取得しhash/CRC/出典を記録。[計画・限界](docs/maintenance/pr113-webkit-resume-20261101/README.md)。
- 旧A traceのtap API353.516秒中299.165秒はvisible/enabled/stable合成待機。dispatch自体やRAF単独根因と断定せず、正式scenario無変更の診断observerでrect/RAF/visibilityを有限計測する。
- local無観測78.320秒・観測67.994秒、両15検査/6geometry/PNG実数0。3PNGとの初報誤りを訂正。順序/観測負荷交絡と旧helper copy不足を保持し、Ubuntu固定同runner2条件・同HEAD正式CIで別確認する。
- 独立点検でobserver無上限/元例外上書き/helper実体不足を局所修正、13契約独立PASS。共通12分deadlineと190秒未満NOT_RUNで診断job15分の証拠保存余裕を確保し、raw厳密一致負対照も確認。製品・正式検査数/期待値・timeoutは不変。旧2診断の累積paths再起動のみ手動化し、旧証拠保持。CI分割・推測性能修正は採用しない。
- 最終HEADのunit2480/既存契約57/lint/type/両build/独立GUI/正式6/成果物はこのcommitのChecksとPR最終報告へ記録。未実行を先取りしない。Issue112/Draft113、未マージ・未公開・旧SpaceUNKNOWN・実機未検証を維持。

## 2026-11-01 (JST): PR #113 正式日時oracleの補正と有限対照

- Issue #112 / Draft PR #113。基準94e657bから調査専用af47b42をpush。A run41250143451は基準94のWK390単独を588.859秒、188/98/22PNG/1337touch・exit0で完走。原本bytes・fixture実raw・全6903操作対・traceを別担当も独立照合した。[実測・原本digest・計画](docs/maintenance/pr113-webkit-20261101/README.md)。
- 同HEAD正式E run41250143381はWK390が1039.141秒で188/98/22を完走したが、desktopの引用元dialog全体への999否定が取得日時.999Zに一致してexit1。971/1128・521/592・通常115/132PNG＋failure1を保全。A成功とE正式FAILを区別する。
- 確認済みtest-side問題だけ最小補正。picker/sourceの値判定を単一BlockInfo、comparisonを両側を含む差分regionへ限定。固定.999Zで旧RED→補正GREEN、実内部値999の負対照（比較両側）reject、raw保持・app set/remove/clear0。製品・保存形式・参照ID・表示内容は変更しない。
- CI責務分割案は根拠を評価したが、EもWK390完走のため資源競合の因果・分割必要性は未確定とし、未commit/未pushで保留。評価コード・レビュー・hash manifestをconsumerに保全し候補から除いた。正式6条件/1128checks/592geometry/132PNG/3workers/30分を維持する。
- 既存2480/57は削減なし。次の候補では確認済みoracle修正と固定日時probe、A fixtureによる有限A2/B/C/D対照を行う。Windows AST4契約PASS、既存46は37pass/9Linux経路失敗、固定probe4ケースと比較両側負対照PASS。保留案の評価34契約は正式受入へ混ぜない。
- 根拠をPR本文/コメント6550609404へ共有。独立prepushレビュー・lint/YAML/構文を確認し、最終HEADのUbuntu全試験・terminal・全成果物・最終独立レビューはこのcommitのChecks/PR最終報告へ追補する。旧成功を継承しない。
- 旧取消理由はAPI注記で30m上限と確定。一方tap内部根因は未確定で、並列なら必ず未完走・分割が唯一解決とはしない。旧Space2件UNKNOWN、実機未検証、Draft/未マージ、Issue105新投稿禁止を維持。

## 2026-11-01 (JST): PR #113 WebKit390未完走の証拠保全と限定診断

- Issue #112 / Draft PR #113。開始HEAD94e657b/tree583fc07、main2549c8c、local/origin/PR一致・cleanを確認。旧run41217834472の6成果物ZIP計71,224,548bytesをhash/CRC/全内部ファイルまで再検証し、全6 jobログとAPIを保全した。[詳細・manifest](docs/maintenance/pr113-webkit-20261101/README.md)。
- 判断訂正: 従来はログだけで取消理由UNKNOWNとしていたが、今回取得したcheck annotationの30m0s上限超過と開始終了時刻、新規runなしを照合し、30分job上限による終了を確認した。WebKit遅延の根因は別途調査中。
- 製品・正式scenario・合格基準を変更せず、試験側の派生copyだけでawait計測する診断を追加。最初のAは基準HEADのWK390単独・全prefix、20分上限、証拠保存予約、Ubuntu24.04/Node22.13.0。fixture未取得なら推定対照を行わない。
- 新診断のUbuntu結果は未実行。総合PARTIAL/マージNOを維持し、原本と計測版の観測負荷差も記録する。正式6条件/1128checks/592geometry/132PNGと保存保護を弱めない。

## 2026-11-01 (JST): PR #113 固定引用の3px横はみ出し原因実証と局所修正

- [Issue #112](https://github.com/tetsujisugimori-coder/calculator-memo/issues/112) / [Draft PR #113](https://github.com/tetsujisugimori-coder/calculator-memo/pull/113)。開始HEAD730d55e/tree0b93247、main2549c8cをGitHubと照合。Libraryの承認済み依頼全文278行をこのexecutorで読んだ。
- 元run41192402203/artifact13040192575の完全ZIP digest・CRCを確認し、traceのUUID2件・日時・入力・保存状態を試験側だけで固定。main/PR同環境の挿入→取消→再挿入で391/388を双方再現した。
- 原因は引用ID/日時の段落内U+3000全角空白の行末超過。段落352に対しscroll373、右padding18を越える3px。閉じdetails非表示では不変、当該段落除去またはline-break:anywhereで388/388、復元で391/388。巨大grid幅を原因とした推測を採用しなかった。
- 製品は当該pのclassとそのline-breakだけ変更。独立固定fixtureの同一期待値でRED exit1→GREEN exit0、保存raw一致・アプリset/remove/clear各0。Ch/WK×375/390×両theme CSS200%8/8も提出前dirty版で完了。[詳細・保持証拠](docs/maintenance/pr113-quote-overflow-20261101/README.md)。
- 正式GUI6/1128/592/132/3workers/30分と既存2480単体・57契約を保持し、独立quote jobを追加。lint・型・両build成功。単体初回の既存例CRLF差1失敗は保全し、Git正本LFで再確認。最終HEAD CI・成果物・独立レビュー結果はPRへ追補し、旧結果を新版成功へ流用しない。
- 候補4325195/run41217286703の新quote jobはANSI色コード付きVite出力のraw URL照合で準備待機失敗（ブラウザ測定0件）。失敗artifact13048114500のdigest/CRCを保持し、診断だけへ既存正式scenarioと同じ色コード除去を追加。待機上限・正式GUI・製品修正は不変。補正commit後の全CIを新最終HEADとして判定する。
- Space旧2失敗UNKNOWN、実機Safari/VoiceOver/OS文字拡大/softkeyboard未検証を維持。preview read-only・保存境界不変。Issue105投稿、Draft解除、merge/auto-merge/main push/公開は行わない。

## 2026-10-31 (JST): JSONバックアップの選択復元プレビュー第1段階（Issue #112）

- main `2549c8c15d9a5e4cea052eabc0020ad03104b49a` と PR #107/#109/#111 の統合を現物確認し、独立checkout・専用 `feat/selective-restore-preview` で開始。依頼全文を [Issue #112](https://github.com/tetsujisugimori-coder/calculator-memo/issues/112) へ掲載し、読戻し全文一致を確認。
- 読み取り専用の分類・個別詳細・項目比較・名前空間別参照点検・一時選択を実装対象とした。[事前設計と26受入条件](docs/design/selective-restore-preview.md)。実際の部分復元・保存形式変更・snapshot更新・ID修正・永続選択は対象外。
- 既存正式GUI契約を保持し、固有8条件と別評価する。PR #111の正式未完走/Issue #105は固有受入PASSで解消扱いにしない。実機iPhone Safari/VoiceOver/OS文字拡大は未検証。
- 環境: cloud Linux/Node 24.22.1。初回npmは既定cache書込不可で失敗、作業用 `/tmp` cacheで固定依存723packages取得成功。CIのUbuntu24.04/Node22.13.0とは区別する。
- 新規core35/UI13、全単体115 files・2480件PASS。独立レビューの未知分類0件/数値丸め偽SAME/大量参照DOM懸念は局所修正し、RED→GREENと独立再probeを確認。参照は20件ページ、待機autosaveと旧file同一ターン操作も失効する。[検証記録](docs/maintenance/selective-preview-20261031/verification.md)。
- 提出前treeのlint・型・両build・契約と、最終HEADのCI/8条件・正式GUI結果はPRに区別して記録する。未実施/未完走をPASSとしない。Draft PRは作成後に相互参照する。main変更・merge・auto-merge・Draft解除・公開は行わない。


## 2026-10-31 (JST): 復旧用保全コピーの管理（Issue #110）

- PR #107/#109統合済みmain `4f3713beea68566ed716280c487b885c5ca5dd5b` から専用branchで開始。依頼全文を [Issue #110](https://github.com/tetsujisugimori-coder/calculator-memo/issues/110) へ保存・全文照合。
- 一覧・詳細・既存形式の個別JSON出力・8slot/record UTF-16容量・明示個別削除を追加。[設計/25条件対応](docs/design/recovery-copy-manager.md)。現在data/非対象copyを書き換えず、外側同定不能・読取不完全・競合は操作停止。削除後不明はUNKNOWNとして自動再試行や補正をしない。
- 復元開室中shared recovery-session lockと削除exclusive ifAvailable、既存write lockを併用。閉室の冪等解放・self-deadlockのない取得順を独立確認。非協調旧client、通知前ABA、CASなし、永続化の限界は残る。Web Locksなしは削除不可（従来復元fallbackは維持）。
- 管理画面中は通常保存を凍結。別タブ通知・同一タブ世代/通知で確認と承認を失効。Enter・連打の誤削除を防ぎ、UNKNOWN後は保存保護を継続。
- ローカル全単体2432 PASS、独立安全レビュー67 PASSで新規P1/P2なし。上限超過rawの容量計算前allocationは指摘候補を局所修正。初回GUI40px closeは44pxへ修正。既存0.1秒契約初回1失敗/単独成功を保持し、期待緩和なし。
- 提出経路: ローカルcommit後のCLI pushは資格情報未構成で失敗（書込なし）。認可済みGitHubコネクタで同一treeをcommit/専用枝へ提出し、API由来commitのSHAと元ローカルcommitを区別してfetch照合する。認証設定変更・秘密情報取得・force pushなし。
- 最終HEADのlint/型/両build・独立recovery/backup/restore・正式GUIの結果はPRへ区別して記録。実機iPhone Safari、VoiceOver、OS文字拡大、端末保存完了は未検証。正式GUI契約は変更しない。実データ操作・merge/Ready/auto-merge/公開なし。


## 2026-10-30 (JST): 安全なJSON全体復元（Issue #108）

- #107統合main `c116b428341a5b7883012787c47dd76a75fc39a8`を取得して開始。入力・rawの厳密JSON/重複キー検証、補正除外の拒否、現在との比較、独立immutable copy読戻し、明示承認、共有lock・世代/原文照合・書込後照合を追加。[設計と制限](docs/design/json-restore.md)。
- 復旧コピー8slot/合計4Mi UTF-16上限。既存copy上書き・自動削除・自動rollbackなし。上限/検証失敗では停止し、UNKNOWNを成功にしない。通常export対象はdataキー、recoveryは個別exportに分離。
- 従来は起動直後に未変更データも再serializeしていたため、clean baselineでは保存しない局所変更を行い、復元原文の空白・未知巨大数値字句を維持。通常編集の保存形式/計算/確認記録は変更しない。
- RED→GREENと最終HEADの単体・契約・lint・型・両build、独立restore8条件/backup8回帰・正式GUI・独立レビューの実測はPR記録に記す。未実行・未完走を成功扱いしない。実機iPhone/VoiceOver/OS文字拡大/端末保存完了は未検証。
- 関連: [Issue #108](https://github.com/tetsujisugimori-coder/calculator-memo/issues/108)。Draft PR作成前。merge/Ready/auto-merge/公開はしない。


## 2026-10-30 (JST): PR #107 状態表示・独立GUIの限定再検証

- 従来: バックアップGUIは正式GUIの後段で、30分timeout時にskip。変更: 独立job（15分、GUI5分、8条件）と別artifactへ分離し、正式jobの契約・30分・3workersは不変更。最終push時の既定回帰1回のみ、無条件rerunなし。[事前計画](docs/maintenance/pr107-backup-recheck-20261030/plan.md)。
- 製品修正: 成功後の原文変更検出で旧成功表示が残るREDを確認。新要求開始時の表示消去、読取失敗時のsnapshot失効と再取得後の状態復帰を修正。保存原文・Enter保護・保存形式・ABA限界は不変更。
- GUI: 要求前後のページ/modal横幅、長いfilename、重要ボタンの44pxと到達性、別page変更後の成功表示消去を追加。配信SHA/run/attemptとケース別進捗・PNGを保存。待機は状態成立で判断。
- ローカル試験と最終HEADのCI・artifact・独立レビュー結果はPRコメントへ記録。旧HEADの成功は現行成功としない。実機iPhone/VoiceOver/OS文字拡大は未検証。
- 関連: [Issue #106](https://github.com/tetsujisugimori-coder/calculator-memo/issues/106) / [Draft PR #107](https://github.com/tetsujisugimori-coder/calculator-memo/pull/107)。マージ・公開なし。


## 2026-10-30 JST: 保存原文のJSONバックアップ（Issue #106）

- 変更内容: アプリ所有の `calculation-memo:data` の原文を独立形式に格納し、明示操作でダウンロード要求する。保存済み原文のみを対象に、未知・破損・欠落・読取失敗・容量超過・変更を区別する。復元は未実装。[設計](docs/design/json-backup.md)。
- 変更理由: ブラウザ保存の消失に備え、利用者が任意に手元へ退避できるようにする。
- 検証: 最終HEADのローカル・CI・正式GUI結果はPRに記録する。Windows／Node 24で試作の合成データによるChromium/WebKit 375・390px、両テーマ・CSS 200%の8条件でダウンロードと保存原文一致を確認。実機iPhone Safariは未実施。実行中に編集した初回全単体試験は7失敗を観測し、最終結果として扱わない。対象lintの初回エラーは修正。
- 関連: [Issue #106](https://github.com/tetsujisugimori-coder/calculator-memo/issues/106)、PR作成前。
- 独立レビューで、バックアップ表示中にbody由来Enterが電卓へ届き履歴保存されるP2を検出。保存が発生するREDを確認し、画面表示中の全体キー処理を停止してGREENとした。モーダル内部の横はみ出し検査も別枠GUIへ追加。
- 残り: 最終HEADの全検証・独立レビュー・人間のマージ判断。完全な原子的取得や端末への保存完了は保証しない。

## 2026-10-29 JST: #103 統合後ローカル検証の途中記録

- 統合commit `c3afa7c53132ce78ef97614b8b4d02ee4d963fdc` をWindows／Node 24.20.0で検証。型、lint、通常build、Pages buildは成功。単体は他のbuild等と同時実行した初回に複数の5秒timeoutを観測し、未完走のまま中断。通常並列度で単独再実行した2回目は2289成功／10 timeout。原因は確定せず失敗を保持する。
- 同じ期待値・5秒上限のままローカルunitのworkerを3に限定した3回目は105 files／2299件成功。これは並列度の異なる追加確認で、標準並列実行の失敗を消さない。正式GUIの3 workers・30分等は変更していない。
- Windows／Git Bashの既存46契約は38成功／8失敗。Ubuntu正式契約・#105限定診断・#103正式GUIは未実施。artifactの利用枠・費用は未確認。PR上の最終HEADとCIの結果は別途照合する。

## 2026-10-29 JST: #103 と登録済み診断の重複整理

- #104は `d25410379d669350c6fdc10ced225cfd1644b17a` でmainに統合済み。Pages workflowはactive、統合時の公開runは確認時点で発生していない。#103へmainを取り込み、診断workflow・CLI・計画はmainの版を保持。#103の過去LOGと診断再構成要約は失わず、[別名で保存](docs/maintenance/pr103-webkit-diagnosis-20261028/reconstructed-summary.md)した。
- #104レビューP3は登録後手順のみ補訂。必須の進捗JSON・ログ・artifact欠落をUNKNOWN／未完了とし、今回採取しないtraceの不存在と区別する。製品挙動・正式GUIの条件は変更しない。
- 標準Ubuntu runnerの計算時間は公開repositoryでは無料と確認したが、artifact保存を含むアカウント利用枠・費用は権限不足で確認できず、Issue #105の限定診断は保留。追加7試験・新規46契約・4 caseとartifact再取得は未実施。過去attemptの証拠や未完走を保持し、原因はUNKNOWN。最終HEADの検証結果は実行後にPR記録で明示する。
- #103はDraft・未merge・auto-mergeなし。実機iPhone Safari／VoiceOver／OS文字拡大は未検証。関連：#102、#103、#104、#105。

## 2026-10-29 JST: PR #103 のWebKit限定診断を独立branchへ分離

- 最新main `7cdda5ce627fb431aec1a70ddd909e7fa01fdd3c` を基点に、#103 の診断部分 `b1adc0e8368b0da638e66c8dfa34b1d439da2247` から必要なworkflow・CLI・集計・mock・文書だけを移した。製品・本文ナビ・正式GUI・Pages公開workflowは変更しない。[出所とmain差分](docs/maintenance/pr103-webkit-diagnosis-20261028/README.md)。
- 固定アプリ `52f4f6914fcd3c72b0829018842f653f06abe5f2` を別checkoutし既存helperを再利用。両attemptの375／390当該区間記録から65 tapを確認し、11群・65 tapを各caseの条件に追加。手動workflowは追加7試験と既存46契約の全成功・skipなし・Windows失敗8件の試験名をGUI前に検査する。登録後手順・費用／権限・中止条件・証拠照合は[手順](docs/maintenance/pr103-webkit-diagnosis-20261028/after-registration.md)に記録。
- Windows／Node 24で診断mock 6成功・Linux cleanup 1未実施、JS構文・対象lint・workflow静的検査・diff checkを確認。実browser、Ubuntu 46件再実行、Linux cleanup、artifact回収は未検証。正式GUI・限定GUIは今回実行しない。#103はPARTIAL／マージ推奨NO、実iPhone Safari／VoiceOver／OS文字拡大未検証。
- 新規診断Issueは作成を試みたが自動承認審査が公開Issueの権限不足として拒否。未作成のまま #102／#103 を参照する。独立Draft PRは作成手続き前のため未確定。main登録・マージ・公開・auto-mergeは行わない。

追記（2026-10-29 19:04 JST）：ユーザーの明示したIssue作成・相互参照の指示を追加確認し、未実行の照合後に再試行して [Issue #105](https://github.com/tetsujisugimori-coder/calculator-memo/issues/105) を作成、#102本文に追記した。[Draft PR #104](https://github.com/tetsujisugimori-coder/calculator-memo/pull/104) を作成し、#103には本文更新のGitHubエラー後、既存内容を保持して[コメント](https://github.com/tetsujisugimori-coder/calculator-memo/pull/103#issuecomment-6493740683)で相互参照した。過去の拒否・エラーは本記録で保持する。診断登録・限定実行・正式GUI再試行は未実施。

## 2026-10-29 JST: PR #103 診断の資源時系列と欠測集計

- 全caseで20 tapごとの要求後・dispatch前に可視process treeを採取し、case単調時刻・操作番号・PID・process名・累積CPU tick・RSS・採取時間を記録。DOM観測あり／なし両群で同一の採取負荷とする。名前はbrowser帰属の手掛かりに限り、不可視・終了・reparent等の欠測と採取負荷を明示する。個別操作のbrowser CPU原因は断定できない。
- 時間合計と欠測を分離する集計を追加し、必須の操作時間・resource観測・所定DOM観測の欠落は成功としない。mockで数値・欠測・異常終了・途中ログ・timeoutを検証。Linux child終了後のprocess group残存を確認し、残存にはTERM/KILLを試み、namespace内で不明なら失敗する。別groupやnamespace外の完全cleanupは保証しない。Linux実動作は未検証。
- 親側環境は報告によるとDebian 13.6 x86_64・Node 24.22.1でdocker/podmanなし、calculator-memo用の保存済み環境なし。Ubuntu 24.04 / Node 22.13.0の条件とは異なる。正式GUI再実行、限定GUI実測、Ubuntuの新規契約46件は未実施。PARTIAL／マージ推奨NO。

## 2026-10-29 JST: PR #103 限定診断CLIの準備

- 従来の失敗終了stubを、固定アプリcheckoutと診断コードを別に識別する手動workflow、4つのfresh WebKit caseを実行するCLI、case監督とmock検証に置換。[固定計画](docs/maintenance/pr103-webkit-diagnosis-20261028/proposed-plan.md)は幅と観測の各比較、順序・上限・停止条件・限界を記載。製品・正式workflowは不変。新規workflowはmain未登録でdispatch不可。
- CLIは既存 `exerciseAuditRecordComparison` のfixture・11群・native tapを再利用し、幅以外の条件を固定して観測あり／なしを比較。操作時刻、資源観測、DOM等と進捗書込み負荷を記録。長prefixは再現せず蓄積を否定しない。計測器は未実測であり、実browser操作、Linux process-group cleanup、artifact保存と再取得は未検証。
- mock 5件のうち4件成功（集計、欠測停止、非zero、timeoutと途中ログ）、Linux子孫cleanupの1件はWindowsで未実施。これは実browser PASSではない。JS構文・workflow静的検査・対象lint・diff checkを実施。正式GUI再試行なし。
- Windows x64 10.0.26300では `wsl --list --verbose` が未インストールを返し、Docker／PodmanのCLIは見つからない。Vercelの対象名検索に該当projectなし。Ubuntu 24.04の実行枠・権限・費用・証拠取得可否はUNKNOWNで、新規有料契約や権限変更は行わない。
- 過去の両attempt artifactの契約ログは各46/46成功と再読したが、新規Ubuntu実行ではない。Windowsの8失敗の名前・期待・結果と暫定分類は[対応表](docs/maintenance/pr103-webkit-diagnosis-20261028/contract-observations.md)。Ubuntu再実行での個別照合とGUI計測は未実施。
- PARTIAL、マージ推奨NO。次は実行枠・費用・権限が確認されたUbuntu 24.04で、固定計画・46契約・限定CLIを順に実施する。iPhone Safari実機・VoiceOver・OS文字拡大未検証。

## 2026-10-29 JST: PR #103 診断計画と未完成workflowの下書き

- GitHubの `workflow_dispatch` はworkflowファイルがdefault branchに必要で、現mainに診断用は存在しない。未マージbranchから新規workflowを手動起動できないため、正式GUI再試行・main変更・Pages公開workflow流用は行わない。
- [診断計画案](docs/maintenance/pr103-webkit-diagnosis-20261028/proposed-plan.md)に固定対象、仮説、比較上のDPR/高さの差、暫定上限・停止条件、証拠と未完成点、別途選択が必要な実行経路を記録。4 caseのprefix・計測器・観測負荷対照は未完成で、計画案は実行指示として確定していない。
- `.github/workflows/pr103-diagnostic-draft.yml` は契約試験のみの未完成下書き。未実行でGUI計測を実装しておらず、実行されても成功と誤認しないよう明示的に失敗終了する。実際のartifact保存・契約結果は未検証。正式workflow・製品コードは不変。
- 今回の成果は計画案と下書きのみ。Ubuntu契約46件・限定計測・根因確定・性能修正・正式GUIは未実施。PARTIAL／マージ推奨NOを維持する。

## 2026-10-29 JST: PR #103 非GUI検証と診断経路の確認

- 対象 `73f1621bd820b5036ff4befb98323a5a7b27f171`。Windows・Node 24.20.0で固定依存を `npm ci --ignore-scripts --offline --no-audit --no-fund` により約1分で取得。前回中断時のnpmログにaudit照会のECONNRESETはあるが、その後の処理も完了前に中断しており停止原因とは断定しない。初回中断は早すぎた可能性がある。
- 同環境でlint、型検査、通常build、Pages buildは終了コード0。単体初回は2298成功・1失敗（checkoutのCRLFと期待例のLFの相違）。Gitの対象原本bytesを作業コピーに一時復元し、同一期待値で再実行して105 files・2299件成功。作業コピーは元のcheckout形式に戻し差分なし。
- 契約試験は最初36/46成功、LF復元後37/46成功。bashがPATHになく起動不可と確認。Git Bashを追加したsandboxではOSの名前付きオブジェクト作成拒否、ホストでは38/46成功・8失敗（Windowsのsudoやパス等のLinux条件相違を含む）。失敗を隠さず、Ubuntu正式契約PASSとはしない。
- GitHub ActionsのGUI workflowはpull_request専用、直接限定診断を起動する入口なし。workflow_dispatchがあるPages workflowは公開用であり、診断転用・公開は行わない。WSL LinuxディストリビューションおよびDockerも利用可能と確認できず、Ubuntu 24.04同条件の限定診断は未実施。既存正式GUIの無目的再試行は行っていない。
- 追加診断の候補：Ubuntu 24.04 / Node 22.13.0で375/390の同一操作区間を新規contextと長prefix後に比較し、dispatch前後、DOM数、resource採取コストを分離。観測あり／なしの対照を含め、開始前に各試行上限・異常停止条件を固定する。実施環境とコストが確認できるまで計測・性能修正は保留。旧attemptの証拠と区別する。
- 本記録後の文書HEADでは新たな検証を先取りしない。PARTIAL、マージ推奨NO、実機iPhone Safari・VoiceOver・OS文字拡大未検証を維持。

## 2026-10-29 JST: PR #103 既存CI証拠の再取得

- PARTIAL、マージ推奨 NO。根因未確定のため性能修正と正式GUI再試行は行わない。READMEの初回復帰・本文側成功後の区別は既に `929b8f34c75b53e06798b021e393156d3ae803b8` に反映済み。
- [run 40671009347](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40671009347) の両attemptは `52f4f6914fcd3c72b0829018842f653f06abe5f2`、cancelled。API時刻から再計算した準備／GUI／取消後は attempt 1: 226／1588／4秒、attempt 2: 212／1602／4秒。30分はjob全体の上限。両WebKit条件はGUI開始後約2秒で同時に開始した。
- ZIPを再取得し、artifact 12809842419 / 12811567671 のSHA-256 `04d4e74ef080623cbb6858e5021ce5666748b99485feb56f6c0ab2af0f5b6534` / `dacd9afc1f80fc1bce7e431f5448bd20187ca7867cf50e332ea9c700819edc71` はAPI digestと一致。12条件のprovenanceでSHA・run・attemptを確認。各attemptでChromium4条件とWK375はpassed、WK390はsaved-record-comparisonでrunning。WK390はattempt 1で175検査・91 geometry・1276 touch、attempt 2で172・91・1262。全体はそれぞれ1115 / 1112検査、585 geometry、130 PNG。未完了をPASSとしない。
- 自身の再集計：共通56区間（起動5区間を含む）の375→390合計はattempt 1で895.381→1519.041秒、attempt 2で934.714→1567.716秒。同一区間の1232操作のwrapperは533.328→1065.903秒 / 550.759→1090.396秒、dispatchは485.346→1017.678秒 / 496.623→1040.717秒。引用・比較挿入・記録比較など複数既存区間に差が共通。dispatchには操作可能待ち等が含まれ、ブラウザ処理のみとは断定できない。resource採取は各0.9秒未満で、可視プロセスに限定される。DOM蓄積、テスト待機、並列負荷の寄与は未確定。過去の限定診断は[再構成要約](docs/maintenance/pr103-webkit-diagnosis-20261028/reconstructed-summary.md)として区別する。
- 今回のWindows/Node 24ではCIのUbuntu 24.04/Node 22.13.0と同条件のWebKit計測環境を確保できなかった。`npm ci --ignore-scripts` は完了せず中断、最終HEADの単体・契約・lint・型・両buildは今回未実施。実機iPhone Safari、VoiceOver、OS文字拡大は未検証。
- 次はUbuntu 24.04隔離環境で目的・上限・停止条件と計測負荷を先に固定し、長prefix・DOM数・操作待機を375/390比較する。正式全体結果とは区別する。関連：[Issue #102](https://github.com/tetsujisugimori-coder/calculator-memo/issues/102)、[Draft PR #103](https://github.com/tetsujisugimori-coder/calculator-memo/pull/103)。

## 2026-10-29 JST: PR #103 診断要約と復帰説明の訂正（文書のみ）

- 2026-10-28のWebKit390未完走診断は局所actionabilityの寄与を観測したが、候補CSSの総時間改善が一貫せず不採用。製品/試験/workflowはコードHEAD `52f4f6914fcd3c72b0829018842f653f06abe5f2` から変更しない。
- READMEを実装契約に合わせ、一覧からの初回往復は元選択（未選択含む）・一覧位置・発火元focusを保持、本文側step成功時だけ移動先詳細復帰と明記。
- 環境再起動で未commitの診断原ファイルが現環境に見つからず、[診断要約](docs/maintenance/pr103-webkit-diagnosis-20261028/reconstructed-summary.md)を会話引継ぎから再構成。実測/独立照合の過去報告と今回API確認を区別し、JSON・trace・scriptを推定復元しない。
- 過去run40671009347 attempt1/2の取消は維持。5条件完走・WK390未完了でPARTIAL、マージ推奨NO。候補撤回後2299単体/46契約/lint/型/両build成功は再起動前のコード52f4相当作業版報告で、最終文書HEADのCI成功ではない。
- 本人の03:18 JST承認に従い、この文書commitはCI skip指定で提出。正式GUIの無根拠再試行なし。最終SHA/skip確認はPR本文に記録。実機Safari/VoiceOver/OS文字拡大未検証、時間変動の根因未確定。
- 関連：[Issue #102](https://github.com/tetsujisugimori-coder/calculator-memo/issues/102)、[Draft PR #103](https://github.com/tetsujisugimori-coder/calculator-memo/pull/103)。Draft・未merge・auto-mergeなしを維持。

2026-10-29 03:22 JST

## 2026-10-28 JST: 根拠点検項目の前後ナビゲーション（Issue #100）

- PR #99 merged と最新main `cd8d69039578965c963ffc0f1b1d31eb7174f61f` をAPI/専用cloneで実確認。既存作業を変更せず `feat/audit-item-navigation`、[Issue #100](https://github.com/tetsujisugimori-coder/calculator-memo/issues/100) で追跡。
- 既存filtered AuditItem配列とoccurrence keyから位置を導出。詳細内の前後・件数/位置・絞り込み・本文移動を追加。不完全/未知/重複も列挙対象なら飛ばさず、本文移動の安全可否は分離。非循環端はaria-disabled＋guardでfocusを保持。選択対象外filterは理由付き解除と親filterfocus復帰。
- 共通詳細Modalのみ維持し、項目固有比較状態はkeyで破棄。PR99の休止/本文移動/強調/復帰を再利用し、通常往復は直前選択/詳細/filter/scroll/focusを保持。本文/対象/世代/ABA/同値storageの失効後は旧位置を表示せず、明示再照合後に選び直す。
- 新機能同一テストを基点で15失敗1成功、実装版16成功。これは新機能未実装のRED/GREENで既存不具合の再現とは別。独立4単体、独自8実GUI成功。全2271単体、44契約、lint、型、通常/Pages build成功（commit前作業版）。Chromium375touchの新6群/36操作成功。正式6条件・最終HEAD CIはPR Checksと結果コメントで確定し、旧版成功を流用しない。
- 初回GUI新fixtureは再照合後unverified絞り込み0件で正しく空表示したため、誤った『一覧から』期待を修正。先に空表示を検証し明示all選択を加えた。既存期待値を緩和せず追加操作数も契約更新。
- 前後操作で取得/保存/parse/assess/compare呼出し0、実App往復で本文/保存bytes/snapshot/履歴不変。保存schema/容量/engine/Markdown/専用取消は不変更。保存中は操作guard。
- [設計](docs/design/audit-item-navigation.md)、[実行記録](docs/maintenance/audit-item-navigation-20261028/README.md)、[独立レビュー](docs/maintenance/audit-item-navigation-20261028/independent-review.md)。[Draft PR #101](https://github.com/tetsujisugimori-coder/calculator-memo/pull/101) とIssueで相互参照。最終HEADの正式CIはPR Checks・結果コメントに記録する。
- 実機iPhone Safari/VoiceOver/OS文字拡大、既存WebKit時間変動根本原因は未検証/未解決。正式GUIは既存6条件/3workers/30分/成功trace0、1092検査/592geometry/132PNG/各mobile1306操作を要求。今回の成功を将来の時間安定性保証にしない。

2026-10-28 16:41 JST

## 2026-10-27 JST: 根拠点検と本文の往復ナビゲーション（Issue #98）

- 最新main `035436c3c0dc3a971d1a3c4bb77fb8d1c3a11066` とPR #97 mergeをGitHub・fetchで確認。既存worktreeを保全して専用branchを作成。同目的の[Issue #98](https://github.com/tetsujisugimori-coder/calculator-memo/issues/98)が存在したため重複作成しない。
- 従来は本文移動で点検を閉鎖して子詳細状態を失っていた。今回、第一希望の既存scanner／Modal／移動を再利用し、点検を一時休止して一覧・絞り込み・詳細・focusを保持する。本文への一時選択と非色依存の移動先表示を追加。新永続形式・独立parserは不採用。
- 編集後はstable identityと完全bytesが一意の正規出現だけ再解決。類似文章・古い位置で推測復旧しない。元bytesへ戻るABAでも取得・比較世代は失効を維持。全storage通知、終了・再開・report切替・遅延処理を区別する。
- 実装試験でABA後詳細消失、独立担当自身の実App試験で最終closeのfocus復帰／同値storage通知の追跡失効漏れをRED検出し、同期待値GREENを確認。旧callbackの2引数契約を破った初回3失敗も、期待値変更ではなく互換callback分離で修正。
- 保存・取得・再比較・再計算・確認履歴の追加なし。schema、engine、Markdown出力、固定領域scanner、PR95専用取消は変更対象外。詳細は[設計](docs/design/audit-roundtrip-navigation.md)と[検証記録](docs/maintenance/audit-roundtrip-20261027/README.md)。正式CIは最後の文書commitを含むPR HEADのChecksで確定し、未確認結果を先取りしない。
- WebKit時間変動、ローカル100msfixture環境差、過去の選択位置問題の全原因、実機Safari／VoiceOver／実OS文字拡大は今回だけで解消としない。Draft・未マージ・auto-mergeなしで人間判断へ引き渡す。

## 2026-10-27 JST: 固定A/B比較資料の読取専用出典追跡（Issue #96）

- PR #95のmergeと最新main `6e3fa736b9ee335ab5c61b96cc5b52c0b8073868` をGitHub APIとfetchで実確認し、他worktreeを保持して専用branch/worktreeを作成。[Issue #96](https://github.com/tetsujisugimori-coder/calculator-memo/issues/96)を実装前に作成。Windows・main・公開先は変更しない。
- 第一希望の既存scanner再利用を採用。境界scannerの既存挙動と固定Markdown生成を変えず、診断専用識別情報を分離して一覧・詳細・一意な出典位置を導出する。別parser、文章から比較状態を再構成する方式、新永続形式は不採用。保存済metadataにない比較状態・理由は不足を明示して固定全文を表示する。
- 根拠点検の同一画面内へ一覧・詳細を追加。資料と出典のID／登録式／レポート同一性・完全性・一意性を確認できた範囲だけ移動。閲覧・選択・移動は原本取得、storage書込、再比較・再計算、確認履歴追加を行わない。保存通知後は保持本文との区別を維持し再選択を求める。
- 実Appの旧移動RAFで本文編集→元bytes復元、selectイベント前の選択変更をそれぞれ同一期待値でRED再現。本文編集世代と実選択範囲の直前照合を追加し、既存の対象・保存通知・要求世代ガードを維持。検証結果は[今回記録](docs/maintenance/source-navigation-20261027/README.md)へ集約する。
- 正式GUIは旧972群／568geometry／120PNGを保持し新機能の7群・2geometry・1PNGを各6条件へ追加。提出前最終製品コードは2205単体・41契約・lint・型・両build成功、局所native両engineと独立再操作成功。正式最終HEAD CIはPRで確定する。3worker・30分上限・成功trace0は不変。実行・正式CI・成果物照合前を成功扱いしない。
- WebKit時間変動、ローカル100ms契約fixture環境差、過去の選択位置ずれの全原因、実機iPhone Safari・VoiceOver・OS文字拡大は今回の成功だけで解消扱いしない。

## 2026-10-26 JST: PR #95 P2 同一ID早期終端の内部漏出防止

- 基準・最新PR HEAD `d7d6031b8a7e4bb5a296ba199febf04d5b073592`、Draft/open/未マージをAPI照合。既存Issue #94/PR #95を継続し、cleanなクラウドworktreeから作業。他worktree・Windows・mainは変更しない。旧最終CIの成功は今回の未検査境界の証明に流用しない。
- 再現: 外側A→資料M開始→同ID正規終端の早期複製→内部B→本来終端。LF/CRLF/CR全てで最初の終端がcompleteとして確定し、後続終端からのみinvalid保護を張るため、中間Bが正常候補へ漏れた。内部引用による外側引用の重複扱い、内部差分の二重計上、隙間段落への挿入も再現。集計不完全表示だけでは防げなかった。
- 第一希望の局所scanner修正: 既存の厳密なMarkdown blockとJSONから、同IDの厳密valid startごとに正規終端の一意性を先に調べる。複数終端がある開始は完全とせず、既存の開始〜EOF不完全保護へ落とす。未知形式の推測修復・範囲短縮・新形式なし。正常に閉じた重複ID資料間の独立根拠は従来どおり保持する。後戻り修復や単純全域終端数は不採用。
- 同期待値RED: 実装担当48件中6失敗/42成功、独立担当18件中12失敗/6成功。新規24件のうち18件が欠陥を検出。製品修正後の担当48件は48/48成功。全量・独立GREEN・正式CIは後続実測で確定し、未実行をPASSにしない。
- 独立GREENも18/18成功、局所計66件は18失敗→0。全量ローカル2134件は2126成功/8件5000ms timeout、worker1診断10条件は7成功/3既存timeout。原因UNKNOWN・期待値/timeout不変更で失敗履歴を保存。契約はログ先env継承の手順不備32/41を訂正し40/41（既知100ms fixture残）。lint/型/両build成功。局所native Chromium390は2/9群後に既存fill待機timeout、新群未到達。提出時PARTIAL/マージNO、最終HEAD正式CIと成果物はPR/Issueへ別途確定する。
- commit前の追加P2: 後方同ID資料のpoisonでmetadataが消えると、range由来のID計数が先行資料をcompleteへ格上げすることを独立3改行でRED（21件中3失敗）再現し同期待値21/21 GREEN。ID重複の事実を出力metadataの有無から分離し、厳密valid start全件から計数する最小補正。新27件・最終予定2137件。先行全量/build/nativeはこの補正前であり最終CIへ流用しない。
- 正式GUIは既存966群を削らず同じ6条件に各1群を追加、972群。geometry568・PNG120・成功trace0・3worker・30分は維持。実編集欄・実操作で外側A保持、内部B除外、不完全表示、非保存を検査する。詳細と残余は[今回検証](docs/maintenance/pr95-boundary-20261026/README.md)。

### 2026-10-27 04:36 JST: 承認後の環境回収
旧worktree消失を確認し、同じクラウドworkspaceへ同一baselineを再取得。製品・テスト・GUI契約・文書を既知Git blob SHA一致で回収。旧rawログ27ファイルは未回収、歴史的結果を削除せず、新実測を別名で保持する。設計文書7行は本人の明示承認後に保存成功。詳細は上記検証索引とrecovery-provenanceを参照。旧全量失敗を取り消した扱いにはしない。 新環境の最終コードは全単体2137/2137・92 files、同一期待値69局所はbaseline21失敗から69成功、lint/型/両build成功。契約は40/41（既知100ms残）。旧失敗を根治扱いせず最終HEAD実CI/成果物待ち。

## 2026-10-26 JST: 固定A/B比較資料の本文挿入と専用取消（Issue #94）

- 着手: PR #93のmergeと最新main `969d173c16aba208d727f088641712e5b4a0856d` をAPI/fetchで確認。既存worktreeを保持し、クラウドの独立worktree/専用branchで作業。Windowsのローカルmainは操作していない。単一点検の#88、独立出力の#92との対象差を確認し、[Issue #94](https://github.com/tetsujisugimori-coder/calculator-memo/issues/94) を実装前に作成。
- 第一希望: 同じ比較result/metadata/世代で作った既存Markdownの全文を再利用し、最小の専用境界で固定。再比較/暗黙取得/自動保存/再計算/利用者確認/履歴追加を行わない。既存点検記録形式の流用はA/B候補への自己参照を生むため不採用。出力日時とプレビュー準備日時を区別する。
- 保護: 外側の正規根拠は維持し、固定資料内部は引用/差分/点検記録候補から除外する。未知/破損/入れ子/偽終端を推測修復しない。選択文章を保持して先頭へ挿入し、本文・位置・対象・取得/通知世代を実行直前にも照合。取消は同一本文・対象・編集世代・ID/正確な範囲だけで照合し、検索削除しない。
- 保存通知: 実CalculatorAppのstorageConflictによる既存writable=falseを維持し、再比較/明示取得で挿入保護や保持本文と保存本文の一致未確認を解除しない。初期テストの「通知後再挿入可能」という仮定は既存契約と不一致のため訂正し、製品保護は緩和しない。
- 検証: 新core42/42、既存含むaudit/quote/diff597/597、既存UI32/32成功。全単体2105/2105・90files成功（既存2011＋42core＋43UI＋9独立、worker2、320.96秒）。局所UI43中1timeoutも同一条件で全量中成功したが失敗履歴は保持。正式CIは確認待ち。既存ローカル契約0.1秒fixtureのstdout前timeoutを記録、期待値や上限を変更しない。
- 新UIは追加modalなしのinline全文プレビュー。正式GUIは既存918検査・562geometry・114PNGを削減せず、新48検査とプレビュー証拠各条件1枚を追加予定。3worker・30分・成功trace0を維持。
- 独立P2: 原本取得失敗時に集合不明を空集合で容量判定する境界を負例で再現。新挿入に取得失敗拒否を追加し、同一期待値8成功/1失敗→9/9成功。歴史比較/exportは保持。追加未解消P0〜P2なし（静的/独立jsdom範囲）。
- 最終ローカル: 通常build71.093秒、Pages21.316秒、型12.606秒、lint77.636秒成功。契約41中40成功/既存0.1秒fixture1失敗、4.451秒。正式CIの環境と混同しない。[機械記録](docs/maintenance/comparison-insertion-20261026/local-validation.json)。局所native390両browser各8/8群/70tap/pageerror0だが最終guard・後追加Tabは正式CI待ち。
- [設計](docs/agent/formula-report-audit-comparison-insertion.md)。[Draft PR #95](https://github.com/tetsujisugimori-coder/calculator-memo/pull/95) を作成。実装HEAD `7a2ff47670153b6d7bfafb9fd55111a6b1ecf3af` / tree `7384d08866d390426a8d810de704c2d0fce85133` をGitDataで作成し、28blobとローカルindexのSHA・treeを照合。local/remote一致とclean確認後、正式CI run40314584238 attempt1を開始（結果は以下の確定記録とChecksを参照）。既存WebKit時間変動、ローカル契約fixture環境差、PR #85位置ずれ全原因未確定、実機Safari/VoiceOver/OS文字拡大未検証は維持する。マージ/公開は人間判断。

### 実装初版の正式CIと受入再精査（2026-10-26 20:56 JST）

- 初版HEAD `7a2ff47670153b6d7bfafb9fd55111a6b1ecf3af` / [run40314584238 attempt1](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40314584238) は成功。単体2105/90files、契約41/41、型/lint/両build成功。GUI966/966・geometry568/568・PNG120/120・trace0、6条件・3worker。job28分55秒、GUI25分15.951秒。全条件HEAD/run/attempt/served identity一致、artifact12648270368実ZIP38,839,092bytesのSHA-256 `fb6d8e2c7d5bf985c7f8586492a781ca6bc660d51036efef6636fadb354f7ca8` はAPI digest一致。[機械記録](docs/maintenance/comparison-insertion-20261026/formal-ci-40314584238.json)。
- ただしCI成功を全受入完了と混同しない。最終文言精査で、既知失効後も取消操作が有効表示されるP2 R2を追加確認。データ破壊はないが「利用可能な場合だけ提示」に未達。利用可能時のみ操作を表示し、失効は非操作理由へ変更。編集/通知で永久失効、古いcallbackは引き続き実行直前guardで拒否。focused操作消失時は理由へfocusを移す。RED7件＋focus RED3件から同期待値の45件全成功を確認した。旧CIはこの修正前の証拠として保持し、最終HEADの成功へ流用しない。
- 全受入再精査でP2 R3: APIによるUTF16 surrogate対の中間選択で本文を分断できることを独立再現。新比較資料prepare限定の純粋な本文/正規化位置検証で拒否し、同一期待値9成功/3失敗→12/12成功。正常Unicodeは保持し、既存他挿入は変更しない。R2/R3再レビューで未解消P0〜P2なし（記録した範囲）。
- 集合1MB境界の直接試験とR2同時通知試験を追加したため、最終単体数は初版と区別する。途中の全量実行中断は履歴として保存し、成功扱いしない。

### 最終修正のローカル確定（2026-10-26 21:24 JST）

- 全単体2110/2110・90files・失敗skip0、358.58秒（実経過368.231秒）。既存2011＋core42＋統合45＋独立12。途中2109/1の失敗は選択fixture end7が絵文字中央だったためで、期待値を維持し有効境界end8へ訂正。R3拒否負例は維持。失敗と中断2回は消さず[最終単体記録](docs/maintenance/comparison-insertion-20261026/full-unit-final.json)へ保存。
- lint72.011秒・型20.431秒・通常build55.121秒・Pages9.012秒成功。Pagesの先行途中処理はread-only poll拒否後にプロセス消失を確認し成功扱いせず、既存local vite実体で未完了分のみ完了。インストールなし。契約40/41・4.942秒、既存100ms child起動fixtureのstdout前TERM失敗を維持。[最終ローカル検証](docs/maintenance/comparison-insertion-20261026/final-local-validation.json)。
- 最終局所Chromium touch390は8/8群・69実tap・pageerror0、59.666秒、Tab・取消不可表示も確認。WebKit等の最終6条件は最終HEAD CIで確認する。正式契約966/568geometry/120PNG/trace0/3worker/30分、mobile1170tapを維持。
- 本記録コミット時は最終HEADの正式CI待ち。確定後のHEAD/run/attempt/served identity/実ZIP SHA256・API digestはPR #95とIssue #94、Checksへ記録する。文書結果だけの追記でHEADを変え、先行HEAD成功を最終へ流用することはしない。現時点の最終受入は未判定。

## 2026-10-26 JST: PR #93 正式GUI阻害の局所修復と時間診断（Issue #92）

- 基準: 最新main `2a91599fa8454e097d2eca3a5d552f115da68819`、PR #93 / branch `feat/audit-comparison-markdown-export` のHEAD `5cbaf6f74ae15d7afccb73f50c64c0ce0380756c` とclean treeをAPI/fetchで照合し、既存worktreeを保全。旧run40261949353 attempt1のcancelled、770/912検査・487/562geometry・PNG99/114・失敗trace1を維持。ZIP/API digestとHEAD/run/attempt/served identityを再確認。
- 横超過: Chromium touch390/文字200%の実アプリで同UUIDを用いた局所再現。隣接text node先頭U+3000の行外突出によりmodal390/388・段落372/352となる。既存折返しCSSは有効。全文を単一template literalにする1段落だけの修正で388/388・352/352へ改善。CSSによる隠蔽・切捨て・保存処理変更なし。新unit3件を同一期待値RED→GREEN、独立3件も成功。局所native6条件×2ID×両theme×100/200%=48組成功、全文・44px・開閉/focus・保存bytes不変。
- 遅延の粒度訂正: 旧186「input」はtap/clickで、旧quotes stageには点検保存/固定記録/2時点比較も含まれる。文字入力・引用単機能の時間とはしない。同build単独引用76tap/13確認は390で356.07秒、375で196.22秒。別反復/準備の10秒timeoutも保持し、未達を成功へ置換しない。
- 独立trace解析: 390のtap210.135秒中visible/enabled/stable待機186.991秒（89%）。scroll/navigationではなくactionability区間が主。Playwright1.56.1 LinuxのrAF安定確認を一次sourceで確認し、矩形移動retryのログはない。WebKit内部や環境変動の全原因はUNKNOWNを維持。
- 事前計画9trial: baseline3/3と多重時filter省略3/3は同fixture/保存不変・実操作で成功、同4tap往復中央値5.546→2.186秒。独立traceでもactionability4.265→0.941秒。常時全filter省略は1/3成功・2件goto失敗、子のみ省略は無効、親だけ省略も不安定として不採用。
- 採用: 単一Modalのblur3pxを保持し、入れ子Modal表示中だけ装飾backdrop filterを省く3行CSS。背景の暗化・fixed/z-index・操作・保存/比較意味論は維持。広いUI再設計・worker増加・検査削減・timeout緩和は行わない。正式既存delete/cancel操作にsingle→nested→singleのstyle/幅/focus/44px/保存不変を各条件1検査追加し、912既存＋6=918、geometry562/PNG114/成功trace0/3workers/30分を維持。
- 計測: 単調時計でtapの前後、サブstage、観測/保存処理時間を分離。Linux可視子processの生CPUtick/RSSをNode自身と区別し、欠測はnull。診断用成功traceは正式成果物外で解析根拠として保全。新CI契約2件を追加し既存37＋2=39。
- 全量ローカル: 2011/2011単体・87files成功（旧2008＋新3、worker2、257.39秒）。契約39中38成功/1失敗は既存100ms Node起動fixtureの最初のログ前timeoutで、上限/期待値不変更。lint（41.09秒、警告なし）・型（13.82秒）・通常build（52.31秒）・Pagesbuild（7.33秒）成功。既存chunk警告を維持。正式CIの既定unitと全39契約は別に照合する。[機械記録](docs/maintenance/pr93-gui-repair-20261026/local-validation.json)。
- 修正版そのものの単独時間対照: WebKit390は同76操作/13確認成功、356.074→269.203秒（局所診断で約24.4%短縮）。独立traceのactionability合計186.991→116.103秒。WebKit375は最初の操作前reloadが10000ms timeoutし0/76・0/13、時間比較不能。失敗を残し、全遅延解消や正式全量PASSとはしない。
- 最終CSSの局所native: 同じ6条件/2ID/両theme/100・200%で48/48 layout、単一→二重→三重→二重→単一の60/60 backdrop phase成功、pageerror0。旧CSSの同じnested none期待は100%でもRED。独立担当が結果・矩形・hashを読み直し、新規P0〜P2なし（静的/証拠読解/独立unitの範囲）。最終HEADの正式CIは未確認で、局所成功や旧HEADの結果を流用しない。結果は以下の追記と最終PR Checks/Issueへ記録する。
- 証拠/設計/残余: [今回の調査索引](docs/maintenance/pr93-gui-repair-20261026/README.md)、[横超過](docs/maintenance/pr93-gui-repair-20261026/overflow.md)、[時間診断](docs/maintenance/pr93-gui-repair-20261026/webkit-timing.md)、[独立レビュー](docs/maintenance/pr93-gui-repair-20261026/independent-review.md)。実機Safari/VoiceOver/OS文字拡大・背景化、WebKitの低層原因、PR85初回選択位置問題は保証外。最終CI受入未達ならPARTIAL/マージNOを維持。[Issue92](https://github.com/tetsujisugimori-coder/calculator-memo/issues/92) / [Draft PR93](https://github.com/tetsujisugimori-coder/calculator-memo/pull/93)、マージ/公開は人間判断。

### 修復実装HEADの正式CI確認（2026-10-26 17:26 JST）

- HEAD `4c30fd663839c30daa297bdefa480100086379d0` / tree `75a14724494c5cbb3e847d4201b2d5d8936efe6d`、[run40289595913 attempt1](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40289595913) は成功。単体2011/87files、契約39、lint/型/通常・Pages build成功。ローカル100ms fixture失敗は削除せず、正式Node22.13.0で同39期待値が成功したことを区別する。
- 全6条件GUI918/918（旧912＋新6）、geometry562/562、PNG114/114、trace0、3worker。検査/geometryはdesktop153/95、non-touch390152/93、touch390153/93、touch375153/93、WebKit390153/93、WebKit375154/95。全mobile1101実touchを維持。
- job 08:02:54–08:24:03 UTC＝21分09秒、GUI単調時計1102.896秒＝18分22.896秒。既存30分上限内、前回PR91の24分16.672秒よりGUIは353.776秒短いが、別HEAD/runの参考比較であり恒常性能保証ではない。
- WebKit390の旧quotes集約と同範囲の4stage合算は717.9→256.700秒、同186tap461.6→126.504秒。375は391.9→157.510秒、203.7→58.036秒。単独診断と3worker正式測定の環境を混同しない。390全worker1102.834秒、375713.070秒。低層待機原因UNKNOWNとローカル375開始前timeoutは保持。
- [artifact12636514116](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40289595913/artifacts/12636514116)、37,678,740 bytes、実ZIP SHA-256 `4f6634ee472ced4335a793c5429e3370201041855681c3629a2e8031ffd33ba7` がAPI digest一致。全条件HEAD/run/attempt/served identity一致。[機械記録](docs/maintenance/pr93-gui-repair-20261026/formal-ci-40289595913.json)。ZIPにはserved identity/build logを含むがbuild asset全bytesは含まないため、ローカルasset SHAと同一の測定とは称しない。
- この追記は実装HEADの結果であり、文書追記commit自身の正式CI成功は先取りしない。最終文書HEADを再度全量検証し、PR/Issueの最終Checks・成果物照合へ記録する。Draft維持、マージと公開は行わない。

## 2026-10-26 JST: 固定点検記録の2時点比較結果Markdown出力（Issue #92）

- 着手: PR #91 merged、最新main `2a91599fa8454e097d2eca3a5d552f115da68819` を確認。既存clean worktreeを保持し、別worktree / `feat/audit-comparison-markdown-export`。open/関連closedの重複確認後 [Issue #92](https://github.com/tetsujisugimori-coder/calculator-memo/issues/92) を実作成。
- 第一希望: 同じmetadata/result/世代を使う純粋Markdown builderと既存出力helperを再利用。出力時の再比較/暗黙取得という次善策は世代混同と非明示操作を招くため不採用。表示状態と情報不足をそのまま保持し、0件を一致へ格上げしない。
- 保存保護: 本文/固定記録/snapshot/原本/確認履歴/schema/容量/engineを不変更。選択/入替/本文/対象/取得世代/storage/再比較で失効し、非同期コピーの古い完了を拒否する。将来の本文挿入は対象外。
- 設計: [出力設計](docs/agent/formula-report-audit-comparison-export.md)。builder33/UI16/独立9の計58件成功、独立担当の確認範囲で新規P0〜P3なし。初回hooks lint3件と既存h4順序試験1件は製品側修正、期待値を維持して成功。初回全単体1984/1986成功の既存2timeoutと、local CI契約100ms起動fixtureの失敗を保持し、静穏再実行/最終CIで別照合する。最終CIは未確定。
- 全単体: 既定並列初回1984/1986、独立9件追加後1994/1995（既存別件5秒timeout）。worker2で同じ全1995件/85files成功・失敗/skip0、初回184.84秒、最終UI版223.42秒。期待値/5秒上限/CI既定並列は不変更。lint/型/通常・Pages build成功、既存chunk警告は保持。正式CIは別に確認する。
- 実GUI: 最終Pages buildの局所実GUIはChromium141のdesktop1365/non-touch390/touch390/touch375、WebKit26.0のtouch390/touch375の既存6条件で各11群、計66成功、各mobile65実tap、pageerror0、全process exit0。プレビュー/copy/native .md bytes同一、両theme/CSS200/focus/44px操作/別page storage/非破壊性を確認。clipboard成功・失敗は注入sinkでありOS許諾未検証。正式全GUIは24群追加の912検査、geometry562、PNG114、成功trace0、30分上限を維持し最終HEADで別照合する。
- 提出: [Draft PR #93](https://github.com/tetsujisugimori-coder/calculator-memo/pull/93)。CLI pushは認証不足のため認可済みGitHub connectorで同一tree `2877189304554c496dfb905396fff07ea26a969a` を提出。初回remote commit `f5d465842b2ea6edc98e78a3ef917d9ff72ea8b7`、製品差分なしのPR関連付け追記後HEADでも実CIを確認する。正式CI結果はPR Checks/追記コメントを正本として照合し、本文記録commit自身の成功を先取りしない。
- 正式CI初回: HEAD `0a1cdb58a9369ce78930a73cd06398fe2d8b42d4` / [run40248969572 attempt1](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40248969572) は30分job上限でcancelled。1995単体/37契約/型/lint/両build成功。Chromium4とWebKit375完走、WebKit390は既存manual-block-referencesの86/152検査で未完・errors0、追加出力検査未到達。PNG100/114、全GUI成功とはしない。既存quotes stageが390で583秒/375で318秒等の広い遅延を観測し、環境負荷の可能性はあるが根本原因未確定。artifact12620372751のZIP実測digest `ec9d081d57de521349bc78a746947132c158c844980ab0db4a71db311d1a328d` とAPI一致、HEAD/run/attempt一致。履歴を保存し、製品・検査・上限を変えずこの記録更新HEADで再検証する。
- 全GUI再検証: run40251667766も30分cancelled。Chromium narrow390の既存999不在検査が生成UUID中999へ衝突した試験誤判定を独立確認、厳密metadata除外と両側根拠値完全比較へ修正しnegative controlを追加。WK390の既存stage遅延は原因未確定。2worker/全6条件/DPR/検査/30分を保持してWK先行queueと入力時間計測を追加し、次の最終HEADで再検証。[詳細](docs/agent/formula-report-audit-comparison-export.md)。
- 安定化検証: 全2006単体/86files（既存1937＋出力58＋試験negative control11）成功・失敗/skip0、worker2・191.79秒。lint/型/構文成功。local契約は既知100ms起動fixtureのみ失敗を保持。独立担当が11対照/queue契約を確認、製品hash不変更。
- 試験修正後native確認: Chromium non-touch390の全151検査/93geometryを同一製品buildで再実行して完走、errors0・exit0。既存sourceAudit誤判定箇所を含めた全経路を確認。正式6条件/30分内完走とは別に扱う。
- 3worker承認: 2026-10-26 11:49 JST、本人の「よいです」により同じjob/30分/全検査を維持する3worker案を承認。先行2worker run40255569307は両WebKit/desktop/narrow完走だがtouch2条件未完、644/912検査・405/562geometry・PNG83/114、artifact12623158459 digest `5c18fe88458da5208390f4d618e31655f8f06c2b0684f04175f97d8c6bdc8df8`/HEAD照合済み。失敗を消さず、3workerとCPU/memory/worker時刻記録を追加。製品・画面DPR・検査数・上限不変更、時間内完走/遅延根因解消は未確認として次HEADを検証する。
- 承認後最終local確認: 全2008単体/86files（既存1937＋機能58＋試験安定化13）成功・失敗/skip0、worker2・330.42秒。対象lint/型/独立13契約成功、新P0〜P2なし。local100ms契約fixtureは失敗として保持し、新HEAD実CIで37件を別照合する。
- 残余: 実機Safari/VoiceOver/OS文字拡大未検証。PR #85 初回選択位置ずれ原因未特定を維持。数学的証明/真正性/変更理由/原子的外部一致を保証しない。

## 2026-10-26 JST: PR #91 正常取得0件の誤一致を修正（Issue #90）

- 着手: 最新PR HEAD `eae5cc1882bb1f97647d63cf6f5b11eb28993d5c`、main `9c42e3750d2ebf8fd0f01c1d459d4269f2c4827f`、Draft/未マージを確認。専用clean cloneで同じ `feat/audit-record-comparison` を継続し既存作業を保護。
- 再現・原因: 別recordId/同じformulaId/reportIdで双方checked・取得ok・完全・items空のとき、差分statesが空でmatchedへfallbackした。取得失敗0件の前回修正だけでは正常取得0件を覆えていなかった。coreの正常空判定1件/空制約3件、実CalculatorAppの誤一致表示1件を修正前REDで確認。
- 第一希望採用: 形式検証後、両側items空に既存incomparableと理由を付与する6行の最小修正。早期returnせず取得成否/未記録/失効/不完全と状態変化を併記。片側0件の追加/削除やstable ID、frozen/observed分離は不変更。新しいempty状態追加は互換/UI契約増加が不要なため不採用。
- 互換・保護: schema/version/容量/engine、旧v1/v2本文/snapshot/原本/確認履歴を不変更。比較は非保存・非再計算・非挿入。calculatedAt/persistedAtだけの差は既知計算根拠差の対象外と設計へ明記し2回帰で確認。
- ローカル検証: 全1937単体/82files（従来1906＋core13＋実アプリ1＋独立17）成功、失敗/skip0、52.68秒。lint/TypeScript/通常・Pages build成功。独立担当の関連97件成功、P0〜P3新規残存指摘なし（ソース/jsdom範囲）。同一期待値のRED→GREENを保持。
- CI契約: ローカル36成功/1失敗。既存100ms合成timeoutでNodeが最初のログ前に停止（静穏再実行でも再現）。単純Node起動の実測170/351/218msは100ms超で、timeout終了124とログ欠落を区別した。期待値/上限は変更せず、正式CIの同37件を別に照合する。
- 実GUI: local Chromium141.0.7390.37/WebKit26.0の既存6条件で比較専用7検査ずつ計42成功、pageerror0、各mobile53tap、process exit0。空同士の比較不能/理由/0行、両テーマCSS200%、focus/keyboard/Escape復帰、storage不変と既存比較経路を確認。既存全館GUIへ各1検査を追加（882→888、geometry562/PNG114/成功trace0/30分保持）。最終HEADの正式全GUI・契約37・CI成果物はPR Checksと追記結果を参照し、記録commit自身の成功を先取りしない。
- 関連: [Issue #90](https://github.com/tetsujisugimori-coder/calculator-memo/issues/90)、[Draft PR #91](https://github.com/tetsujisugimori-coder/calculator-memo/pull/91)、[設計](docs/agent/formula-report-audit-comparison.md)。今回の検証結果と最終CIの更新はこの追補/PRへ記録する。旧レビュー結論は当時の範囲に限る。
- 残余: #85初回選択位置ずれの全原因未特定、実機Safari/VoiceOver/OS文字拡大の未検証を維持。数学的証明/真正性/外部原本の原子的整合は保証しない。main push/merge/auto-merge/公開は行わない。

## 2026-10-25 JST: 固定点検記録の2時点比較（Issue #90）

- 基点: PR #89 merged、最新main `9c42e3750d2ebf8fd0f01c1d459d4269f2c4827f` をAPI/fetchで確認。旧clean worktree保持、新worktree/branch `feat/audit-record-comparison`。関連 [Issue #90](https://github.com/tetsujisugimori-coder/calculator-memo/issues/90)。
- 実装前調査: v1固定記録には完全な構造化計算根拠がなく、人間向けMarkdownから復元しない。第一希望の既存scanner/共有assessment/計算差分engine再利用を採用、新規本文内v2だけ比較資料を保持。旧v1は不変/比較資料不足。別保存領域は移行/二重管理負担により不採用。保存schema/容量/engine意味論を維持。[設計](docs/agent/formula-report-audit-comparison.md)。
- 明示A/B・入替・同一性/適格性の処理側検証、安定ID対応、引用時と点検取得時の資料分離。式/入力/参照/内部値/表示値/状態変化を分離し、同結果でも根拠変更を隠さない。重複/欠落/未知/不正/不完全は推測補完せず、変更理由不明を表示。
- 保護: 過去記録/本文/snapshot/原本/確認履歴を比較操作では変更しない。選択/本文/対象/照合/通知で旧結果失効。取得成功だけで保持本文を現在の保存本文へ格上げしない。自動保存/再計算/確認/本文挿入なし。
- 独立レビュー修正: 0件取得成否の欠落P2（正常/失敗を一致へ誤分類）と、比較差分の原引用ID/対象block変更漏れP2を独立赤各2件→修正。記録全体の取得状態と原引用識別を保持し、旧不足は推測しない。StrictModeのeffect cleanup世代ずれも独立赤1件→不要加算除去。実GUIのselectラベル混入も修正。詳細と最終検証は設計文書へ記録。
- 検証: 全1906単体/81files（既存1824＋新82）、lint/型/通常Pages build、CI契約37成功。局所Chromium141両幅6検査/50tap/pageerror0、localWebKit26.5はassertion後cleanup停止で完走PASSとしない。正式6条件へ各6追加し882checks/geometry562/mobile1086/PNG114/成功trace0/30分を維持。独立P2×2/P3×1は赤→緑、確認範囲で阻害残件なし。最終HEAD実CI・artifact照合はDraft PRへ記録し、未実行を成功としない。PR85初回CI全原因未特定、実機Safari/VoiceOver/OS文字拡大未検証を継続。

## 2026-10-25 JST: 根拠点検結果の本文内固定記録（Issue #88）

- 着手: PR #87 merged / 最新main `a3ca0f5f6b993a5df8d0a5648b794b1acefd2f9c` を確認。旧作業tree clean、別worktree `calculator-fixed-audit` / `feat/audit-fixed-record` で保全。新規 [Issue #88](https://github.com/tetsujisugimori-coder/calculator-memo/issues/88)。
- 第一希望を採用: 共有inventory/assessment/Markdown builder、厳密block解析、既存挿入保護を再利用。最小v1追跡領域だけを既存本文へ保持し、保存schema変更・独立判定・暗黙取得なし。次善策の別保存領域は互換/移行/二重判定負担により不採用。実装前比較は `docs/agent/formula-report-audit-record.md`。
- プレビューは対象本文全文・全件Markdown・出力/取得時刻・未照合/失効/保持本文一致未確認を区別。SHA計算は対象世代へ固定、storage/取得/closeで古い完了を抑止。指定位置追加は選択文章を残し、保存/確認/再計算/確認履歴追加なし。正確な本文一致と編集世代で専用取消を保護。
- 自己参照対策: 固定記録内部の引用/差分を新出現へ数えず、正常な外側根拠を保持。未知/破損/重複/不完全境界は推測回復せず不完全集計。独立レビューが異種領域入れ子の完全性漏れP2を赤テストで再現、外側不正行保持・不完全集計へ修正し独立試験で再確認。
- ローカル検証: 全1824単体/77files（新規49、既存1775維持）、型/lint/通常Pages build成功。独立6試験と再レビューでP0〜P3残件なし（ソース/jsdom範囲）。Chromium375/390各6checks成功、非同期preview focus欠落も再現修正。local WebKit26.5はassertion後close停止で完走未確認。6GUI条件へ各6checks追加し、既存PNG114/成功trace0/30分上限を維持。最終件数・GUI・独立レビュー・最終HEAD実CIは設計/PRへ記録し先取りしない。
- 制限: 数学的証明/真正性/現在の原本一致/外部writerとの原子的整合を保証しない。PR85初回CI全原因未特定を維持、PR87の古いcaret取消を保持。実機Safari/VoiceOver/OS文字拡大は未検証。main直接push/merge/auto-merge/公開なし。

## 2026-10-25 JST: PR #87 最終CI中の選択位置ずれ再発・遅延caret保護

- `9d3a16c` の実CI run40182162352 attempt1は30分付近でGUI取消、attempt2はWebKit390の既存引用picker選択assertionで失敗。他5条件完了。取消・失敗のartifactとdigestを検証記録へ保存し、成功に置換しない。上限・検査数・期待値は不変更。
- traceの期待4432..4434に対し実測6525..6525は、本文末尾ではなく直前の差分挿入caretと一致。新storage回帰helper実行前の既存経路。既存traceだけでは原因未確定のため、局所RAF/event/setter計測を追加して調査した。
- 局所WebKit26.5で後続本文編集後にも古い差分挿入RAFがcaretを動かす事実を観測。旧buildの当該callbackだけを新選択後まで保留→解放すると、tapより前にCIと同値の上書きを因果再現した。自然tap10回では再現0、固定CI26.0との版差と歴史的#85初回の全原因未確定は区別する。
- 最小修正：引用/差分で共有する遅延caret要求の取消＋epoch/本文同一性ガード。後続入力・選択・操作・storage通知・unmountで失効。本文生成・挿入位置規則・保護範囲・安全取消・保存契約は変更しない。待ち時間増加/検査削減/上限延長は不採用。
- 新規9件：取消済みcallback強制実行を含む赤6件→緑、正規挿入focus/caretの正対照2件も成功。独立レビューでヘッダー×→破棄確認へのfocusを古いcallbackが奪うP3を追加再現し、close共通入口の取消で修正、回帰1件追加。差分/引用の既存49件を含む58件・独立4件成功、残件なし。修正後の局所WebKit26.5/Chromium141各390px・heldRAF10回は選択保持。最終全単体1775件/73files・lint/型/通常/Pages build成功。既存sentinel999検査とランダムUUIDの衝突は当該fixtureのID/日時だけ決定化し期待値を維持、独立確認済み。負荷時CI契約100ms合成timeout1件失敗後、同条件を静穏下で37件全成功。最終HEAD実CIはPRへ記録する。

## 2026-10-25 JST: PR #87 再レビュー P2・実 storage 通知後の保持本文

- 着手時：作業ツリー clean、PR #87 Draft/open、branch `feat/audit-markdown-export` と remote HEAD `ad15bfffe5104779cda707c36fa2ae75926c6233` 一致。main `9c1cbd2c77131e9d717b6206ac54c7a6c389d235`。既存追加変更の破棄なし。
- 訂正：下段の前回「外部変更/削除後の保持本文P2修正済み」は report props を差し替える試験経路だけだった。実 CalculatorApp は storage 通知後も旧 data/confirmedSerialized を保持するため警告が伝播せず、未修正だった実経路を今回独立再現した。前回の履歴は消さず保証範囲をここで訂正する。
- 修正前：実 CalculatorApp 統合の本文変更/削除2件が失敗。別 build の旧 HEAD を Chromium 141/375px で起動し、同 browser context の別ページから保存データを実更新した2件でも旧本文を「現在表示中の保存済み本文」と出力することを確認。
- 原因／修正：親の既存保存保護を Library→Report→Audit に伝播。storage 通知に対する本文一致未確認は一時状態として保持し、出典再照合では解除しない。同期通知→描画前出力と遅延コピー完了も既存epochで保護。対象変更・削除とは断定せず、未保存編集との差を別表示。第一希望の既存通知再利用を採用、追加取得による比較は暗黙取得と編集基準の複雑化を避け不採用。
- 保存保護：旧本文・タイトル・関連付け・snapshot・保存原本・確認履歴は不変。既存上書き停止、共有判定、保存schema/容量/engine/挿入取消契約を変更しない。出力からの保存領域read/writeを追加しない。
- 独立再レビュー：実装担当と別 agent がソース＋jsdom を点検、関連57件と独立3件成功、P0/P1/P2/P3新規指摘なし。描画前storage→出力、Library未mount時更新→元bytes復帰、storage通知なし親保護変更→遅延コピーを独立検証。実ブラウザ／CIの証拠とは区別する。
- 最終ローカル：全単体1766件/73files・関連57件・CI契約37件・lint・型・通常/Pages build成功。focused Chromium141/375・390各6チェック成功、local WebKit26.5は後処理close停止で完走成功とはしない。詳細は `docs/agent/formula-report-audit-storage-verification.md`。最終HEAD実CIはPR本文へ追記し、この記録コミット前に先取りしない。実機Safari/VoiceOver未検証、PR #85初回CI選択位置ずれ原因未特定を維持。

## 2026-10-25 JST: 根拠点検結果の Markdown 出力（Issue #86）

- 着手: PR #85 の 14:41:57 JST merge と main `9c1cbd2c77131e9d717b6206ac54c7a6c389d235` を確認。新規 clean clone から `feat/audit-markdown-export`、既存作業ツリーは不変。重複Issueを検索し [Issue #86](https://github.com/tetsujisugimori-coder/calculator-memo/issues/86) を作成。
- 調査・設計: 既存 inventory/assessment と Acquisition.fetchedAt を再利用。第一希望は同じ世代の全項目を純粋builderへ渡す方式で採用。DOM抽出/別parser/暗黙再取得/新規永続化は不採用。設計を実装前に `docs/agent/formula-report-audit-export.md` へ記録。
- 実装: 絞り込み非依存の全件コピー/.md出力、本文種別・未保存状態・ID・出力/取得時刻・未照合/失効・両側の状態理由・集計制約。既存 safe fence/上限/filename/download を再利用し、失敗時は全文手動コピー欄。失効/閉鎖/切替/再取得の同期epochで遅い通知と旧全文欄を無効化。
- 非破壊: 本文/snapshot/原本/確認履歴・schema/version/容量/計算engine/挿入取消は不変。出力は独立記録で、数学的正しさ・真正性や常時最新性を保証しない。開始済みOS clipboard書込取消・OSファイル保存完了は保証外。
- ローカル検証: 追加47件（pure33/UI14）、全単体1756件/72files、CI契約37件、型検査・lint・通常/Pages build成功。ローカルNode24.22.1とCI固定22.13.0を区別する。初回依存取得は既定cache不在で失敗し、一時cache指定で成功。Chromiumは実行環境のsocket制約により起動前停止、GUI成功とは扱わない。最終HEAD実CI・実GUI結果はPRへ追記する。
- 独立レビュー: 同IDの保存レポート外部変更/削除後に保持中の旧本文を現在の保存済み本文と誤認させるP2を独立再現し修正。再照合後も保持本文/保存競合の制約を記載し、本文編集とタイトル等の未保存変更を分離。独立再検証47件成功、P1/P2残件なし。比較基準の文言も直近保存で更新される編集基準本文へ訂正。
- focused GUIで手動コピー欄の暗黙ラベルが全文をaccessible nameへ含める問題を再現し、明示label/textarea関連へ修正。全文・失敗判定・exact label検査は維持。
- 未検証/残余: 実機Safari/VoiceOver/OSソフトキーボード。#85初回CIの選択位置ずれは原因未特定を維持し、今回成功で根本解決としない。既存6条件/30分/画像trace方針を変更しない。


## 2026-10-25 JST: レポート全体の根拠点検（Issue #84）

- 着手: PR #83 merged を API で確認、clean な作業ツリーを main `163e31dbdc07c37da49da5f2b5741cfa3bba4f2b` へ fast-forward し `feat/report-evidence-audit` を作成。既存の根拠点検 Issue は検索0件のため [Issue #84](https://github.com/tetsujisugimori-coder/calculator-memo/issues/84) を作成。
- 方針: parser / strict scanner / snapshot検証 / 原本照合 / 既存詳細表示を再利用。点検専用の一時 inventory と明示取得世代を分離し、本文順・出現単位、本文編集と現在出典を独立表示する。単純な既存一覧結合は不採用。設計・次善策・保証境界は `docs/agent/formula-report-audit.md`。
- 保存形式・容量・確認履歴・計算エンジン・挿入/専用取消は変更しない。実装・検証結果は後続に記録する。
- 実装: 本文解析を共有した出現単位inventory、初期未照合と単一明示取得、本文/出典の独立表示、片側ごとの状態、関連解除、絞り込み、既存詳細と厳密位置移動。親アプリの確定保存世代と storage event により詳細/結果を失効し、明示再照合のみ許可する。
- ローカル: 追加49件（pure30/UI19）、全単体1709件/70files、CI契約37件、型検査・lint・通常/Pages build成功。既存保存writer/schema/確認条件/engineは変更しない。既存挿入/取消境界も回帰を継続。
- 独立レビュー: 未取得リンクを不存在扱いするP2、本文移動RAF待ち中の世代変更で古い位置を選択するP2を独立に再現。取得済み/非stale時だけリンク不存在を表示し、layout更新context-refと単調増加のstorage通知epochで遅延位置移動を守る。最終レビューで別タブ更新の同種レースも再現し、繰返し通知を含む回帰を追加した。独立再検証3件＋関連258件/型/diff確認成功、P0/P1/P2残件なし（実CIは別途確認）。
- 実GUI: 隔離Playwright Chromium touch375/390pxで各13検査・71touch成功。両テーマ200%、長い記録ID、混在一覧・詳細/絞り込み/本文移動・Escape/フォーカス、実際の別タブからの原本変更→失効→明示再照合、固定snapshot/未保存本文/原本/履歴保持を確認。初回は引用前後の文章まで選択する誤った試験期待値で失敗し、引用だけの厳密範囲へ訂正。製品の位置判定は緩めていない。
- CI: 全6条件を維持し各2検査追加、契約762検査/mobile986touch/geometry562、代表PNG114・成功trace非保存・30分上限は維持。最終HEAD実Actionsの結果はPRに記録し、未実行/実行中を成功扱いしない。ローカルWebKitは利用可能なbrowser実体がないため未実施、実CIのWebKitと区別する。
- 未検証: 実機iPhone Safari/VoiceOver/OSソフトキーボード。通常buildのchunk-size警告、ローカルlintの既存/一時GUIコピーに由来するunused警告は残る（エラー0）。任意外部writerとの原子的排他、常時最新性、数学的正しさ・真正性は保証しない。rollbackはコードrevertで本文移行不要。

## 2026-10-25 JST: PR #83 P2 比較差分フェンスの境界保護

- 対象: [PR #83](https://github.com/tetsujisugimori-coder/calculator-memo/pull/83)、[review 5640533497](https://github.com/tetsujisugimori-coder/calculator-memo/pull/83#pullrequestreview-5640533497)、行コメント4368884046。開始時remote/local HEADは `4e6a49ef99399a11b8df8f5cdf16797233ce6cba` 一致、作業ツリーclean。既存枝を継続しIssue #82を再利用、新PRなし。
- 修正前再現: 正規の両固定snapshotを持つ差分の開始/終端間に `calculator-memo-difference-preview` を追加し、その後・正規終端より前へ挿入。引用/差分の両経路 × LF/CRLFの4回帰すべて旧実装で拒否されず失敗した。UIの両経路でも本文変更または不正な挿入プレビューを再現。原因は予約接頭辞だけで終了を判定するガードで、読取側にも同種の早期解除があった。
- 採用: 完全一致v1開始/終端、実フェンス閉鎖、既存validator、同一IDを共通scannerで確認。未知・破損・将来版・重複/入れ子で曖昧になれば元の開始からEOFまで保護し、後続のもっともらしい終端で復旧しない。両挿入と出典状態表示を同一境界へ統一する。循環依存を避けるためsnapshot型/validatorだけ中立モジュールへ移動し既存exportを維持。
- 第一希望/妥協: 安全な境界だけを許す。壊れた差分以降の無関係な文章にも挿入できない場合があるが、推測回復より原本保全を優先する。通常v1直前/直後、複数正常差分間は維持。マーカーが完全削除された文章の元範囲復元は対象外。詳細は `docs/agent/formula-report-diff-tracking.md`。
- 不変: snapshot・既存Markdown・追跡情報の自動更新/修復/削除なし。保存schema/version/容量/計算エンジン/確認判定/確認履歴、専用取消を変更しない。選択は削除しないため開始位置だけを挿入境界とする既存契約を維持。
- 検証: 追加境界74件（両経路、LF/CRLF、UTF-16日本語/絵文字、未来/破損/未知/入れ子/欠落、正常境界、選択、原情報不変）が成功。全単体1660件/68ファイル、CI契約37件、lint/型検査/通常・Pages build成功。独立再レビューは影響237件と追加927境界assertionsでP0/P1/P2残件なし。実Chromium375/390pxのfocused検査各11件・61touchで両テーマ200%、本文/選択/原本/確認履歴不変とフォーカス復帰を確認。全6条件Chromium/WebKitはこの記録を含む最終HEADの実CIで確認し、結果をPRへ記録する。未完了を成功扱いしない。
- CI方針: 既存6条件を維持し異常挿入拒否1群/条件を追加。30分上限、代表PNG114枚、成功trace非保存、保存上限は変更しない。実機Safari/VoiceOver/OSソフトキーボードは未検証。

## 2026-10-25 JST: 比較差分の出典追跡・根拠確認（Issue #82）

- 着手調査: 最新 main `5e003bfc5e7a543a7b686f1997eafb8beec0b7aa` と PR #81 のマージ（2026-10-24 23:58 JST）を確認し、専用枝 `feat/82-difference-source-tracking` を作成。依頼全文を [Issue #82](https://github.com/tetsujisugimori-coder/calculator-memo/issues/82) に保持し、読戻し一致を確認。既存 checkout は変更しない。
- 第一希望: 既存引用・根拠表示を拡張し、通常 Markdown 内の厳密なバージョン付き開始/終了メタデータに、両保存記録の固定 snapshot と元引用の識別情報を保持する。既存 validator/comparison/parser、詳細表示、保存原本の取得・失効・容量 preflight を再利用する。保存スキーマ/version/容量、確認履歴、計算エンジンは変更しない。
- 従来 PR #81 の差分は追跡用 snapshot を持たない通常 Markdown。新情報を推測して移行せず「追跡情報不足」とする。新規差分の出典は構造化 ID と検証済み記録で追跡し、表示本文の一致だけで対応付けない。本文編集と出典の現在状態は別々に表示する。
- 変更予定: `lib/formula-report-diff-tracking.ts`、レポート編集画面・出典 UI・既存比較表示の最小共通化、単体/統合/GUI 境界テスト、README・設計文書。別メタデータ保存は既存の未知フィールド保護を変えるため不採用。全履歴の自動復元/自動追従/再確認は対象外。
- 検証: 実装前。PR 未作成、CI 未実行。最終 HEAD の結果と独立レビューは後続記録/PR に明記する。
- 実装・ローカル検証: 両固定記録の追跡・本文編集の別判定・現在の出典詳細/明示比較・取得世代失効を実装。全単体1584件/67ファイル（追加コア38/UI34）、CI契約37件、型検査、通常/Pages build成功。保存writer/schema/確認判定/計算エンジンの変更なし。
- 独立レビュー: 同一登録式のレポートID切替で旧出典dialogが残るP2、両現在記録から引用ブロックが消えた際の残存詳細選択P2を修正。独立89件再検証で残るP0/P1/P2なし。不正JSON/未知version/不正構造と実Storage取得例外も分離した。
- 実GUI: pinned Playwright Chromium desktop1365/375px touchで引用/差分/出典8群とprovenance/errors（各10検査）成功。両テーマ200%、長いID/式、詳細往復とフォーカス、他タブ更新/再取得、固定snapshot/未保存本文/原本不変を検証。mobile実touch55操作。6条件契約は744検査/mobile各970操作/geometry562、30分・114PNG・成功trace非保存を維持。フルChromium/WebKitは最終HEAD実CIで確認する。
- 初回GUIで共通化時の片側欠落説明の退行を検出して元のラベル付き文言に修正。次の失敗は試験で先行注入した他タブ更新が既存安全ガードを正しく発火したため、既存編集検査後に注入する順序へ訂正。期待値・安全ガードは弱めていない。初回依存導入は既定cache書込不可で失敗し作業用cacheで復旧、system Chromium起動制約は公式pinned headless shellで代替した。
- 未検証: 実機iPhone Safari/VoiceOver/OSソフトキーボード、任意外部writerの原子的排他、数学的正しさ・真正性。旧差分の後付け追跡は対象外。新規依存なし。設計と次善策・rollbackは `docs/agent/formula-report-diff-tracking.md`。
- [Draft PR #83](https://github.com/tetsujisugimori-coder/calculator-memo/pull/83) を作成。Git CLI pushは認証不足exit128、remote branch不存在を確認後、認証済み個別blob/tree/commit/refで公開。検証済みローカルtree `fbf48125a13e801881cf0e15756d4c4ce96177f3` との完全一致を確認。初回ファイル転送処理の停滞は結果を照合してから再開し、不確定writeを盲目的に再送していない。
- 互換性: 旧アプリには新しい追跡UIはないが本文は通常Markdownとして保持される。新アプリも未知version/未知フィールドの追跡情報を修復・削除せず照合不能として保持する。新しいプレビュー準備日時/差分IDはその操作自身の情報であり、記録に欠ける確認日時・保存完了時刻を生成したものではない。
- この文書追記後の最終HEADについて実Actionsの6条件と成果物を確認し、結果はPR Checks/完了コメントへ記録する。未実行・実行中を成功として先取りしない。Draftを維持し、人間のレビュー/マージ判断を待つ。




## 2026-10-24 JST: 比較差分を関連レポートへ挿入（Issue #78）

- 着手: cleanな新規clone、最新main `2087868b572b707de86635a88306dc010a2a544f`（PR #77 merge）から `feat/78-report-diff-insertion`。本人の添付全文を [Issue #78](https://github.com/tetsujisugimori-coder/calculator-memo/issues/78) に原文で保存。PR #71には依存しない。
- 調査・予定: `compareQuoteToRecord` / `compareEvidenceRecords`、検証済み固定引用snapshot、既存Markdown parser/renderer・挿入境界・保存原本取得を再利用。新規 `lib/formula-report-diff.ts`、比較/引用状態/レポート編集UI、単体・GUI境界テスト、README/関連設計文書を変更予定。
- 整合性: 引用時snapshotは不変。差分説明は通常Markdownの未保存本文編集。プレビューを本文/引用/選択/取得世代/レポート識別に結び付け、明示挿入前に保存原本を再照合する。引用全範囲を保護し、専用取消は挿入直後の完全一致だけ許可。保存schema/version/容量/確認履歴/計算エンジンは変更しない。
- 実装: 全文プレビューから明示挿入、取得条件失効、全引用範囲の保護、専用取消、全レポート容量preflight、通常Markdownのコピー/出力保持を実装。日時欠落は現行v1 validatorが不正として拒否するため部分生成しない。次善策とrollbackは `docs/agent/formula-report-diff-insertion.md`。
- ローカル検証: 全単体1512件/65ファイル成功（新規純粋32件・UI27件）。型検査・lint・通常/Pages build成功。lintのrender中ref更新指摘はlayout effectへ修正し、UI27件とlint/型を再確認。UI試験の初回fixture誤り（閉鎖フェンス直後への改行欠落）はfixture修正で解消し、製品期待値は緩めていない。
- CI契約は36/37成功。未変更の100ms合成timeout検査がローカルNode24の起動ログ前に終了した。検査削減・上限延長は行わず、固定Node22の実CIで確認する。通常buildの既存chunk-size警告は残る。
- 独立レビュー: 固定snapshot、原本取得時点、古いpreview、専用取消、保存境界、未知/容量/敵対文字列を確認しP0/P1阻害指摘なし。独立実行の新規57件も成功。
- GUIは既存6条件へ2検査群を追加し、732検査・mobile958操作・geometry562、30分・114PNG・成功trace非保存を維持。最終HEAD実CIは確認中。実機iPhone Safari/VoiceOver/OSソフトキーボードは未検証。
- 実ブラウザ初回: Chromium desktopで記録ID/日時のバックスラッシュ表示を発見。既存rendererを変更せず、動的値専用コードフェンスへ変更して正確表示を保証する回帰を追加。再レビューP2の「値が引用ラベルで始まると偽引用扱い」は専用language分離で修正し、32件再試験と独立再レビューで残るP0/P1/P2なし。
- ローカルGUI: 最終language/CSS修正後のChromium desktop1365と375px touchで重点6群が各成功。mobile実操作43（従来30+13）、両テーマ200%の挿入前/挿入後プレビュー、全文折返し、Escape/フォーカス、原本不変を確認。更新coverage契約17件成功。フル6条件は実Actionsで確認する。
- Issue原文はAPI読戻しで添付全文と一致確認。PR #71はopen/unmergedであり依存しない。[Draft PR #81](https://github.com/tetsujisugimori-coder/calculator-memo/pull/81) を作成。Git CLI pushは認証不足で失敗し、認証済みAPIのblob/tree/commit/refで公開、ローカル検証ツリーとの完全一致を確認した。最終文書更新後のHEADについて実CIを確認し、結果はPR Checks/完了コメントへ記録する。
- ローカルWebKitは今回もOS依存不足で起動失敗。実Actionsの6条件と区別し、成功と扱わない。本PRはDraftのまま人間のレビュー待ちとし、自動merge・本番公開は行わない。


## 2026-10-24 JST: 固定引用と明示選択した保存記録の比較（Issue #76）

- 着手: 最新main `1f2e90267ec8832dca9f4b77b6b9ae83bf91cba3`、PR #75 merge済みを確認。cleanな新規cloneから `feat/76-quote-record-comparison`。PR #71には依存しない。[Issue #76](https://github.com/tetsujisugimori-coder/calculator-memo/issues/76) に依頼原文を保存し、本文を保持する。
- 調査: 固定引用はMarkdown内の検証済み全記録snapshotを保持し、既存 `compareEvidenceRecords` は安定ブロックID、式/モード/実使用元/内部値/表示値/順序を比較できる。根拠候補は保存済みリンクからだけ解決できる。元記録の取得成功を比較元の条件とせず、同じメモIDの別記録だけを利用者が選ぶ。
- 採用案: 既存比較関数とRecordInfo/BlockInfo表示を再利用する読み取り専用比較モーダル。別メモの推測対応、日時順の自動選択、新しい影響分析、独立した再取得経路は追加しない。親の原本取得経路を共有し、世代変更/未照合時は選択・差分を失効させる。本文編集時は追跡snapshot比較と明示する。
- 変更予定: `lib/formula-quote-comparison.ts`、引用状態/比較UI、既存editor/detailの再取得接続、必要なCSS、単体/GUI境界回帰、README・設計文書。本体評価器、保存schema/version/制限、assessment、確認履歴の条件は変更しない。
- 検証: ローカル全単体1453件/63ファイル（追加境界/UI33件）、lint・型検査・通常/Pages build成功。独立レビューで引用切替時の選択失効と選択解除通知を修正し、33件再確認で阻害指摘なし。既存CI契約は36/37、未変更の100ms合成timeout試験がNode24の起動中に終了し期待ログを取得できず失敗。期限や期待値は緩めず、固定Node22の実CIで確認する。
- GUIは既存6条件に各2検査群と9操作を追加し、720検査・mobile945操作・geometry562、30分・114PNG・成功trace非保存を維持。最終結果はPR Checksへ記録する。ローカルWebKitは必要なOSライブラリ不足で起動不可、実機iPhone Safari/VoiceOverは未検証。
- ローカル重点GUI: 隔離Playwright Chromium desktop1365と375px touchで引用4群（既存2+新規2）成功、touch30操作（従来21+追加9）を実測。両テーマ200%、モーダルTab/復帰、本文編集の説明、stale/再取得、原本不変を確認。WebKitローカル未実行を成功と混同しない。
- [Draft PR #77](https://github.com/tetsujisugimori-coder/calculator-memo/pull/77) を作成。Git CLI pushは認証不足で失敗したため、認証済みGitHub経由のblob/tree/commit/refで公開しローカル検証ツリーとの一致を確認。最終HEADの実CIはPR Checksと完了コメントへ記録する。この文書更新後の成功を先取りしない。
- Issue原文は読戻し一致を確認。保存schema/version/制限・確認履歴・assessment・計算エンジン変更なし。比較表示は読み取り専用で、rollbackはコードのみrevert、データ移行不要。


## 2026-10-24 JST: 計算根拠の固定引用（Issue #74）

- 最新main `e46c5e2`（PR #73 merge）を新規checkoutで確認し、専用枝 `feat/74-calculation-evidence-quotes` を作成。[Issue #74](https://github.com/tetsujisugimori-coder/calculator-memo/issues/74) に初回依頼原文を掲載・読戻し確認、本文は以後保持する。
- 調査: EvidenceRecordには登録式IDがない。既存レポートの保存済み `evidence.links` だけが確実な関連付けであり、式文字列・名前による推測はしない。既存の `resolveReportEvidence`、RecordInfo/BlockInfo、Markdown共通parserと保存/競合/読戻し経路を再利用する。
- 第一希望: 引用本文とversion付きスナップショットを通常Markdown内の安全なコードフェンスで保持する。別metadata/既存link拡張は保存schemaと旧版の未知フィールド保護に影響するため不採用。現行JSON version1、本文100,000文字・全体1MB・確認20件を変更しない。大きな引用は切り捨てず挿入を拒否する。
- 比較範囲: 保存リンク先の記録全体と選択ブロック。計算記録は既存契約上、全件成功の確定記録だけであり、未保存試算やエラー記録を捏造しない。原本変更/欠落/取得不能、本文とmetadataの不一致を別表示する。引用は真正性・数学的証明を保証しない。
- 変更対象: `lib/formula-report-quotes.ts`、引用UI部品、FormulaReportModal/FormulaDetailView、CSS、単体/GUI回帰、READMEと設計文書。本体評価器・保存validator・assessmentは原則変更しない。
- 検証: 全単体1419件（61ファイル）、引用専用64件とUI19件を含む。lint・型検査・通常/Pagesビルド・CI契約37件成功。独立レビューの阻害2件（引用コード折返しのCSS優先度、未閉鎖コード/数式末尾への挿入）を修正し、83件再実行と再レビューで解消。既存Markdown parserは変更せず、閉じたブロック外への挿入だけを許す。
- GUIは既存6条件に引用の保存/再読込/変更/欠落と長いID・式の両テーマ200%折返し検査を追加。契約708確認・モバイル936操作・既存幾何562確認、PNG114枚と成功時traceなし・30分上限を維持。実ブラウザは最終HEADのGitHub Actionsで検証する。現時点で実CI成功は先取りしない。実機iPhone Safari/VoiceOver、OSクリップボードは未検証。
- [Draft PR #75](https://github.com/tetsujisugimori-coder/calculator-memo/pull/75)、初回実CI [40061627915](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40061627915) はGUI失敗。6条件とも新規テストが通常レポートに孤立レポート用のタイトルボタンを誤指定し、引用操作前にタイムアウト。正規の「関連レポートを閲覧・編集」へセレクターを修正。製品不具合とは断定せず、検査/操作数を維持して全条件を再実行する。
- 2回目の実CI [40062438140](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40062438140) はChromium4条件が完走、WebKit375/390で引用候補の200%表示が横幅超過。引用コードの折返し検査は成功し、長いnative optionの幅が親へ漏れる挙動と推定。候補表示を番号+短いIDにし、全文は既存詳細へ保持、既存selectのappearance描画を共用する修正を追加。外側全体のoverflow隠しや検査緩和は行わない。長いID/式の選択詳細・metadata保持をUI単体へ追加し、引用64+UI20件、全単体1420件となる。
- Draft PRで人間のレビュー待ちとする。最終コミットの実CI結果はPR Checksと完了コメントに記録し、この記録自体に将来の成功を捏造しない。


## 2026-10-24 JST: 数学レポートのテンプレートと章一覧（Issue #72）

- 最新main `bdadd3dede1f15857fc0217bfe09147e46ba9666`（PR #70 merge）から専用枝。PR #71 は未マージで依存しない。[Issue #72](https://github.com/tetsujisugimori-coder/calculator-memo/issues/72) へ初回依頼原文3510文字を掲載し読戻し一致、本文は変更しない。
- 第一希望の末尾追加式6章テンプレートと既存Markdown parser共通化を採用。新規初期本文は6章へ更新、保存済み本文は自動変更しない。ネイティブUndoの互換性を保証せず、直前の追加だけの安全な取消を提供。後続編集・保存後に古い内容へ戻さない。[設計・範囲・戻し方](docs/agent/report-template-navigation.md)。
- 表示専用位置IDで同名見出しを区別、編集行選択／プレビューfocus、折りたたみ式章一覧。原本保存形式、確認履歴・備考、assessment、20件/1MB、計算エンジンは変更なし。
- 独立レビューで、段落直後の字下げ付き独立数式境界の既存不整合を発見。共通parserの段落終了条件を修正し、数式内の # を章にしない回帰試験を追加。長文の編集行移動は選択だけに頼らず、同じ文字組みの一時要素で表示位置を測定する。
- 検証: 単体1336件/59ファイル、lint、型、通常/Pagesビルドを実施して成功。37契約は初回成功、最終再試験では36/37。未変更の0.1秒合成timeout試験が子Nodeの出力前に終了し期待ログ不一致（独立レビュー環境でも同じ症状）。期待値や期限は緩和せず、実CIで別途確認する。独立レビューの51重点試験成功、数式境界修正を再確認し残るソース上の阻害なし。最終HEADの結果はPR Checksと完了コメントを参照し、この記録時点で成功は先取りしない。GUIは既存6条件と全既存検査を維持し、新規操作群1件/条件を追加。期待計696チェック、562geometry、mobile915操作、PNG114・成功trace0・30分上限は維持。
- 初回npm ciは既定cacheの書込不可で失敗。専用/tmp cacheへ変更して723依存の取得成功。依存version/lock変更なし。
- 未検証: 実機iPhone Safari・VoiceOver。ローカルブラウザはsocket権限でページ起動前停止。実GUIは既存GitHub Actionsで確認する。[Draft PR #73](https://github.com/tetsujisugimori-coder/calculator-memo/pull/73) を作成。CLI認証不足のためGitHubコネクタで公開し、ローカルとGitHub tree一致を検証。マージ/公開/main pushは行わない。



## 2026-10-24 07:15 JST: PR #71 Backspace表示寸法回帰検証とPR #70統合

- PR #70マージ後のmainを基準にPR #71の差分を統合。競合時はPR #70の備考・確認履歴・テスト仕様を優先し、既存記録を保持。
- Issue #5の「⌫ 戻す」表示と通常キー以上の高さを6ブラウザ条件で、タッチ環境では44×44 CSS px以上も検査する。製品コード・保存形式・計算処理は変更しない。
- E2E契約ではPR #70のタッチ操作期待値907を維持、PR #71の追加検査により受け入れ検査数690→696、配置検証562は据え置き。CI最終結果はPR #71のActionsで別途確認する。

## 2026-10-23 21:00 JST: 明示確認時の任意備考（Issue #69）

- PR #68 merge済みの最新main `07f7e259c621685a30b587c957259da876bddbe9` とcleanを確認。[既存Issue #69](https://github.com/tetsujisugimori-coder/calculator-memo/issues/69) の本文は依頼原文と照合し変更せず、専用枝 `feat/69-confirmation-remarks` を作成。
- 第一希望の確認レコード optional `remarks` を採用。旧version 1のまま旧欠落/新空欄を区別し、500 UTF-16コード単位を厳格検査。備考は利用者の申告であり、変更イベント/数学的保証/現在状態の照合条件ではない。[設計・変更範囲・互換性・ロールバック](docs/agent/formula-confirmation-remarks.md)。
- 通常保存は備考を渡さず、明示確認だけ新規履歴へ付加。既存共有ロック・競合検知・checked読戻しを再利用。保存待ちは入力固定、失敗/保護/キャンセル/通常保存後は備考を保持、確認成功時だけクリア。閉じる警告も備考を含む。過去の履歴は変更せず通常テキストとしてタイムライン/既存履歴へ表示。
- 未知フィールド保護、履歴20件、全体1MBは不変。空欄remarksも旧版では未知キーとして保護停止する。コードrevertのみでは旧版編集へ戻らないため、全原本JSONを退避し備考の削除や初期化で回避しない。
- 検証: この変更ツリーで単体1285件/57ファイル、lint、TypeScript、通常/Pagesビルド、CI契約37件成功。独立レビューが104件を実行。追加GUIのstatusセレクター重複を阻害指摘として修正し再レビューで解消、製品コードに阻害なし。GUIは初回ブラウザ未配置で起動前停止、公式ブラウザ取得後の再試験中（WebKit OS依存不足を確認）。[Draft PR #70](https://github.com/tetsujisugimori-coder/calculator-memo/pull/70) を作成。公開ツリーSHAはローカルと一致。ローカル再試験はChromiumの2マウス条件を完走したが、並行commitによるHEAD変更で後続4条件はSHA整合チェック停止（実装側の検証進行ミス）。全条件成功とは扱わない。固定最終HEADの実CI結果はPR Checksを参照し、この記録コミットの成功は先取りしない。
- GUIは既存6条件を維持し確認失敗→再試行・備考境界/Unicode/文字列表示を追加。操作増加に合わせtouch期待数906→907（検査緩和ではない）。PNG114、成功traceなし、30分上限は変更しない。
- 未検証: 実機iPhone SafariとVoiceOver。WebKit自動試験とは区別。マージ/本番公開/mainへのpushは行わない。

## 2026-10-23 19:10 JST: 根拠・確認履歴タイムライン（Issue #67）

- PR #66 merge と最新main `5cfee354167c51bf6d1021ef9df337bbae338291`、cleanを確認。重複検索後 [Issue #67](https://github.com/tetsujisugimori-coder/calculator-memo/issues/67) へ依頼原文2421文字を掲載し読戻し一致。本文は変更しない。専用枝 `feat/confirmation-timeline`。
- 変更日時/理由/途中経過/当時の判定結果は保存されていない。第一希望の変更イベント込み表示は推測なしでは成立しないため、確認履歴中心+取得原本との差分という依頼内の次善策を採用。[事実/条件付き/不足・設計](docs/agent/formula-confirmation-timeline.md)。保存形式拡張と過去イベント生成は不要。
- 式・本文タイトル・リンクの独立差分を表示し、判定は既存formulaReportAssessmentを再利用。過去一致を現在承認へ格上げせず、snapshotのstale/取得失敗/未知不正保護と取得日時を共有。時差付き日時昇順/同時刻保存順、時差なしは全保存順で限界明示。保存配列末尾の既存最新判定は不変。
- ローカル全単体1267件/56ファイル成功（追加12件）。CI契約37件成功。独立レビューは製品差分に阻害指摘なし、関連54件を独立実行し成功。通常/Pagesビルド・GUI・最終HEAD CIは進行中で、実測結果をPRへ記録する。
- CI環境/30分/6条件/114PNG/trace方針・計算エンジン・writer・保存形式・明示確認条件は変更しない。実機iPhone Safari/VoiceOver未検証。revertはUI/表示投影/テスト/文書のみ、データ移行なし。
- 19:15 JST追記: [PR #68](https://github.com/tetsujisugimori-coder/calculator-memo/pull/68) をDraft作成。13blob/tree一致を確認し認証済みGitHub経由で公開。型/lint/通常・Pagesビルド成功。重点GUIはChromium/WebKit各desktop1365/375/390、両テーマ200%文字とkeyboard、他タブ更新/失敗/再取得、原本不変の計42確認成功。正式最終HEADの6条件CIは未確認でPR Checks/結果コメントへ記録する。

## 2026-10-23 16:16 JST: PR #66 保存原本取得の順序追加検証

- 開始HEAD `f1e488f8ab598d4a08d348ee93bad7180bd36498`、同じ `feat/65-formula-evidence-status`、Ready・未マージ・cleanを確認。Issue #65 原文は変更せず、新規PRを作らない。
- 先に formula-snapshot-ordering.test.ts へ10件追加。pendingSave/外部通知/完了の別commitと同一バッチ両順序、同期refresh前後の通知、取得失敗から両再取得ボタンで復帰、原本・履歴不変を検証。製品未変更で成功し、再現した製品不具合なし。
- 実保存の競合拒否は既存CalculatorAppテストと区別して確認。同期getItem内にstorageイベントを直接dispatchする人工的再入を実障害扱いしない。第一希望を維持し製品修正不要、予防的な状態判定や保存経路の追加は行わない。詳細と限界は [設計](docs/agent/formula-status-list.md) に追記。
- 独立再レビューは追加10件と実保存12件の計22件成功、阻害指摘なし。jsdom順序模擬と実ブラウザ配送、全Reactスケジューリング網羅、Web Locks非参加クライアント、実機Safari/VoiceOverは区別して未保証とする。
- ローカル全単体1255件/55ファイル、CI契約37件、TypeScript、lint（警告0）、通常/Pagesビルド成功。
- 最終コミットの全CI・GUI結果はPR #66 Checksと結果コメントへ記録する。30分・6条件・114PNG・trace方針、製品コード・保存形式・計算・明示確認条件は変更しない。ロールバックは今回のテストと文書差分のみrevert、データ移行不要。


## 2026-10-23 15:08 JST: 登録式の根拠状態一覧・絞り込み（Issue #65）

- PR #64 の merge と最新 main `f77ae781a2d5e033db40beadd42c0e6bb41d43ae`、clean を確認。関連Issue/PR検索で同一依頼なし、[Issue #65](https://github.com/tetsujisugimori-coder/calculator-memo/issues/65) に初期依頼2140文字を原文掲載し読戻し完全一致。本文は変更しない。専用枝 `feat/65-formula-evidence-status`。
- AGENTS、README、LOG、保存/根拠/詳細/GUI/CI方針と実装を調査。第一希望の小規模統合を採用し、PR #64 の読み取り専用snapshotを共通化。一覧と詳細が同一原本・更新検知を使い、既存 formulaReportAssessment の結果だけを表示分類へ写像する。根拠なしと未確認を区別し、5グループの絞り込みをローカル状態で提供する。
- 未保存編集・試算は根拠へ渡さず、保存成功後の取得と外部更新後の明示再取得を区別。取得失敗/未知/不正原本を確認済みへ格上げしない。式の計算・保存形式・writer・確認条件・削除後の原本保全は変更しない。[設計・次善策・復旧](docs/agent/formula-status-list.md)。
- 実装・検証・独立レビュー・PR・最終HEAD CIはこの記録時点で未完了。実測を後続記録へ追記する。main push・merge・公開なし。
- 15:20 JST追記: [PR #66](https://github.com/tetsujisugimori-coder/calculator-memo/pull/66) をDraft作成。接続済みGitHubで全13blobとtree `9bf8dcad1fb73c995c9d367e9207b78592441cf3` の同一性を確認して公開。最終HEADの実CI結果はPR本文/コメント/Checksへ記録し、この文書commit自身の成功を先取りしない。
- 15:14 JST追記: 一覧専用回帰25件を追加、全単体1245件/54files、CI契約37件、型、lint、通常/Pages buildが成功。独立レビューは6関連suite149件を実行し阻害指摘なし。状態の読み上げ説明をvisible labelのaria-describedbyで補強。
- 作業ツリーの重点GUIはChromium desktop15チェック・375px touch16チェック/80操作、両テーマ200%文字、実2ページ更新・全状態絞り込み・保存原本不変が成功。全6条件は672チェック/562幾何確認/mobile各903操作を要求し、114PNG・30分・trace方針を維持。正式最終HEADの実Actionsは未確認。実機iPhone Safari/VoiceOverは未検証。

## 2026-10-23 13:34 JST: PR #64 更新検知・未知データ保護の追加検証

- 検証開始時の PR #64 は未マージ、HEAD `251ebd7c8355d717f891a477d55213ee6eee7236`、同じ `feat/63-formula-detail` で clean。Issue #63 本文は変更しない。
- 同一タブは storage event に依存せず、登録式編集終了と pendingSave の遷移で詳細を再マウント、レポート終了では detailRevision で再取得する。名称変更／式・変数変更／本文保存／明示確認成功／編集破棄を実UIと保存処理を通して検証した。
- 他タブ保存時は取得時点の古い内容を明示し「根拠未照合」に移行、明示再取得で新しい式・本文・状態になる。詳細の再取得はアプリ全体の競合保護を解除しない。実ブラウザの同一context内の2ページで双方のUI保存を行う検証を追加した。
- loadData → readFormulaReports → readReportEvidence の検証により、不正な confirmation.definition / links / confirmations は描画前に拒否する。未知version、不正構造、欠落根拠で例外・確認済みへの格上げ・原本変更がない。対応済versionの追加report metadataと登録式の未知属性は通常保存でも保持される。未知属性を含む式は判定不能を維持する。
- 第一希望「再現時のみ最小修正」に従い、製品不具合は再現しなかったため製品コードを変更しない。代替の防御ロジック追加や重複判定は不要。保存形式・計算・再計算・確認保存条件・CI環境・時間上限・PNG/trace方針は無変更。
- 回帰テスト20件追加。単体1220件/53ファイル、CI契約37件、型検査、lint成功（既存warning1件/error0）。独立再レビューで阻害指摘なし、詳細UIと更新経路43件および契約37件を独立実行して成功。
- ローカルChromium375px全109確認が成功（約171秒、合成データ、製品は開始HEADで未コミットの検証差分を実行）。最終HEADの成功とは別証拠。GUIは各条件2確認追加で6条件654確認、mobile888操作へ増加、既存114 PNG・成功trace0・30分上限を維持。最終HEADの全6条件と両ビルドを含む正式CIは、この記録を含むコミットのPR Checksと追加結果コメントで追跡する。
- 未検証: 実機iPhone Safari、VoiceOver、外部配布元障害の恒久的解消。ロールバックは今回の検証・文書差分のみrevert可能で、保存データの移行・復旧操作は不要。
- 関連: [PR #64](https://github.com/tetsujisugimori-coder/calculator-memo/pull/64)、[Issue #63](https://github.com/tetsujisugimori-coder/calculator-memo/issues/63)。修正不要の根拠と最終CIはPRコメントに残し、人間の再レビュー待ちとする。

## 2026-10-23 12:28 JST: Issue #63 登録式詳細の保存済み原本閲覧

- PR #60 / #62 のマージと最新main `e1714b7ff9b9ed64df894f16e750cf32f0e91957` を確認し、cleanな作業領域から `feat/63-formula-detail` を作成。既存Issue #63は依頼と同じ要件が見出し・箇条書きで整形されていたため重複Issueを作らず本文を保持する。
- 第一希望の小規模な既存ライブラリ統合を採用。保存済み原本のみを読む詳細、既存assessment/Markdown/履歴根拠/出力の再利用、ローカル選択による閲覧時autosave除去を追加。新保存形式・計算エンジン・再計算・明示確認の保存経路は変更しない。
- 次善の別画面・選択状態の追加永続化は不要。変数説明は現行保存形式にないため推測せず不在を表示。原本更新時は未照合へ戻し、未保存propsを根拠へ混入させない。詳細は取得時点の表示で、再取得は読み取りのみ。
- 新規UI単体23件と既存report UI25件を独立実行し48件成功、独立レビューで阻害指摘なし。初回全体実行の追加fixture文言不一致1件は正しい表示文言へ修正（既存製品期待値の緩和なし）。全単体1200件、CI契約37件、TypeScript、lint、通常/Pages build成功。実GUI・最終HEAD CI結果は後続記録へ追記する。
- GUI受入を1件/条件追加（642件）、タップ6回/条件追加（872回）。6条件・562スクリーンショット幾何チェック・114PNG上限・trace・30分は維持。実機Safari/VoiceOverは未検証。原本JSON保全を維持し、ロールバックはUI/テスト/文書コミットのrevertのみ。


## 2026-10-23 10:38 JST: PR #62 実GUIの識別子衝突による誤検出修正

- [CI #125](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39882922876) / `0d1f2ed9e8974d479d84d6c6fdfca6f0d187253b` は準備・単体・型・lint・両build成功、GUI 6条件中Chromium mobile390だけ失敗。全体約21分、GUI18分30秒で30分timeoutではない。artifactは101PNG/失敗trace1件（947,993 bytes）、ZIP29,951,289 bytesで既存上限/失敗時保存方針内。
- worker logの実際値を確認すると、過去の選択記録は式z=-0・内部値-0のままであり、選択候補の別記録UUID `30e3bdc3-011f-4c1f-99ba-99936dfbc9af` が広すぎる「根拠section全体に999がない」検査に一致していた。未保存値混入や環境取得障害ではなく、受入検査の対象範囲の誤り。
- 第一希望の実使用値検査を維持し、次善の無条件再実行や期待値削除は採用しない。選択記録の詳細1件へ同じnot999検査を限定し、候補ID `unselected-record-999` を固定fixtureへ追加して衝突を毎回検証する。実使用値/-0確認、保存原本のdeepEqualは維持。製品コード・条件数・timeout・画像/trace予算は変更しない。
- ローカルChromiumのDOM再現で旧selector失敗、新selector成功、選択詳細に実999を注入すれば新selectorも失敗を確認。既存GUI固定fixtureにも同衝突を組み込み、実6条件の再実行は新HEADで実施する。構文/CI契約37件成功。実機Safari/VoiceOverは未実施。初回ローカル起動は既定cacheにbrowserがなく未実行、既存の専用browser保存先を指定して再現を実施した。
- この追補の独立再レビューで阻害指摘なし。追加ローカル全scenario起動はbuild provenance未作成のため開始前停止し、実GUI成功とは数えない。新HEAD実CIは後続PRコメントに結果を記録する。旧失敗を削除せず、成功を先取りしない。

## 2026-10-23 10:13 JST: PR #62 根拠照合経路・未知フィールド保護のレビュー修正

- 対象 [review 5622765828](https://github.com/tetsujisugimori-coder/calculator-memo/pull/62#pullrequestreview-5622765828) / HEAD `0cb3251e554fa9a73f6eff594d931d9db91dc4a2` と既存作業枝・clean状態を照合。mainは `4b87b370e348740c090c0ed7ec4a9a1c6f8067d8` のまま。Issue #61依頼原文は変更しない。
- Aの事実: `formulaReportCorrespondence` の呼出しはテストだけで、現在UIの誤判定経路は確認されなかった。UIは `acquireEvidence/loadData` の複製した保存原本、保存処理は共有ロック内の再読込原本notesをassessment/saveへ渡す。未使用互換APIを削除するより2引数互換を残し任意savedNotesを転送する最小補強を採用。未取得はunknownのまま「根拠未照合」と理由表示し、取得済み欠落・同ID不一致とは区別する。
- Bの不具合: readerは未知キーを複製保持していたが、現在リンクの明示削除で未知キーが消える保存経路と、未知確認履歴へ新しい対応済み確認を追記して判定が正常へ進む経路を再現。全履歴ではなく最後だけの判定では不十分だった。
- 方針訂正: 未知キーを残しつつ通常編集する従来策から、根拠領域/現在・過去リンク/全確認履歴/確認式定義の未知キーを読込・候補作成時に拒否し、既存非破壊保護で原本JSONを救出する方針へ変更。キーの削除や自動移行はしない。第一希望は将来意味を理解した編集だが現行仕様では不可能なため、次善策として保存全体を保護する。レポート本体/上位の付随未知metadata保持・evidenceなしの旧形式は従来どおり。
- 修正前回帰: 追加16件のうち15件失敗（転送1、未知場所6×読込/保存候補、リンク削除1、確認格上げ1）、根拠なし1件成功。修正後は追加17件（アプリ保護1件を含む）成功。既存の未知根拠metadata受理テスト1件は上記方針変更に基づき原本保持/読込停止を検査するよう変更。アプリ保護試験の初回「ライブラリ閲覧入口も無効」期待は実仕様と違ったため、閲覧入口は維持し保存拒否/書込み0/原本不変を実経路で検証した。
- ローカル検証: 単体1177件/51files、CI契約37件、型、lint（既存warning1のみ）、通常/Pages build成功。根拠なし/正常リンク/notes未取得/欠落/同ID差替/式・変数・本文変更/未知6階層/旧形式/競合/保存失敗/readback不確定/20件と容量上限を関連回帰で確認。独立担当の4関連ファイル105件実行成功、A/B差分に阻害指摘なし。
- 計算エンジン・UI操作・自動再計算・writer・保存項目/上限・workflow・6GUI条件・30分・114PNG・trace方針に変更なし。今回の最終HEAD実Actions/Chromium・WebKit全条件はこの記録時点で未確認、結果はPR本文/コメントへ実測追記する。実機iPhone Safari/VoiceOver未検証。
- 戻し方: 原本JSONを退避して本修正commitをrevertできるが、旧コードは未知根拠を再び編集可能にするため、未知情報を含むデータを旧版で保存しない。根拠を削る移行は行わない。mainへのpush、merge、本番公開なし。




## 2026-10-23 08:42 JST: 登録計算式レポートの根拠追跡と変更検知（Issue #61）

- 08:55 JST追記: [PR #62](https://github.com/tetsujisugimori-coder/calculator-memo/pull/62) をDraft作成。CLI pushは資格情報がなく未実行終了したため、接続済みGitHubの各blob SHAとtree `0630d3c17a4ae310825d319b98ce3a3dd8d138d9` 完全一致を確認して公開。初期公開HEAD `367ce9930877eba58fd21c6531dbee07350fc995`。旧確認情報に通常保存だけで空の新領域が追加されても、日時/変数不足の判定不能を維持する追加回帰を実施。追加後の単体1160件・型・lint・両buildも成功。この追記を含む最終HEADのCI結果はPR Checks/コメントへ記録し、未確認の成功を先取りしない。

- PR #60 の merge と最新 main `4b87b370e348740c090c0ed7ec4a9a1c6f8067d8`、作業ツリー clean を確認し `feat/formula-report-evidence` を作成。関連 Issue/PR を照合し、[Issue #61](https://github.com/tetsujisugimori-coder/calculator-memo/issues/61) に依頼本文2,542文字を改変せず掲載し読戻し完全一致を確認。初回依頼正本は変更しない。
- AGENTS、README、LOG、登録式/レポート/保存保護/保存記録比較、GUI/CI運用を調査。登録式に独立した変数定義欄はないため、既存構文解析の参照変数を式定義の一部としてversion付きで保存し、実行入力値とは分離する。式名称変更は意味変更と区別する。
- 第一希望: 既存レポートの optional 根拠領域に安定したメモID+記録IDと追記確認履歴を保持し、保存原本を固定して閲覧する。確認履歴には式・変数・本文/タイトル・選択根拠・日時・確認IDを保持。本文変更でも旧確認履歴を消さず、現在の本文を以前の確認で承認しない。旧確認式だけのデータは日時/変数を推測せず新基準で比較不能とする。
- 制約/次善策: 本文複製で容量を消費するが、衝突可能な短いハッシュや再計算で置き換えず、件数と既存1MB総容量に収める。上限時は保存を停止し、自動削除・過去確認の上書きをしない。詳細は [設計](docs/agent/formula-report-evidence.md)。
- 明示保存とreadback成功の境界、未知/不正形式保護、旧データ、原本競合を維持する。計算エンジン、保存済み根拠履歴、未保存編集・試算、PR #60のCI準備/30分/6条件/114PNG/trace運用は変更しない。
- 実装・検証・独立レビュー・PR・最終HEAD CIは着手時点で未完了。結果を先取りせず後続記録へ追記する。mainへのpush/merge/本番公開は行わない。
- 08:50 JST追記: 確認式/抽出変数/対象本文/記録内容照合情報の追記履歴、ID関連付け、状態比較と読み取り専用詳細を実装。単体1159件/51ファイル、CI契約37件、型、lint（既存warning1のみ）、両buildが成功。独立レビュー84件・型・差分検査で阻害指摘なし。初報の同ID差替と旧確認消失リスクを修正し回帰追加。
- ローカル重点GUI Chromium desktop/375pxは両テーマ200%文字・タッチ/キーボード・原本不変・-0・欠落再取得が成功。WebKitはlibGLESv2.so.2不足で起動前停止し、ホスト検査を無効化せず実Actionsで検証する。正式全6条件/最終HEAD CIは未確認。GUIに2受入群と2配置地点/条件を追加し636検査/562配置/mobile各866touchを要求、既存114PNG・30分は不変。

## 2026-10-23 07:40 JST: PR #60 CI環境取得タイムアウトの原因検証と最小修正

- 基準HEAD `b3ebe0c8591078071f7fe55f2506553492fa2f60`、[成功#118](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39841897542)と[失敗#119両attempt](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39845374995)の公式job/logを照合。全回119MB/181新規+8更新、成功9秒、失敗はAPT archive取得で1716/1757秒を消費しGUI未開始。成功とattempt2は同image、リージョンは異なるが通信経路/ミラー内部どちらが唯一の根因かは未確定。
- 従来はOS/browser一括準備が30分全体予算まで待てた。第一希望の同runner/正規全依存維持を採用し、Azureの正確なUbuntu URIだけ公式HTTPS archive/securityへ変更、APT timeout/retry有界化、OS5分/browser3分の段階別log/timingへ分離する。公式containerは環境差とimage取得検証が必要な次善策、cacheではAPT問題を代替できず今回は未採用。[比較・根拠・安全境界・復旧](docs/agent/ci-environment-acquisition.md)。
- 変更はCI準備script/workflow/契約テスト/文書のみ。製品、lockfile、30分、6条件624検査/550配置/mobile各855touch、114PNG、trace/7日artifact方針を維持。署名/TLS検証を緩めず未知source構造は停止する。
- 独立レビューのSuite継続行見落としを修正し回帰fixtureを追加、再レビューでコード上の阻害指摘なし（実CI成功は別条件）。CI契約36件成功（既存28+追加8）。単体1127件/50files、lint 0error（既存warning1）、型、通常/Pages両build、YAML構文検査が成功。修正後実GitHub Actions全完走は未確認であり、最終HEADの成功はPR Checks/コメントで確認する。模擬timeoutは実ネットワーク障害の再現とは別。
- 07:48 JST追記: 初回修正HEAD `9c4a1085c100287aa917292019787fa59af24a3f` / [CI #120](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39867226720) は直接Azure URIを前提にした設定ガードで失敗。公式runner-imageのmirror+file構造を確認し、正確な既知URIだけへの対応と設定優先順を修正。未知構造拒否は維持、外部障害と区別して記録。37契約で回帰し、新HEAD実CIを確認する。
- Issue #59本文は保持、既存PR #60/作業branchにのみ反映する。main直接push/merge/本番公開なし。rollbackはCI限定差分revertとfresh runnerで行い、保存原本に変更不要。1回の成功で外部通信の恒久的解消を断定しない。

## 2026-10-23 04:26 JST: 登録式の関連数学レポート（Issue #59）

- 04:37 JST追記: [PR #60](https://github.com/tetsujisugimori-coder/calculator-memo/pull/60) をDraft作成。実装tree `489277a8634a46aeb982a4197ac79837493548b2` を各blob SHAと照合してGitHubへ公開。コードcommit `118e87620f53535da772eee2ab7c5ba8862d122b`。この文書追記コミットを含む最終HEADの全6条件GUI・CI結果はPR Checks/コメントで確認する。過去HEADの成功は流用しない。初期GUI重点Chromium desktop/WebKit375、契約28件は成功。mainへのpush/merge/本番公開なし。

- PR #58 merged / 最新 main `93180027baef45acf57f886b3adf37280a900bfd`、新規 checkout clean を確認し `feat/formula-math-reports` を作成。初回依頼正本 [Issue #59](https://github.com/tetsujisugimori-coder/calculator-memo/issues/59) の本文は変更しない。
- 実装前に既存登録式/実行/Markdown/保存保護/CIを調査し、独立 optional `formulaReports` 領域、既存描画・保存ロック/readback再利用、明示確認・孤立レポート保全の方針を報告。[調査・第一希望・互換性/復旧](docs/agent/formula-reports.md)。
- 依頼文の top-level schemaVersion=1 は実コードでは version:1。フィールド名を変更せず追加領域で互換性を維持する。未知root/settings付随キーを保持する補強を行い、未知version/不正構造の保護は緩めない。
- 実装・単体/GUI・独立レビュー・最終HEAD CIは着手時点で未完了。成功結果は実測後に追記する。PR未作成。
- 04:32 JST追記: 関連レポートの独立保存・安定ID・生Markdown編集/既存安全プレビュー・本文コピー/.md・明示確認・式変更の要確認・名称変更の区別・削除後孤立レポート救出を実装。本文/タイトル編集は確認を無効化。保存成功はロック内の原本/式/レポート照合とreadback後にのみ表示する。
- 単体1127件/50ファイル、lint 0 error（既存aria-description警告1）、型検査が成功。通常/Pagesビルド成功。独立レビューは関連109テスト・型・diff検査で阻害指摘なし。指摘された超過本文preview負荷と競合時の確認済み誤表示は防止し回帰追加。実ブラウザ最終6条件・対象HEAD CIは確認待ちであり、この時点で成功扱いしない。
- GUIは既存6条件・30分・114 PNG・成功trace非保存を維持して5受入群を追加。実機iPhone Safari/VoiceOver/OS文字拡大は未検証。ローカルNode24.19.0、CIの固定Node22.13.0は変更なし。新しい依存パッケージ追加なし。初回npm cache書込み失敗は専用/tmp cacheで再実行して解消。
- 旧版は新しい領域を落とす可能性があるため、rollback前に原本JSONを退避し旧版で新データを上書きしない。説明の正しさ、数学的証明、出典の信頼性は自動保証しない。Issue #59本文は原文維持。PRは未作成、最終HEADの検証は後続PR Checksへ記録する。

## 2026-10-22 20:20 JST: 保存記録の影響経路図（Issue #57）

- PR #56 merged と最新 main `2c1b55db104afa60ab1fb61ab2b73507de4043af`、作業ツリーcleanを確認し `feat/saved-impact-graph` を作成。関連Issue/PRを照合しIssue #57に目的/範囲/受入条件を記録した。
- 既存分析を唯一の判断元とし、前後別実使用辺/代表経路の表示アダプタと専用UIを追加する方針を実装前に報告。現在メモの編集移動を持つUI全体再利用ではなく、安全なMermaid直列描画/SVG再構築だけの共有を採用。分類/探索/engine/schemaは変更しない。
- 図選択・起点別経路・全体/経路表示・前後詳細・世代取消を実装。描画上限は分析上限と別表示し、小さな選択経路と既存一覧/Markdownへ退避。非破壊性と数値精度を維持する。
- 予備検証: 新規表示モデル20件、既存/追加UI32件、SVG12件成功。型検査とPagesビルド成功。全単体・通常ビルド・実GUI6条件・独立レビュー・最終HEAD CIは後続に実測記録し、現時点で完了としない。


- 20:30 JST追記: 全単体1071件、CI契約28件、lint（エラー0・既存aria-description警告1）、型検査、通常/Pagesビルド成功。独立レビューの遅延SVG完了によるフォーカス奪取を修正し回帰追加。空経路/描画失敗で古い成功状態・件数を残さないよう修正。レビュー再検証66件成功、残存阻害指摘なし（最終GUI/CI成功を条件とする）。
- GUI検証の判断変更: 最初の文字拡大試験は既存DOMだけを拡大し、側切替で再生成したSVGが拡大対象から外れるとレビューで判明。root文字サイズと再生成後の図幅/文字幅2倍の実測を組み合わせた試験へ補強。Chromium desktopの対象操作は成功、WebKit375は200%時のページ横幅465pxで厳格検査失敗、原因調査中。成功として記録せず、条件/上限を緩めない。


- 20:34 JST追記: 横幅超過を既存の識別表示selectに特定。WebKit375/root200%の空画面でもlabel幅299px/scrollWidth453px、document465pxを再現。図の不具合という見立ては採用しない。grid/max-widthだけでは解消せず、native外観変更と切捨てを避け、既定選択肢を「初期設定」に短縮して意味を可視説明/aria-describedbyへ分離する次善策を採用。実ブラウザ試作でdocument375px/label scroll299px。設定値・保存は変更せず回帰試験を追加し、最終全条件を再実行する。

- 20:37 JST追記: 修正後の全単体1072件/47ファイル、lint（既存警告1のみ）、型検査、通常/Pagesビルド成功。新規識別表示UI1件の独立レビュー成功。製品ビルドのfocused Chromium desktop/WebKit375が両テーマ・root200%で成功し、再生成SVG/文字の2倍拡大とページ幅375px、フォーカス、図操作、コピー/ダウンロード、取得世代の非混入を確認。正式6条件と最終HEAD CIは確認待ち。


- 21:20 JST追記: [PR #58](https://github.com/tetsujisugimori-coder/calculator-memo/pull/58)をDraft作成、[Issue #57](https://github.com/tetsujisugimori-coder/calculator-memo/issues/57)へ紐付け。ローカル検証HEAD `4e375e56ac8be574b4aa40a7229d312c0eeafa7a` と公開HEAD `7ec1420c01b22c38d66abb1733fc00dd068efe6f` はtree `bf033bb6cf5fde5d40c4992a7092a9ba2dbba017` が完全一致（commit作成日時等のみ異なる）。CLI pushは資格情報なしで未実行終了、一括tree送信は応答不明で停止後に存在確認404。小分けblobとSHA照合で公開を完了し、main/保存データには変更なし。
- ローカル正式GUIは上記検証HEADでChromium/WebKit6条件すべて成功: 594検査、横幅538地点、19画像×6=114枚、モバイル各824タッチ、ブラウザ/ネットワークエラー0。並列2で27分9秒、既存30分枠・画像予算・成功trace非保存を維持。375/390px、デスクトップ、両テーマ、root200%文字と再生成SVG2倍、タッチ/キーボード、原本不変・世代切替・旧経路非混入を確認。
- 独立レビューはモデル20/UI33/SVG13/識別UI1=67件を独立実行し成功。フォーカス/非同期取消/世代境界を再確認し阻害指摘なし、最終公開HEADの正式CI成功を条件にマージ可との推奨。全GUIの実行は実装側であり、独立実行と混同しない。
- 代表画面（PCのA→B→C/当時B使用値150・C結果300、Chromium390経路全体、WebKit375暗色200%詳細）は実画素を確認し、人工保存fixture・期待値・検証集計とともに利用者へレビュー資料として用意。fixture/期待値のリポジトリ内参照は[設計文書](docs/agent/saved-impact-graph.md)に記載。図の縮小は既存50〜200%操作で行い画像内容は加工していない。
- 正式リモートCI: 初回公開HEADの[run 39777291797](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39777291797)開始を確認。このLOG追記コミット自身のCIは未確認で、最終結果はPR Checks/本文とIssueへ実測後に記載する。以前のHEADやローカル成功を最終リモート成功としない。実機iPhone Safari/VoiceOver/native OS文字拡大、全経路の列挙/原因証明は未検証または対象外。マージ/本番公開は行わず人間のレビュー待ちとする。


## 2026-10-22 17:30 JST: 保存済み計算記録の変更影響分析（Issue #55）

- PR #54 mergeとmain e9601e43e68f32328b4a42296e868cd84c7071c0を確認。従来作業場所がこの環境にないため既存の別作業ツリーを変更せずfresh cloneし、clean mainからfeat/saved-record-impactを作成。Issue #55を目的/範囲/完了条件とともに作成した。
- 調査後、既存比較/validator/数値表現/辺型/Markdown/保存取得境界を再利用。現在メモの候補解析や前後辺合成は過去の実使用に意味が合わないため採用せず、前後別の実使用inputsアダプタと有界代表経路を追加する設計を報告してから実装した。
- 直接観測差、波及候補、結果、順序、判定不能を独立表示。使用値差を直接編集や最初の原因としない。v1は成功・先行参照だけで、循環/欠損/重複ID/未対応状態は既存保護を維持する。
- 独立設計レビューで、形が有効でも使用値/元結果・参照枠の不整合があり得ると指摘。再評価せず確認できる不整合を明示し、該当経路を認定しない。全経路列挙の爆発を避け、各側100,000探索/10,000経路ノード上限で不完全を表示する。
- engine/writer/保存schema/上限/試算/rollback変更なし。実装・検証の途中結果を成功完了とせず、最終実測とCIをこの後記録する。cloud software-engineering/pull-main技能はこの実行で利用不可、作業規約/関連設計/CIはリポジトリから確認した。初回npm ciはhome cache不存在で失敗し、同一公式lockfileを一時cache指定で導入成功。システム設定変更なし。


## 2026-10-22 13:06 JST: PR #54 WebKit選択肢の実測と表示分離

- 第2回正式CI `39718507428`（HEAD `18964015621956cc62dd5a95ae5e84b5e6240e59`）はChromium全4条件成功、WebKit375/390失敗。追加診断によりgrid列/label境界は337/352px内だが、3つのselectを包むlabelのscrollWidth500/514pxを確認。grid幅だけが原因という初期仮説を訂正した。
- ローカルWebKit26.0の不足ライブラリは公式Debianの署名済み配布情報で検証して一時作業領域へ展開し起動確認。システム・CI設定は変更せず、実アプリでbaseline/appearance:none/既存参照select装飾/短い選択肢を個別比較した。
- 第一希望のCSS調整は不十分: local375でmodal scroll502/client373、appearance:noneと既存装飾でも497。200%文字では973→968に留まった。text-overflow:ellipsisも解消しない。次善策の一意な追記順番号だけの選択肢は375/390、両テーマ200%でmodal373/388、label337/352へ収まり、同じ7機能検査が成功した。native selectの長い選択肢文字が境界外へ影響することを実測し、コンテナ隠蔽では解決しない。
- 採用: 選択肢は「記録 N」、追記順との対応をaria-describedbyで説明。valueは完全な記録IDのまま。完全ID・計算日時・保存要求時刻・ブロック数は一覧と選択記録/比較情報に保持し、詳細選択の情報は折りたたみ外で確認可能にする。旧記録と再取得後の追記番号をIDと混同しない回帰を追加する。妥協点はpicker内で日時/IDを直接読めなくなることだが、本文の折返し可能な情報へ分離することで読みやすさと操作可能性を維持する。
- 100記録で同じID先頭を持つ選択肢も番号は一意、value/全IDは不変。明示再取得で番号が変わってもIDで選択維持、消失時は比較を停止する2回帰を追加。単体UI23件成功。製品buildへの反映後のGUI/正式CIはこの後に確認し、runtime実験を最終実装成功とは混同しない。
- 実装後のローカル検証: 単体995件/43ファイル（モデル41・UI23）、CI契約28件、型検査、通常/Pages build成功。lintはエラー0、既存aria-description警告1件。実際の製品buildを使うWebKit375/390で新機能各7検査・横幅3検査・両テーマ200%文字成功、ブラウザエラー0。実験用のDOM/CSS差替えは使っていない。全体GUIと正式CIの最終HEAD結果はPR本文に追記する。

- 独立再レビュー: 追加変更の阻害指摘なし。focused64件・CI契約28件を独立実行し成功。古い未計測記述を履歴上の仮説として明示し、後続実測との矛盾を修正した。

## 2026-10-22 12:41 JST: PR #54 初回GUI失敗の修正

- 公開HEAD `9cf653331ae0da792a7154381d5ec887d4ffe9e9` の正式CI `39715830851` は単体993件・CI契約26件・lint・型・両build成功、GUI3条件成功/3条件失敗。Draftを維持し、成功扱いせずartifact `12399468520`（SHA256 `570cc091992d28ddafa9a313fa0db5324c0475e6da7ee98cd7583fbed565d6cc`）と失敗traceを確認した。
- WebKit375/390で新規比較modal-contentのscrollWidth532、clientWidth373/388を検出。ページ全体はviewport内、200%拡大前、長いIDは折返し済み。traceには子要素の幅がなく、特定select単体の原因とは断定しない。暗黙auto gridとnative selectの最小内容幅の相互作用を疑い、比較コンテナとlabelの列をminmax(0,1fr)へ明示する。overflow隠蔽や検査緩和は行わず、正式WebKit再検証で判定する。
- desktopは既存通常電卓試験の新規メモ保存直後に、カード描画済みでもlocalStorageに新メモがない非同期保存境界をtraceで確認。明示保存した式/表示値の永続化を局所確認してから従来の内部精度assertionを行う。共通storage読取は即時のまま、読取専用・pending-write試験を待機で隠さない。回帰契約を追加する。
- 修正後ローカル再検証: 単体993件/43ファイル、CI契約28件、型検査、通常/Pages build成功。lintはエラー0、既存aria-description警告1件。独立レビューで検査緩和・保存境界変更・overflow隠蔽なしを確認し阻害指摘なし。正式WebKit再検証は未完了。
- 初回ローカルdesktopの404は並行Pages buildによる出力差替えで、安定buildで93検査成功。mobile375も93検査成功。ただしこの成功は上記正式WebKit失敗を打ち消さない。最終HEADの再検証結果・CI URLはPR本文へ実測記録する。


## 2026-10-22 12:07 JST: 保存済み計算記録の一覧・2記録比較（Issue #53）

- PR #52のmergeとmain `939828ca6673530d4b855b51479ed7e7a403996d` を確認し、cleanな作業ツリーから専用branchを作成。既存の根拠記録/validator/原本読込/Modal/Markdown補助を再利用し、現在値の参照レポート#49（完了済み）とは別の過去2記録比較として#53へ目的・範囲・完了条件を記録した。
- 開いた時点の保存原本を固定し、一覧/詳細/比較/Markdownを同じ取得世代へ統一。外部更新は通知だけ、明示再取得で消えた選択は解除し代用しない。初期2件は追記順、時計の逆転では並べ替えない。保存要求時刻を保存完了時刻としない。
- 安定IDで式/モード/実使用参照元/実使用内部値/表示結果/内部結果/本文順/実行順を独立に比較。結果不変の式・参照変更、同表示の内部差、-0を隠さない。追加/削除は記録間だけ。現在の未保存編集・試算・現在ブロック情報で補完せず、記録にない情報は確認不能、未知項目は未比較。
- 純粋モデルを複製・凍結して画面とMarkdownで共有。全文確認/コピー/.mdは既存escaping/fence/filename/output上限を再利用し超過時停止。再計算/検証/保存/記録追記/日時更新なし。計算エンジン・writer・保存形式・100件/500,000bytes上限・確定境界に変更なし。
- 追加61件を含む992単体/43files、型検査、通常/Pages build成功。初回追加UI試験15件の失敗はfixtureの現ブロック必須displayExpression/error欠落による読込保護で、fixtureを正規型へ直して20件成功。既存期待値は変更していない。
- 新GUI部分はChromium desktop/390px/375pxで各7検査・3横幅確認、モバイル各38追加touch成功。ローカルWebKitはOSライブラリ不足で起動前失敗、成功扱いしない。既存CI6条件・時間制限・PNG114枚・成功trace非保存の枠を維持し正式CIへ送る。全体GUIと最終HEAD/独立レビューの結果はPR本文へ実測追記する。
- 独立レビューで上限内1,500ブロック×2記録の閉じた詳細の大量DOMをP2リスクとして指摘。展開時だけ本文をmountする方式へ修正し、原本不変/全文出力を維持。独立再検査62/62成功、同337,911bytes fixtureのDOM要素138,127→6,114、未展開BlockInfo0。阻害指摘は解消。これはbrowser応答時間の実測ではない。追加UI大容量回帰を含む総単体件数は最終確認結果をPRへ記録。
- 実生成したA100→120/B150→170/C300→340の比較Markdown例と設計を追加。差分は因果関係・真正性・数学的証明ではない。実iPhone/VoiceOver、OS保存完了、Memo Nexus実画面は未検証。機能ロールバックは本PR revertのみ、保存移行・記録削除不要。

## 2026-10-22 10:23 JST: テーマ変更の保存境界をGUIで明示（Issue #51 / PR #52）

- HEAD `afd60efd863a4399490d74fec5a6d262e612b9ff` の正式CI `39703103323` は事前工程成功・GUI5条件成功/ WebKit375失敗。追加した未保存表示/遅延ロック/離脱guardの回帰は全6条件で成功した。手元desktop/mobile390も各86検査成功。
- 失敗traceの保存JSONを独立に比較し、レポート表示前後の唯一の差は直前に操作した `settings.theme` の light→dark と確認。notes/history/根拠記録等は完全一致した。DOMのテーマ反映だけを待って採った比較基点に、明示テーマ変更の非同期保存が遅着していた。
- 読取専用操作の計測区間より前で、指定テーマが保存済みになったことを明示確認する。計測区間内に保存待機を入れず、全文raw比較/書込み回数/timeout/6条件を維持する。同種の意図的変更と比較基点の境界をシナリオ全体で監査する。製品コードを変更するものではない。
- 全体監査で正常theme/識別表示/panel選択、library登録・undo、同式再計算の旧ID誤一致も補完した。保護中の意図的失敗操作、即時storage getter、原本不変/ゼロwrite検査は維持。構文/26契約成功、独立レビュー阻害なし。検査総数516・横幅502・画像予算は不変。
- 監査で追加した通常電卓のnewID必須条件は、既存の同式2秒以内重複抑止を見落とした試験側の誤りだった。手元desktop/mobile375がその条件で失敗し、製品は変更せず元の式/表示値/内部数値確認とpending解除へ修正した。根拠スナップショットの同式追記とは別の仕様であり、sleepで回避しない。他のnewID確認5箇所は直前成功式が別式であることを再監査した。
- 最終HEADの正式CI/成果物と独立レビュー結果はPR本文へ実測記録する。失敗を成功扱いせず、Draftのまま再検証する。


## 2026-10-22 09:55 JST: 非同期保存待ちの離脱回帰を修正（Issue #51 / PR #52）

- HEAD `e4b4d9b89ee6f3398a7f00adf7527770fef09ab7` の正式CI `39698976503` は全工程成功（929単体、26契約、510GUI/502横幅/各754touch、PNG114/trace0、全SHA一致）。Ready切替後の同一HEAD CI `39700993461` では5条件成功、desktop登録式draftの即時reloadで直前入力へ戻る回帰を検出し、Draftへ戻した。
- 入力開始から約20msでreloadしたtraceと独立レビューに基づき、共有lock追加で広がった未保存喪失窓と判断した。単なるtest同期問題という扱いを訂正する。旧状態の遅延書込み自体は取消/最新data照合で抑止するが、未保存中の離脱を黙って許可しないため、中央の未保存表示とbeforeunload警告を追加する。
- 保存成功を先取りする通知を避け、保存失敗/新しい入力がある場合は未保存を維持する。離脱時にロックを迂回して書かない。モバイルや強制終了で警告/保存が必ず成立するとは保証しない。
- 補完後の931単体/41files、26 CI契約、lint（既存warning1）、型検査、通常/Pages buildが成功。独立レビュー51関連単体＋26契約、阻害指摘なし。常設の短い状態表示を登録式の両dialogにも設け、切替時に配置が動かないようにした。
- 遅延ロック下の連続入力、最新値の保存、原本不変、離脱ガード、保存失敗を単体/GUIで検証する。既存の再読込試験は実保存した対象入力を確認後にreloadし、期待値は変えない。本追補の件数・正式CI結果・最終HEADは検証後にPR本文へ記録する。


## 2026-10-22 09:18 JST: 保存完了・比較図切替のGUI同期を補完（Issue #51 / PR #52）

- 文書追記HEAD `17acbfea0afe05c70fedb10a9d00d09866868219` の正式CI `39697349680` は、単体929件・CI契約26件・lint・型検査・両ビルド成功、GUI4条件成功/2条件失敗。成功扱いせず、失敗traceを独立に確認した。
- desktopは明示的な第2メモ保存の完了前に試験がstorage比較基点を採取したため、再読込後の正しい保存済み原本との差を誤判定。保存成功後のdialog閉鎖を観測してから比較基点を取る。
- Chromium mobile390は通常図の初期描画によるレイアウト変動中に比較ボタンへtouchし、切替が成立しないまま比較SVGを待っていた。通常図準備完了後のtouchと比較選択状態を確認する。図の描画・保存製品コード、最終SVG/原本不変assertion、timeout、6条件、画像予算は変えない。
- 既存の全6条件成功記録 `39695357161` はその実装HEADの実測であり、本追記後HEADの成功を意味しない。本変更の最終HEAD、独立レビュー、正式CI結果はPR本文に実測で記録する。


## 2026-10-22 (JST): PR #52 根拠スナップショット正式6条件成功
- [PR #52](https://github.com/tetsujisugimori-coder/calculator-memo/pull/52)、実装・同期修正HEAD `dd298ab071cefe086f94f99c973d8f2c3fdd4de7` の [CI 39695357161](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39695357161) が全工程成功。追加91件を含む929単体/41files、26 CI契約、lintエラー0（既存warning1）、型検査、通常/Pages build成功。
- 全6条件のexpected/served/actual SHA一致、errors=[]。510 GUI検査、502横幅checkpoint、モバイル4条件それぞれ754touch。実使用値の確定保存、旧記録保持、同式再計算の新ID、preview/draft/失敗/取消での不追記、容量/保存競合拒否、原本読取レポートと明示再現検証を確認した。前述の非同期保存baseline競合も最終差分で解消。
- [artifact 12391262641](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39695357161/artifacts/12391262641): ZIP33,281,240 bytes、SHA256 `f3169bceb04ac9c78e2f3e392c564bc2ce326cdf12803b1939344ddc4d37bf28`。PNG114枚32,393,226 bytes、成功trace0、GUI769.339秒。代表375px WebKitダーク拡大画面を確認。6条件/timeout/画像予算/worker数は変更していない。
- 独立レビュー: 25逆境テストを含む保存・UI・レポートの検証と追補49件、最終GUI同期差分のレビューを完了し阻害指摘なし。保存された記録の範囲で式・実使用内部値・参照元・結果・順序を追跡できるが、履歴なし過去値の復元、暗号学的真正性、数学的証明は保証しない。
- ローカルWebKitはOSライブラリ不足のまま、正式CIの両条件成功で補完。実iPhone Safari/VoiceOver、OS物理保存、旧版/外部非協調writerとの完全排他、Memo Nexus実画面は未検証。既存audit指摘は依存変更なしで未解消。上限100回/500,000 bytes到達時は黙って削除せず拒否する。
- この追記は文書のみ。記録commit自身の最終HEADとReady切替後の同一HEADの正式CIも別途確認し、PR本文と完了報告へ実在URLを記す。mainへマージしない。

## 2026-10-22 (JST): 非同期保存後のGUI比較基点を厳密化
- [PR #52](https://github.com/tetsujisugimori-coder/calculator-memo/pull/52) の HEAD `6cd35cf990b16229db44309cae6fb54cd13f4e77` はローカルChromium4条件339checks/334geometry/mobile各754touch成功。WebKitはOSライブラリ不足で起動不可。
- 同HEADの正式 [CI 39693381832](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39693381832) は単体929/契約26/lint/型/両build成功、WebKit2条件171checks成功。一方Chromium4条件は、直前の明示計算の非同期保存が不変比較基点の取得後に完了するテスト競合で失敗した。全体成功とは扱わない。旧HEADのCI 39692397713は新HEADに伴い自動cancelled。
- 保存完了を待たず取得していた5か所を監査し、明示計算前の履歴IDから変化し、かつ正確な式と内部値が一致した時だけ比較基点を採る。独立レビューで同式の旧record即一致を検出し、新ID条件を補強。URL/不完全式/編集操作のfull deepEqualは維持し、no-write判定自体には待機を追加しない。
- 途中のテスト案はUnicode入力の保存原式「12 × 2」をASCII「12 * 2」と誤期待して失敗したため、元入力方式ごとの正確な式へ修正。製品の変換規則・計算処理は変更しない。契約26件と構文検査成功。最終の新ID条件付き差分は次の正式CIで検証し、未実施を成功扱いしない。

## 2026-10-22 (JST): 根拠記録GUIで見つかった保存保護の回帰修正
- [PR #52](https://github.com/tetsujisugimori-coder/calculator-memo/pull/52)をDraft作成。初回HEAD `feb868e8796ed3ee1bb57dcf8c524de06e5e8255` はCLI pushの認証経路不足のためGitHub接続で同一検証tree `fe077f4bee5b8ccdcbec089d692285df49255453` を公開した。
- 固定HEADのローカルGUIで255checks成功（3条件は新規根拠6checks成功）後、起動後に壊れた原本へ差し替わったとき一般競合通知が既存復旧UIを隠す回帰を検出。原本の構造保護を優先し、autosave/storageevent/明示保存の3経路で元rawを変更しないテストを追加した。
- 通常電卓の非同期Web Locks保存が完了する前に後続操作の不変比較基点を採るテスト競合も検出。直前の意図した式と正確な値が保存されるまでpollし、その後の履歴全体deepEqualを維持する。期待値や6条件を緩めていない。ローカルWebKit2条件は既存OSライブラリ不足で起動不可、成功と扱わない。初回browser既定path不足は既存browser path指定で解消し、新規導入はしていない。
- 追加91件を含む929単体/41files成功。独立追補レビュー49件と26 CI契約成功、阻害指摘なし。初回正式[CI 39692397713](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39692397713)と修正後GUIの結果は確認中。後続の実測結果を追記する。

## 2026-10-22 (JST): 計算確定時の根拠スナップショット
- 調査基点: 最新 main `bf09f8d9398f79046bafbf20aeb30a4a6185f749`、PR #50 mergeを確認し、clean treeから `feat/calculation-evidence-snapshots` を作成。[Issue #51](https://github.com/tetsujisugimori-coder/calculator-memo/issues/51)。PR未作成。AGENTS、README、LOG、関連設計/保存形式/Actionsを実読。江戸弁の関連指針全文は今回参照できておらず、確認済みとはしない。
- 従来は現在値だけを表示し、当時使用値は確認不能だった。新方針は実評価で読んだ旧変数/IDの内部値を観測し、全件成功候補を明示保存の成功後だけ記録する。試算preview/draft/失敗/rollbackでは確定記録を追加せず、同式再計算は別IDで追記。過去記録を改変せず、既存履歴なしの値を推定しない。設計は実装前に提示し [根拠記録設計](docs/agent/calculation-evidence.md) に記録した。
- 任意のnote単位version1、トップ保存version不変。最大100回/500,000 UTF-8 bytes、上限時は保存拒否し黙って削除しない。原本文字列照合・現行writerのWeb Locks直列化・保存中編集禁止・不確定読戻しでの再送停止を追加。完全CAS/非協調writer/物理flushは保証しない。未知履歴は非破壊保護する。
- Markdownは現在値と保存記録を分離し、内部値/表示値、実使用元、本文順/実行順、日時を出す。通常出力は再計算なし。明示ボタンのみ同じ評価器で記録を再現検証し、暗号学的真正性/数学的証明は主張しない。Memo Nexus直接通信/PDF/AI生成は対象外。
- ローカル検証: 追加88件を含む926単体/41files成功。26 CI契約・lint（既存warning1）・型・通常/Pages buildも成功。6条件GUIの回帰を追加したが、正式CIは未実行。独立レビューで実入力・候補整合・129以上の旧block再現・保存境界を確認し、指摘を修正。独立25件を含む保存/UI/レポート68件の最終再検証も成功し、阻害指摘なし。
- 未検証: 実iPhone Safari/VoiceOver、OS保存完了、非協調writer完全排他。既存依存のaudit指摘は今回依存を変更せず、解消したとは主張しない。最終HEADと実在PR/CI結果は検証後に追記する。mainへはマージしない。

## 2026-10-22 (JST): PR #50 初回正式CI・根拠情報6条件成功
- [PR #50](https://github.com/tetsujisugimori-coder/calculator-memo/pull/50)、実装HEAD `8cdebf434b2bb79ed17fac91b34a6123bc22ec78` の [CI 39680436913](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39680436913) が全工程成功。追加22件を含む838単体/34files、26 CI契約、lintエラー0（既存warning1）、型検査、通常/Pages buildを確認。
- 6条件のexpected/served/actual SHA一致、errors=[]。474 GUI検査、490横幅checkpoint、モバイル4条件それぞれ729touch。参照元内部/丸め値、直接参照と未使用mapping、旧変数再代入候補、参照元変更後の古い結果、使用値確認不能、保存不変・draft/試算不混入、全文確認/copy/downloadを確認。独立レビューの阻害指摘なし。
- [artifact 12385041720](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39680436913/artifacts/12385041720): ZIP32,970,211 bytes、SHA256 `6e4f7a403c1d95061d9e277f6adec93dbf2595f61aa8ba519b7e0d0f430cda35`。PNG114枚32,101,475 bytes、成功trace0、GUI707.210秒。代表375pxダーク拡大画面を確認。新規PNGなし、CI条件/timeoutは不変。
- ローカル初回GUIは実行中にHEADを変更したため後半4条件をprovenance検査が拒否し失敗記録。固定HEAD再実行ではChromium4条件成功、WebKit2条件はOSライブラリ不足で起動失敗。正式CIの両WebKit成功で補完し、ローカル失敗を成功扱いしない。今後はGUI実行中にHEADを動かさない。
- git pushは資格情報経路不足で未実行。既存GitHub接続でローカル検証tree `2bc0abb030bc201415434cfb33fc83aab4f9a18f` と同一treeを公開。既存lockのnpm audit表示43件（low2/moderate13/high25/critical3）はこの変更で依存を変更せず、実到達性の調査は未実施。セキュリティ解消済みとは主張しない。
- この追記は文書のみ。記録commit自身の最終HEADとReady切替後の同一HEADのCIもPR Checksで確認する。実iPhone/VoiceOver、Memo Nexus実画面、OS保存完了は未検証のまま。マージは人間が判断する。


## 2026-10-22 (JST): 保存済みMarkdownレポートの根拠情報・追跡可能性
- 基点: PR #48 マージ済みmain `4059953b63e1b6cca13bdd0cfc7c33606e318e09`。専用枝 `feat/report-provenance`。[Issue #49](https://github.com/tetsujisugimori-coder/calculator-memo/issues/49)。既存Issue検索で同目的なしを確認し、調査結果を実装前に設計へ記録。
- PR #48 の本文順/ID/入力式/保存内部値・表示値/状態/図/全文確認/コピー/downloadを再利用。追加は直接参照元の本文位置、ID、現在の保存式/内部数値/表示値/状態。既存AST slot検査とgraph.bindingsを使い、独自式解析なし。未使用対応表と直接依存、旧変数の再代入候補/未定義可能性を区別。
- 計算時使用値の検証可能な履歴は未保存。署名には状態照合用snapshotが含まれるが、過去の実使用値としてdecode/推定しない。「計算時の使用値は確認不能」、依存図は履歴証明でないと明記。エンジン/評価/参照/試算/rollback/保存形式/UI変更なし。
- 独立レビューの出力増幅指摘を修正。長い参照元全文は一度だけ再掲し以降は本文位置を案内。内部数値/状態は維持。生成400万文字上限を集約時にも検査し、明示エラーで停止。部分出力を完全レポートと偽らず、解析/図fallbackで上限エラーを隠さない。
- 検証: 既存816件に追加回帰を加えて全件再確認。26 CI契約成功、lintエラー0（既存aria-description warning1）、型検査、通常/Pages build成功。最終件数/正式CIは次の記録で確定。独立レビュー82関連テスト成功後、集約時上限の最終差分を再確認中。
- GUI: 既存6条件を維持し根拠区別/参照元変更後の古い値を各2件追加。予定474GUI/490geometry/mobile各729touch、PNG114枚/成功trace0/2worker/30分を維持。ローカル公式ブラウザ取得は完了したがWebKit用OSライブラリ不足があり、正式CIで補完するまで成功扱いしない。
- 実生成Markdown例と既存合成fixtureを同期。未検証: 実iPhone Safari/VoiceOver、Memo Nexus実画面連携、OS保存完了。将来の実使用値履歴には実行ID/原子的確定/移行/改ざん耐性等の設計が必要、今回は保存しない。rollbackは本PRrevertで前版レポート維持。
- 参照: AGENTS/README/LOG/設計/CI/テスト/PR #48、江戸弁ガイド関連抜粋。憲法と辞典全文は未読として記録し、読了を偽らない。


## 2026-10-21 (JST): PR #48 初回正式CI・保存済みレポート6条件検証成功
- [PR #48](https://github.com/tetsujisugimori-coder/calculator-memo/pull/48)、実装HEAD `5384610f8eafd0f7903a06623d9f30dbc1a260c2` の [CI 39616743551](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39616743551) が全工程成功。816単体/33files、26 CI契約、lintエラー0（既存warning1）、型検査、通常/Pages build、Chromium4/WebKit2を確認。
- 全6条件のexpected/served/actual SHA一致、errors=[]。462GUI検査、490横幅checkpoint、モバイル4条件それぞれ729touch。保存原本の混在順序/内部精度/依存図、コピーとdownload内容一致、失敗通知、未保存draft・未反映試算の不混入、保護中原本の拒否、出力前後storage完全一致を検証。375px/390px・ライト/ダーク・文字拡大・既存スクロール回帰を維持。
- [artifact 12353278910](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39616743551/artifacts/12353278910): ZIP33,215,762 bytes、SHA256 `cd8ce84a3bce3367fc240cf8e88e1bd21c04373e07bc0b206f3dae9b9e25101a`。PNG114枚32,349,444 bytes、成功trace保存0、GUI実時間988.666秒。追加レポート地点はgeometryのみで成功PNGを増やさない。所要時間の改善は主張しない。
- ローカル公式ブラウザ取得失敗は正式CI6条件で補完。独立レビューの阻害指摘は修正後再レビューで解消済み。実生成Markdown例と合成fixtureの完全一致・原本不変を追加テストで確認。公開tree `8012d668d87b37a6db2e5e63b53697e61bff0b0a` はローカル検証treeと同一。git pushの認証経路不足により、既存GitHub接続で同一treeを公開した。
- この追記は文書のみ。記録commit自身の最終HEADも [PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/48/checks) で別途確認し、Ready切替後の同一HEAD検証も確認する。実iPhone Safari/VoiceOver、Memo Nexus実ブラウザ、OS保存完了は未検証。マージは人間が判断する。


## 2026-10-21 (JST): 保存済み計算メモのMarkdownレポート
- 基点: PR #46マージ済みmain `08d92a2`、専用枝 `feat/saved-markdown-report`。[Issue #47](https://github.com/tetsujisugimori-coder/calculator-memo/issues/47)。同目的の既存Issue/PRなしを確認。PR番号/正式CIは未確定。
- 保存済み詳細画面から明示操作で既存loadDataの原本を再取得し、読み取り専用ソース確認・全文コピー・.mdダウンロード要求を提供。draft/未反映試算/メモリfallbackを使わず、再計算/保存/履歴更新なし。保存形式・評価器・rollback・SVG処理は変更なし。
- 既存依存解析/署名照合/Mermaidを再利用。本文順、LaTeX、式、保存表示値と内部数値、安定ID、診断を出す。署名のない旧結果は状態不明。失敗/古い記録を確定扱いしない。未知構造は出力拒否、付随情報は原本に保持しレポートが完全backupでないことを明示。
- 安全処理: 動的フェンス、HTML文字化、未閉鎖境界補完、数式の安全な原文コードfallbackと警告、独自実行directiveの文字化、100万入力文字上限、80文字/200UTF8bytesファイル名、孤立サロゲートのdownload拒否。
- 独立レビュー: 数式内フェンス/LaTeX実体参照変換/長いUnicode名/current+attemptError矛盾を検出し修正。再レビュー60関連テスト成功、標準Markdown parserでも後続章保持を実測、阻害指摘なし。HTML-bearing inlinecode等の表示差と第三者rendererの限界は設計に記録。
- 検証: ローカル全813単体の成功後、mathfence2件と実生成例1件を追加し全件再確認中。関連60件、26 CI契約、lintエラー0（既存warning1）、TypeScript、通常/Pages build成功。新testのeach配列型とthisalias lint指摘は修正済み。実測最終件数は正式CIで確定する。
- GUI: 既存6条件へ各5検査・3geometry追加、予定462検査/490横幅/mobile729touch。代表PNG114枚/成功trace非保存/2worker/30分/7日保持は維持。ローカル公式Chromium取得が不正ZIP/公式mirror503で失敗し実GUI未実施。正式CIで補完するまで成功扱いしない。
- Memo Nexus repo memo main c32d3a42を読取確認。Markdown/Mermaid/$$対応コードはあるが、独自calcは再評価、jsonフェンスをニュース取込へ変換する経路、escape表示差がある。手動本文貼付けを基本とし、全表示互換/直接取込は保証しない。Memo Nexusの書込み/コード/MCP変更なし。
- [設計](docs/agent/markdown-report.md)、[実生成例](docs/examples/markdown-report-example.md)と合成fixtureを追加。生成例は100→150→300、原本不変をテストする。参照: AGENTS/README/LOG/運用・検証・e2e/CI/関連実装、software-engineering guide、江戸弁ガイド関連抜粋。憲法/辞典全文は未読として記録し、読了を偽らない。
- 実iPhone Safari/VoiceOver/Memo Nexus実ブラウザ/OS保存完了は未検証。PDF/印刷/直接送信/自動同期/新数学関数は対象外。保存形式移行不要、本PRのrevertで戻せる。マージは人間が判断する。

## 2026-10-21 (JST): PR #46 初回正式CI・6条件GUI成功
- [PR #46](https://github.com/tetsujisugimori-coder/calculator-memo/pull/46)、HEAD `bee01cd80eba56bca12fb99e156eae82faa44d40` の [CI 39586945342](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39586945342) は全工程成功。固定Node22.13.0で755単体/30files、26契約、lint既存warning1・エラー0、型、通常/Pages build、Chromium4/WebKit2を確認。
- 全6条件のexpected/served/actual SHA一致、errors=[]、追加percent4チェック各条件実行、432GUI/472横幅、mobile4条件各698touchを成果物で照合。旧保存データ読み込み・4式の全入口評価・明示保存と再読込・未知情報保持を含む。既存グラフ/試算/削除ノード/モバイルスクロール回帰を削除しない。
- [artifact 12340243030](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39586945342/artifacts/12340243030): ZIP32,952,029 bytes、SHA256 `3261b939abc2183e6d43d675a8724d0434d444efa4a03e6ffdfea6144fae939c`。代表PNG114枚32,107,701 bytes、成功trace保存0、GUI実時間626.376秒。WebKit390 dark文字拡大の代表画像を視認。%追加地点は横幅checkpointのみであり、保存PNGを増やさない。
- ローカルブラウザ配布失敗は正式CIでは再現せず、正式6条件で補完できた。Node24ローカルをNode22正式実行と混同しない。公開tree `92660417629c0b94bd07742f8f875bf218295003` はローカル検証treeと一致。通常git pushは認証経路不足だったため既存GitHub接続で同一treeを公開し、内容同一を照合した。
- 独立レビューの未解消阻害指摘なし。比較corpus33,467式は両方成功の値差0、通常モード新拒否2件は不正な複数小数点のみ。拒否同士のエラー文は解析到達段階が変わるため一部異なる。oracle9,479式は厳密一致。既存Issue本文は追記権限の確認で停止し未変更、PR本文の関連リンクで追跡する。
- この追記は文書のみ。記録commit自身の最終HEADも [PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/46/checks) で別途確認し、その後Readyへ移行する。実iPhone Safari/VoiceOverは未検証、マージは人間が判断する。

## 2026-10-21 (JST): Issue #19 ネスト括弧・先頭小数点の後置%を修正
- 基点: PR #45 merge済みmain `fdf10ee6ee7453f583f0c6c92d3e2c06b71dfcb6`、独立枝 `fix/nested-postfix-percent`。[Issue #19](https://github.com/tetsujisugimori-coder/calculator-memo/issues/19)。PRは未作成。
- 根因/方式: 旧正規表現が内部括弧を含む対象と `.5%` を扱えなかった。mathjsの直接% ASTは相対加算/剰余となり既存仕様と違うため不採用。数値トークンと括弧対応を走査して `(対象/100)` へ変換し、その後のAST許可検査・予算・評価器を維持。[比較/境界/互換性](docs/agent/percent-parser.md)。保存・ID/旧変数・試算・rollbackの実装、lockfileとworkflowは変更なし。
- Red/green: 4式 `((50+50))%`, `(50+(25+25))%`, `(5%+5%)%`, `.5%` は旧mainで全て共通構文エラー、修正後1/1/0.001/0.005。最初の60回帰は旧コード12失敗/48成功、修正後60成功。追加境界4件と統合10件を含め全755単体/30files成功。初回複合式の小数リテラル期待誤差は独立演算式の厳密期待へ訂正し、丸め/近似で隠さない。旧Issue19失敗固定2テストは今回の正しい値へ更新。
- 互換性判断: 独立比較で `50%%%` と `(50)%%` の新規受入を検出し旧拒否へ戻した。`50%%`、普通電卓の暗黙乗算、旧変数モードの空白/暗黙乗算拒否は維持。不正な `1.2.3%` が旧変換で0.023になる副作用は不正十進数として拒否し、仕様拡大とは区別して記録。
- ローカル: cloud Linux Node24.19.0、26 CI契約成功、lintエラー0（既存aria-description warning1）、型・通常/Pages build成功。正式CIのNode22.13.0とは別環境。Playwrightブラウザ導入が公式配布の破損ZIP/503で失敗し、ローカルGUI未実施。配布ログを保持し正式CI6条件で補完予定、成功扱いしない。
- GUI追加: 4再現式を通常電卓/URL/保存済み単独メモ/旧ブロックで検査。既存6条件・図/試算/モバイル/スクロール回帰を維持し、契約432検査/472横幅/mobile各698touch。代表PNG114/成功trace非保存/失敗前trace/7日保持/30分timeoutを維持。実ブラウザ結果は確認待ち。
- 独立レビュー: 33,467式の旧新比較で共通成功の数値差なし。独立算術oracle9,479式でObject.is一致。混在制限/構文予算を確認し、expanded AST深度の有効な入れ子%回帰を補強。GUI/統合差分と件数契約も独立確認し、未解消の阻害指摘なし。実GUIは正式CIで別途確認する。
- 文書参照: repo AGENTS/README/LOG/GitHub運用/検証/e2e/workflow、Issue19/PR45を確認。software-engineering skillはこの環境で参照不可、江戸弁guideの関連抜粋のみ参照。憲法/辞典全文の確認とは扱わない。
- 残件: Draft PR公開、正式最終HEAD CI・成果物照合、Readyへの移行。実iPhone Safari/VoiceOverは未検証。人間の判断なくマージしない。戻す場合は本PRをrevert、データ移行不要。

## 2026-10-21 (JST): P2修正 PR #45 の正式6条件検証成功
- [PR #45](https://github.com/tetsujisugimori-coder/calculator-memo/pull/45)、HEAD `116f5f5195166cfc5d90a0c56c90217715b2eba2` の [CI 39540924934](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39540924934) は全工程成功。681単体/28files、26 CI契約、lintエラー0・既存warning1、型、通常/Pages build、Chromium4/WebKit2の408 GUI検査を確認。
- 全6条件のexpected/served/actual SHA一致、errors=[]、460横幅checkpoint、mobile4条件各671touchを成果物で照合。全削除A→B・一部削除A→B→C・元から計算なし・新ID追加・古い試算失効の追加チェックも全6条件に存在し成功。
- [artifact 12320220548](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39540924934/artifacts/12320220548): ZIP33,184,271 bytes、SHA256 `d872a47d0893d1d510de9f71e3bf322ab92d9f2161d7d0d514d147fc0699c842` を照合。代表PNG114枚32,361,132 bytes、成功trace保存0、GUI618.776秒。全削除の追加geometryは画像を保存せず検査し、PR43の軽量化を維持。
- WebKit390実画像で既存比較図の状態ラベル/有界スクロールを視認。新しい全削除状態は実SVGノード2件・参照線1件・削除ラベル・移動拒否・コピー源・保存書込み0をGUI assertionで確認しており、専用成功PNGは増やさない。
- ローカルでもChromium4条件271検査/306横幅/mobile各671touch成功。WebKit2条件はOS libraries不足で起動前失敗し、今回の正式Ubuntu CIで実行を補完。ローカル未実行と正式成功を混同しない。公開tree `b718ae2dcad48fd3e5126b3a523a690316712a01` はローカル検証commitと一致。
- 独立コードレビューの未解消指摘なし。この結果追記は文書のみ。記録commit自身の最終HEADは [PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/45/checks) で別途成功を確認し、レビュー待ちへ移行する。以前のSHA成功で代用しない。実iPhone Safari/VoiceOverは未検証。マージは人間が判断する。


## 2026-10-21 (JST): 全計算ブロック削除時の比較図入口を維持（P2）
- 基点: PR #44 merge済み最新main `a5ad20dcc0b0e7dc412edf8192781da3d86106bd`。独立修正枝 `fix/deleted-calculation-graph-entry`。[元P2指摘](https://github.com/tetsujisugimori-coder/calculator-memo/pull/44#discussion_r4331602692)。PR #44への追加commit、Issue #19や他機能は対象外。
- 根因: MemoBlockEditor が現在の計算ブロック存在だけで子グラフをmountしていた。比較基点に旧ノード・参照線が残っても、現在0件では比較UIへ入れなかった。現在または既存baselineに計算ブロックがある場合の表示へ条件1か所を修正。両方0件は非表示。削除表示/移動拒否/解析/試算/保存/安全描画は既存処理を変更しない。
- Red/green: 親UIのA全削除/B一部削除/C元から0件/D追加し直し/E古い試算の5回帰を追加。旧条件でA/Eが入口nullのため失敗、B/C/D成功。条件修正後5件成功。保存handler/Storage書込みなし、安定ID、削除ノード移動不可、未反映試算復活なしを確認。Mermaid layoutだけmockし、実描画はGUIで別確認する。
- ローカル: Node24.19.0、681単体/28files、26 CI契約、lintエラー0（既存aria-description warning1）、TypeScript、通常/Pages build成功。正式CIのNode22.13.0とは別環境として扱う。
- GUI追加: 既存6条件に各4チェック・横幅1checkpointを追加、想定408チェック/460横幅、mobile各671touch。代表PNG114/成功trace非保存、2worker/SHA照合/30分/7日保持を維持。実ブラウザ実行は未確認。ローカルGUI依存/ブラウザ導入が別の障害監視タスクの禁止文を理由に拒否され、関連作業指示による一度の再申請も拒否。迂回せず停止後、今回P2検証限定の導入について利用者から明示許可を受けたため再開。未実施を成功扱いしない。
- 独立レビュー: 別担当が差分/基点ライフサイクル/validTrial/安全境界/GUI件数を確認し、67関連単体と26 CI契約を独立実行して成功。阻害指摘なし。6条件GUIの実行結果は未確認。
- 文書参照: AGENTS、README、LOG、GitHub運用/検証/e2e文書、software-engineering skillを確認。江戸弁guide関連抜粋は参照したが憲法/辞典全文は未確認。参照できた範囲以上を読了と扱わない。
- 残件: 実GUI、修正PR公開、正式最終HEAD CI、証拠照合とP2対応報告。実iPhone Safari/VoiceOverは未検証。保存形式移行不要、戻す場合は本修正をrevertする。人間の承認なくmergeしない。


## 2026-10-21 (JST): PR #44 修正HEADの正式検証成功
- 修正HEAD `3395ded953e574a674b637becb637c64eda025fe` の [CI 39511725875](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39511725875) は全工程成功。676単体/27files、26 CI契約、lintエラー0・既存warning1、型、通常/Pages build、Chromium4/WebKit2の384 GUI検査を確認。全6workerのexpected/served/actual SHAを照合、errors=[]、454横幅checkpoint、mobile4条件各645touch。
- [artifact 12306482730](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39511725875/artifacts/12306482730): ZIP32,938,421 bytes、SHA256 `771dcb04f566bc7ea5f30e175e72a91986727dbc1db30272d442e6435b167f17`。代表PNG114枚32,127,801 bytes、成功trace保存0。GUI561.172秒。PR43の代表画像/失敗前trace/全geometry方針を維持し、追加は各条件1画像。自然変動があるため単一runの速度から最適化効果を主張しない。
- 本番distのChromium375最小診断でも、CSS注入なしの実tapでsummary open、changed/error・affected/blockedクラス、storage不変を確認。これは全GUIの代用とせず、上記正式6条件で回帰を確認。初回失敗と原因/修正記録は残す。
- WebKit390とdesktopの実画像で、影響対象/数値変化あり/数値変化なし、保持旧結果→未反映試算を確認。図は既存の有界スクロール領域で一部分を表示する方式であり、一画面に全ノードが収まるとはしない。実iPhone Safari/VoiceOver/実OS clipboardは未検証。
- 独立再レビューの阻害指摘なし。[PR #44](https://github.com/tetsujisugimori-coder/calculator-memo/pull/44) は未マージ。この成功記録だけの最終文書commitについても [PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/44/checks) を別途確認してからレビュー可能化する。記録commit自身の未確認成功を先取りしない。

## 2026-10-21 (JST): PR #44 初回正式CIで複合状態の描画不備を検出
- [PR #44](https://github.com/tetsujisugimori-coder/calculator-memo/pull/44) をDraftで公開。HEAD `c807b78f663af2fc50373e02249e9b9e65513723` の [CI 39508607943](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39508607943) は675単体・26 CI契約・lint・型・両build成功、GUIは6条件とも試算失敗後の比較図で停止。前段の比較値/不変/無関係、辺追加削除、保存再読込検査は通過。全GUI成功とは扱わない。
- 原因の一つ: Mermaid 11.12.2は `class A changed,error;` を2クラスでなく単一名 `changed,error` と解釈し、既存SVG安全境界がclass属性を除去していた。実parserのDB検査を先に失敗させ、状態ごとのclass文へ訂正。通常図/比較図とも複合状態を維持し、単一状態の出力、ID、辺、ラベル、計算・保存は不変。安全フィルタを緩めず、GUIの `g.node` 期待も維持する。
- 修正後ローカル676単体/27files、関連23件の成功を確認。失敗artifactは38,936,091 bytes、SHA256 `34eddc2607070f421d9134f24a568a73b379b0e46c06123fd7fbfaf3ebd56690` を照合し、失敗前trace6本とPNGを取得。Chromium mobile2条件はsummaryのfocus時にscroll anchoringが約2200px移動させ、mouseup/clickが別要素へ配送されて開かなかった。最小fixtureで実tapのイベント/座標を比較し、編集部だけの `overflow-anchor: none` でscroll位置維持とopenを確認（graphだけの除外は不足）。編集部に限定して適用し、実tap・open確認・複合class確認を維持。固定待機・force操作・期待値緩和は行わず、正式CIは再検証待ち。
- 独立再レビューはclass修正とeditor限定のscroll anchoring除外を確認し、関連28件を別実行して成功。新テストの許容union外状態は型検査で検出し既存許容状態へ訂正、再型検査成功。未解消のコード阻害指摘なし、6条件GUIと最終HEAD正式CIの成功は別途確認する。

## 2026-10-21 (JST): 依存関係の変更比較と試算連携（PR #44 予定）
- PR #43 merge済み最新main `8923e0c85f685a8631f5967e25e40894f0d043ba` から `feat/graph-trial-impact` を作成。PR未作成、正式CI未実行。実採番はGitHubに従う。
- 既存解析/影響追跡と有効試算rowsを使う表示専用比較モデルを追加。＋追加/−削除/変更不明の辺、変更元/影響対象/影響なし/不明と、数値変更/不変/比較不可を分離。変更前はeditor開始・最後の一括確定時点で保存済み原本とは異なる。通常図/出力/ナビ/明示編集/診断/fallbackを維持し比較コピーと一覧を追加。計算エンジン、試算の有効性/適用、保存形式、未知情報、旧変数意味論は変更しない。[設計記録](docs/agent/dependency-comparison.md)。
- ローカル: 675単体/27files（既存658維持）、CI契約26、lintエラー0・既存aria-description warning1、型検査、通常/Pages build成功。独立担当は関連7files/96件を別実行し成功。比較モデル最終文言修正後も675単体/lint/type/Pagesを再確認。
- 独立レビュー: global解析制限でnodesが空でも実在blockを削除扱いしない修正、変更前由来の式の明示、追加辺太線CSSの修正と回帰検査を確認。コード上の未解消阻害なし、正式GUI/最終HEAD CIは未確認。
- GUI初回: Chromium3条件は既存zoom selectorが新表示切替も拾う多重一致で停止、対象をzoom操作部へ限定し125%/100%期待を維持。375は比較前の既存scrollTo後のscrollY=19（期待0）で停止。traceで現象を確認、根因未解明。
- GUI修正後: desktop/narrowは比較前の既存load/button待機でtimeout、390も既存reloadでtimeout。375は先のscroll検査を通過し新比較/数値区別/コピー/移動の検査を通過した後、新規pickerのラベル完全一致待機で停止。select一意指定へ訂正する。既存timeout/期待値は緩めず、別run成功を根因解消と扱わない。各失敗trace/PNGを保持。local WebKit2条件は必須OS libraries不足、公式install-depsはroot認証待ちで入力せず中止。正式Ubuntu CIで全6条件を補完する。
- CIは既存6条件/検査を維持し比較を既存stageへ統合、予定384checks/454geometry/114代表PNG（各1枚追加）。PR #43の成功trace非保存、失敗前からのtrace、2worker、SHA照合、30分timeout、7日保持を維持。最終実測は公開後記録に追記する。
- 参照: AGENTS/README/LOG/検証/GitHub運用/e2e/workflow、software-engineering、江戸弁運用ガイド抜粋・憲法/辞典の関連箇所を参照。全文参照とはしない。実iPhone Safari/VoiceOver/実OS clipboardは未検証。新しい計算方式/CI再最適化/Memo Nexus送信は対象外。mergeは行わない。

## 2026-10-21 (JST): PR #43 初回公開後の正式検証
- [PR #43](https://github.com/tetsujisugimori-coder/calculator-memo/pull/43) をDraftで作成。公開HEAD `ff9d37b3bb3a2582432f8cf9c900804416bc0f87`、[CI 39462748334](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39462748334) 成功。ローカル実装commitとはmetadata差があるがtree `b336ec0bb78a6b19b450b20f20dd251627aa493a` 一致。
- 658単体/26files、26 CI契約、lint既存warning1、型検査、通常/Pages build成功。全6条件372 GUIの本文/順序も旧証拠と一致、448横はみ出しcheckpoint、mobile各629touch、errors=[]。代表108 PNG、成功trace保存0。
- [artifact 12284500565](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39462748334/artifacts/12284500565) は31784933 bytes、SHA256 `9a9c399a2786c485d540c63da65dd3d17c0121e6608c6bdeac27e9821ff4f5ba`、取得ZIPと全workerのexactHEAD照合済み。容量約92.6%減、GUI556.566秒、job約10分52.6秒。旧2run双方と比較しGUI54.3%/38.4%短縮。Ubuntu image差・自然変動・個別WebKit時間増加・総CPU比較不能を区別する。
- 実画像でWebKit375 dark/文字拡大の130・差+10・状態ラベル、390のgraph-end診断を確認。実iPhone/VoiceOver等は未検証。詳細A–L時間/容量/失敗8経路の実証範囲は[CI設計記録](docs/agent/ci-optimization.md)。
- 独立レビューの阻害指摘は修正、26契約も独立成功。localの間欠操作停滞は逐次390でも発生し原因未分離、正式CI成功で解消したと扱わない。実GitHub uploadサービス故障は未実証。記録commitの最終HEADは[PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/43/checks)で別途成功を確認してからReadyへ進め、人間承認なくmergeしない。


## 2026-10-21 (JST): CI 計測・証拠容量と実行時間の最適化
- 基点: PR #42 merge済み最新main `be2d34a35bad21f8f9c17970f46a6a1ed404d44f` をcloneし確認。作業枝 `perf/ci-evidence-optimization`。PR未作成、正式CI未実行。CI専用の単一範囲でPRに受入条件を集約し、既存アプリIssueや計算仕様は変更しない。
- 実測: 同一PR42 HEADの正式CI2回は22.71分/16.74分、GUI1217.213秒/903.859秒、artifact431903525/429598046 bytes。自然変動約26%があり古い1回だけで改善率を断定しない。WebKit390の主な差はtap安定待ち（新run158.580秒対375の53.113秒）、DPR等の因果寄与は未分離。trace連続画像が大半を占めた。[計測方法と内訳](docs/agent/ci-optimization.md)。
- 変更: 全658単体・全6条件372GUI・448撮影時geometry・touch629×4を維持し、検査と撮影を分離。成功PNGは各18代表画像、操作前からDOM/action/network/source traceを収集し失敗時export、成功時exportと連続screencastを省く。2worker限定並列、port/context/storage/証拠分離、共有served marker一度生成、全件coverage/SHA照合。工程/撮影/trace API計測、resource記録、inventory、npm cache、upload無再圧縮。アプリ/lockfile/required check/30分timeout/7日保持/権限/本番を維持。
- 判断変更: 従来は成功時も全PNG/6trace保存。今回は解析で容量主因を確認し、全検査と失敗前診断を維持しつつ成功証拠を選別する。連続画像がなくなる制約、setup/trace終了後の失敗ではtraceがない場合を明記。
- ローカル: Node24.19.0、658単体/26files、lint既存aria-description warning1、型検査、通常/Pages build成功。CI制御契約26件成功（アプリ件数と別）。隔離実Chromium故障3例でGUI途中/撮影失敗のexit1・故障前trace・failurePNG、SHA不一致の起動前停止を実証。GitHub上の故意unit/build/install失敗とartifactサービス実障害は未実証、ローカル伝播とworkflow failclosed確認を区別する。
- 失敗記録: 初回全量のdesktop preview timeoutはFetch禁止port4190が原因と追加診断で確定し4280〜4285へ訂正、全portのtransport前許可を契約test追加。初回375tap後dialog未表示も検出、traceでheader遮蔽待ち/tap後19.5秒の空白を確認、追加診断の同時負荷との因果は未確定。期待値/timeout/操作は弱めず初回証拠を保持して追加診断なしで確認中。単独desktop62checks/76geometry/18PNG成功。ローカルWebKitはOS libraries不足で起動不可、正式CIで補完予定。
- 独立レビュー: 共有marker競合、coverage確認前の成功trace破棄、PNG計測にgeometry混在を修正。stream失敗終了待ち/allSettled/checkpoint重複も修正。既存検査本体/期待値を独立照合しコード上の未解消阻害なし、正式最終HEADの全量検証は確認待ち。
- 参照: AGENTS/README/LOG/検証/GitHub運用/e2e/workflow/両packageとlockfiles確認。software-engineeringは子側で参照成功、pull-main skillは当時cloud skills利用不可。親で江戸弁運用guide関連範囲参照成功、今回の憲法/辞典Library読込はtimeoutで未確認。以前の参照を今回全文読了と扱わない。
- 残件: PR作成後の正式CIとZIP比較、実PR結果のLOG追記、最後の文書commitのCI確認。実iPhone Safariは対象外、マージしない。戻す場合はCI専用差分をrevert、データ移行不要。


## 2026-10-20 (JST): PR #42 公開後の正式検証結果
- 関連: [PR #42](https://github.com/tetsujisugimori-coder/calculator-memo/pull/42) を作成済み。公開HEAD `01b92131964928babe384cd22688c0e145d98d95`、[CI 39425183509](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39425183509) が成功。
- 正式検証: Node22.13.0、658単体/26files、lint既存warning1、型検査、通常/Pages build成功。Chromium4/WebKit2の全6条件372 GUIチェック成功、runtime/network errors=[]、touch4条件各629activation。ローカルWebKit未実行を、このCI実行で補完した。
- 証拠: [artifact 12266194107](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39425183509/artifacts/12266194107)、ZIP SHA256 `74f924e289dc1464385bad863326ce4bb3f92db3853d863d18763a4bb3e7727e` を照合。provenanceのsha/expectedSha/servedIdentityが公開HEADと一致、448 PNG/6 tracesを取得。
- 実画像: WebKit375px dark/文字200%で試算130・差+10・状態ラベルと枠を確認、390px成功画面で保持100・試算120・差+20・未反映/別途保存の説明を確認。縦scrollで閲覧するカードであり、全文や全カードの1画面表示を保証しない。実iPhone Safari/OSキーボード/VoiceOverは未検証。
- 公開tree `dd48ab114fcbf3da531b871877db8c783ec655b6` はローカル実装commit `f9eac2a0a35dab306fbd61d736508c0e71a67a18` と一致。独立レビューの阻害3件は修正・再検証済み、未解消阻害なし。旧main比較600ケースも差分なし。
- この追記は文書のみ。結果記録commit自身の最終HEADは [PR #42 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/42/checks) で別途検証し、上記SHAの成功で代用しない。mergeせずレビュー待ちで停止する。

## 2026-10-20 (JST): 計算メモの試算・差分プレビュー
- 基点: PR #41 merge済みmain `1d43eccb49bdc81177d4d6c122290d455d174b71` をfetch/ff-only pullして確認。作業枝 `feat/calculation-trial-preview`。PR未作成、正式CI未実行。単一機能の範囲・受入条件・残件をPRで管理し、既存Issue #19（%）等は対象外として変更しない。
- 変更: 既存評価本体を純粋な `evaluateReferenceMemo` として共有し、実数値評価の観測だけを一時結果へ追加。旧 `recalculateReferenceMemo` は戻り値の形・順序・停止・優先error・rollbackを維持する。試算モデル、未反映カード、内部値差分、既存i診断と移動、明示的全件反映を追加。
- 安全境界: 試算ではonChange/保存を呼ばず、反映は全成功＋対象/世代/全snapshot照合＋既存engineの再評価一致だけ。入力・参照・並替え・追加削除・元メモ/タイトル・unknown metadata変更で失効。旧非同期完了はrequest/mount/世代照合で破棄し、試算一時情報はJSONへ保存しない。反映先は編集draft、永続保存は既存「保存する」である。
- 互換性/判断: 標準の手動計算メモへ導線を追加し、旧自動メモの入力時/保存時評価は変更しない。混在旧変数の逐次scope/再代入失敗、ID依存/canonical順、数値精度、全件確定、未知field、非破壊読込、図/Mermaidを維持。部分確定・自動試算・cache・差分図・Memo Nexus送信なし。
- 独立レビュー: apply後focusが消える点、A→B→Aで古い試算が有効表示に戻る点、取消済みpending表示が再浮上する点を修正。最後のpendingは修正前失敗を独立再現し、世代照合で回帰成功。独立16件成功、未解消阻害なし。重複applyは1回だけ反映し、成功表示も維持する。
- ローカル検証: Node24.19.0で658単体/26files（既存602を減らさず追加56）成功、lint既存aria-description warning1のみ、型検査成功。mainの旧評価ソースを一時fixtureとして600ケース（正常/数値/構文/参照切れ/循環/旧変数/表示順）比較し、旧入口の全戻り値・元データの差分なし。比較fixtureは一時検証後削除し、通常テスト件数へ合算しない。重複apply表示guard・親の現在原本revision配線・card border変数訂正後の最終通常/Pages buildも成功。正式CIは公開後に確認する。
- GUI: 新規試算シナリオの先行Chromium desktop/375px touch成功、runtime/network errors=[]。保持値・storage不変、storage write呼出0、内部微小差分、変更/影響/無関係、失効、反映/保存/reload、旧変数/ID失敗と未試行、適用後focusを確認。全量harnessのChromium4条件247チェック成功、errors=[]、298PNG/4trace、mobile2条件は各629touchactivation。WebKitはOS library不足で起動不可、2条件未実行でharness exit1。全量は直前buildを対象とし、最終3差分のうち保存原本revisionと重複applyは単体で確認済み、最新buildのfocused desktop/375pxも2条件成功、errors=[]。375px dark/200%画像で試算130・差+10・状態ラベルとcard境界を実視認し、全カードは縦scrollで閲覧する。
- 参照: AGENTS/README/LOG/設計/検証/GUI/workflow、software-engineeringとpull-mainを実参照。親側で憲法v2関連範囲、江戸弁ガイド、辞典v19/行動algorithmv4冒頭関連範囲を参照済み（全文読了ではない）。追加React review skillは当時利用不可で参照失敗、独立実コードreviewを継続。
- 詳細/残件: [試算・失効・保存境界](docs/agent/calculation-trial.md)。実iPhone Safari/OSキーボード/VoiceOverは未検証。既存のchunkサイズwarningは別課題。公開後実PR/CI結果を追記し、最後の記録commitのCIも確認して未mergeレビュー待ちで停止する。戻す場合は本PRをrevert、保存形式移行は不要。


## 2026-10-20 (JST): PR #41 公開後の正式検証結果
- 関連: [PR #41](https://github.com/tetsujisugimori-coder/calculator-memo/pull/41) を作成済み。以下の実装開始時点の「PR未作成・CI未実行」を、公開後の実測結果で補う。
- 対象: 公開HEAD `aeaf836c76abc61ba62ffe8160b21f4537f6d598`、[CI 39408931086](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39408931086)。Node22.13.0で602単体/23files、lint（既存warning1）、型検査、通常/Pages buildが成功。Chromium4/WebKit2の全6条件・348 GUIチェック成功、runtime/network errors=[]。
- 証拠: [artifact 12259276392](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39408931086/artifacts/12259276392) のZIP SHA256 `5da724fc69a97ce7813c965151771e2850a2b55c967541a7c825cc6b7d303879` を一致確認。provenanceのsha/expectedSha/servedIdentity.shaは対象公開HEADと一致。412 PNG/6 tracesを取得、各条件12回の移動先geometry/hit-testが成功し、touch4条件は各597activation。
- 実画像: 同artifactのWebKit375px dark/390px light・文字200%の図と移動先、375px診断詳細、390px上限fallbackの計6枚を確認。選択ブロック3の番号・強調・明示編集操作が視認でき、図は専用領域内の横scrollとなる。大きい図全体や長い診断全文を1画面で視認したという意味ではない。実iPhone Safari、OSキーボード/VoiceOver、実OSクリップボードは未検証。
- 独立レビュー: ローカル実装commit `5743bf40800b92bf2b48fc09a0bd4813097b55c4` と公開HEADは同tree `195f43bc1dff4ecb71dc6648b6e1695b267a8e4a`。安全性・ID対応・非同期取消・モバイル移動等の指摘を修正し、未解消の実装阻害事項なし。独立19件と大図/異常系/実描画例外の詳細は以下の記録を参照。
- この追記は文書のみ。結果記録commit自身の最終HEADのCIは [PR #41 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/41/checks) で別途確認し、上記HEADの成功で代用しない。エージェントはmergeせず、人間レビュー待ちで停止する。

## 2026-10-20 (JST): 読み取り専用の依存関係図とブロック選択
- 基点: PR #40 merge後main `3339d978acd9518976a8954e77be4f8bcf50d6b4` をfresh clone/fetch/ff-only pull、枝 `feat/dependency-graph-navigation`。PR未作成、CI未実行。
- 変更: PR #38/#40のgraph/status/Mermaid/i診断を再利用し、折り畳み図・scroll/zoom・安定IDノード選択・カード強調・明示編集focusを追加。計算/保存/エンジンコードを変更せず、図操作からonChangeや再計算を呼ばない。
- 安全: strict Mermaid、固定placeholderによるlayoutとSVG textContent表示を分離、SVG要素/属性許可リスト、HTML/CSS/event/外部URL除去、完全ID対応検査、非同期取消、削除済み対象検査。128nodes/256edges/入力25万文字/SVG4MB/寸法5万上限で一覧fallback。
- 設計判断: 非HTML Mermaidでは既存数値entityが文字として露出することを実ブラウザで再現したため描画専用projectionを追加。export原文は不変。式preview80文字＋全状態ラベル、全文は移動先・accessible名・exportで確認。辺labelは種類へ短縮するが依存辺/不確定性を変えない。直接Memo Nexus送信、自動/部分再計算、依存編集なし。
- 参照: AGENTS/README/設計/運用/検証と、憲法v2・江戸弁ガイド・辞典v19の関連範囲を実参照。全文読了とは称さない。
- ローカル検証: 修正後602単体/23files成功、lint既存warning1のみ、型検査、通常/Pages build成功。ローカル全GUI harnessはChromium4条件231チェック成功、runtime/network errors=[]、274PNG/4trace（以前のfailure画像/traceは除外）。各条件12回の移動先geometry/hit-test成功、touch390/375は各597activation。WebKit両条件はlibrary不足で未実行、harness全体exit1。実画像で375px/200% darkの選択番号/強調/編集操作の可視性とdiagram専用scrollを確認。実Chromiumで日本語ノードとgeometryを確認。独立adversarial19件成功、長文label枠内・drag抑止/Enter選択・実SVG描画例外fallbackの式/結果/storage不変を実測。128node/127edge鎖の実描画・末端ID選択・目印の可視性・全値/storage不変も成功（初回描画1,625msは当環境1回測定で一般性能保証ではない）。自己/2node循環/その下流/missingを含む6node図も診断共有・全値/storage不変を独立確認。
- 環境: npm既定cache不可は/tmp cacheで解消。Node24.19.0のローカルとNode22.13.0のCIを区別。WebKit起動はOS共有library不足、公式install-depsはsuエラー、escalated実行はsandbox初期化エラーで未実行。Chromiumを先行検証しWebKitはCIで確認予定。未検証を成功と扱わない。
- レビュー/GUIで発見した修正: SVG寸法保持、点線復元、並替え後accessible番号、引用符付きedge entity、長文W幅を修正。7node図によるmodal横溢れを再現しgrid最小幅/専用scrollへ封じ込め。focus成功だけでは移動先の視認を保証しない画像を確認し、選択UIのlayout後rAF scrollと目印の実可視位置検査へ強化。375px/200%ではカード先頭+固定余白で編集目印が画面外へ出るため、番号付き目印そのものを中央へscrollする方式に修正。旧変数fixtureの不正referencesと実線selectorの誤包含はテスト側不備として修正し、計算期待値を弱めず再検証。正式公開SHAの全6条件CI/実PR URL/最終文書commit CIは実確認後追記する。ローカルGUIは未commit作業tree基点3339d97の証拠であり、公開最終SHA成功とは称さない。

## 2026-10-20 (JST): 計算ブロックの変更状態・エラー詳細・Mermaid出力
- 基点: PR #39 merge後main `ebb0bef872f7ef033d3529047aa94366ab2b34a0`をfresh fetch/ff-only pull、新枝`feat/calculation-state-diagnostics`。[PR #40](https://github.com/tetsujisugimori-coder/calculator-memo/pull/40)を作成済み。
- 変更: 既存前後依存解析を再利用する純派生statusモデル、直接変更/影響候補/無関係/不明、構造確認/今回試行/保存済みerrorを分離。i詳細に日本語説明・式・原因/影響・対処・試行範囲・該当カード移動。全体rollback通知を上部へ集約し、旧結果captionと個別原因を区別。
- 判断: 従来の全件staleは一括確定の互換性上維持するが、個別警告には流用しない。編集開始/成功時snapshotで前後比較し、stale保存を開き直したときは過去baselineがないため不明を明示。比較元・詳細試行は非保存、既存JSON変更なし。旧自動変数計算は互換動作を維持し、新しい自動再計算は追加しない。
- Mermaid: 既存生成の通常出力は維持し、任意nodeStatesで変更/影響/原因/下流/不明を表現。安定ID/順序/escapingを保持。readonly文字列とcopy操作、失敗時手動選択案内。Memo Nexus送信はしない。
- 互換性: エンジン・評価順・停止条件・全成功一括確定・rollback・未知field・内部精度・安全制限・非破壊読込・登録式/履歴の処理コード変更なし。
- 独立レビュー: 保存旧errorを修正後式へ誤帰属する表示と、旧自動計算の確定errorを未実行と呼ぶlabelを再現し修正。失敗時式/範囲は不明と明示、保存済みerror優先labelへ。回帰テストを追加。追加で循環＋参照切れが合流する下流の既知原因欠落を再現し、全構造原因の確定到達を統合するよう修正。自分自身の別原因がある場合も上流原因を残す回帰を追加。最終独立25件成功、未解消阻害なし。正式CIは確認後追記する。
- ローカル検証: Node24.19.0、588単体/21files成功（既存551期待値不変、新37）、lint既存aria-description warning1のみ、types成功、通常build成功。最終ソース通常/Pages buildも成功。詳細設計は[calculation-status.md](docs/agent/calculation-status.md)。
- 初回GUI: 旧結果保持は正しいがcaptionから『旧結果』語がなく既存assert失敗。ユーザーの旧結果明示要件に合わせ『旧結果（保持中・未確定）』へ修正し、数値期待値は変えず再検証で解消。初回setupはe2e依存リンク/browserpath不足で未開始、既存隔離依存と既存browserpath指定で開始。
- ローカルGUI: Chromium4条件で215チェック成功（新20）、errors[]、246PNG/4trace。実画像4枚で原因/下流/旧値、狭幅dark/light200%詳細、Mermaidを確認。WebKitはOS共有ライブラリ不足で両条件未実行、全harnessはexit1。最後の撮影位置調整後を含む最終公開SHAはCI全6条件で正式確認し、ローカル作業treeの証跡を最終SHA成功と称さない。
- 正式検証: 公開HEAD `e9f1513adbf5cd5d565ba456aba1b545405fa772` の [CI 39368747494](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39368747494)で588単体/21files、lint、型、通常/Pages build、Chromium4/WebKit2の324 GUIチェックが成功、errors=[]。artifact 12241505818のZIP digest一致、provenanceのsha/expectedSha/servedIdentity.shaを公開HEADと照合。370 PNG/6 traces、実PNG8枚でWebKit375px dark/390px lightの200%表示、原因/下流/旧値/i詳細/Mermaid等を確認。長い詳細は縦scrollであり画面外全文を視認済みとはしない。
- 検証時間の調整: 上記jobは19分40秒で既存20分上限へ接近したため、追加GUIシナリオ分の余裕としてtimeout-minutesだけ30へ延長。検査項目/期待値/通常の実行量は不変。結果追記と設定調整を含む最終commit自身のCIは [PR #40 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/40/checks)で別途確認し、上記HEAD成功で代用しない。
- 未解決・対象外: 過去baseline復元/永続診断履歴、数値未試行原因の網羅、実iPhone Safari・OSキーボード/VoiceOver・長期保存・全幅は未検証。部分再計算/部分確定/エンジン全面改修なし。PR作成・正式CI後に結果を追記し、最終文書commitのCIも確認して未mergeで停止する。

## 2026-10-20 (JST): PR #39 後日補記（記録のみ）
- 訂正対象: 以下のID実行計画節は公開前の『PR未作成・正式CI確認待ち』が残っていた。公開・検証済みの記録追記が完了処理で漏れていたため、過去本文を保持して事実を補う。PR #39のコード/過去branchは変更しない。
- [PR #39](https://github.com/tetsujisugimori-coder/calculator-memo/pull/39)、最終HEAD `ce22e800e3ba08d54cccfee633c9ccd01adcf274`、[CI 39364179508](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39364179508)成功。551単体、lint、types、通常/Pages build、Chromium4/WebKit2の294 GUIチェック、独立55検証成功。実画像確認と証跡HEAD照合済み。
- PR #39は人間によるmergeを今回の最新mainで確認。既知制約と意図的な独立IDエラー選択順差分は元設計どおり。今回の追記は2026-10-20の記録訂正であり、新たなPR #39検証実行や再mergeではない。

## 2026-10-20 (JST): ID参照標準導線と共有依存グラフによる実行計画
- 基点: PR #38 merge後のmain `7fd8934ff3a04a3f43cd50ef5cbe77286ff55014`をfetch/ff-only pullして確認。新規作業枝 `feat/id-reference-execution-plan`。PRは未作成、番号未確定。
- 変更: 「＋ 計算」を既存ID参照形式の未評価ブロックへ、「＋ 旧変数計算」を明示互換導線へ分ける。内部ID入力は不要。PR #38の構造解析を共有coreへ分離し、実行計画・依存解析・Mermaidが同じ確定ID辺を使用する。
- 実行: 旧モードは従来の配置順で全件評価し失敗再代入のscopeを保持。旧フェーズ失敗時はID評価へ進まない。IDは依存元優先、ready集合内のcanonical ID順で決定的に評価。変数候補辺と逐次/フェーズ制約を分離し、不確定候補や保存エラーをpreflight失敗へしない。
- 判断変更: 従来のID独立ノードtie順は表示順由来。今回、表示順非依存の実行計画を保証するためID順へ変更。複数独立IDブロックが数値失敗する場合の先頭エラーもID計画順となる。旧変数・構造preflightの優先順位、成功時の数値意味論は維持する。旧変数とID文法の逆向き混合依存は現行文法で成立せず、不正な式を黙って変換しない。
- 異常系: 自己/循環成分/循環下流、参照切れ/参照形式/解析失敗を区別。今回の原因・確定ID下流だけを派生diagnosticsで返し、editorに局所表示。既存attemptErrorは全体rollback通知として維持し、無関係ブロック自身のerrorへ波及させない。編集・再読込では今回診断を引き継がない。
- 互換性: 全成功時のみ一括確定、旧結果rollback、未知metadata、JSON version1、非破壊保護、raw精度、登録式/履歴/メモを維持。保存移行・新依存なし。自動/部分再計算、キャッシュ、Mermaid描画拡張は対象外。
- ローカル検証: Node24.19.0で551単体/20files成功（追加34）。lintは既存aria-description warning1のみ、型、通常/Pages build成功。既存単体の期待値変更なし。既存GUIの旧変数シナリオは新しい明示ボタンへselectorだけ変更し、数値期待値を維持。自己参照の表示検証は区別された診断語へ変更。
- 独立レビュー: 55検証成功。旧mainと同treeの基準で40DAG比較、24表示順の実行順一致、旧scope/rollback、今回診断の局所性を確認し阻害指摘なし。計画のコメント位置を修正。最終CI/GUIは別途確認する。
- GUI: ローカル実アプリChromium4条件で195検証成功（新規16）、218PNG/4trace。新規導線・局所エラー・無関係rollbackの実PNGも確認。全harnessはWebKit起動時のOS共有ライブラリ不足でexit1となり、WebKit2条件は未実施。画面証拠をviewport/該当captionへ絞るハーネス変更後の最終SHAは既存隔離CIで6条件を再検証する。ローカルは未commit作業treeの探索検証であり最終公開SHA成功とは扱わない。iPhone Safari実機・OSキーボード/VoiceOver・長期保存は未検証。
- 詳細: [実行計画・優先順位・図との違い](docs/agent/execution-plan.md)。単独PRで受入条件を追跡し別Issueは作らない。公開後のPR本文に最終SHA/CIを記載する。戻す場合は本PRをrevert、保存移行不要。マージ・本番公開は行わない。

## 2026-10-20 (JST): 読み取り専用依存解析・変更影響・Mermaid文字列
- 基点: PR #37 merge後のmain `83ae24cc4b921b67a785c2e0160e7b8f63a2972c`。新規作業枝 `feat/dependency-analysis-mermaid`。[Draft PR #38](https://github.com/tetsujisugimori-coder/calculator-memo/pull/38)を作成済み。
- 変更: ID参照と旧変数を実際の構文検査経路で解析し、directed graph・診断・変更前後の影響閉包を返す内部API。Mermaid文字列はブロックIDの衝突しない符号化、全ラベルentity化、安定順/重複排除、状態文字を含む。画面描画/コピーUIは追加しない。
- 判断: 数値評価をしないため、`x=2`も成功を特例認定せず、成功しうる先行代入と未定義の可能性を不確定として保持。失敗再代入が残す旧scopeを推測で落とさない。配置変更自体と、配置による変数束縛変更を別報告。未知metadata/未使用slot/表示だけの変更は数値影響にしない。
- 互換性: 新解析は既存preflightと分離。手動全体stale、一括確定、rollback、旧エラー優先、raw精度、version1/未知metadata/非破壊保護は不変。既存parserを共有するため構文専用入口だけ抽出し、計算順・演算を変更しない。保存済みエラーは現在式の評価と区別する。
- レビュー: 独立レビューでmetadataだけの変更の過大包含、保存エラー表示、壊れた参照entries/current状態の例外、無効→有効構造修復の影響漏れを検出し修正。45対象テストを独立再実行して成功、未解決の正当性指摘なし。
- 検証: Node24.19.0で517単体（実Mermaid11.12.2 parserを使う8テスト含む）成功。lintは既存aria-description warning1のみ、型検査・通常/Pages build成功。Mermaid/jsdomはdev依存だけで、既存784依存entryのversion/integrity等は不変。最終commit自身のCIとGUI結果は[PR #38 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/38/checks)で確認待ち。
- GUI実施状況: 初回ローカル実行のChromium desktopシナリオ通過後、並行Pages rebuildがtest-only provenanceを消し次contextでJSON parse失敗。アプリassertion不良ではなく検証実行の干渉と切り分け。残りの5条件と最終SHAはPRの隔離CIで再検証する。ローカルWebKitは今回未到達（過去にOS共有ライブラリ不足）、Safari実機も未検証であり成功扱いしない。
- 詳細/残件: [設計/API/静的解析の限界](docs/agent/dependency-analysis.md)。全ての旧変数候補を残す保守的過大包含は意図的。自動/部分再計算、グラフUI、外部送信、Excelエンジンは対象外。作業枝の公開とDraft PR #38作成は実施済み。mainへのマージ・本番デプロイは行わず、人間レビュー待ち。戻す場合は本PRをrevert、保存移行は不要。

## 2026-10-20 (JST): PR #37 旧評価フェーズ失敗後の参照評価を停止
- 判定: 旧モード内の失敗後継続は、失敗再代入が従前のscopeを残す既存仕様を守る。一方、旧フェーズ終了時に全体失敗が確定した後のID参照評価は確定結果に使われない不要な処理だった。
- 修正: 旧モードを配置順にすべて評価した後、失敗があれば参照フェーズ前で全体rollback。旧フェーズ内の評価順・scope・全成功時のみ一括確定・未知metadata保持は不変。診断は後続の間接参照エラーではなく最初の旧モードエラーを優先する。
- 評価記録: ID参照は数値評価呼出し直前に記録し、throwした試行も含める。旧モードの記録は従来どおりcalculateMemoBlock呼出し単位であり、代入名検査などで内部数値評価に達しない失敗も含む。構造検査/参照元確認だけで停止した参照は記録しない。
- テスト先行: 変更前に不要な参照評価3ケースとthrow記録漏れ1ケースの4失敗を確認。追加9ケースで実calculator呼出し順/回数、正常再代入、失敗再代入後のscope保持、検査段階の失敗、混在参照、旧結果全rollback、修正復帰、丸め前精度、未知metadata、JSON保存再読込、未知形式の非破壊保護を検査。
- 検証: Node24.19.0で481単体、lint（既存warning1）、型検査、通常/Pages build成功。GUI・最終公開SHAのCIは既存PR Checksで確認待ち。今回UI変更なし。独立ソースレビューでもphase境界と記録範囲を再確認。
- 関連: [PR #37](https://github.com/tetsujisugimori-coder/calculator-memo/pull/37)。新規PR・マージ・本番公開なし。リモート12c6c031と同treeのローカル52304108から作業し、公開は既存PRへ同差分を反映する。

## 2026-10-20 (JST): 参照selectのWebKit native描画を修正
- 再確認: `e20216d` のCI 39339028663は6条件270チェック成功でも、375/390px WebKit dark拡大画像では参照selectが白地・淡色文字のままだった。前回のCSS色指定/computed style検証だけではnative描画を検出できなかった。
- 修正: 参照selectに限定してappearanceを外し、既存テーマ色・CSS矢印・右余白を明示。select要素、選択肢、native選択操作、ラベル、44px以上の高さ、focus-visibleは保持。計算・保存処理は変更しない。
- 回帰: 両テーマ200%拡大で、select screenshotの実PNGをCanvasへ読込み、文字/矢印を避けた上部内側の背景色と文字色の出現を検査。computed CSS成功だけを視認性の根拠にしない。
- ローカル検証: Node24.19.0で472単体、lint（既存warning1）、型検査、通常/Pages build成功。Chromium375pxの分離したnative select診断で両テーマの描画画素と選択値変更を確認。実アプリ全GUI再実行とは区別する。
- 未検証: 今回の修正後WebKit画像/6条件GUI/最終SHA CIはPR #37 Checksで確認待ち。ローカルWebKitはgtk4/graphene/woff2/harfbuzz-icu/hyphen/manette/GLESv2の共有ライブラリ不足で起動不可。iPhone Safari実機・OS picker/VoiceOverは未検証。
- 関連: [PR #37](https://github.com/tetsujisugimori-coder/calculator-memo/pull/37)。マージ・本番公開なし。

## 2026-10-20 (JST): 同一メモのID参照・手動一括再計算
- 基点: main `b1a590aa74808e82c7c3dfe3e02fa13984338450`（PR #36 merge）。
- 変更: GUIでslot→block ID参照を挿入する新mode、非再帰依存解析、循環/欠損検出、永続manual方針、旧結果/stale表示、全成功時のみ一括確定。既存engine/丸めを変更せず内部数値を参照。
- 判断: 旧検討の前方ブロックだけという制限は採用せず、任意配置のID参照へ。旧変数の逐次束縛は互換性のため別段階に維持。部分closureより全体atomicを採用し、無関係の空式も確定を止める制約を明示。詳細は [設計記録](docs/agent/block-references.md)。
- 非破壊性: 未知形式の原本保護/保存拒否、既存付随情報保持を継続。登録式取り込みの裏再評価を止め、手動メモは確認済み値のみ取り込み可能。
- ローカル検証: Node24.19.0で472単体、lint（既存warning1）、型検査、通常/Pages build成功。独立レビューの追加5件（2,880 DAG数値比較を含む）成功、現時点阻害指摘なし。GUI6条件と最終SHA CIはPR Checksへ追記する。
- GUI診断: ローカルChromium既存4条件で179チェック成功、各条件のbrowser/runtime/network error 0。WebKitはOS共有ライブラリ不足で起動不可。作業差分のローカル画像はbase SHA overlayのため、公開候補SHAの正式証跡として扱わない。
- 正式検証: [PR #37 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/37/checks)で最終head自身のNode22.13.0、両build、Chromium/WebKit6条件を確認し、SHA・実測結果・artifactをPR本文へ記録する。200%文字拡大は上部だけでなくpicker/結果までスクロールした画像も追加。
- 関連: [PR #37](https://github.com/tetsujisugimori-coder/calculator-memo/pull/37)。CLI push認証不足のため公式GitHub接続で公開、local/remote tree一致を検査。新Issueは作成しない。
- 独立画像レビュー: 初回候補CI 39336687992 は472単体/GUI6条件270チェック成功したが、WebKit375px dark拡大画像で新参照selectの白背景/淡色文字を確認。新参照selectとbuttonのテーマ背景・文字・枠色を明示し、両テーマCSS期待値をGUIへ追加。テスト成功と視認性を分けて判断し、修正後の最終CIを再確認する。
- 未検証: iPhone Safari実機、OS入力/VoiceOver/長期保存。実ユーザーデータ損失を確認したものではない。

## 2026-10-20 (JST): 保護理由キャプションと原本JSONエクスポート
- 基点: PR #34マージ済みmain b81d27ce15709e1f599888b78d884f8a6f6b902f。Issue #35。既存読込/保存保護を再利用し、全データ保護の説明、未対応type/mode・構造異常・重複IDの理由、既存復旧UIの詳細と原本ダウンロードを追加。
- 保存形式/計算規則変更なし。原本文字列をUTF-8へ欠落なく往復できる場合のみファイル化。空文字原本も扱い、取得不能/孤立サロゲートは成功扱いしない。単一キーのため正常兄弟メモもロックする既存制約を画面と文書に明記。
- 予防対策であり実ユーザーデータ損失は未確認。修正前8失敗は診断コード未実装の期待値であり、既存保護のデータ損失再現ではない。
- ローカルNode24.19.0で434単体、lint（既存warning1）、型検査成功。両ビルドとGUI、独立レビューの確定結果は後続記録を参照。
- 江戸弁運用ガイド現行本文と保存済み辞典の冒頭を参照。最新辞典全体は未取得。iPhone Safari実機、OS文字拡大/clipboard/ダウンロードUIは未検証。
- 正式検証: SHA `41e5af14efef64dc50971ae25bc2e9c54aeec5d4` の[Actions 39291019054](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39291019054)でNode22.13.0、434単体、lint/型/通常・Pages build全成功。GUIは2026-10-20 02:06:23〜02:19:31 JST、Chromium4/WebKit2の既存6条件、234チェック、browser/runtime/network error 0。原本エクスポートは7種の異常についてUTF-8バイト完全一致。
- [成果物256画像・6trace](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39291019054/artifacts/12206467085)のSHA256 `264066e0d53fb5d1c7ffad6113b0558a8cabab6ff9abfcd67e48afefcbe7574c` をAPI digestと照合し、checkout/配信SHA一致を確認。独立レビューがソースと成果物を別途確認し阻害指摘なし。WebKit375/390、両テーマ、拡大文字で保護理由と操作の折返し/可読性を確認。7日保持。
- ローカルChromium4条件155チェック成功。ローカルWebKitはOS共有ライブラリ不足で起動不可、正式6条件は上記Actionsで検証。公開はCLI認証不足のため公式GitHub接続を使用し、ローカル/公開tree一致を確認。
- この証跡追記は文書のみ。最終コミット自身のCIを[PR #36 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/36/checks)で別途確認し、PR本文へ最終SHAと結果を記録する。マージは利用者判断。


このファイルは開発履歴と重要な設計判断の正本（作業の証跡）です。現在有効な行動規則は [AGENTS.md](AGENTS.md) と関連設定・運用手順を参照してください。新しい記録はこの説明の直後へ追加します。旧記録に含まれる「現在」や追記形式は当時の内容であり、現行規則ではありません。


## 2026-10-19 (JST): PR #34追加レビュー対応・再計算時の付随情報保持
- 対象: [レビュー5570559182](https://github.com/tetsujisugimori-coder/calculator-memo/pull/34#pullrequestreview-5570559182)、基点 `cd020509f26d93e188c7d8837c49a5ced32ff847`。読込境界だけでなくPlainNoteModal保存、MemoBlockEditor追加/編集/削除/上下移動の再計算経路を確認。
- 再現: production修正前に回帰20件を追加し、付随情報保持12件が失敗、計算結果/不正拒否8件が成功。proofRef/sourceId/入れ子metadata等の消失経路を確認。実ユーザーデータの損失確認ではない。
- 修正: 元ブロックをcopyしてから計算エンジンの完全なsnapshotを重ね、付随情報を保持しつつ既知の結果/error/displayを更新。原オブジェクトや入れ子を変更しない。新たな型/保存形式/評価規則は追加しない。
- 契約訂正: 追加キーは意味を解釈しない記述的付随情報。保持は変更後の式への証明/出典の適合性を認定しない。計算意味の変更はversion/type/mode等の明示的互換境界が必要。未知type/mode/不正構造は従来通り保護停止。詳細は[非破壊保存契約](docs/agent/nondestructive-storage.md)。
- ローカル: 420単体・lint（既存warning1）・型・通常/Pages build成功。Chromium375touchの新規GUI診断で無変更編集保存、他ブロック編集/追加削除/上下移動、式error→復帰、JSON再読込と付随情報保持を確認。正式6条件・最終SHA CIは[PR #34 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/34/checks)へ記録する。独立再レビュー結果と正式GUI証跡は下記。
- 正式GUI: SHA `0f257312a97d6a5b55dda92b2386ae1909ef2890` の[CI39247191200](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39247191200)全工程成功。2026-10-19 20:48:48〜20:57:47 JST、Chromium/WebKit既存6条件、216チェック、browser/runtime/network error0。追加情報は保存JSONで直接比較し、画面だけで保持を推測しない。
- [238画像・6trace](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39247191200/artifacts/12184980090)を取得、ZIP SHA256 `0109ff32c618baec579a12ce3801e7f83ddbb128fa53e31495a93be07168feb3`とAPI digest一致。checkout/配信SHA一致、WebKit375画像確認。7日保持。最終文書SHAの結果はPR Checksへ記録する。
- 独立再レビュー: 420単体と追加10ライフサイクルを別途実行。完全な既知field更新、入れ子不変、未知mode拒否、編集経路と保存JSON保持を確認し、ソース阻害指摘なし。
- 残存制約: iPhone Safari実機、OS入力/clipboard/支援技術/長期保存未検証。付随情報のdeep cloneは不要と判断し、入れ子は不変参照共有。江戸弁ガイド現行箇所と保存済み辞典v19冒頭を参照。

## 2026-10-19 (JST): メモ・ブロックの非破壊読込・保存保護
- 基点: main `8c861b786b2972468398b05d8732ee00740615d9`（PR #32）。AGENTS/README/関連手順/Actions/既存Issue・設計書を確認。
- 変更内容: notesとblocksの構造・非空/一意ID・対応形式を検証。原JSONを保持して保存全体を停止。保存入口で既存データと候補を再検査し、既存の明示初期化を別経路へ分離。復旧UIを再利用し、保護中の編集と全体キー操作を停止。
- 判断変更: 従来は不正ブロックを落としてMarkdown本文へ縮退、不正メモは除外。成功読込後の自動保存により構造を失う経路があるため、全体fail-closedへ変更。実ユーザーデータ損失は未確認。正常version1/旧本文/空blocksを維持、式評価・丸め変更なし。
- 採用理由: 保存は単一キーの一括更新。ノート単位部分編集は安全なマージ契約を要するため今回採用せず全体保護を選択。将来の部分編集は別設計。詳細は[設計・検証](docs/agent/nondestructive-storage.md)。
- 検証結果: cloud Node24.19.0で全400単体、lint（既存warning1）、型、通常/Pages build成功。独立レビューでlocalStorage getterがtry外になる例外漏れを修正し回帰追加、最終阻害指摘なし。既存失敗期待を無根拠に変更せず、旧縮退方針から新保護方針への変更として回帰を追加。
- GUI証跡: SHA `8c3dde7e5d394f15f4eafd8b3b4ef49abb554ecd` の[Actions 39237123675](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39237123675)全工程成功。2026-10-19 19:25:09〜19:36:00 JST、既存6条件（Chromium desktop/390 narrow/390・375 touch、WebKit390・375 touch）、198チェック、browser/runtime/network error 0。未知/混在/重複/不正blocks、再読込、取消、原JSONコピー、修復後正常編集、起動後破損の保存拒否、明示resetを追加。
- [232画像・6trace](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39237123675/artifacts/12180301473)のZIP SHA256 `97e60ff49cf7fc56e235b98565b5d82caf49ed1f10976fdf1d93685a56d1b615`をAPI digestと照合。checkout/配信SHA一致、画像を確認。7日保持。最終文書コミットのCIは[PR #34 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/34/checks)で別途確認する。
- 初回診断: GUI title selectorが「任意」付きlabelに不一致、次に正常fixtureの空日時が既存formatter例外を誘発。selectorとfixtureを修正し期待値を緩和せず全条件再検証。日時意味検証は既存同様対象外の制約として記録。ローカルWebKitはOS共有library不足、正式検証はActionsを使用。コピーは合成clipboard sinkを検査し実OS clipboardは未検証。
- 関連: [Issue #33](https://github.com/tetsujisugimori-coder/calculator-memo/issues/33)。[PR #34](https://github.com/tetsujisugimori-coder/calculator-memo/pull/34) 検証中。
- 未解決/対象外: 多タブ完全な原子的競合解決、未知データの部分編集、iPhone Safari実機/OS入力/長期保存、Issue #19。江戸弁ガイド現行箇所と辞典v19冒頭を参照。初回npm既定cacheは書込不可、workspace cacheを使って成功。


## 2026-10-19 (JST): 登録式の実行・変数入力
- 基点: PR #30マージ済みmain `e5e87046c1c7671636f1a53d00c559cc4a81b4d9`。AGENTS/運用手順/README/LOG/Issueと評価器・変数・ライブラリ・保存方式を確認。
- 変更: 登録式選択→実行画面、構文から変数入力生成、明示選択したノートの有効値を空欄に取込、既存エンジンで確定計算。入力変更で結果を無効化し、定義と実行値・結果を分離。識別表示設定/native入力/i説明を踏襲。
- 保存: version1のoptional formulaExecutionsに未完入力をIDごと保存。再読込時は入力のみ復元、結果は再計算。不正追加データは元raw保持し自動保存停止。定義ID/既存データは不変。
- 判断: 履歴・単独メモはAST内の変数に丸め前数値を束縛した自己完結式と実行時記録を受渡し。通常エンジンでObject.is一致を確認し、展開による既存上限超過は結果を残して受渡だけ停止。表示は各既存formatterを維持するため整数近傍の文字列差はあり得る。代入失敗時の初期値は既存ノートと同じく以前の有効値を使う。詳細は[設計](docs/agent/formula-execution.md)。
- 検証: 全376単体（追加39）、型検査、lint（既存aria-description warning 1）、通常/Pages build成功。追加500式の独立JS比較。独立レビューでも376単体と別の6000式/6000履歴受渡が内部値完全一致、阻害指摘なし。初回CIも同一項目すべて成功。
- GUI: 初回HEAD `b306037bce2e8b7c712be0c0f6b8d41a5214accf`の[run 39200045405](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39200045405)で既存6条件・156検証成功、実行時/通信エラー0。2026-10-19 13:34:35〜13:42:44 JST。[208画像・6trace](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39200045405/artifacts/12163372883)を取得しZIP SHA256/API digestとcheckout/配信SHAを照合。7日保持。画像確認後、200%文字で下部操作をスクロール撮影し実tap受渡を確認する検証を追加。最終コミットも[PR #32 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/32/checks)で別途確認する。
- ローカル補足: 全体GUIは既存識別表示の撮影で10秒timeout、新規部分未到達。期待値/timeoutを緩めず記録。先行ビルドの新規限定診断はChromium desktop/375touchの8検証成功。正式な全6条件・SHA証跡は上記Actionsを使用。
- 独立比較の再現条件: i=1..1000、a=(i-501)/16、b=(i%23)/8、c=i%19+1。a+b*c、(a+b)/c、-a^2+b、sqrt(abs(a))+b/c、a*(1+b)、abs(a-b)^2をJS算術/Mathで直接評価し、生値と履歴転送値をObject.is比較。
- 関連: [Issue #31](https://github.com/tetsujisugimori-coder/calculator-memo/issues/31)。登録式間参照・関連レポート・科学記数法・単位換算は対象外、Issue #19維持。
- 未検証: iPhone Safari実機、OSソフトキーボード/IME/支援技術、長期保存。江戸弁運用ガイド現行箇所・辞典v19冒頭を参照。通常git pushは認証なしで失敗。公式connectorで同一tree SHAを照合して作業branchへ公開した。


## 2026-10-19 (JST): 変数・登録式の識別表示基盤
- 基点: PR #28マージ済みmain `040cd3683cafaa5d0aaa89ff3be421470b1184cc`、AGENTS/関連手順/README/LOG/Actions/Issueを確認。
- 変更内容: 3表示モード、720px以下初期色のみ、手動値は保存固定。変数青/登録式紫/式黄/結果緑と上側の小ラベル、i説明本文を独立ファイル化。
- 第一希望/採用判断: 入力文字への直接装飾よりnative入力の安定性を優先し、別表示の代入先/参照一覧を既存AST構文検査で生成。計算評価器・丸め変更なし。登録式はID付き項目だけを識別し、式内の同名変数を登録式参照と扱わない。登録式実行/関連レポートは後続。
- 保存: 既存version1 settingsへoptional identificationMode。欠落/不正値は幅連動初期値、手動noneを含む有効値は固定。旧数値/メモ/ライブラリ不変。
- 検証結果: 337単体（追加20件）・lint・型検査・通常/Pages build成功。独立レビューのヘルプ中の背面キー操作抑制、代入式全体の入力長検査の2指摘を修正し、追加阻害指摘なし。GUI/CIの最終結果と証跡はPR Checksへ記録する。
- GUI追加: 既存6条件を維持し、3モード/自動初期値の幅跨ぎ/手動固定/保存復元/両テーマ/構文エラー時の識別解除/未知変数/改名削除/nativeカーソル/ヘルプ中キー操作とfocus復帰を検証。色のみは視覚ラベルを隠し支援技術向け文字を残す。
- 関連: [Issue #29](https://github.com/tetsujisugimori-coder/calculator-memo/issues/29)、[PR #30](https://github.com/tetsujisugimori-coder/calculator-memo/pull/30)。
- 未検証: 実機iPhone Safari・実OS IME/キーボード・支援技術の実機操作。cloud skillは提供状態変動のため未参照、repo規則を優先。江戸弁ガイドの最新原文参照は本作業では未確認。


## 2026-10-19 (JST): 登録式ライブラリの基礎
- 前提確認: main `693277454e13202a1aa8d9368e40768036b68a36` はPR #26変数機能まで。利用者が登録式/表示設定もマージ済みとの前提を訂正し、登録ライブラリ基礎を明示承認したため再利用実行は含めない。
- 変更内容: 名前/式の登録・一覧・選択（詳細確認）・編集・確認付き削除/直前undo。未束縛変数は構文から抽出し数値結果を作らない。定義と将来の実行入力を混ぜない。
- 判断: 既存parser/AST許可検証を共有するvalidate-only経路を追加。評価器は不変、1/0等の数値成立は検査しない旨をUI/READMEで明示。代入、任意関数、暗黙乗算を禁止し入力/深度/ノード制限を維持。%既存問題#19は別件。
- 保存: top-level version1のoptional formulaLibrary（内側version1）。旧データ欠落は空、未知version/壊れた定義/選択は元raw保持し自動保存停止。対応versionの追加metadataは保持。旧アプリによる新フィールド喪失は制約として明記。
- 第一希望/採用: 既存変数と共通の構文規則・小さい追加領域を採用。仮の変数値で計算検査する案や、実行/表示設定の先回りは不採用。未確定編集はmodal内に保持するがreload後draft復元は次段階。
- 検証: 317単体・lint・型検査・通常/Pages build成功。基点mainとの2029式比較（旧1000式含む）で値/表示/エラー差分0。独立レビューでも317単体・型検査成功、5760評価の値(Object.is含む)/表示/エラー差分0、阻害指摘なし。フォームlabelを明示関連付けに修正し、下部操作/両theme/文字2倍の追加画像を補強した。
- Actions: [run 39184182970](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39184182970)、初回HEAD `07e8609ff22bbf7f42cac53a1563dac0d660d7b2`で全工程成功。2026-10-19 10:13:00〜10:20:09 JST、Chromium4条件（1365px、非touch390px、touch390/375px）とWebKit touch390/375pxの計6条件126検証、ブラウザエラー0。[124画面・6trace・診断](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39184182970/artifacts/12157458309)を取得、ZIP SHA256をAPI digestと照合し、checkout/配信SHA・branch/runを確認。7日保持。証拠補強/本記録の最終コミットは[PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/28/checks)で別途確認する。
- ローカルGUI: Chromium4条件83検証成功、WebKitはOS依存不足で起動不可。初回375pxの既存メモ開始tap後dialog不在、別診断ではscrollY=0期待に15が残る失敗を観測。traceにsmoothscroll中の不安定/ヘッダー遮蔽があり、同一アプリ再確認/上記Actionsでは成功。期待値やアプリ挙動を変更せず記録する。追加したlibrary限定375px診断で両theme/2倍文字/下部操作の表示は成功（OS文字拡大・実機検証ではない）。通常git push認証なしのため公式connectorで同一treeを照合し作業branchへ公開。
- 関連: [Issue #27](https://github.com/tetsujisugimori-coder/calculator-memo/issues/27)。[PR #28](https://github.com/tetsujisugimori-coder/calculator-memo/pull/28)。
- 未検証/制約: 実機iPhone Safari、OSキーボード、長期保存は未検証。ライブラリ200件・タイトル120文字。江戸弁ガイド現行箇所/辞典v19冒頭参照済み。クラウドengineering skill読取は利用不能で未参照、repo運用規則を確認した。


## 2026-10-19 (JST): ノート単位の明示的な変数モード
- 変更内容: 計算ブロックへ変数定義・参照・再代入を追加。既存AST全検証→一回評価を再利用し、ノートごと空のMapで上から評価。編集・移動・削除・追加は全体再計算。本文/KaTeX/通常電卓/単独メモ/URLへscopeを流さない。
- 従来方針 / 変更理由 / 新方針: x/Xを乗算にする旧式と合法変数名ex2が衝突するため、推測的な式判別を不採用。optional evaluationModeを持つ新ブロックと明示切替のみ変数評価し、欠落した旧ブロックは旧解釈のまま。保存version1は維持、未知modeは実行エラー。旧版アプリで新modeの再編集・再計算は非対応。
- 第一希望 / 採用策: ノート単位scopeと旧データ保全を小さい加算変更で実現。共有scope、依存graph、大規模schema移行は採用しない。失敗再代入は以前の有効値を保持し、以降を継続。設計詳細・次表示設定への引継ぎは [note-variables.md](docs/agent/note-variables.md)。
- 表示判断: 変数/式/結果を淡青/黄/緑と文字ラベルで分離。新modeの非zero整数近傍だけ2*EPSILON*abs(value)以内の丸めノイズを表示で整える。total例は表示6,600、内部6600.000000000001を保持。広い有効桁丸めは大整数を変えるため不採用。旧表示は変更しない。
- 検証結果: cloud Node24.19.0で286単体・lint・型検査成功。通常/Pages build成功。main c02861c4a5e30df2095a0bc4180407050bfe173dとの2029式（旧1000式含む）比較で内部値・表示・エラー文差分0。GUIは既存6条件へ変数・旧mode・保存・順序・scope・両theme/拡大/折返しを追加。下記初回Actionsで成功し、最終commitはPR Checksで別途確認する。
- 独立レビュー: 初稿でmathjsの非十進数tokenが通過する指摘を受け、変数modeで明示拒否と回帰追加。独立286単体成功、旧新8,008式差分0、逐次scope500ケース確認、blocking指摘なし。最終追加は未知mode保存回帰と画像撮影位置の補強のみ。
- Actions確認: [run 39175545041](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39175545041)、対象 `ebacc41324f57299c985d7347bf59ef4bdd542d1`。Node22.13.0で286単体・lint・型・両build・GUI全工程成功。2026-10-19 08:14:12〜08:20:26 JST、Chromium/WebKit既存6条件120検証・エラー0。[106画面・6trace・診断](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39175545041/artifacts/12154676326)のZIP SHA256をAPI digestと照合、provenanceのexpected/配信SHA・branch/runを確認。7日保持。最終追記では長い変数名/結果が画面内へ入る撮影位置を追加し、最終SHAは[PR Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/26/checks)で再確認する。
- local GUI補足: Chromium4条件79検証成功、WebKitはOSライブラリ不足で起動失敗。ActionsをWebKit検証の根拠とする。git CLI認証なしのため公式connectorで同一treeを照合して作業branchを公開した。
- 関連: [Issue #25](https://github.com/tetsujisugimori-coder/calculator-memo/issues/25)、基点mainでPR #24のmergeを確認。[PR #26](https://github.com/tetsujisugimori-coder/calculator-memo/pull/26)。依頼でPR #25と呼んだ機能は実採番ではIssue #25 / PR #26。予定の表示設定は次工程（番号未確定）で今回未実装。
- 未解決事項: Issue #19、変数等と%混在、科学記数法、他アプリへのscope交換は対象外。iPhone Safari実機は未検証。既存chunkサイズ警告は残る。ローカル/tmp容量不足は余裕ある作業領域で依存導入をやり直し解消。江戸弁ガイドは参照済み、辞典の直接参照は256KiB上限で失敗したため2026-10-18更新ローカル写し冒頭を参照（最新同一性は未確認）。


## 2026-10-19 (JST): AST検証と一回評価を分離
- 変更内容: 全ASTの許可検証後、後順の子値Mapを再利用する評価器へ最小変更。数値演算は既存mathjsの固定許可関数を使用し、本番の計測コード・依存追加・UI/保存schema変更はない。
- 従来方針 / 変更理由 / 新方針: 検証済み各ノードのnode.evaluateは子孫も再計算していた。31項加算は991実行、31括弧は528実行を実測。一度評価へ整理し、それぞれ61/32実行へ削減した。構文の全体検証を先に終え、左→右の数値エラー順序を維持する。
- 第一希望 / 採用判断: mathjsの既存数値意味を保った小さい内部整理を第一希望として実現。汎用フレームワーク化、結果キャッシュ、新エンジンは不要と判断し採用しない。制約による暫定仕様は追加しない。
- 検証結果: cloud Node24.19.0で245単体、lint、型検査、通常/Pages build成功。旧1000式を含む2029式比較で内部値(Object.is、-0含む)・表示・エラー文の差分0。長さ2000/深度32/ノード256/指数絶対値10000境界、全構文検証優先、非有限中間値拒否、最終のみ最大安全値を回帰追加。[再現手順と性能実測](docs/agent/ast-evaluation.md)。31項加算の1式中央値0.350→0.148msはこの環境での参考値。
- 独立レビュー: 独立生成11,078式（成功8,559/拒否2,519、seed79037）の旧新差分0、245単体成功、blocking指摘なし。最終SHAのActionsと既存6条件GUIはPR Checksで別途確認予定であり、未実行を成功扱いしない。
- Actions確認: [run 39163728584](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39163728584)、対象 `26053f792e8b992e84b2d0a0eeea6f9b2a7e4151`。Node22.13.0で245単体・lint・型・両build・GUI全工程成功。2026-10-19 05:33:41〜05:38:37 JST、Chromium/WebKit既存6条件102検証・エラー0。[88画面・6trace・診断](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39163728584/artifacts/12150350848)のZIP SHA256をAPI digestと照合、provenanceのhead/expected/配信SHA・branch/runを確認。7日保持。この結果追記コミット自身は[PR #24 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/24/checks)で別途最終確認する。
- local GUI補足: 同一treeのlocal commitでChromium4条件67検証成功、WebKitは既知のOSライブラリ不足で起動失敗。上記ActionsをWebKit検証の証拠とする。通常git push認証が利用できず、公式GitHub connectorで同一treeを検証して作業branchへ公開した。
- 関連: [Issue #23](https://github.com/tetsujisugimori-coder/calculator-memo/issues/23)。[PR #24](https://github.com/tetsujisugimori-coder/calculator-memo/pull/24)。基点main `6f835985e7e53d2f58c89d15bac04352b3bbc5bd` でPR #22のマージを確認。
- 未解決事項: Issue #19、新数学構文と%混在、科学記数法は対象外のまま。実機iPhone Safari、OSキーボード、長期保存は未検証。既存buildのchunkサイズ警告は残存。江戸弁ガイド現行箇所と辞典v19冒頭を参照し、割合ノルマは設けない。


## 2026-10-18 (JST): 基本数学関数を安全な共通評価経路へ追加
- 変更内容: mathjs既存parser/evaluationを維持し、累乗・sqrt/abs・pi/eを明示AST許可。通常電卓へ折畳み式入力欄、^の継続/編集を追加。履歴・単独メモ・計算ブロック・保存・URLは共通評価器を使用し保存形式を変更しない。
- 理由・境界: 将来の関数電卓/数学文書の基礎を小規模独立PRで整える。`2^3^2=512`、`-2^2=-4`、`(-2)^2=4`。結果からの^は負値を括弧化する。数値の表示丸めを計算/保存へ流用しない。
- 従来方針 / 変更理由 / 新方針: 数字・四則・括弧・%の文字検証だけから、新しい名前を安全に扱う必要があるため、限定文字列＋mathjs AST全体検証へ進める。代入/任意関数/変数/非数値を拒否し、正規化前長さ2000/深度32/ノード256/指数絶対値10000、各中間有限実数/最終既存最大安全値に制限。数値だけの旧暗黙乗算は維持、新構文は明示*を要求。過大式・非有限中間値の新拒否をREADMEに明記。
- 第一希望 / 制約 / 採用策: 将来は関数結果・累乗と%も一貫して扱いたいが、旧置換は`sqrt(100)%`を誤算させる。Issue #19と評価器全面改修は今回対象外のため、新構文と%の混在を明示拒否し、既存%変換そのものは変更しない。後続の後置%構文対応で見直す。CE/±の末尾数値契約も維持し、閉括弧/定数への限界を説明。
- 検証結果: cloud Node24.19.0で228単体・lint・型検査・通常/Pages build成功。ローカルChromium4条件67検証成功。ローカルWebKitはOSライブラリ不足で起動失敗し、下記Actionsで代替検証した。新単体は仕様/安全性/資源制限/旧%/編集/内部精度/履歴/両メモ/保存/URLを対象。GUI既存6条件へ新数学シナリオを追加する。
- 関連: [Issue #21](https://github.com/tetsujisugimori-coder/calculator-memo/issues/21)。[PR #22](https://github.com/tetsujisugimori-coder/calculator-memo/pull/22)。基点main `6754813bad54a917bd111e0931de4adce016c54d`でPR #20マージを確認。
- Actions確認: [39133495835](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39133495835)、head `4002c5083085c3773b35e6e7d527772077373e95`、Node22.13.0で228単体・lint・型・両build・GUI全工程成功。2026-10-18 22:54:38〜22:59:31 JST、Playwright1.56.1 / Chromium141.0.7390.37 / WebKit26.0 の既存6条件102検証・エラー0、mobile4条件各228touchを確認。[88画面・6trace・診断](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39133495835/artifacts/12139191810)を取得しZIP SHA256・provenanceのhead/配信SHA/branch/run一致を照合。成果物は7日保持。この結果追記コミット自身のCIは[PR #22 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/22/checks)で別途確認し、前SHAの成功を流用しない。
- 独立レビュー: 実装と最終help文差分にblocking指摘なし。独立228単体、旧main比1000の四則/括弧/%合成式差分0、極端入力と禁止ASTの拒否を再確認。任意のinput maxLength案は貼付け式の黙った切断を避け不採用、共通評価器で全入力を明示拒否する。GUIで発見した旧「累乗・関数未対応」の説明2か所を現仕様へ訂正した。
- 公開方法: 通常git pushは認証が利用できず失敗。同repoの公式GitHubコネクタでmainを親に同一treeをcommitし作業枝を公開、fetch後にローカルtree一致を確認。認証・権限設定は変更しない。
- 未解決事項: Issue #19、実機iPhone Safari/OSキーボード/長期保存、新関数と%混在、関数パレット・三角/対数/階乗・グラフ等。Memo-Nexus側変更なし。依存警告は別件。
- 参照: AGENTS/関連docs/README/LOG/コード/Actions/既存Issueを確認。江戸弁ガイドの現行方針と辞典v19冒頭を参照（辞典全読ではない）。software-engineering skillは親の取得時package unavailable。利用者PCを使用せずcloud/隔離Actionsで検証する。

## 2026-10-18 19:33 (JST): PR20の元文字列オフセットを追加確認（不具合再現なし）
- 基点: PR #20 head `1b40bfea68c4ccab3d5fa3b7dea7de59cea9ebff`、最新main `f6ae38a972575858db7236ad1a9846a61ec16e88`を再確認。cloud既存checkoutの全tree `4cc32e301254ea2a7560eba5e4aceeff12884b40`とremote headのtreeが一致。AGENTS・README・関連docs・workflow・Issue #19・PR #20を読んだ。
- 変更内容/理由: 指定6式について元文字列の負号位置・抽出start/text・±・CEの期待値を固定した回帰を追加。[期待＝実測の全6式表と位置の根拠](docs/agent/calculator-state-audit.md#pr-20-マージ前追加確認-元文字列の位置2026-10-18-jst)を記録。改行例は実改行を使用。元文字列の位置不整合は未変更実装で再現せず、アプリ修正は行わない。正規化後の添字流用やrefactorなし。
- 検証結果: cloud Node24.19.0で132単体（既存126＋追加6）・lint・型・通常/Pages buildがすべて成功。既存chunk-size/proxy/vinext分類警告は残る。独立エージェントがソースと6式の期待値を照合し阻害指摘なし。人間の独立レビュー完了とは扱わない。
- GUI影響判断: アプリ/レイアウト/状態処理は無変更で、新規GUI操作の追加は不要。既存Chromium/WebKit全6条件・78検証を最終remote SHAのActionsで再実行する。現在は新SHAのCI未実行、結果は[PR #20 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/20/checks)および追記コメントで確認する。過去SHAの成功を流用しない。
- 関連/範囲: [PR #20](https://github.com/tetsujisugimori-coder/calculator-memo/pull/20)、[Issue #18](https://github.com/tetsujisugimori-coder/calculator-memo/issues/18)。評価器/%変換、[Issue #19](https://github.com/tetsujisugimori-coder/calculator-memo/issues/19)、PR20既存の状態遷移・小さい結果の十進展開・保存形式・workflow・依存は変更なし。新規PR・main push・マージ・deployなし。既存作業枝へ追記し独立レビュー待ちで停止する。
- 制約: 既存snapshotはGit remote/認証を持たないため、既存公式GitHubコネクタで基点headを親にcommitし同じ枝へ非強制更新する。権限/認証の変更や制限回避なし。実機Safari/OSキーボード/native文字拡大/長期保存と既存依存警告は引き続き未検証・残存。



## 2026-10-18 17:40 (JST): 計算状態の境界を調査し小さい結果の継続・輸入式の訂正を修正
- 基点: PR #17は17:31:52 JSTにマージ済み。最新main `f6ae38a972575858db7236ad1a9846a61ec16e88` と83blobのGit SHAを照合してcloud作業snapshotを作成。AGENTS・README・関連docs・workflow・LOG・Issue/PRを確認。
- 変更内容: 確定結果の継続用文字列を表示丸めなしの十進表記へ展開。URL式の末尾空白/Unicode負号を末尾数値の検出・±/CEにも反映する。PR13のboolean・元式編集・共通入力遷移・メモ無効化は維持。
- 変更理由: `1/10000000=`の後`*2=`は`1e-7*2`が許可文字違反、演算子BS後の±は`1e--7`になる。`12 * - 34 ` / `12 × − 34 `は評価できるのに編集時の数値/符号を誤認した。修正前の指数回帰14件中10件失敗、修正後成功。
- 設計判断: 数値結果の文字列だけを展開する最小変更を採用。表示値を再利用する丸め、評価器へ指数構文を追加する案、全面状態機械化は不要。有限・最大安全値の制約と保存形式を維持。状態表・境界・理由は[調査記録](docs/agent/calculator-state-audit.md)へ記載。
- 検証結果: cloud Node24.19.0で126単体・lint・型・通常/Pages build成功。独立数値探索10,021有限値で変換同値、許容範囲5,454件でmathjs評価同値。−0・正負極小・正負指数・最大安全値・非有限/範囲外の拒否も確認。GUIに小さい正負結果継続、URL訂正、括弧エラー復帰、単純括弧%、履歴/メモpayloadと再読込を追加。最初のローカルGUIは既存ブラウザcache未指定で起動失敗したため成功扱いせず、既存cacheを明示して再実行中。最終remote SHAのGUI/CIはまだ未確認。
- 関連: [Issue #18](https://github.com/tetsujisugimori-coder/calculator-memo/issues/18)。[PR #20](https://github.com/tetsujisugimori-coder/calculator-memo/pull/20)。独立レビューはblocking指摘なし。追加1,080組のUnicode/空白/演算子組合せで数値位置・CE・符号反転を確認。指摘により−MIN_VALUEの永続回帰と%直前空白の検出を補強した。
- 未解決事項: ネスト括弧の%は既存の評価器変換の問題で、計算ブロック・メモ保存にも影響するため[Issue #19](https://github.com/tetsujisugimori-coder/calculator-memo/issues/19)へ別件化。再現/期待/影響と分離理由を記録し、解決済みとは扱わない。実機Safari・OSキーボード/native text zoom・長期保存、依存警告は残る。レイアウト・保存形式・workflow・依存変更なし。
- CI実測: head `9d39a0cd3b18728cbeb36f30a680c16c5ed417be` の[39112512860](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39112512860)は126単体/lint/型/通常・Pages build/全GUI成功。17:44:41〜17:48:19 JST、Chromium141.0.7390.37/WebKit26.0の6条件78検証、mobile各187tap、エラー0。[58画面・6trace・ログ](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39112512860/artifacts/12130169627)のZIP SHA256 `e4eee343626b35c104b6d4262024d0d18e6c59a5d7a684bdc1fcb48a0913da71` と配信SHAを照合（7日保持）。sticky全12測定も28px。ローカルはChromium4条件の暫定snapshot操作を確認したが再buildとの同時進行があり最終SHA証明には使用せず、WebKitはlibgtk等の不足で起動未実施。上記Actionsで全6条件を実証した。
- 証拠の補強: 初回WebKitの追加full-page画像にはスクロール位置によりsticky headerが画像途中へ描画された。UI/CSS変更による退行とは断定せず、追加2場面だけ撮影前に上端へ戻しscrollY0と既存header包含検査を行う。既存sticky stressは変更しない。この記録/撮影補強後の最終SHA全CIは[PR #20 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/20/checks)で再確認する。
- 環境と参照: 工程ガイドは参照済み。江戸弁ガイド/辞典の指定Library参照は可視性エラーで本文未確認、作業継続。既存GitHubコネクタで同repo・基点commitを親にする公開を利用し、認証/権限は変更しない。破壊的操作・main push・マージ・公開deployなし。




## 2026-10-18 16:51 (JST): PR17レビュー判定を訂正し可変ヘッダーとsticky位置を同期
- 訂正する判断: 下の初回記録とPR/Issueで721px・文字200%時の重なりを受入外の残件として扱い、採用を推奨したが、基点比較が不足していた。独立再比較により今回導入した退行と確定し、採用推奨を撤回して修正を継続した。
- 比較根拠: 同じCSS-only stressの721/800px・200%・scrollY250で、基点mainはheader下端76px/電卓上端104px（28px間隔）、初回案はheader下端154px/電卓上端104px（50px被覆）。mainのガイド/ブランド上端欠けは別の既存問題であり、新しい電卓被覆を既存扱いできない。
- 変更内容・判断: headerのborder-box実高をResizeObserverでapp-shellのCSS変数に同期し、電卓sticky topを実高+28pxとする。縮小・幅変更・文字サイズ変更にも追従し、cleanupでobserver解除。mobileのstatic配置、計算/保存stateは変更しない。固定幅条件を増やす案やsticky機能の全面解除より、既存挙動を維持する最小限のUI測定を選んだ。
- 回帰検証: 実アプリの721/800/1365px、文字200%→100%、scrollY250と上端復帰をChromium/WebKitハーネスへ追加。テスト専用workspace高2000pxでsticky親終端を分離し、スクロール後の間隔28px±1を検査して縮小追従も保証する。font/fixture/viewportはfinallyで復帰。721px拡大・復帰画像とstickyGeometryを保存。ネイティブ文字ズーム/実機Safariの検証とは区別する。
- 失敗検出: 新回帰を修正前のPages成果物へ実行すると間隔−64pxで失敗し、退行を実際に検出した。先のCSS-only比較50pxとの差は実アプリの書体/line-height等の条件差であり、期待値を緩めて解消しない。
- 検証結果: 追加修正のcloud91単体・lint・型・通常/Pages build成功。実アプリの独立Chromium確認では721/800px・200%のheader168px/電卓top196px、100%復帰時76px/104px、1365px・200%時108px/136pxと、全て28px間隔を確認。375/390への往復でもmobile static・CSS変数の追従・横overflowなし・JSエラー0。Observerのcleanupと計算state非干渉、回帰の縮小追従検査も独立レビューし阻害指摘なし。追加修正前のCI39108553790成功を今回の成功に流用しない。最終SHAの[PR #17 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/17/checks)を別途確認する。
- 追加修正CI: head `8dbb5c935eecb5d0f0a5fef6bfd2df48bb45bacb` の[39109312309](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39109312309)は91単体・lint・型・両build・GUI全工程成功。Chromium/WebKitの6条件66検証、46画面・6trace、エラー0。WebKitでも721/800px・200%の184px/212px、100%復帰76px/104pxと28px間隔を確認。[成果物](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39109312309/artifacts/12130405002)のSHA256 `fd6c85aa15b6bd3eff15ec3df1dcf9e304337baa68536e1994a30efd090d917d` と配信SHAを照合（7日保持）。この結果記録コミット自身の最終CIはPR Checksで別途確認する。
- 関連: [Issue #16](https://github.com/tetsujisugimori-coder/calculator-memo/issues/16)、[PR #17](https://github.com/tetsujisugimori-coder/calculator-memo/pull/17)。計算ロジック/保存形式/本番workflowは変更なし。実機Safari、OSキーボード、native text zoom、長期保存の限界は残る。マージはしない。

## 2026-10-18 (JST): 狭幅ヘッダーの数式ガイド折返し・上端欠けを修正
- 変更内容: 固定高のヘッダーをmin-height＋内容に応じた高さへ変更し、操作グループを必要時に次行へ回す。ガイド・テーマの縮小を防ぎラベルを一行保持、実selectを含め44pxの操作高を確保する。375px専用の条件は追加しない。計算・保存ロジックと公開workflowは変更しない。
- 変更理由・再現: PR #15は2026-10-18 16:24:27 JSTにマージ済み、main `8ca5c1031f384794c6d7dc4f4f596707e833fa43` を確認。固定64pxとflex縮小が原因。mainのChromium375pxではガイドが2行、320pxではボタン高84.5px・上端−10.75px。PR15最終[CI39104790329](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39104790329)のWebKit375px画像でも縦折返し・上端欠けを再確認した。今回は旧結果を修正後の成功として流用しない。
- 検証結果: cloud Node24.19.0で91単体・lint・型検査・通常/Pagesビルド成功。Chromium375px touchを既存5条件へ追加し、ヘッダーの文字実寸・領域包含・非重複・hit-test、ガイド検索/分類/スクロール/閉じる、テーマtap/切替/再読込を回帰化。既存計算・編集・履歴・両メモ検証を保持。ローカルChromium4条件は成功。WebKitはlibgtk-4等のOS依存不足で起動できずGUI未実施、公式--with-depsを利用するActionsで確認した。ローカルのGUIは作業snapshotに対する検証であり、remote SHAの検証と区別する。
- 独立レビュー: ソースとハーネスを別担当が照合。テーマlabelだけでなく実selectの44px高、ヘッダー兄弟非重複を補強。通常320/375/390/721/1365pxと文字拡大150/200%の独立CSS-only補助probeではmobile375/390の横overflowなし。受入範囲の阻害指摘なし。初回CI成果物の12画像（Chromium/WebKit375/390のヘッダー・ガイド、desktop、履歴、両メモ）と全headerGeometryを独立再確認し、欠け・重なり・回帰の阻害指摘なし。最終文書SHAのCIは別途確認する。
- 関連 Issue・PR: [Issue #16](https://github.com/tetsujisugimori-coder/calculator-memo/issues/16)。[PR #17](https://github.com/tetsujisugimori-coder/calculator-memo/pull/17)。
- Actions・画像: head `2a036527544d2574cffa1819c925f102126bd7bd` の[CI39108159477](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39108159477)で91単体/lint/型/通常・Pages build/全GUI成功。2026-10-18 16:35:33〜16:37:26 JST、Chromium141.0.7390.37/WebKit26.0、6条件・64検証記録・ブラウザエラー0、mobile4条件各132tapのtouchstart実配信を確認。[42枚の画面・6trace・全ログ](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39108159477/artifacts/12129093330)をダウンロードしSHA256と配信headを照合。375/390pxはheader高113pxに自然伸長し、ガイド一行・上端欠けなし、desktopは76px/3カラムを維持。証拠は7日保持。この記録とREADME補足後の最終SHAは[PR #17 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/17/checks)で別途再確認し、初回成功と混同しない。
- 未解決事項: 実機iPhone Safari、ソフトキーボード、Safari UI、safe-area、回転、長期保存は未検証。独立CSS stressで721px・文字200%時の既存desktop電卓sticky top104pxと増高headerの重なりを確認（通常375/390pxの今回受入とは別、ブラウザの実文字ズーム試験ではない）。既存指数表記チェーン制約・依存警告も対象外。
- 環境・参照: AGENTS/関連docs/README/LOG/workflow/Issue/PRを確認。新しいcloud作業snapshotを全83blobのGit SHA照合で復元した。通常git fetchは権限審査タイムアウトのため成功扱いせず、既存のGitHubコネクタで同repoの読取・基点commitを親にする公開を利用する。認証・権限を変更しない。江戸弁ガイド/辞典本文は今回未参照、作業継続。大規模変更・破壊的操作なし。マージは利用者が判断する。

## 2026-10-18 (JST): モバイル WebKit・タッチ回帰検証を追加
- 変更内容: 既存GUIハーネスをChromium desktop 1365px / narrow 390px / mobile 390pxとWebKit mobile 390/375pxへ拡張。mobileはisMobile/hasTouchを有効化し、ボタン・タブをtap、touchstart実配信と横はみ出しを検査。各scenarioのエンジン・実行条件・時刻・画面・traceを区別して記録する。
- 変更理由: 従来390px検証はマウスclickのChromiumであり、WebKitとtouchを確認できていなかった。基点main `0fe78372917793ffccc755f4ac998e7ce4d62260` はPR #13の05:56:48 UTCマージをAPIで確認した。
- 従来の方針 / 新しい方針: Chromium両幅の回帰を共通期待値のまま維持し、従来狭幅のマウス条件も保持した上でmobile/touchとWebKitを必須追加。check名は既存の必須チェック参照を壊さないため保持。public Pagesのworkflow、アプリ、保存形式、依存lockは変更しない。
- 第一希望 / 制約と採用策: iPhone Safari実機での確認が最終的な補完目標。今回は実端末操作環境がなく、再現可能なLinux Actions上のWebKit mobile/touchを採用する。これは実機検証の代替完了ではなく追加証拠である。
- 検証結果: cloud Node 24.19.0で91単体テスト・lint・型検査・通常/Pagesビルド成功。GUIの正確なSHAとActions結果は下記に記録する。ローカルWebKitは必要OSライブラリ不足を検出し、正規の--with-depsが利用できるActionsを最終検証環境とする。独立レビューで既存狭幅条件保持・失敗scenario状態・モーダル内部はみ出し検査を補強した。最初のローカルnpm ciは既定cache `既定npmキャッシュ領域` が利用できず失敗し、作業可能な一時cacheへ切替えた。セキュリティ制限の解除はしていない。
- 関連 Issue・PR: [Issue #14](https://github.com/tetsujisugimori-coder/calculator-memo/issues/14)。[PR #15](https://github.com/tetsujisugimori-coder/calculator-memo/pull/15)。
- 初回CIの失敗と訂正: [39104018483](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39104018483)、head `d48a8b45fb0bc905e480904c963b1401f498fa7b` は単体・lint・型・両build・ブラウザインストール・Chromium3条件が成功。WebKit26のmaxTouchPoints=0（coarsePointer=true）をテストが誤って未対応と扱い、アプリ操作前に失敗した。pinned PlaywrightはhasTouchをWebKit touch emulationへ渡していることを確認。maxTouchPointsの値はそのまま記録し、各tapのtouchstart実配信を必須にする検証へ訂正する。アプリの計算・保存期待値は変更しない。再検証は下記のCIで成功した。
- Actions再検証: [39104300480](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39104300480)、head `79ea3ade4623effabf2d91722f11c3d688c9d1fe`、Node22.13.0 / Playwright1.56.1で91単体テスト・lint・型検査・通常/Pagesビルド・GUI全工程成功。2026-10-18 15:32:40〜15:34:00 JSTにChromium141.0.7390.37とWebKit26.0の5条件、48検証記録、エラー0を確認。3つのmobile条件で各126回のtapとtouchstart配信を確認し、配信SHAも一致。[25枚の画面・5本のtrace・ログ](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39104300480/artifacts/12127866708)は7日保持。成果物をダウンロードしSHA256とprovenanceを照合した。この記録追記後の最終SHAは[PR #15 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/15/checks)で別途再検証する。
- 未解決事項: iPhone Safari実機、ソフトキーボード、Safari UI、セーフエリア、画面回転、長期保存/プライベートモード。既存の指数表記チェーン制約と依存警告は対象外。

## 2026-10-18 (JST): 計算確定後の編集・エラー復帰を統一
- 変更内容: BS/CE/±とキーボード編集を共通の入力遷移へ接続し、編集後のafterEquals・エラー・旧結果を無効化する。両メモ入口は再計算まで無効。保存形式・評価エンジン・Memo-Nexus連携は変更しない。
- 変更理由: main `53a36d5beda76ad04395091a93c1e982c69dcdf9`（PR #11反映済み）では編集後にafterEqualsが残り、数字再入力や表示と内部状態、メモ作成可否が食い違う。
- 仕様と判断: 従来の元式編集を維持する。12+3=15→BS/CE→4→=16、±→=9。未編集なら+2=17。数字/小数点/左括弧は新規式、再＝は同式評価。エラー後の数字等は新規開始、BS/CE/±/演算子は失敗式を訂正する。
- 設計比較: 第一希望は既存の操作意味を保つ最小修正。boolと既存errorを維持し、純粋な遷移関数で共通化した。全面的な状態機械化は変更範囲が大きく不要、確定数値自体の編集は元式編集の意味を変えるため採用しない。状態種類が増えたとき再検討する。
- 検証結果: 再開後のcloud Node 24.19.0で91単体テスト、lint、型検査、通常/Pagesビルド成功。初回[CI 39098914729](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39098914729)はhead `7cec8cd982419074da98712f215d65a1642b141d`で全工程成功。2026-10-18 13:59:29〜13:59:46 JST、Playwright 1.56.1 / Chromium 141.0.7390.37で1365/390pxの18検証記録・エラー0、配信SHA一致を確認。[スクリーンショット・trace・診断](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39098914729/artifacts/12126250194)は7日保持。この記録追記後の最終SHA CIは[PR #13 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/13/checks)で別途確認する。単体は正常/境界/異常遷移、GUI追加は両幅の編集・履歴不変・再計算メモpayload・再入力・エラー復帰を対象とする。独立レビューでGUIセレクタ2種類を実UIに合わせて訂正し、blocking指摘なし。
- 関連 Issue・PR: [Issue #12](https://github.com/tetsujisugimori-coder/calculator-memo/issues/12)、[PR #13](https://github.com/tetsujisugimori-coder/calculator-memo/pull/13)。[Issue #10](https://github.com/tetsujisugimori-coder/calculator-memo/issues/10)はPR #11マージ後の受入確認コメントを追記、closed維持。
- 未解決事項: iPhone Safari実機は未検証。指数表記結果の既存チェーン制約、既存依存警告、保護設定、負の対照CI実験は対象外。対話的Cloud Browserの接続成功とは扱わない。
- 再開時の事実: 前回未公開のローカル作業場所が残っていなかったため、同じmainから仕様に沿って再構築・再検証した。GitHubに同目的PR/branchがないことを確認。

## 2026-10-18 (JST): 末尾数値の符号反転・CE・入力中表示を修正
- 変更内容: 二項減算と単項符号を識別する共通の末尾数値抽出を導入し、±・CE・入力中 LCD に適用した。小数点末尾、％、括弧内数値、URL の空白付き単項負数も扱う。評価エンジン・保存形式・レイアウトは変更しない。
- 変更理由: main `d453a9d4eb3b6f12897b3d83e6cdd5724dbba67f` の既存51テストは成功したが、追加回帰例のうち8件が失敗した。`12-34` の±が `1234`、CE が `12` となる数値結合を防ぐため。
- 比較と判断: 四則演算・履歴・メモは既存テストを保持。入力後状態の問題や小画面の全面変更より、再現済みで小さな共通処理に限定できる末尾数値編集を優先した。従来の正規表現は減算記号を符号として扱っていたが、新処理は直前文脈で二項演算子を保持する。
- 検証結果: cloud Node 24.19.0 のローカルで69単体テスト、lint、型検査が成功。通常/Pagesビルドも成功。初回 [CI 39094065581](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39094065581) は `ef8a7047da9dae592fb70783f8f1611f75367fef` で全工程成功。Chromium 141.0.7390.37 / Playwright 1.56.1 の1365/390pxで14検証記録・エラー0、両幅のスクリーンショットとtraceを取得し、配信成果物のSHAも一致した（2026-10-18 12:34:56〜12:35:06 JST）。成果物はCI内で7日保持。この結果追記コミットのCIは [PR #11 Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/11/checks) で別途確認する。GUI に編集/再入力/小数点/キーボード/連続計算/URL受信/履歴の検証を追加した。
- 関連 Issue・PR: [Issue #10](https://github.com/tetsujisugimori-coder/calculator-memo/issues/10)。[PR #11](https://github.com/tetsujisugimori-coder/calculator-memo/pull/11)。
- 未解決事項: 計算確定後のBS/CE/±で afterEquals が残る別問題は今回変更しない。iPhone Safari 実機操作は未実施。既存の依存警告や保護設定、負の対照CI実験も対象外。
- 第一希望と検証環境: 修正ブランチの実ブラウザ検証を行う。既存の隔離 Actions + Chromium を採用し、対話的Cloud Browserのlocalhost到達やiPhone実機を検証したとは扱わない。

## 2026-10-18 (JST): エージェント開発運用と LOG.md 管理規則を導入
- 変更内容: root `AGENTS.md` を作成し、各 PR のログ更新、記録項目、判断変更と暫定策の区別、最新順、履歴保持、参照リンク、PR 前の更新要否確認、行動規則との役割分離を定義した。GitHub 開発運用と検証方針を docs/agent に作成し、Issue・PR・コメント・レビュー・CI・承認境界・人間のマージ後の整理を明文化した。README と GUI 検証手順から接続した。既存 `Log.md` は `LOG.md` に統一し、旧本文を末尾にそのまま保持した。
- 変更理由: 開発履歴・重要な設計判断を継続して追跡できるようにするための依頼に基づく。履歴と現在有効な規則の混同、および大小文字違いの二重管理を防ぐ。
- 検証結果: 作成前に main `bfd0665d4cde2dd5228a9e8f5f8bea734ac2f49d` と open PR 0 件、既存の文書を確認した。旧本文 20,645 bytes の完全保持と、新規文書リンクの解決を確認した。独立レビューで 8 要件・関連運用規則の整合性を確認し、blocking 指摘はなかった。[初回 CI](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/39092388598) は対象 SHA `d794f32992207588a0b72faa3fe269fbfd7dd329` で成功（単体テスト・lint・型検査・通常/Pages ビルド・1365/390px Chromium GUI）。この結果追記後の最終 SHA の CI は [PR #9 の Checks](https://github.com/tetsujisugimori-coder/calculator-memo/pull/9/checks) で別途確認・報告する。ローカルでアプリテストを再実行したとは扱わない。
- 関連 Issue・PR: [Issue #8](https://github.com/tetsujisugimori-coder/calculator-memo/issues/8)。今回の [PR #9](https://github.com/tetsujisugimori-coder/calculator-memo/pull/9)。基点は [PR #7](https://github.com/tetsujisugimori-coder/calculator-memo/pull/7) のマージコミットであり、その過去の検証結果を今回の検証結果として流用しない。
- 未解決事項: 結果追記コミットの CI 結果は、追記時点では未確認であり PR の Checks と最終報告で確認する。旧記録の全主張・日時を再検証したわけではなく、過去の記載として保持する。main へのマージは人間が判断する。
- 従来の方針: 既存 `Log.md` に日付・目的・変更内容・検証・関連コミットを追記する説明があった。root `AGENTS.md` は存在しなかった。
- 変更理由と新しい方針: 上記依頼に従い、証跡は `LOG.md`、行動規則は `AGENTS.md` 等に分離し、以後の記録を最新順に管理する。
- 第一希望: 日付と判断根拠を確認できる履歴を最新順に追えること。
- 制約と採用策: 既存本文には日時不明の初期記録や当時の状態説明が混在するため、推測で日付付与・再配列を行わず旧本文を一括保持する。これは移行時の保全策であり、新規記録を末尾追記する方針ではない。過去の日時・根拠が確認できた場合は出典を付けて新たな記録で補足する。

## 移行前の記録（2026-10-18 に Log.md から内容を保持）
以下は基点コミットの `Log.md` 全文です。内容・並び順を保存しており、新たな検証済み事実や現行規則として再認定していません。移行元: [Log.md at bfd0665](https://github.com/tetsujisugimori-coder/calculator-memo/blob/bfd0665d4cde2dd5228a9e8f5f8bea734ac2f49d/Log.md)。

# Calculation Memo 開発ログ

このファイルは、Calculation Memoで実施した実装、修正、検証、運用上の判断を記録するためのログです。
新しい変更を行った際は、日付、目的、変更内容、検証結果、関連コミットを追記します。

## 現在の状態

- 本番ブランチ: `main`
- GitHub Pages: https://tetsujisugimori-coder.github.io/calculator-memo/
- 公開方式: GitHub ActionsによるVite静的ビルドのデプロイ
- 自動デプロイ条件: `main`へのpush
- 手動デプロイ: `workflow_dispatch`で実行可能
- データ保存先: ブラウザの`localStorage`
- アプリ構成: 通常電卓、計算履歴、計算メモの3カラム

## 初期実装

### 主な機能

- リアル路線の卓上電卓UIを実装した。
- 計算履歴、電卓本体、計算メモの3カラムレイアウトを実装した。
- 四則演算、括弧、小数、符号反転、パーセント計算に対応した。
- キーボード入力と電卓キー操作に対応した。
- 計算式と結果を確認しながら計算できる液晶表示を実装した。
- 計算結果を履歴へ保存し、電卓への復元、コピー、削除、メモ作成を可能にした。
- タイトル、単位、タグ、前提、関連メモ名を持つ計算メモを実装した。
- KaTeXによる数式表示と数式ガイドを実装した。
- ライト、ダーク、自動のテーマ切り替えを実装した。
- ブラウザの`localStorage`へ履歴、メモ、テーマを保存するようにした。
- PC、狭いPC、スマートフォン向けのレスポンシブ表示を実装した。

### 関連コミット

- `6f69b64` — `Build Calculation Memo web app`

## 依存関係の保守

- `mathjs`のセキュリティ対応を反映した。
- `package.json`と`package-lock.json`の整合性を維持した。

### 関連コミット

- `890f0e9` — `Update mathjs security fix`

## 2026-07-23: 初回レビューで見つかった不具合を修正

### モーダルのEscキー競合

- 計算メモ編集画面の上に数式ガイドを開いた状態でEscを押すと、複数のモーダルが同時に閉じる問題を修正した。
- 最前面のモーダルだけがキーボード入力を処理するよう整理した。
- 背景側の計算メモ編集内容が失われないようにした。
- モーダルごとに一意のタイトルIDを割り当て、`aria-labelledby`との対応を維持した。
- モーダルを閉じた後のフォーカス復帰を整備した。

### 保存データ破損時の保護

- `localStorage`の読み込み結果を、正常、データなし、読み込み失敗に区別した。
- JSON破損と未対応データバージョンを内部で区別した。
- データなしの場合だけ空の初期状態で開始するようにした。
- 読み込み失敗時は自動保存を停止し、壊れたデータを空データで上書きしないようにした。
- 利用者へ読み込み失敗を通知するリカバリーバナーを追加した。
- 元データをコピーして退避できるようにした。
- 明示的な確認後にだけ初期化できるようにした。

### パーセント計算の仕様確定

`%`は、直前の数値を100で割る単項演算として扱う仕様に統一した。

| 式 | 結果 |
| --- | ---: |
| `200 + 10%` | `200.1` |
| `200 - 10%` | `199.9` |
| `200 * 10%` | `20` |
| `200 / 10%` | `2000` |
| `10%` | `0.1` |

表示、計算結果、履歴、コピー結果で同じ解釈を使用する。
実機電卓の「200に10%を加えて220」のような相対パーセント計算は採用していない。

### UIとアクセシビリティ

- 計算履歴パネルと計算メモパネルだけに、日本語UI向けゴシック体のフォントスタックを適用した。
- 電卓本体、液晶、キー、ヘッダー、KaTeX数式の書体は変更していない。
- モバイルタブへ`role="tab"`、`aria-selected`、`aria-controls`を設定した。
- 対応するパネルへタブパネル用のroleとIDを設定した。
- ライトモードとダークモードの既存デザインを維持した。
- 3カラム構成とリアル路線の電卓デザインを維持した。

### README

- スターターテンプレートの説明を、Calculation Memo固有の内容へ更新した。
- 通常電卓、計算履歴、計算メモ、KaTeX表示を説明した。
- `%`の仕様と計算例を記載した。
- `localStorage`の利用と、ブラウザデータ削除時の注意を記載した。
- 開発、テスト、lint、ビルドの実行方法を記載した。
- 関数電卓やデータの書き出し・復元は、実装済み機能ではなく今後の候補として分離した。

### 関連コミット

- `56e05ac` — `Fix modal stacking and protect saved data`

## 2026-07-23: GitHub Pages向けの静的ビルドを追加

### 原因

GitHub Pagesがブランチ直下を公開する旧方式になっており、アプリではなくREADMEを基にしたページが表示されていた。
既存の`vinext build`はCloudflare Worker向けの出力であり、GitHub Pagesが必要とする静的な`index.html`を生成しない構成だった。

### 実施内容

- GitHub Pages専用のVite設定`vite.pages.config.ts`を追加した。
- GitHub Pagesのリポジトリ配下でアセットを解決するため、`base`を`/calculator-memo/`に設定した。
- `github-pages/index.html`と`github-pages/main.tsx`を静的SPAのエントリとして追加した。
- 既存の`CalculatorApp`、KaTeX CSS、アプリ共通CSSをPages版でも再利用した。
- Pages版でNext.jsのフォント変数が未定義にならないよう、ローカルフォントのフォールバックを追加した。
- Pages用ビルドコマンド`npm run build:pages`を追加した。
- Pages用出力先を`dist-pages`とし、Gitおよびlintの対象外にした。
- GitHub公式のPages Actionsを利用するデプロイワークフローを追加した。
- `npm ci`で依存関係を導入し、`dist-pages`をartifactとしてデプロイする構成にした。
- Pagesのbuildジョブとdeployジョブを分離し、必要最小限の権限を設定した。
- 同時デプロイの競合を防ぐ`concurrency`設定を追加した。

### 関連コミット

- `7992e77` — `feat: deploy calculator app to GitHub Pages`

### 検証

- `npm run build:pages`: 成功
- `dist-pages/index.html`: 生成確認
- HTML、CSS、JavaScript、KaTeXフォントの参照先が`/calculator-memo/`配下になることを確認
- ビルド成果物内の参照アセット62件について、欠落がないことを確認
- 既存の`npm run build`: 成功
- ローカルブラウザでCalculator Memoが表示されることを確認
- `200 + 10% = 200.1`の計算と履歴追加を確認
- 計算メモ編集画面の表示を確認

## 2026-07-23: GitHub Pagesのデプロイ運用を整備

### 実施内容

- GitHub Pagesの自動デプロイ対象を`main`へのpushだけに限定した。
- GitHub Actions画面からの手動実行用に`workflow_dispatch`を維持した。
- 作業ブランチへのpushやPull Requestの作成・更新だけでは、本番サイトが更新されない構成にした。
- 最初のリモート`main`を、既存履歴の`890f0e9`からforce pushなしで作成した。
- GitHub Pages対応をPull Request経由で`main`へマージした。
- ローカル`main`を`origin/main`へfast-forwardで更新した。

### 関連コミット

- `f356eda` — `ci: deploy GitHub Pages from main only`
- `dfc1d26` — Pull Request #2のマージコミット

### 運用確認

- `main`へのpushを契機に`Deploy GitHub Pages`が起動することを確認した。
- GitHub PagesでCalculator Memo本体が表示されることを確認した。
- 公開画面で電卓、計算履歴、計算メモ、テーマ選択が表示されることを確認した。
- 公開画面のブラウザコンソールに警告・エラーがないことを確認した。

## 2026-07-23: GitHub ActionsをNode.js 24対応版へ更新

### 実施内容

- `actions/configure-pages`を`v5`から`v6`へ更新した。
- `actions/upload-pages-artifact`を`v4`から`v5`へ更新した。
- `actions/deploy-pages`を`v4`から`v5`へ更新した。
- GitHub公式の安定版を使用し、JavaScript Actionの実行ランタイムをNode.js 24対応へ移行した。
- 警告を隠すための`FORCE_JAVASCRIPT_ACTIONS_TO_NODE24`は追加していない。
- アプリ本体、ビルド設定、`main`限定のデプロイ条件、Pages環境設定は変更していない。

### マージとローカル更新

- Pull Request #3を`main`へマージした。
- マージコミットは`defaab544f8f48efec0584a92269bd97b442f748`。
- ローカル`main`を`dfc1d26fb8ee28c5b99927a9e93acba79610908c`からマージコミットへfast-forwardで更新した。
- 更新後の`HEAD`、ローカル`main`、`origin/main`が同じマージコミットを指すことを確認した。
- マージされた差分が`.github/workflows/deploy-pages.yml`と`Log.md`だけであり、アプリ本体やビルド設定などに想定外の変更がないことを確認した。

### GitHub Actionsと公開確認

- `main`へのpushを契機に`Deploy GitHub Pages`が実行された。
- 対象コミットが`defaab544f8f48efec0584a92269bd97b442f748`であることを確認した。
- buildジョブ、deployジョブ、ワークフロー全体、Pages deploymentはいずれも成功した。
- 実行ログで`actions/configure-pages@v6`、`actions/upload-pages-artifact@v5`、`actions/deploy-pages@v5`が使用されたことを確認した。
- 以前表示されていたNode.js 20廃止警告が解消されたことを確認した。
- 公開URLでCalculator Memoが正常に読み込まれることを確認した。
- 電卓、計算履歴、計算メモ、テーマ選択、3カラムレイアウトが表示され、明らかな崩れや横方向のオーバーフローがないことを確認した。
- JavaScriptとCSSが`/calculator-memo/assets/`配下から読み込まれ、ブラウザコンソールに警告やエラーがないことを確認した。

### 残存する警告

Node.js 20廃止警告とジョブエラーは解消したが、Actionsログには次の非致命的な警告が残っている。

- `@esbuild-kit/esm-loader`と`@esbuild-kit/core-utils`のdeprecated警告
- Viteが出力するJavaScriptチャンクサイズ警告
- `actions/deploy-pages@v5`の実行時に出力されるNode.jsの`punycode`モジュール非推奨警告

これらは今回のbuild、deploy、公開画面の動作を失敗させていない。依存関係や公式Action側の更新状況を確認しながら、必要に応じて別の保守作業として対応する。

### 関連情報

- `7b502f5` — `ci: update GitHub Pages actions to Node.js 24`
- `defaab5` — Pull Request #3のマージコミット
- Pull Request #3: https://github.com/tetsujisugimori-coder/calculator-memo/pull/3
- Actions実行: https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/29969668264
- 公開URL: https://tetsujisugimori-coder.github.io/calculator-memo/

## テストと検証の記録

現在の自動テストは次の3ファイルで構成されている。

- `tests/calculator.test.ts`
- `tests/format-copy.test.ts`
- `tests/storage.test.ts`

直近の検証結果:

- Vitest: 3ファイル、33テスト成功
- ESLint: 成功
- TypeScript型チェック: 成功
- vinextビルド: 成功
- GitHub Pages用Viteビルド: 成功
- GitHub Pages公開画面: 表示確認済み

## 保留中・今後の候補

### 機能候補

- 関数電卓
- 計算履歴、計算メモのドロワー化を含む将来レイアウト
- JSONなどによるデータの書き出し・復元
- iCloudやOneDriveなどとの同期

これらは現時点では確定機能ではない。

### 技術上の注意

- Pages用JavaScriptには500KBを超えるチャンク警告がある。現在は動作上の問題になっていないため、公開対応と分離して検討する。
- `localStorage`を削除すると、保存した履歴やメモが失われる可能性がある。
- GitHub Pagesの本番デプロイは`main`へのpushでのみ自動実行する。

## 今後の追記形式

```md
## YYYY-MM-DD: 変更の概要

### 目的

- 変更が必要になった理由

### 実施内容

- 変更した内容

### 検証

- 実行したコマンドと結果

### 関連情報

- コミットID、Pull Request、Issue、公開URLなど

### 残件

- 未完了または次回検討する内容
```

## 2026-07-23: プレーン計算メモへ数式・計算ブロックを追加

### 目的

- 通常の文章、表示専用数式、評価可能な計算式を1つの計算メモ内で混在できるようにする。
- 複数の式や途中計算を、順序を保ったまま編集・保存・再表示できるようにする。
- PR #4で追加したMarkdown／KaTeX本文と既存保存データの互換性を維持する。

### 実施内容

- プレーン計算メモへ、文章、数式、計算の3種類の本文ブロックを追加した。
- 文章ブロックはMarkdown入力とプレビューを使用する。
- 数式ブロックは既存KaTeXレンダラーを再利用し、計算結果を生成しない表示専用ブロックとした。
- 計算ブロックは通常電卓と同じ計算エンジンを使用し、入力時に式、表示式、結果、エラーをブロック単位で更新する。
- 不正な計算式を含むブロックも保存可能とし、他の正常な文章・数式・計算ブロックへ影響しない構造にした。
- 各ブロックの追加、編集、削除、上移動、下移動に対応した。
- ブロックの種類、内容、順序、計算結果、エラーを`blocks`配列へ保存するようにした。
- Markdown互換の`content`を引き続き保存し、ブロック導入前のプレーン計算メモは既存本文を1つの文章ブロックとして編集できるようにした。
- 読み込んだ`blocks`が部分的に壊れている場合は採用せず、既存`content`へフォールバックするようにした。
- 数式ガイドへ「数式ブロック」と「計算ブロック」を追加し、入力例、実表示、用途、利用可能な演算、非対応記法を記載した。
- PCとモバイル向けにブロック編集、操作ボタン、ガイド例のレスポンシブ表示を追加した。

### 検証

- `npm test`: 4ファイル、43テスト成功
- `npm run lint`: 成功
- `npx tsc --noEmit`: 成功
- `npm run build`: 成功
- `npm run build:pages`: 成功（既存のJavaScriptチャンクサイズ警告のみ）
- 文章1件、数式2件、計算2件を1つのメモへ追加し、削除と上下移動を確認した。
- `200*(5%+5%) = 20`と不正式`2+`を同時に保存し、正常結果と局所エラーが互いに影響しないことを確認した。
- 保存後の再読み込みで、数式ブロック2件、計算ブロック2件、順序、結果、エラーが復元されることを確認した。
- 旧形式のMarkdown本文を文章ブロックへ変換するテストと、不正な任意ブロック配列から既存本文へフォールバックするテストを追加した。
- 390px幅でモーダルの横あふれがなく、追加ボタン44px、並べ替え・削除ボタン40pxの高さを確認した。
- 数式ガイドの両ブロック例がPCと390px幅で表示されることを確認した。
- ブラウザのエラーオーバーレイとコンソールエラーがないことを確認した。

### 関連情報

- Pull Request #4: https://github.com/tetsujisugimori-coder/calculator-memo/pull/4
- 本変更はPR #4の既存作業ブランチへ追加コミットとして反映する。

### 残件

- ドラッグ＆ドロップによる並べ替えは未実装。現在はキーボード操作可能な上移動・下移動ボタンを使用する。
- Memo Nexusとの直接連携、共通パッケージ化、表・画像・Mermaid対応は別作業とする。

## 2026-07-23: 計算メモ種別の表示名と新規作成動線を整理

### 目的

- 複数ブロック型を正式な「計算メモ」とし、「計算メモ」を選ぶと複数の計算式を追加できる状態にする。
- 従来の単一式型は、1つの電卓結果を保存する機能だと分かる「単独計算メモ」へ表示名を変更する。
- データ移行を行わず、既存のtype値と保存データを維持する。

### 新旧メモ種別の対応

| 保存上のtype | 以前の表示名 | 新しい表示名 | 用途 |
| --- | --- | --- | --- |
| `plain-calculation` | プレーン計算メモ | 計算メモ | 文章・数式・計算ブロックを複数保持 |
| `calculation` | 計算メモ | 単独計算メモ | 電卓の1つの式と結果を保持 |

### 実施内容

- メモ種別の表示名を共通定義へ集約した。
- 新規作成メニューの先頭へ「計算メモ」を配置し、計算結果の有無にかかわらずブロックエディタを開けるようにした。
- 「単独計算メモ」は電卓で結果を確定した場合だけ作成可能とした。
- 電卓内の作成ボタンと計算履歴のメモ作成ボタンを「単独計算メモ」へ変更した。
- 編集モーダル、メモ一覧の種別バッジ、詳細表示の種別バッジ、保存・更新通知を新しい名称へ統一した。
- 空状態で、計算メモは複数ブロック型、単独計算メモは電卓結果用であることを説明した。
- 数式ガイドで、数式ブロックと計算ブロックが「計算メモ」で使用できることを明記した。
- READMEの機能説明と保存typeの対応関係を更新した。

### 互換性

- `type: "plain-calculation"`と`type: "calculation"`は変更していない。
- トップレベルの保存データバージョン`1`、既存フィールド、ブロック構造も変更していない。
- 今回の変更に伴うデータ移行は行わない。

### 検証

- `npm run lint`: 成功
- `npx tsc --noEmit`: 成功
- `npm test`: 5ファイル、45テスト成功
- `npm run build`: 成功（既存のチャンクサイズ警告のみ）
- `npm run build:pages`: 成功（既存のチャンクサイズ警告のみ）
- 新規作成メニューの「計算メモ」からブロックエディタが開くことを確認した。
- 文章1件、数式1件、計算2件を混在させ、`2+3 = 5`と`10*4 = 40`を保存できることを確認した。
- 再読み込み後も両メモ種別、ブロックの種類・順序・内容・計算結果が復元されることを確認した。
- 従来型の`8*7 = 56`を「単独計算メモ」として作成し、編集・保存・再読み込みできることを確認した。
- カード、詳細、編集モーダル、通知、空状態、数式ガイドの表示名が一致することを確認した。
- ブラウザのエラーオーバーレイとコンソールエラーがないことを確認した。

### 関連情報

- Pull Request #4: https://github.com/tetsujisugimori-coder/calculator-memo/pull/4

## 2026-07-25: Memo Nexusからの計算式受け取り

- URLの`expr`クエリパラメータを`URLSearchParams`で読み取り、初回表示時に既存の計算式stateへ設定する一方向連携を追加した。
- 受け取った式は自動計算せず、結果と履歴も作らない。日本語や未対応記号を含む値も文字列として表示し、既存の計算操作時に従来のエラー処理へ渡す。
- 極端に長い値は2,000文字へ制限し、URL読取処理を`lib/url-expression.ts`へ分離した。
- `npm test`は既存回帰を含む全51件、`npm run lint`、`npx tsc --noEmit`、`npm run build:pages`、`git diff --check`が成功した。Pagesビルドには既存のチャンクサイズ警告だけが出た。
- ブラウザで`expr=2 * (5 + 3)`が入力中の式として表示され、起動直後は結果`0`のまま履歴を追加せず、「=」を押すと既存仕様どおり`16`になること、ダークテーマでの表示、コンソールerror 0件を確認した。接続ブラウザの幅変更が反映されず実画面での3幅比較は未実施。
- 実装時の独立レビューで旧変数の消費側/生成元モード不整合を指摘され、両方note-variables必須の判定と負例回帰で解消。分析例外時も既存比較を保持し、不完全Markdownは停止する回帰を追加。未知付随情報は全体警告と件数を区別した。独立再確認71件（モデル39/Markdown6/UI26）とCI契約28件成功、未解消阻害なし。
- 全体単体1043件/45ファイル、lint（既存aria-description警告1、error0）、型検査成功。通常/Pagesビルドは初期実装で成功し、最終修正は正式CIでも確認する。GUIは実行中。実生成例 docs/examples/saved-record-impact.md はID参照A100→120/B150→170/C300→340を入力して生成し、手書きの推定履歴ではない。
- Git CLI push dry-runは認証資格情報がないため未送信。認証済みGitHub connectorで同じ変更treeを公開し、取得し直してtree/SHAを照合する。権限や認証設定を変更しない。
- GUI予備実行: Chromium375pxは96検査/87幅/799タッチ成功。desktopは既存の非同期保存pollが保存前のundefinedへアクセスして即時失敗。期待値・待機時間を変えずoptional-chainで再試行可能にした。最終モデルを再ビルドし全6条件を再実行する。
- 正式CI初回（HEAD76951047fd9dc572172e39c0733902e9b0e39f19、run39749464226）は全工程成功。成果物を読戻し、HEAD/SHA256一致、Chromium/WebKit全6条件576検査・526横幅チェック・モバイル各799タップ、PNG114枚・成功trace0を実測確認した。1043単体/28契約、lint/型/両ビルド成功。最終記録コミットのCIとReady切替時CIはPRで追跡する。
- ローカルWebKit26は標準OSライブラリ不足のため、公式Debian署名/パッケージhashを確認し一時ディレクトリへ展開したライブラリと一時起動アダプタで実行。システム導入/セキュリティ設定/CI設定変更なし。実iPhone Safari/VoiceOverは未検証。参考画面は別途合成データで取得し、正式CIの画像予算とは分離した。

### 2026-10-25 13:07 JST: 根拠点検 CI 初回の失敗を保存

- PR #85 / HEAD `9abf8f6a6a5d357dc0b09e9a387c57a8534647b9` / run `40159030869` は約21分で GUI 失敗。30分上限ではなく、Chromium 4条件と WebKit 375px は成功、WebKit 390px の既存挿入拒否検査が失敗した。
- 失敗 trace の実際の表示は「コード・数式ブロック内へは引用を挿入できません」で、安全側の拒否。期待した差分内の文章位置とは異なる位置の捕捉が疑われる。trace の本文を抽出し、指定 UTF-16 4432..4434 を純粋挿入処理へ渡す独立再現では「比較差分…」拒否になる。現時点で製品 parser の退行とは断定しない。
- GUI に本文反映確認、選択設定直後と引用ダイアログ開始直後の選択読戻しを追加し、位置不一致をその場で診断する。拒否文言の OR 化、検査削減、時間上限延長、成功扱いはしない。再実行結果は最終 HEAD の PR / CI 記録へ追記する。
- 失敗 artifact ZIP SHA-256 `d1c22394f956e6b6faca8de5768f8f2d6c94d6293042b7054695e53a6c4765ed` を取得ファイルで照合済み。PNG 101・失敗 trace 1。成功時 trace 抑制は維持。

### Issue #98 / Draft PR #99 初回正式CIの初回未照合状態を修正
- run40520394267の全6条件で、初回点検前の変更を旧結果失効と表示する後退を確認。closed context変更とopen/休止中の失効を分離し、既存GUI期待を維持。
- 実App3件同期待RED→GREEN、活動中失効維持1件追加。全2251単体・41契約・lint・型・両build成功、独立再検証29件成功。正式CI再成功はPR Checks/結果コメントで確認する。
- 失敗ZIP取得SHA256/API一致と最小診断をmaintenance記録に保全。Draft・未マージを維持。
記録：2026-10-27 23:38 JST。

### Issue #98 / PR #99：任意npm cache後処理によるCI取消への対処
- HEAD55e4893のattempt2は全6GUI1056／592geometry／132PNG／trace0を完走したが、成果物保存後のsetup-node npm cache保存で30分上限cancel。検査成功とjob成功を分離して記録。
- PR workflowの任意cacheを無効化（package-manager-cache:false）。lockfile npm ci・Nodepin・全検査・artifact・worker3・上限30分は維持、公開workflow不変更。cache予算契約を1件追加、42件へ。
- 旧失敗・cancel・UNKNOWNを残し、変更後HEADの実CIを待つ。
記録：2026-10-28 00:59 JST。

## 正式CIで検出した既存固定資料移動の回帰と修正

- `e8e096b67bddf2469e85ec374715ec81ed35fefb` の [run 40653849236](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40653849236) は正式6条件すべて同じ既存 `audit-comparison-navigation.mjs:88` で失敗。unit/契約/lint/型/両build/ブラウザー準備は成功。成果物12800868795、ZIP SHA256 `93de08d6e059118d2282e0834818c5d2d861ce3b04803342c39ba521c1dd2184` をダウンロード照合した。失敗成果物を成功成果物と扱わない。
- 製品回帰: 新しい点検取得結果の失効guardを共通本文移動入口へ追加したため、独立した固定A/B資料が保存通知後に明示再選択され、保持本文から厳密再照合できても拒否していた。独立レビューでも同じ原因を確認。
- 修正: `navigateAuditItem` に点検項目専用のstale/ref guardを限定。共通入口の保存中制限と完全範囲capture、固定資料の独立generation/選択context/epoch/再解析による一意照合を維持。古い点検項目の順送りを復活させる変更ではない。
- 同一の既存GUI helper/期待値を変更せずChromium375/touchで修正前selection0..0のRED→修正後7群/44native操作/pageerror0 GREEN。ログ `comparison-regression-red.log` / `comparison-regression-green.log`。新機能未実装REDと区別する。新項目前後の失効・ABA・同値通知停止は別テストで維持する。正式全6条件は新HEADの実CIで改めて照合し、局所成功で代用しない。

2026-10-28 17:19 JST

## Issue #102：本文確認中の根拠点検前後ナビゲーション

- PR #101 のmerge `7cdda5ce627fb431aec1a70ddd909e7fa01fdd3c` と取得した最新mainの一致を実確認。既存worktreeを保全し専用 `feat/audit-body-item-navigation` で開始。同目的の未完了Issue/PRがないことを調べてIssue #102を作成。設計を先行して記録。
- 点検側の絞り込み・本文順・出現keyを共用し、本文側に現在名/位置と前後操作を追加。完全一意範囲を確認後、実選択完了callbackでだけ選択/戻り先/強調をまとめて更新。失敗・連打・遅延・保存中は古い成功を上書きしない。現在項目詳細への復帰と必要時だけの一覧スクロール、端でのfocus保持を維持。
- 編集/ABA/同値通知/取得世代/切替で失効し、旧位置を有効と表示しない。固定A/B資料の独立した移動入口と既存3引数callback契約は維持。schema/engine/Markdown/容量/専用取消不変更。
- 新機能23試験は基点で22 FAIL/1 PASS。初期実装の比較再実行4回を捕捉し、同じ0回期待を保ったまま、既存inventoryと本文/formula/reportに厳密束縛した私有一時候補contextへ修正。前後移動＋通常復帰まで再比較・原本取得・保存0回を確認。新機能未実装REDと既存不具合再現を混同しない。
- 全体初回は2296 PASS/2 FAIL（固定資料callback引数の互換性期待）。固定資料は従来3引数を維持して同一期待で解消。lint初回20エラーは新UIのrender時ref参照/layout同期state更新であり、表示stateとイベント同期guardを分離して解消。検査抑制やassertion緩和なし。
- 最終実装のローカル全単体2298件/104ファイル、型検査、lint、通常build/Pages build成功。追加独立2件は偽context/異入力inventory/前後加筆/削除/改変/重複/未知/別対象でcachedと従来経路の同値と安全停止を確認。独立レビュー阻害（比較4回）を解消し、再レビュー阻害未解消0。
- focused Chromium375 touchは6群/31 native操作/pageerror0。light/dark CSS文字200%の局所画像を実視認。初回preview未起動・aria-disabledへのtap待機は試験環境/操作選択の失敗として区別し、端の検査をfocus+Enter/Spaceへ訂正。時間延長・強制clickなし。
- 正式GUI期待値は既存全6条件を維持して1128検査/592geometry/132PNG/mobile各1337操作。契約46成功。3workers/30分上限/成功trace0は不変更。最終HEADの実CI、run/attempt/artifact SHAと件数はPR結果コメントで照合し、ローカル局所成功を正式結果の代用にしない。
- WebKit時間変動は既存別残件で今回解決していない。実機iPhone Safari/VoiceOver/OS文字拡大は未検証。CLI push dry-runは認証情報なしで未送信のため、認証済GitData connectorによる同一tree送信と取得照合を使用する。権限変更・マージ・Draft解除・auto-merge・公開は行わない。

記録：2026-10-28 18:52 JST。

## Issue #102 / Draft PR #103：初回正式CIで検出した一覧往復回帰

- HEAD `b81b8a375105b7604188c6e6bbd0e3e078697f7e` / [run40668482705 attempt1](https://github.com/tetsujisugimori-coder/calculator-memo/actions/runs/40668482705) はunit/契約/lint/型/両build成功、GUI全6条件で既存 `audit-roundtrip-navigation.mjs:71` が失敗。30分取消や既存WebKit時間変動とは区別する。
- 原因：一覧から初回本文移動しただけでもonArrivedで選択を確定したため、元は未選択だった一覧へ戻る際に詳細modalを暗黙表示し、次の一覧操作を遮った。
- 修正：初回成功では本文側の現在keyだけ確定し、元のselected/selectedTarget（未選択も）を維持。本文側前後操作が成功したときだけ新しい項目詳細を復帰先にする。安全照合・失効・保存保護を緩めない。
- 独立回帰試験で修正前REDを取得。既存GUI helper無変更のChromium375 touchでも同じtap遮断/30秒timeoutを再現。新機能未実装REDではなく今回の製品回帰である。失敗を盲目的再試行や時間延長で消さない。
- 失敗artifact12807947356（PNG54、失敗trace6）を取得し、ZIP SHA256 `305da7438cfb86e0aa8012e3fba9103a86f085bd36aee7a01551c594eb1a3a14` とAPI値が一致。診断・既存assertは保持し、修正後新HEADの全6条件を再確認する。

記録：2026-10-28 19:15 JST。
- 修正後：同一独立回帰試験GREEN、関連45件を独立再実行して成功。既存roundtrip helper無変更の同一Chromium375 touchで7群GREEN、新body helper6群GREEN、両pageerror0。全単体2299件/105ファイル・lint・型・通常/Pages build成功。正式全6条件の成功は新HEADのCIと成果物を確認するまで保留。

追記：2026-10-28 19:16 JST。

### 2026-10-29 限定診断 run 40885754090 attempt 1

- 登録済み main 計測器 `d25410379d669350c6fdc10ced225cfd1644b17a`、アプリ `52f4f6914fcd3c72b0829018842f653f06abe5f2`。Ubuntu 24.04.5 x64、Node 22.13.0、runner image 20261026.354.1。固定 checkout と配信前の識別確認は成功。
- 追加試験 7/7、既存契約 46/46（ともに skip 0）。過去 Windows 8失敗の同名テストはいずれも成功したが、個々の原因を確定したわけではない。
- 限定 GUI は case 0 がプレビューの HTTP 200 待機で 30秒 timeout、case 1–3 は計画に従い未開始。URL が preview.log に出力されたことと応答成功は別であり、原因 UNKNOWN。WebKit 操作や幅差・DOM 負荷は測れていない。再試行なし。
- ジョブ 13:51:09–13:53:12 UTC、依存準備 13:51:22–13:52:34、診断 13:52:34–13:53:07、証拠保存 13:53:07–13:53:09。artifact 12902617118、22,612 bytes、7日保持、SHA-256 `a4453238a262e9c18973e1cc9fd6879776fff4144621bdb5028bbaf9ada85fd7`。ZIP再取得後の SHA が API digest と一致。Linux process group は namespace 内不在を確認。trace は採取対象外。
- この限定診断は正式 GUI 成功を意味しない。PR #103 は Draft・PARTIAL・マージ推奨 NO を維持。実機 iPhone Safari、VoiceOver、OS 文字拡大は未検証。
