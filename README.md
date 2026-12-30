# Open Source Passport

Turn public pull requests merged outside your own repositories into an illustrated passport. Export a page as an SVG or check whether a release tag contains a merge commit.

[Open the live passport](https://founderbyai.github.io/open-source-passport/) · [Русская версия](https://founderbyai.github.io/open-source-passport/?lang=ru)

![Example passport with four ink stamps](passport.svg)

## Make your own

1. Enter a GitHub username and select **Find PRs**. Flip through the pages to see more stamps. The first stamps highlight different projects.
2. Select **Check releases** next to a contribution. The app considers up to four candidates among the ten most recent releases, comparing the PR merge commit against each tag via GitHub. Preview releases are labelled. A missing match does not rule out a backport or a release outside this window.
3. Select **Save SVG** and put the file beside your profile README. Select **README** for the matching Markdown. The image is a static snapshot. Export again to refresh it.

## Data and limits

The default book contains a dated example from public contributions of [FounderByAI](https://github.com/FounderByAI). Use the search button for current data. The example includes [Mapshaper #747](https://github.com/mbloch/mapshaper/pull/747) and [Ultralytics #28094](https://github.com/ultralytics/ultralytics/pull/28094). A tag match shows commit ancestry, without implying download counts or actual use of a feature.

Search reads the public GitHub REST API from your browser. The username is sent to GitHub and appears in the share URL. No access token, account login or third-party analytics. GitHub applies [rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). The book reflects loaded results, with up to 100 per page and a search ceiling of 1,000. It does not include work inside private repositories. Live data can change after sharing.

## Local development

Serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000). Run `node --test test/*.test.mjs` with Node.js 22 or newer. No build step. The browser checks in CI use simulated search results.

[MIT](LICENSE) · FounderByAI
