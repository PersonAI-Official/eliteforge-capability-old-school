# Unified entry point; GNU Make 3.81 compatible.
# Pure-declarative theme capability pack (platform: any, runtime: declarative):
# static theme validation + deterministic ZIP packaging. No Rust/native build.
.DEFAULT_GOAL := help
NODE ?= node
PYTHON ?= python3
VERSION ?=
export CAP_VERSION = $(VERSION)
export PYTHON

.PHONY: help doctor install clean format lint test build dev deploy capability-old-school
help doctor install clean format lint test build dev deploy:
	$(NODE) scripts/project.mjs $@

# Compatibility alias for sibling-pack conventions; not listed in help.
capability-old-school: build
