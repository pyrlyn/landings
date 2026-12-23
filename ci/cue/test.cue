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
		// Analyze once after the existing per-site matrix passes; secrets never reach fork jobs.
		sonar: {
			if:                "${{ github.event_name != 'pull_request' || (github.event.pull_request.head.repo.full_name == github.repository && github.actor != 'dependabot[bot]' && github.event.pull_request.user.login != 'dependabot[bot]') }}"
			needs:             ["config", "test"]
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": 15
			steps: [
				{uses: actions.checkout.ref, with: {"persist-credentials": false, "fetch-depth": 0}},
				{uses: actions.mise.ref, with: {version: "2026.11.14", "working_directory": "landings/pyrlyn"}},
				{name: "Install locked dependencies for both sites", run: "pnpm --dir landings/pyrlyn install --frozen-lockfile && pnpm --dir landings/mailune install --frozen-lockfile"},
				{name: "Generate TypeScript LCOV from real unit tests", run: "node --test --experimental-strip-types --experimental-test-coverage --test-coverage-include='landings/*/src/**/*.ts' --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=sonar-lcov.info landings/pyrlyn/tests/*.test.ts landings/mailune/tests/*.test.ts"},
				{uses: actions.sonar.ref, env: SONAR_TOKEN: "${{ secrets.SONAR_TOKEN }}"},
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
				{uses: actions.mise.ref, with: {version: "2026.12.10", "working_directory": "landings/${{ matrix.landing }}"}},
				{name: "Type-check, unit tests, build, output checks", run: "mise run ci"},
				{
					name: "Build and check with a stub API_URL (plans widget)"
					env: API_URL: "https://api.e2e.test"
					run: "pnpm run build && pnpm run check"
				},
			]
		}
	}
}
