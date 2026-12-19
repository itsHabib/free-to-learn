SHELL := /bin/bash

VERSION ?= 0.5.0-agents.1
COMMIT ?= release-$(VERSION)
BUILD_DATE ?= 2026-12-18T00:00:00Z
MODULE := github.com/itsHabib/free-to-learn/cli
LDFLAGS := -s -w -X $(MODULE).Version=$(VERSION) -X $(MODULE).Commit=$(COMMIT) -X $(MODULE).BuildDate=$(BUILD_DATE)
OUT ?= ./dist/ftl
RELEASE_DIST ?= ../dist/release/v$(VERSION)

.PHONY: all fmt-check vet test build seal-part-a release clean

all: test build

fmt-check:
	@unformatted="$$(gofmt -l .)"; \
	if [ -n "$$unformatted" ]; then \
		echo "Files need gofmt:" >&2; \
		echo "$$unformatted" >&2; \
		exit 1; \
	fi

vet:
	CGO_ENABLED=0 go vet ./...

test: fmt-check vet
	CGO_ENABLED=0 go test -count=1 ./...

build:
	@mkdir -p "$$(dirname "$(OUT)")"
	CGO_ENABLED=0 go build -trimpath -ldflags="$(LDFLAGS)" -o "$(OUT)" ./cmd/ftl

seal-part-a:
	CGO_ENABLED=0 go run ./scripts/seal-part-a

release:
	FTL_VERSION="$(VERSION)" FTL_COMMIT="$(COMMIT)" FTL_BUILD_DATE="$(BUILD_DATE)" \
		../packaging/release/build-release.sh "$(RELEASE_DIST)"

clean:
	rm -rf ./dist
