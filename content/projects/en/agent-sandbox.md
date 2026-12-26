---
slug: agent-sandbox
title: "agent-sandbox"
year: 2026
discipline: "Open source"
category: "Open source · Docker"
summary: "A Docker kit for running a coding agent such as Claude Code with no access to my machine, my network or my secrets: it reaches only allowlisted hostnames, and its work comes back as patches I review."
role: "Design & development"
timeline: "Nov — Dec 2026"
team: "Personal open-source project"
platforms: "Docker, Docker Compose, Squid, Bash, PowerShell, Claude Code"
order: 12
featured: false
accent:
  from: "#0c1016"
  to: "#3b4a5c"
cover:
  src: /projects/agent-sandbox/cover.avif
  width: 1600
  height: 1200
  alt: "Two terminals: the sandbox check passing every test, and the proxy log refusing unlisted hosts while letting the agent's own API through."
stats:
  - value: "3 s"
    label: "DNS lifetime that broke the IP firewall"
  - value: "1"
    label: "Way out of the agent's container: the proxy"
  - value: "2"
    label: "Of my projects whose agent works inside it"
sections:
  - image:
      src: /projects/agent-sandbox/section-1.avif
      width: 1600
      height: 1000
      alt: "The same sandbox check run in a container with normal internet access, failing on the default route and the direct connections."
    lead: "A check that can fail."
    caption: "The same script, run where the agent is not isolated, fails and exits with an error. It runs on every start."
architecture:
  - label: "Network"
    description: "The agent sits on an internal Docker network with no route out, no capabilities and no root"
  - label: "Proxy"
    description: "Squid allows CONNECT on port 443 to allowlisted names only, and logs every request"
  - label: "Code in"
    description: "The working copy is filled with git archive, so the agent never sees .git, hooks or credentials"
  - label: "Work out"
    description: "The agent exports patches; my gate refuses changes to the sandbox, CI or Git metadata until I've read them"
keyDecision: "Allow by hostname, not by IP address. CDNs change the addresses behind a name within seconds, so an IP list is always about to be wrong, while a name is what I actually want to allow."
links:
  - label: "github.com/kiri1101/agent-sandbox"
    url: "https://github.com/kiri1101/agent-sandbox"
---
## The problem

I let coding agents do real work on my projects, and an agent reads content that someone else may have written to steer it. Running it under my own account meant it could reach my client folders, my Git credentials and the whole internet.

My first attempt was a firewall inside the agent's container that allowed the IP addresses of a few domains, like Anthropic's reference dev container. It kept breaking. A package registry answered with a DNS lifetime of 3 seconds and a new address a minute after the firewall had checked it, so installs failed. Refreshing the list while the agent was connected once locked it out of its own API.

## The fix

The agent now has no route out at all. Its only exit is a Squid proxy that accepts encrypted connections to the hostnames I list and refuses everything else, including IP addresses and plain HTTP. A check runs on every start and fails if the agent can reach the internet directly, reach my machine, or get past the proxy to a host I didn't allow.

The agent never gets my repository either. Its copy of the code comes from `git archive`, and its work comes back as patches. A script applies them only after I confirm I've read them, and refuses any change to the sandbox, the CI or Git's own files unless I allow it explicitly.

## The result

I use it on two of my own projects. On Kurla, the current round of security fixes is written inside it, and the full test suite runs there. The check passes every test in the sandbox and fails, as it should, in a container that isn't isolated. The kit is public under the MIT licence, with its known limits written down: it doesn't stop domain fronting through a shared CDN, and it's a container boundary, not a virtual machine.
