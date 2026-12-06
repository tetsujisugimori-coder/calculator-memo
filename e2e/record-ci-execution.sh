#!/usr/bin/env bash
set -euo pipefail

phase=${1:?expected checkout, before-tests, or after-tests}
case "$phase" in
  checkout|before-tests|after-tests) ;;
  *) exit 2 ;;
esac
: "${EXPECTED_SHA:?}" "${GITHUB_WORKFLOW_SHA:?}" "${GITHUB_WORKFLOW_REF:?}"
: "${GITHUB_REPOSITORY:?}" "${GITHUB_RUN_ID:?}" "${GITHUB_RUN_ATTEMPT:?}"
: "${GITHUB_JOB:?}" "${GITHUB_SHA:?}" "${RUNNER_TEMP:?}"

head=$(git rev-parse HEAD)
tree=$(git rev-parse 'HEAD^{tree}')
status=$(git status --porcelain=v1 --untracked-files=all)
workflow_path=${GITHUB_WORKFLOW_REF#"$GITHUB_REPOSITORY/"}
workflow_path=${workflow_path%@*}
[[ "$GITHUB_WORKFLOW_REF" == "$GITHUB_REPOSITORY/"*'@refs/'* ]]
[[ "$workflow_path" =~ ^\.github/workflows/[a-zA-Z0-9_-]+\.ya?ml$ ]]
[[ "$GITHUB_WORKFLOW_SHA" =~ ^[0-9a-f]{40}$ ]]
[[ "$GITHUB_SHA" =~ ^[0-9a-f]{40}$ ]]

echo "ci-execution phase=$phase run=$GITHUB_RUN_ID attempt=$GITHUB_RUN_ATTEMPT job=$GITHUB_JOB scenario=${E2E_SCENARIO:-none} expected=$EXPECTED_SHA head=$head tree=$tree event_sha=$GITHUB_SHA"
if [[ -n "$status" ]]; then
  printf 'ci-execution worktree=dirty\n%s\n' "$status"
else
  echo 'ci-execution worktree=clean'
fi
[[ "$head" == "$EXPECTED_SHA" && -z "$status" ]]

evidence_dir="$RUNNER_TEMP/stage3b12-ci-execution"
if [[ "$phase" == checkout ]]; then
  mkdir -p "$evidence_dir"
  if ! git cat-file -e "$GITHUB_WORKFLOW_SHA^{commit}" 2>/dev/null; then
    git fetch --no-tags --depth=1 "https://github.com/$GITHUB_REPOSITORY.git" "$GITHUB_WORKFLOW_SHA"
  fi
  git show "$GITHUB_WORKFLOW_SHA:$workflow_path" > "$evidence_dir/workflow.yml"
  git show "$head:$workflow_path" | cmp "$evidence_dir/workflow.yml"
  printf '%s\n%s\n' "$head" "$tree" > "$evidence_dir/commit"
  echo "ci-execution workflow_ref=$GITHUB_WORKFLOW_REF workflow_sha=$GITHUB_WORKFLOW_SHA workflow_path=$workflow_path workflow_bytes_sha256=$(sha256sum "$evidence_dir/workflow.yml" | cut -d' ' -f1)"
  # A single log line preserves exact bytes, including line endings.
  printf 'ci-execution workflow_yaml_base64='
  base64 -w 0 "$evidence_dir/workflow.yml"
  printf '\n'
else
  printf '%s\n%s\n' "$head" "$tree" | cmp "$evidence_dir/commit"
fi
