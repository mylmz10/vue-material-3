#!/usr/bin/env bash
# Removes the GitHub release and tag TAG_NAME, then opens a PR that reverts RELEASE_SHA on master.
# Usage: revert-release.sh rollback|reconcile
set -euo pipefail

# Bash reads a script while running it, and the checkout below may replace this file. The function is read whole first.
main() {
  local kind="${1:-}" title reason
  : "${TAG_NAME:?}" "${RELEASE_SHA:?}" "${GITHUB_REPOSITORY:?}" "${GITHUB_RUN_ID:?}"
  local run_url="https://github.com/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}"

  case "$kind" in
    rollback)
      title="chore(ci): rollback failed release ${TAG_NAME}"
      reason="npm publish failed for ${TAG_NAME} in run ${run_url}."
      ;;
    reconcile)
      title="chore(ci): reconcile release ${TAG_NAME}"
      reason="Reconcile workflow requested for ${TAG_NAME} in run ${run_url}."
      ;;
    *)
      echo "::error::Expected rollback or reconcile."
      exit 1
      ;;
  esac

  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

  git fetch origin master
  git checkout master
  git reset --hard origin/master

  if gh release view "$TAG_NAME" >/dev/null 2>&1; then
    gh release delete "$TAG_NAME" --yes
  fi

  if git ls-remote --exit-code --tags origin "refs/tags/${TAG_NAME}" >/dev/null 2>&1; then
    git push origin ":refs/tags/${TAG_NAME}"
  fi

  local tag_safe="${TAG_NAME//./-}"
  local branch="ci/${kind}-${tag_safe//\//-}-${GITHUB_RUN_ID}"
  git checkout -b "$branch"

  if ! git revert --no-edit "$RELEASE_SHA"; then
    git revert --abort || true
    git revert -m 1 --no-edit "$RELEASE_SHA"
  fi

  git commit --amend -m "$title"
  git push origin "$branch"

  local body pr_url
  body=$(printf '%s\nThis PR reverts release commit %s to keep master aligned with npm.\n' "$reason" "$RELEASE_SHA")
  if ! pr_url=$(gh pr create --base master --head "$branch" --title "$title" --body "$body"); then
    pr_url=$(gh pr list --head "$branch" --base master --state open --json url --jq '.[0].url // empty')
  fi

  if [ -z "$pr_url" ]; then
    echo "::error::Failed to create or resolve the ${kind} PR."
    exit 1
  fi
  echo "Opened ${kind} PR: ${pr_url}"

  if ! gh pr merge "$pr_url" --auto --merge; then
    echo "Auto-merge could not be enabled. Merge the ${kind} PR manually."
  fi
}

# On one line, so that nothing is read from the file after main.
main "$@"; exit
