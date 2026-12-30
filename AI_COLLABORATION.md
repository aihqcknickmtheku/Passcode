# Passcode AI collaboration

This repository uses a review-first AI workflow:

1. Open a pull request from a branch in this repository.
2. GPT reviews the textual diff and identifies concrete defects or security concerns.
3. Claude Code evaluates those findings and may fix only valid, high-confidence issues on the PR branch.
4. GPT reviews the resulting diff and posts a final review comment.
5. The repository owner reviews the PR and decides whether to merge it.

## Required repository secrets

Add these under **Settings → Secrets and variables → Actions → New repository secret**:

- `OPENAI_API_KEY` — used by the GPT review jobs.
- `ANTHROPIC_API_KEY` — used by Claude Code Action.

Do not paste either key into chat, an issue, a commit, or a source file. Add an Actions repository variable named `OPENAI_REVIEW_MODEL` with a model ID enabled for your OpenAI API project. There is deliberately no assumed default model, because ChatGPT product model names are not necessarily valid API model IDs.

**API billing:** ChatGPT and Claude subscriptions do not automatically include API usage. OpenAI API and Anthropic API usage may incur separate charges. Set a usage/spend limit in each provider dashboard before enabling the workflow.

## Scope and safety

- The workflow only runs for pull requests authored by the repository owner and whose head branch is in this same repository. It does not process outside forks.
- GPT receives text diffs for review; common secret/credential paths and binary assets are excluded.
- Claude can write to the pull-request branch, but the workflow does not merge or deploy.
- `main` remains the stable branch. Review the final diff and test the website before merging.
- The workflow is not a substitute for a human check, especially for privacy, authentication, and media behavior.

## First activation

1. Add the two secrets above.
2. Add an Actions repository variable named `AI_AUTOMATION_ENABLED` with the value `true`. The workflow stays idle until this explicit switch is enabled.
3. In **Settings → Actions → General**, allow GitHub Actions to create pull requests only if you later add a workflow that needs to open PRs. This current workflow only updates an existing PR branch.
4. Open or update a small test PR from a branch in this repository.
5. Confirm the GPT review, Claude run, and final GPT comment all complete before using it for substantial changes.
