---
slug: kurla
title: "Kurla"
year: 2026
discipline: "Open source"
category: "Open source · Rust"
summary: "A command-line scanner, written in Rust, that finds content hidden from people but read by AI coding agents: invisible Unicode, hidden markup, invisible SVG text, image metadata and encoded payloads. It runs offline and never executes what it reads."
role: "Design & development"
timeline: "Nov — Dec 2026"
team: "Open-source project, written by AI agents under my review"
platforms: "Rust, GitHub Actions, cargo-fuzz, cargo-mutants, SARIF"
order: 13
featured: false
accent:
  from: "#120c0b"
  to: "#5b2d22"
cover:
  src: /projects/kurla/cover.avif
  width: 1600
  height: 1200
  alt: "A terminal running kurla scan on its own test files: hidden instructions in SVG text and Unicode tag characters are reported as critical, and the run ends with exit code 1."
stats:
  - value: "8"
    label: "Families of hidden content it looks for"
  - value: "961"
    label: "Automated tests on the public main branch"
  - value: "10"
    label: "Fuzz targets on its parsers and scanners"
sections:
  - image:
      src: /projects/kurla/section-1.avif
      width: 1600
      height: 1000
      alt: "The same scanner run on harmless files, an emoji family, an English flag, Hindi, Persian, Hebrew and a German soft hyphen: no findings, exit code 0."
    lead: "Real text stays clean."
    caption: "Emoji sequences, Hindi and Persian joiners, a Hebrew direction mark and a German soft hyphen use the same invisible characters as an attack. Kurla has tests that require them to stay clean."
architecture:
  - label: "Detectors"
    description: "Unicode, markup, SVG, image metadata, encoded payloads, text aimed at AI and agent instruction files"
  - label: "Readers"
    description: "Kurla's own parsers for PNG, JPEG, GIF, WebP and AVIF; SVG read as plain XML, no DTD, no entities"
  - label: "Gate"
    description: "Exit 0, 1 or 2; a file that is too large, malformed or unreadable makes the run incomplete, never silent"
  - label: "Reviews"
    description: "A reviewed finding counts only when the same entry already exists on the base branch"
keyDecision: "A change cannot excuse its own findings. A review recorded in the decisions file counts only when the base branch already holds it, so a pull request that adds hidden text and its own exemption still fails."
links:
  - label: "github.com/kurlahq/kurla"
    url: "https://github.com/kurlahq/kurla"
---
## The problem

A coding agent reads every character of a file, including the ones a person never sees. An instruction can sit in zero-width characters, in Unicode tag characters, in an HTML comment inside a README, in white text on a white SVG or in the metadata of a PNG. The agent reads it and the reviewer doesn't.

When I looked at the existing tools, hidden-Unicode scanners were common, but text hidden in images and SVG files was barely covered. I also wanted a tool I could trust to read hostile files: one that never runs, renders or follows what it finds.

## The fix

Kurla is a Rust command-line tool that scans everything under a path, offline, and reports each finding with a rule, a severity, the position and a fingerprint. It reads image formats with its own parsers and reads SVG as plain XML, without loading a DTD or expanding an entity. A file that is too large, malformed or unreadable makes the run incomplete instead of disappearing from the report.

The hard part is the false alarms. The same invisible characters that smuggle text also join an emoji family, shape Hindi and Persian words and hyphenate German, so the tests hold both kinds of file. The parsers and scanners have 10 fuzz targets, and mutation testing runs in CI: a surviving mutant fails the job unless it's listed with a written reason why no test can tell it apart.

The supply chain gets the same care. Every dependency is pinned, vendored and at least 14 days old before it's adopted, builds run with `--locked --offline`, and GitHub Actions are pinned by commit.

## The result

Kurla is public under the Apache-2.0 licence, as a pre-release. It has 961 automated tests on its main branch and writes its reports as plain text, JSON or SARIF. Its README says plainly what isn't done yet: there's no release, PDFs and text drawn inside images aren't scanned, and its detection rates haven't been measured. A round of security fixes is in progress inside agent-sandbox, the kit described in the previous case study.
