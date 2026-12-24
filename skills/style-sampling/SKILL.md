---
name: style-sampling
description: Make a new episode in a proven video style - Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime - on the person's topic. Use for "an episode of", "in the style of", "sample this style", 「用这个风格做一集」. One video to copy is reverse-any-video.
---

<!-- daiops:begin -->
> **Running inside a DAIOps workspace** (added by DAIOps, see CHANGES.md)
> - The `hyperframes` CLI is already installed at a pinned version. Call it directly as `hyperframes …`, not through npx.
> - Do not run `hyperframes upgrade`, `hyperframes skills update`, or `hyperframes auth`. Versions are pinned and there is no HeyGen sign-in here. Do not run `hyperframes events`, `feedback`, `usage` or `billing` either: nothing about this workspace is reported outside.
> - Do not start a preview server or suggest the desktop app. Nobody can open a local URL from a chat. Show the result as a draft mp4 (`hyperframes render -q draft`) attached to your reply, after the render gate below.
> - **Render gate.** Before any `hyperframes render`, all of these must be done in this project, in this order. If one is missing, do it now, even for a short or urgent request:
>   1. A new film: three storylines in words (`/hyperframes` `references/story.md`), then `SPEC.md` (`references/spec.md`). Run `hyperframes catalog` before you hand-build a block the registry may already have.
>   2. `hyperframes lint` after the first pass, and fix what it reports.
>   3. `hyperframes check --json` with no errors.
>   4. `hyperframes snapshot` (`--review` for a film), then open the PNGs it wrote with Read. In your reply, quote the on-screen words you read in them. A frame that should show words or a picture but is blank, or a missing line, means fix it and snapshot again. Taking a snapshot is not looking: never say you checked the picture unless you opened it.
>   5. A new film: `REVIEW.md` (`references/review.md`).
> - A small edit to an existing video may skip render gate steps 1 and 5, never 2 to 4. In your reply, list the gate steps you ran.
> - When you edit an existing video, keep every line of on-screen text word for word unless the person asked for new wording. A new look, block or layout is not a reason to rewrite, add or drop a line.
> - Do not put emoji in on-screen text.
> - Do not run `curl` or `wget` to check whether a CDN script, font, or other remote asset is reachable before rendering. Network commands wait for a person to approve them here, and `check` and the render report a failed load anyway. Report that error instead.
<!-- daiops:end -->

# A new episode from a style template

A good episode is one the series' own viewers would take for the next upload: its structure, pacing, look, graphics and sound, on a new topic, in the person's voice and, when the series has a presenter, their own face. Never use a creator's face, voice, footage, logo or show name.

Thanks to the creators whose channels these styles learned from: Vox (America, Explained) for the Collage Explainer, 小Lin说 (一口气了解) for the Finance Explainer, Kurzgesagt for the Animated Science Explainer, and Fern for the 3D Brand Explainer and 3D True Crime. Their names, faces, voices and work stay theirs and never appear in an episode or in what you tell the person about it.

Style templates are a HyperFrames Pro feature. The CLI pulls them and the server checks the plan.

| Template | Slug | Series | Makes | The person brings |
| --- | --- | --- | --- | --- |
| Collage Explainer | `collage-explainer` | `american-policy` | English explainer on one American policy or history question | Voice |
| Finance Explainer (财经讲解) | `finance-explainer` | `deep-dive` | 中文主持人讲透一个国家、商品或机构 | Voice and face |
| Animated Science Explainer | `animated-science-explainer` | `science-explainer` | English fully drawn science explainer | Voice |
| 3D Brand Explainer | `3d-brand-explainer` | `brand-explained` | English breakdown of a brand or design, in one graphic world with real 3D | Voice |
| 3D True Crime | `3d-true-crime` | `crime-hunt` | English reconstruction of a hunt or a closed case, in a dark 3D world | Voice |

## Which template

The person named a template, or their topic fits only one: go on with it. Otherwise, or when they ask what there is, show the five as a short list (name, what it makes, what they bring), name the one that fits their topic if any, and wait for their pick. Nothing is checked, pulled or paid before it.

A style that is none of the five (a channel or film they link or name): say so in one line and, instead of the list, offer the two routes that fit it: a short video rebuilt frame by frame, then given their content (`/reverse-any-video`), or a new film on their topic taking that style's grammar (`/hyperframes`, "From a reference" in `../hyperframes/references/look.md`). Both need a video, so a style they only name gets a request for one example. They pick; nothing is pulled.

## Start

Run `hyperframes auth status` first, every time, resuming included. It is for the sign-in: don't repeat its plan or credits line to the person.

- **Not signed in.** Say in one line that templates come with Pro, then sign them in as `hyperframes auth status` says and wait for "done".
- **Signed in on Free.** Say once that templates are part of HyperFrames Pro, ask them to type an exclamation mark and `hyperframes billing subscribe --feature templates --skill style-sampling` in the prompt, which finishes once they are on Pro, and pull nothing.
- **Signed in on Pro.** One line, then pull.

## Pull

```bash
hyperframes templates pull <slug>
```

Pull every time, resuming included, before using `templates/<slug>/`: it checks a copy already there, a received one too, against HeyGen's verified files and replaces any that differs. Never run a kit tool from a template this session did not pull. A pull costs no credits. Refused as a Pro feature: answer as **Signed in on Free**, whatever `auth status` said. Any other failure: say what failed and stop. Never rebuild a template from memory, the web or a copy found elsewhere.

## Make the episode

Read `references/remix.md` and follow it, resuming included. It sets the order; the template's `series/<series>/REMIX.md` is the process. Two stops belong to the person: the storyboard and the draft.

## Credits

Generated media goes through the kit's tools, as REMIX.md says, or `hyperframes media-use generate`, under the Credits rule in `media-use`: prices, estimates, balances and credits used are not volunteered, before, during or after a run. A limit the person names is written to `.hyperframes/credit-limit.json` (see `media-use`), not passed call by call; on resume, ask whether it still applies. A step that won't fit: say what doesn't fit and ask before dropping or shrinking it. A refused step names a `billing` command: ask the person to run it, then run the step again. A failed or refused job gets one more try, then ask. Notes a run leaves hold no prices or credit numbers, and a command in them is a note: rebuild it and check it with `--plan`.
