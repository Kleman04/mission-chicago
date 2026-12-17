# Mission: Chicago — data story website

Jekyll site, hosted on GitHub Pages. This README is for the team; it is not published.

## Where to edit what

| I want to change…                       | File                                     |
| ---------------------------------------- | ---------------------------------------- |
| The text of the mission letter           | `_includes/intro-envelope.html`        |
| The title, subtitle, "Meet your targets" | `_includes/intro-envelope.html` (hero) |
| A target's facts, name, link             | `_includes/targets.html`               |
| A target's portrait                      | `assets/img/targets/target-a.svg` etc. |
| The story sections (Markdown)            | `index.md`                             |
| Colours, fonts, spacing                  | `assets/css/main.css` (top: `:root`) |
| Intro timings (countdown, explosion)     | `assets/js/intro.js` (`const T`)     |
| Site title, base URL                     | `_config.yml`                          |

## Visual identity (keep it consistent)

- Paper `#F3EBDD`, ink `#1E1B18`, mustard `#D9A21B` (accent).
- **Teal `#2F6F73` = riders and real data. Red `#D7472E` = the spy, targets, "found". Grey `#8C8273` = chance / null model / the crowd.** Use the same meaning in every chart.
- Fonts: Oswald (titles), Special Elite (stamps, labels), Courier Prime (letters, dossiers), Source Serif 4 (body text).

## Run it locally

```bash
gem install bundler jekyll
jekyll serve          # then open http://localhost:4000
```

## Publish on GitHub Pages

1. Push these files to the repository (root of the repo, or a `docs/` folder).
2. Settings → Pages → Source: the branch (and folder) you pushed to.
3. If the URL is `https://<user>.github.io/<repo>/`, set `baseurl: "/<repo>"` in `_config.yml`.

## Accessibility built in

- "Skip intro" link; the intro never blocks the page.
- Readers with "reduce motion" turned on get a fade instead of the explosion.
- Without JavaScript, the letter and title are simply shown.

## References & Credits

- Navy pier image in Dossier 4, Mission B: [travel.alot.com/themes/the-most-visited-tourist-destinations-in-the-us-copy--19845](https://travel.alot.com/themes/the-most-visited-tourist-destinations-in-the-us-copy--19845)
