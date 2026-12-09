// .github/workflows/test.yml is generated from this file with `mise run ci:gen`; never edit the YAML by hand.
package ci

import "cue.dev/x/githubactions"

workflows: test: githubactions.#Workflow & {
	name: "test"
	// Type-check, unit tests, build and output checks for each landing, on push to main and on pull requests.
	// Node and pnpm come from each landing's mise.toml; no secrets are needed, so this runs on forks.
	on: {
		push: branches: ["main"]
		pull_request: null
	}
	permissions: contents: "read"
	concurrency: {
		group:                "${{ github.workflow }}-${{ github.ref }}"
		"cancel-in-progress": true
	}
	jobs: {
		// The committed workflows must be what ci/cue generates.
		config: {
			name:              "config / cue"
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": timeouts.config
			steps: [
				commonSteps.checkout,
				commonSteps.mise,
				configStep,
			]
		}
		// One job per landing under landings/ (each is its own Astro project).
		test: {
			strategy: {
				"fail-fast": false
				matrix: landing: _landingNames
			}
			name:              "test (${{ matrix.landing }})"
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": timeouts.test
			defaults: run: "working-directory": "landings/${{ matrix.landing }}"
			steps: [
				commonSteps.checkout,
				{uses: actions.mise.ref, with: {version: "2026.11.14", "working_directory": "landings/${{ matrix.landing }}"}},
				{name: "Type-check, unit tests, build, output checks", run: "mise run ci"},
				{
					name: "Build and check with a stub API_URL (plans widget)"
					if: "matrix.landing != 'vylnar'"
					env: API_URL: "https://api.e2e.test"
					run: "pnpm run build && pnpm run check"
				},
			]
		}
	}
}
