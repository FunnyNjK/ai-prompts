# Persona portraits

Drop a square image named **exactly after the persona id**, and it shows on that
persona's team/chat card automatically (via the glob in `PersonaAvatar.tsx`).
Until an image exists, a tidy initials chip stands in. Square images crop best
(they're shown in a circle). `.png`, `.jpg`/`.jpeg`, `.webp`, and `.svg` all work.

## Naming-mode art

Each naming mode shows its own portrait, by subfolder. A missing mode image
falls back to the canon photo, then to an initials chip.

| Mode | Switcher label | Folder |
| --- | --- | --- |
| canon | No Lawyers Present | `personas/<id>.<ext>` (here) |
| cover | Legally Questionable | `personas/cover/<id>.<ext>` (cartoons) |
| distinct | Lawyers Are Circling | `personas/distinct/jian-yang.<ext>` — used for **every** seat (the gag: Jian Yang took over the whole company). A per-persona `personas/distinct/<id>.<ext>` overrides it if present. |

## Persona ids

| File name (any supported ext) | Persona | Role |
| --- | --- | --- |
| `richard-henderstack` | Richard Hendricks | Architect |
| `erlich-bachlund` | Erlich Bachman | Stakeholder |
| `monica-hallmark` | Monica Hall | Project Lead |
| `dinesh-chugbyte` | Dinesh Chugtai | Developer |
| `bighead-bignetti` | Big Head Bighetti | QA |
| `gilfoyle-zerotrust` | Gilfoyle | Security |
| `jared-dunnison` | Jared Dunn | Ops |
| `gavin-belch` | Gavin Belson | Advisory |
| `peter-gregorix` | Peter Gregory | Advisory |
| `russ-hanneford` | Russ Hanneman | Advisory |
| `laurie-bramwell` | Laurie Bream | Advisory |
| `jack-barkley` | Jack Barker | Advisory |
| `ron-laflambe` | Ron LaFlamme | Legal (Advisory) |

> **Note on what ships:** real show photos AND character cartoons are **git-ignored**
> (raster `.png/.jpg/.jpeg/.webp` in `personas/` and its subfolders) so the public
> repo stays free of copyrighted likenesses — consistent with the legally-distinct
> posture. They live in your local build and bundle into your packaged app; they
> just aren't pushed. **Original `.svg` art (e.g. the robot set) is NOT ignored** —
> it's original, so it can ship in the repo.
