# The lab

Throwaway experiments for undecided rules and looks. Why and how: [docs/GDD/lab.md](../docs/GDD/lab.md). Nothing here is game code.

- Plain web pages with ES modules. No framework, no build step, no libraries.
- Look at it locally: `python3 -m http.server 5100 --directory lab`, then open `http://localhost:5100/`.
- `shared/` belongs to every experiment. A version never changes it, and never changes another version.
- What each version must do is in the README of its experiment: [E1](e1-look/README.md), [E2](e2-engine/README.md), [E9](e9-actions/README.md), [E10](e10-cards/README.md).
- `scripts/publish-lab.sh` puts the lab on the `gh-pages` branch, which GitHub shows at https://eysteinks.github.io/evolution-idle/.
