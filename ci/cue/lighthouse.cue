// .github/workflows/lighthouse-nightly.yaml is generated from this file with `mise run ci:gen`; never edit the YAML
// by hand. It replaces the github-workflows-kt script lighthouse-nightly.main.kts.
package ci

import "cue.dev/x/githubactions"

// The landing the audit runs against; its own toolchain (node, pnpm) comes from its mise.toml.
_lighthouseDir:     "landings/\(_lighthouseLanding)"
_lighthouseLanding: "pyrlyn"

// Pinned Lighthouse CI CLI. Only CI runs it (npx); it is not a project dependency.
_lhciVersion: "0.15.1"
_lhciCmd:     "npx --yes --ignore-scripts @lhci/cli@\(_lhciVersion) autorun"

workflows: "lighthouse-nightly": githubactions.#Workflow & {
	name: "lighthouse-nightly"
	// 03:00 UTC = 05:00 Kyiv in winter (UTC+2). GitHub cron is UTC-only, so in summer (UTC+3) it runs at 06:00 Kyiv.
	on: {
		schedule:          [{cron: "0 3 * * *"}]
		workflow_dispatch: {}
	}
	permissions: contents: "read"
	concurrency: {
		group:                "lighthouse-nightly"
		"cancel-in-progress": false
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
		lighthouse: {
			name:              "Lighthouse CI"
			"runs-on":         "ubuntu-latest"
			needs:             ["config"]
			"timeout-minutes": timeouts.lighthouse
			steps: [
				{name: "Checkout", uses: actions.checkout.ref, with: "persist-credentials": "false"},
				{name: "Set up mise (node, pnpm)", uses: actions.mise.ref, with: {version: "2026.11.14", "working_directory": _lighthouseDir}},
				{
					name: "Build site"
					// Production build env, served from the root so the audited URLs are /, /rtok/, /rtok/docs/.
					env:                 {SITE_URL: "https://pyrlyn.dev", SITE_BASE: "/"}
					"working-directory": _lighthouseDir
					run:                 "mise run build"
				},
				{
					name:                "Lighthouse (mobile)"
					"working-directory": _lighthouseDir
					run:                 "\(_lhciCmd) --config=lighthouserc.mobile.json"
				},
				{
					name:                "Lighthouse (desktop)"
					"working-directory": _lighthouseDir
					run:                 "\(_lhciCmd) --config=lighthouserc.desktop.json"
					if:                  "${{ !cancelled() }}"
				},
				{
					name: "Upload Lighthouse reports"
					uses: actions.uploadArtifact.ref
					with: {
						name:                "lighthouse-reports"
						path:                "\(_lighthouseDir)/.lighthouseci/"
						"if-no-files-found": "warn"
						"retention-days":    "14"
						// .lighthouseci is a dot-directory; upload-artifact skips hidden files by default.
						"include-hidden-files": "true"
					}
					if: "${{ !cancelled() }}"
				},
			]
		}
	}
}
