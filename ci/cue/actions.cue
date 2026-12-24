package ci

// Third-party actions, pinned to commit SHAs. The tag each SHA points at is in #tag, so a bump changes one
// place and the generated YAML stays reviewable.
#Pin: {
	repo: string
	sha:  =~"^[0-9a-f]{40}$"
	tag:  string
	ref:  "\(repo)@\(sha)"
}

actions: [string]: #Pin
actions: {
	checkout:       {repo: "actions/checkout", sha: "3d3c42e5aac5ba805825da76410c181273ba90b1", tag: "v7.0.1"}
	mise:           {repo: "jdx/mise-action", sha: "409a78585f16b1cb5a75497118d8054c35839b01", tag: "v5.6.2"}
	uploadArtifact: {repo: "actions/upload-artifact", sha: "cf430e030ddbb5b0abf93d22962f4752f3646cd9", tag: "v7.0.2"}
	setupBuildx:    {repo: "docker/setup-buildx-action", sha: "f87e5991a6d7451dcb8d9637bfbc97413f497069", tag: "v4.4.1"}
	buildPush:      {repo: "docker/build-push-action", sha: "c3c9e263c25d99ce0380d002d59b67737d91b0dc", tag: "v7.4.0"}
}

// The steps every workflow shares.
commonSteps: {
	checkout: {uses: actions.checkout.ref, with: "persist-credentials": false}
	// Installs the tools in the mise.toml of the directory it runs in (the repository root: cue; a landing: node, pnpm).
	mise: {uses: actions.mise.ref, with: version: "2026.12.10"}
}

// The CI config check: the committed workflows must be what ci/cue generates. Used by the `config` job.
configStep: {name: "Generated workflows match ci/cue", run: "mise run ci:check"}

// The shared parts of pyrlyn/ci: the comment command, the result of a manual run, and the last step of a job that has
// other jobs beside it, which cancels the run when the job fails.
shared: {
	_commit: "6ef9d2e4bb1b1e1bcd3b33fad962d0de7e29d106"
	command: "pyrlyn/ci/.github/workflows/ci-command.yml@\(_commit)"
	report:  "pyrlyn/ci/.github/workflows/ci-report.yml@\(_commit)"
	stopRun: {if: "failure()", uses: "pyrlyn/ci/.github/actions/stop-run@\(_commit)"}
}

// Every first job of a pull request run: a draft starts nothing.
notDraft: "github.event_name != 'pull_request' || !github.event.pull_request.draft"
