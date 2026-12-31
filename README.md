# Open Source Passport

Turn public pull requests merged outside your own repositories into an illustrated passport. Export a page as an SVG or check whether a release tag contains a merge commit.

[Open the live passport](https://founderbyai.github.io/open-source-passport/)

![Open passport with a photo page and six ink stamps](passport.svg)

## Make your own

1. Enter a GitHub username and select **Find PRs**. Each spread holds six stamps, and different projects come first. The shape and ink of a stamp depend on the project name.
2. Select **Find release** next to a contribution to see where it first shipped. For [Click #2796](https://github.com/pallets/click/pull/2796) the answer is 8.2.0. The app goes through releases published after the merge, oldest first, and asks GitHub whether the tag contains the merge commit. It checks up to six releases and says so when an earlier one is possible. Backports use a different commit and are not matched.
3. Select **Save SVG** and put the file beside your profile README. Select **README** for the matching Markdown. The image is a snapshot.

## Keep it up to date

In your profile repository (`username/username`), create `.github/workflows/passport.yml`. It redraws the passport once a day and commits only when something changed.

```yaml
name: Passport
on:
  schedule:
    - cron: '17 5 * * *'
  workflow_dispatch:
permissions:
  contents: write
jobs:
  passport:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: FounderByAI/open-source-passport@main
        with:
          pin: facebook/react, vitejs/vite # optional, projects to stamp first
      - run: |
          git add passport.svg
          git diff --cached --quiet && exit 0
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git commit -m 'Update passport'
          git push
```

Then add `![My open source passport](passport.svg)` to the README. Other inputs are `user`, `output` and `lang`. To draw one locally, run `node generate.mjs username`. If needed, set `GITHUB_TOKEN` in the environment. The generator leaves the file unchanged if no merged contributions are found or the search is incomplete. Repository-level tags are checked before package-specific tags in a monorepo. A tag proves that the repository history includes the change, not which individual package contains it.

## Data and limits

The default book contains a dated example from public contributions of [FounderByAI](https://github.com/FounderByAI). Use the search button for current data. The example includes [Mapshaper #747](https://github.com/mbloch/mapshaper/pull/747) and [Ultralytics #28094](https://github.com/ultralytics/ultralytics/pull/28094). A tag match shows commit ancestry, without implying download counts or actual use of a feature.

Search reads the public GitHub REST API from your browser. The username is sent to GitHub and appears in the share URL. The photo is your GitHub avatar, stored inside the SVG. The passport number is your GitHub user ID. No access token, account login or third-party analytics. GitHub applies [rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). The number of merged PRs comes from GitHub search. Projects are counted among the loaded PRs, so a plus sign means there may be more. Search returns at most 1,000 PRs. Projects that land changes outside the merge button, such as Go, show those PRs as closed, and they are not counted. It does not include work inside private repositories. Live data can change after sharing.

## Local development

Serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000). Run `node --test test/*.test.mjs` with Node.js 22 or newer. No build step. The browser checks in CI use simulated search results.

[MIT](LICENSE). Fonts are under the [SIL Open Font License](fonts/OFL.txt).

Built by [Evgeny](https://github.com/FounderByAI) · [X](https://x.com/FounderByAI) · [Telegram](https://t.me/FounderByAI)
