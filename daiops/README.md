# daiops/

Only this folder is edited by hand. Everything else in the branch is built from the upstream commit in `source.yaml`.

| File | Holds |
|---|---|
| `source.yaml` | upstream commit, folders kept and dropped, sentences that must not remain |
| `patches.yaml` | sentences changed in upstream files, each with the reason |
| `rules.md` | workspace rules added to every `SKILL.md` |
| `install.yaml` | install steps and gates (becomes `daiops.yaml`) |
| `extra/` | files DAIOps adds |

Build: `DAIOPS_MODULES=<dir with yaml>/package.json node daiops/build.mjs <upstream checkout> daiops <out>`, then
`node daiops/check.mjs <out>`. The build stops when a patch no longer matches. Read the upstream diff too: a patch can
still match after its meaning changed.
