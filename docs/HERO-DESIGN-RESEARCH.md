# University homepage research and hero remake

Reviewed 26 December 2026 for the Government College of Nursing, Kasaragod homepage. These are useful design references, not a claim of a universal ranking.

## References and decisions

| Reference | Observation | Application here |
| --- | --- | --- |
| [RISD](https://www.risd.edu/) | Large serif typography, open white space and a distinctive colour give the opening a strong identity. The story continues through large visuals and programme links. | Give the college name the full width of the opening. Use a display serif and teal second line. Keep mobile text substantially smaller than RISD's expansive treatment so admissions remains easy to reach. |
| [Pratt Institute](https://www.pratt.edu/) | Prominent real photography, large text and direct admissions links. The next sections continue the image-led composition. | Enlarge the authentic campus photograph and use an offset layout. Keep text on white for reliable readability instead of overlaying it on a busy building. |
| [TCU](https://www.tcu.edu/) | Homepage content prominently includes programme discovery and inquire/visit/apply actions. | Keep admissions and the nursing programme as the primary decisions, separate from campus exploration. The browser screenshot request returned 403; observations here are from the accessible page content, not a visual review. |
| [Brown](https://www.brown.edu/) | Institutional identity, campus/community storytelling, news and explicit admission paths. | Preserve the full college name and actual campus identity; avoid generic slogans replacing the institution's name. Text content reviewed. |

[Terminalfour's higher-education design review](https://www.terminalfour.com/blog/posts/university-sites-that-dare-to-be-a-little-different.html) also discusses RISD's typography and image-led approach, along with UCA and Ravensbourne's more expressive visual identities. [TCU's CASE entry](https://www.case.org/awards/circle-excellence/2026/core-website-redevelopment) explains its focus on prospective-student tasks and mobile hierarchy.

Desktop, below-opening and mobile browser captures were inspected for RISD and Pratt. Cookie panels remained in the reference captures. Private reference screenshots are in `.taste-skill/references/`; no third-party imagery or institutional branding is used in the delivered page.

## Final direction

The previous narrow text/photo split has been replaced with a full-width, two-line display title above an asymmetric row. Supporting copy and admissions sit on the left; the campus photograph sits on the right. On phones the reading order is location, title, copy, admissions, programme and photo.

DM Serif Display supplies the headline's heavier, sculpted letterforms. Figtree supplies the supporting copy and controls. Both are self-hosted, with OFL licenses in `assets/fonts/`. The design preserves the existing white/teal palette and header.

The title moves gently into place once per navigation without fading the words away. The campus image settles from a small scale change, including when cached. A genuinely delayed image instead uses a short crossfade. Motion runs once and ends; reduced-motion preferences remove it entirely. There is no scroll hijacking, rotating text or perpetual movement.
