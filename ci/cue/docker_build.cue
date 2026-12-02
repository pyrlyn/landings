// .github/workflows/docker-build.yml is generated from this file with `mise run ci:gen`; never edit the YAML by hand.
package ci

import "cue.dev/x/githubactions"

_dockerDir: "landings/${{ matrix.landing }}"
_cacheScopes: {
	paas:   "landing-paas-${{ matrix.landing }}"
	static: "landing-static-${{ matrix.landing }}"
}

workflows: "docker-build": githubactions.#Workflow & {
	name: "docker-build"
	// Build-check each landing's images on push to main and on pull requests. Images are not pushed.
	// Each landing is its own Astro project and is built independently; the Astro build needs no secret.
	on: {
		push: branches: ["main"]
		pull_request: null
	}
	permissions: {
		contents: "read"
		actions:  "write"
	}
	concurrency: {
		group:                "docker-build-${{ github.workflow }}-${{ github.ref }}"
		"cancel-in-progress": true
	}
	jobs: docker: {
		// One job per landing: the PaaS Dockerfile (builds the site inside the image) and the static
		// Dockerfile (packs an already built build/site). Jobs do not share a workspace or artifacts.
		strategy: {
			"fail-fast": false
			matrix: landing: _landingNames
		}
		name:              "docker (${{ matrix.landing }})"
		"runs-on":         "ubuntu-latest"
		"timeout-minutes": timeouts.docker
		steps: [
			commonSteps.checkout,
			{uses: actions.setupBuildx.ref},
			{
				name: "Build the PaaS image"
				uses: actions.buildPush.ref
				with: {
					context:      _dockerDir
					file:         "\(_dockerDir)/Dockerfile"
					push:         false
					"cache-from": "type=gha,scope=\(_cacheScopes.paas)"
					"cache-to":   "type=gha,mode=max,scope=\(_cacheScopes.paas)"
				}
			},
			{uses: actions.mise.ref, with: {version: "2026.11.14", "working_directory": _dockerDir}},
			{
				name:                "Build the static site"
				"working-directory": _dockerDir
				run:                 "mise run build"
			},
			{
				name: "Build the static image"
				uses: actions.buildPush.ref
				with: {
					context:          "\(_dockerDir)/build/site"
					file:             "\(_dockerDir)/docker/static/Dockerfile"
					"build-contexts": "conf=\(_dockerDir)/docker/static"
					push:             false
					"cache-from":     "type=gha,scope=\(_cacheScopes.static)"
					"cache-to":       "type=gha,mode=max,scope=\(_cacheScopes.static)"
				}
			},
		]
	}
}
