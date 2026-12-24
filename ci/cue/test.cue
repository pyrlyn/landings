// .github/workflows/test.yml is generated from this file with `mise run ci:gen`; never edit the YAML by hand.
//
// Order: the workflow check and the type checks, then the tests, then the Docker images. A failed job stops the rest.
// A pull request starts CI once, when it is opened or marked ready for review; drafts and later pushes start nothing.
// Comment `/ci` or `run ci` on the pull request to run it for the last commit (ci_command.cue). GitHub does not count
// such a run on the pull request, so `manual-result` copies its result to the commit.
package ci

import "cue.dev/x/githubactions"

workflows: test: githubactions.#Workflow & {
	name: "test"
	// Type-check, unit tests, build and output checks for each landing, on push to main and on pull requests.
	// Node and pnpm come from each landing's mise.toml; no secrets are needed, so this runs on forks.
	on: {
		push: branches:      ["main"]
		pull_request: types: ["opened", "reopened", "ready_for_review"]
		workflow_dispatch: {}
	}
	permissions: contents: "read"
	// A pull request and the manual runs on its branch share a group, so a new run replaces the old one.
	concurrency: {
		group:                "test-${{ github.event_name == 'push' && github.ref || github.event.pull_request.head.label || format('{0}:{1}', github.repository_owner, github.ref_name) }}"
		"cancel-in-progress": true
	}
	jobs: {
		// The committed workflows must be what ci/cue generates.
		config: {
			name:              "config / cue"
			if:                notDraft
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": timeouts.config
			permissions:       {contents: "read", actions: "write"}
			steps: [
				commonSteps.checkout,
				commonSteps.mise,
				configStep,
				shared.stopRun,
			]
		}
		typecheck: {
			strategy: {
				"fail-fast": true
				matrix: landing: _landingNames
			}
			name:              "typecheck (${{ matrix.landing }})"
			if:                notDraft
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": timeouts.typecheck
			permissions:       {contents: "read", actions: "write"}
			defaults: run: "working-directory": "landings/${{ matrix.landing }}"
			steps: [
				commonSteps.checkout,
				{uses: actions.mise.ref, with: {version: "2026.12.10", "working_directory": "landings/${{ matrix.landing }}"}},
				{name: "Type-check", run: "mise run typecheck"},
				shared.stopRun,
			]
		}
		// One job per landing under landings/ (each is its own Astro project).
		test: {
			strategy: {
				"fail-fast": true
				matrix: landing: _landingNames
			}
			name:              "test (${{ matrix.landing }})"
			needs:             ["config", "typecheck"]
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": timeouts.test
			defaults: run: "working-directory": "landings/${{ matrix.landing }}"
			steps: [
				commonSteps.checkout,
				{uses: actions.mise.ref, with: {version: "2026.12.10", "working_directory": "landings/${{ matrix.landing }}"}},
				{name: "Type-check, unit tests, build, output checks", run: "mise run ci"},
				{
					name: "Build and check with a stub API_URL (plans widget)"
					env: API_URL: "https://api.e2e.test"
					run: "pnpm run build && pnpm run check"
				},
			]
		}
		docker: {
			needs:       "test"
			permissions: {contents: "read", actions: "write"}
			uses:        "./.github/workflows/docker-build.yml"
		}
		"manual-result": {
			name:  "manual result"
			needs: ["config", "typecheck", "test", "docker"]
			if:    "always() && github.event_name == 'workflow_dispatch'"
			permissions: statuses: "write"
			uses: shared.report
			with: needs: "${{ toJSON(needs) }}"
		}
	}
}
