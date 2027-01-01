# Creative Radar · free edition

This personal dashboard uses GitHub Pages and standard GitHub Actions runners in a public repository. Use a free SerpApi account without paid upgrades. No Render, credit card, or local server is needed. Do not upload the older Render project.

## Publish once

1. Sign in at https://github.com/new and create a **public** repository named creative-radar. Leave the automatic README option off.
2. In the new repository select **uploading an existing file**. Upload index.html, feeds.mjs, collector.mjs, refresh.mjs and README.md at the root. Commit to main.
3. Include the workflow file too. If the uploader skipped the .github folder, use Add file → Create new file. Type .github/workflows/jobs.yml as the filename. Copy the text of the supplied .github/workflows/jobs.yml into it and commit. Verify the path on GitHub. Do not paste an API key into this file.
4. Under Settings → Secrets and variables → Actions → New repository secret, name it SERPAPI_KEY and paste only your private key from https://serpapi.com/manage-api-key into the value. Save. Never place a key anywhere in the public repository, in an issue or in the dashboard.
5. Under Settings → Pages → Build and deployment choose GitHub Actions as the source.
6. Go to Actions → Collect and publish jobs → Run workflow → main → Run workflow. Enable Actions if prompted. The workflow needs permission to write the radar-data branch and deploy to Pages.
7. After both jobs pass, open the github-pages link from the deployment. The usual URL is https://YOUR-USERNAME.github.io/creative-radar/. Share that URL. Confirm the source status and try an Apply link. If the first run started before Pages was set up, rerun it.

## Limits

The schedule requests a run every 15 minutes. GitHub can delay or skip runs and can disable schedules after 60 days without repository activity. Check Actions periodically. Re-enable the workflow there if needed. A successfully published page remains readable between runs. No browser or home computer needs to stay on.

83 employer endpoints are attempted on a normal run. Some may be unavailable. Each successful response replaces its previous listings. Failed feeds can retain a previous result for up to a day. Google Jobs checks one of 36 searches per run during initial collection (about nine hours). Later, one search is due after 215 minutes, usually about every 3 hours 45 minutes on this schedule. A complete round takes roughly six days. One page per query is used. The app attempts at most 240 requests per rolling 31 days with intact state. The free SerpApi allowance applies across your whole account, so avoid sharing the key with another active collector.

The workflow saves public listing data and schedule progress in the radar-data branch. Do not delete it or run multiple copies. GitHub Pages receives only index.html and jobs.json. The archive is dated and optional. Google Jobs links may lead to LinkedIn, Indeed or other sites. No source guarantees every listing is available. Saved jobs and alerts are browser-local. This is a personal, noncommercial board.

If GitHub settings prevent public Pages or Actions, do not upgrade automatically. Check that the repository is public and that you are using standard GitHub-hosted runners.
