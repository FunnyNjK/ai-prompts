# Temp Review Summary

This review pass classifies each file into a normalized temp folder and a mirrored temp2 folder.

## Bucket Counts

| Bucket | Files |
|---|---:|
| temp | 230 |
| temp2 | 125 |

## Category Counts

| Category | Files |
|---|---:|
| _meta | 12 |
| agents | 39 |
| guidance | 107 |
| instructions | 62 |
| overlays | 12 |
| playbooks | 11 |
| prompts | 25 |
| reference | 25 |
| reviews | 6 |
| shared | 1 |
| standards | 7 |
| templates | 48 |

## Target AI Counts

| Target AI | Files |
|---|---:|
| augment | 18 |
| claude | 29 |
| codex | 17 |
| continue | 14 |
| cursor | 12 |
| gemini | 1 |
| github-copilot | 20 |
| jetbrains-ai-assistant | 14 |
| shared | 215 |
| windsurf | 15 |

## Rule of Thumb
- `temp` = first file seen in a basename family.
- `temp2` = later file(s) that resemble the family in the original structure.
- Normalized placement lives under `temp/<category>/<target-ai>/<scope>/<file-stem>/`.
- Mirror placement lives under `temp2/<original library-relative parent path>/`.
