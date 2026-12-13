# Forever Boss Guides

Guild raid strategy notes for World of Warcraft Forever.

**Website:** https://seansa96.github.io/Forever-Boss-Guides/

## Editing the guides

Edit [Barrow Deeps.md](Barrow%20Deeps.md) or [Hyjal Summit.md](Hyjal%20Summit.md). GitHub Pages renders these files into the website automatically when changes reach `main`.

- In Barrow Deeps, use `## Boss name` and `### Abilities` / `### Strategy`.
- In Hyjal Summit, use `# Boss name` and `## Abilities` / `## Strategy`.
- Boss navigation and search are built from those headings.
- Empty boss sections display a note that the strategy is still to come.

The Anara Chillwind Twitch clip loads when a visitor selects **Play positioning clip**. Twitch requires the hosting domain in its `parent` parameter; the site sets it from the current hostname.

## Hosting

GitHub Pages uses **Deploy from a branch → main → / (root)**. The site uses GitHub's built-in Jekyll support; no paid hosting, custom build workflow, or additional packages are needed.

## Images

Boss portraits are stored in `assets/bosses/`. World of Warcraft imagery belongs to Blizzard Entertainment; portraits were sourced from [Method's raid guides](https://www.method.gg/wow-forever/raids). Full original URLs and source pages are recorded in [assets/image-sources.json](assets/image-sources.json).

The website preserves the guild's boss headings. Image aliases map Chillwind to Chillhowl, Kathriss to Kathris, and Gharalis the Cursed to Gharalis the Abyssal.

`Raid Times.md` is excluded from the website and remains outside the published repository.
