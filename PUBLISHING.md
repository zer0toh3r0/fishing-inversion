# Publish Fishing Inversion on GitHub Pages

**This package uses Option 2 (browser upload and GitHub Releases).**

Use **one** of the two website packages. Extract the website ZIP, then put its **contents** in the repository. You should see `index.html` beside `style.css`, `store.js`, and the `assets` folder at the top level. Keep the game ZIP compressed.

## Option 1 · GitHub Desktop or Git

Use **Fishing Inversion - Website.zip**. It contains the game in `downloads/Fishing-Inversion-Windows.zip`. All links work locally and on the published site.

1. In GitHub Desktop, create a new repository called `fishing-inversion` or clone an empty one.
2. Copy the extracted site contents into the repository. Include both `assets` and `downloads`.
3. Commit the files to `main`, then publish or push the repository to GitHub. Choose a public repository for GitHub Free.
4. Follow **Enable Pages** below. This version needs no GitHub Release.

The game archive is about 91.6 MiB. Git may warn about its size. GitHub allows files up to 100 MiB via Git, while browser uploads are limited to 25 MiB per file. See [GitHub’s file size guidance](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github). For frequent new builds, use Option 2 to keep binaries out of the Git history.

## Option 2 · Browser upload and GitHub Releases

Use **Fishing Inversion - Browser Upload.zip** and the separate **Fishing-Inversion-Windows.zip**. The first is the website. The second is the game.

1. Create a public repository called `fishing-inversion` on GitHub. On its **Code** page, choose **uploading an existing file** or **Add file → Upload files**.
2. Drag the extracted website files and the entire `assets` folder into the upload area. Preserve the `assets/thumbs` subfolder. Commit to `main`. Do not upload the game in this step.
3. On the repository page, go to **Releases → Create a new release** or **Draft a new release**. Create a tag such as `v0.1.0`, give it a title, then attach **Fishing-Inversion-Windows.zip** with exactly that spelling. Publish it as the latest regular release. A draft or prerelease won’t supply the latest download.
4. Follow **Enable Pages** below.

Both Download buttons detect the repository from the default Pages address. They use the [latest release asset](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases) at `https://github.com/OWNER/REPOSITORY/releases/latest/download/Fishing-Inversion-Windows.zip`. When publishing a new release, attach the game with the same filename. The browser package’s local preview explains where the download comes from.

## Enable Pages

1. Open **Settings → Pages** in the repository.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select **main** and **/(root)**. Click **Save**.
4. When GitHub finishes publishing, use **Visit site**. A project named `fishing-inversion` typically opens at `https://YOUR-USERNAME.github.io/fishing-inversion/`.
5. Play the trailer, open a screenshot, and click **Download game**. The downloaded ZIP should contain `Fishing Inversion.exe`, `How to play.txt`, and `Notices.txt`.

See [GitHub’s Pages setup instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [release instructions](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).

## Custom domains and edits

- For a custom domain or a site nested below another folder, the browser package can use a fixed release repository. Edit the opening `<html>` tag in `index.html` and change `data-repository=""` to `data-repository="YOUR-USERNAME/fishing-inversion"`. Leave `data-download="release"` as it is. The complete package uses relative links and needs no change.
- Once you have a public address, you can replace `assets/share.jpg` in the `og:image` meta tag with its full HTTPS URL for social preview services that require an absolute URL.
- **Deepbite** is the page’s original header and footer branding. You can rename it in `index.html`. The fish icon is `assets/deepbite.svg`.
- The wishlist uses the visitor’s browser storage. There is no account, purchase flow, analytics service or Steam integration. Lake sounds start off. The sound and trailer load only on request.
- If a link returns a 404, check the exact filename, the selected branch, and that `index.html` is at the repository root. In Option 2, also check that the latest public release has the game attached.

The original Windows ZIP has 96,040,494 bytes. Its SHA-256 checksum is `b7abfa169273bd866421c9e999136d5056aec70a7bbfa2d506b43a53907a4597`.

