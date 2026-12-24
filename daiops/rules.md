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
