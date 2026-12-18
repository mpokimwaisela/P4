# P4 website

Practical Privacy-Preserving Processing · University of Neuchâtel · SNSF grant [215216](https://data.snf.ch/grants/grant/215216)

Website development by Vincenzo Di Perna. Handover dated 17 December 2026. Further development by Mpoki Mwaisela from December 2026.

## Publish the supplied copy

The site is static. For a dedicated domain, copy the **contents of `dist/`** to the web root. Keep the directory structure and the original filename case. The server only needs to serve files and use `index.html` as the default document in each directory. The supplied copy opens in English and works without a database, build service or external asset server.

For a subdirectory such as `https://www.example.org/research/p4/`, build with that address first. The steps below also add a sitemap, canonical URLs and social sharing URLs once the public address is known.

## Preview and build

Use Node.js 24 on Windows, macOS or Linux. Open a terminal in the extracted `P4` directory, where `package.json` is located. There are no packages to install.

```sh
node scripts/check.mjs
node scripts/preview.mjs
```

Open <http://127.0.0.1:8080/>. Stop the local server with Ctrl+C. To use a different port, run `node scripts/preview.mjs 8090`. Opening HTML files directly from disk will break navigation.

For publication, replace the example address with the actual public URL, including any path. Use the same commands in PowerShell, Command Prompt or a Unix shell.

```sh
node scripts/build.mjs https://www.example.org/research/p4/
node scripts/check.mjs
node scripts/preview.mjs
```

The preview prints the correct local URL. When publishing under `/research/p4/`, copy the contents of `dist/` into the server directory mapped to `/research/p4/`. For a dedicated domain, pass its root URL instead. To restore the supplied domain-independent build, run `node scripts/build.mjs` with the optional `SITE_URL` environment variable unset.

**Each build replaces `dist/`.** Make changes in `src/` and keep a copy of the previous release before switching servers. Only publish `dist/`. Keep the rest of the archive for maintenance.

## Server settings

- Enable HTTPS. Email links work with the visitor's mail client. The copy button needs clipboard access in a secure browser context.
- Use directory indexes and serve missing paths with HTTP 404. The custom error document is `404.html` under the site's public path.
- Serve CSS as `text/css`, JavaScript as `text/javascript`, SVG as `image/svg+xml`, WebP as `image/webp` and WOFF as `font/woff`. Allow downloads of `.bib` files.
- On a static hosting service, set the publish directory to `dist`. The optional `_headers` file lists response headers for hosts that support it. On other servers set the headers in the server configuration.
- On a shared host, leave the domain's existing `robots.txt` in place. The server administrator can add the full sitemap URL to it.
- After deployment, open the home page and a direct article URL such as `en/research/blindex/`. Switch languages, look at Team, test the Results filters and download the bibliography. Check a missing URL. If old assets appear, clear any server cache.

For example, the following directives fit an existing Nginx server block dedicated to P4. Change the directory to match the server.

```nginx
root /srv/www/p4/dist;
index index.html;
error_page 404 /404.html;
location / {
    try_files $uri $uri/ =404;
}
```

On Apache, use `DirectoryIndex index.html` and `ErrorDocument 404 /404.html` for a dedicated site. On IIS, enable Static Content, add `index.html` to Default Document and configure a custom 404 response. For a subdirectory, include the public path in the error document URL.

## Where to make changes

| Path | Contents |
| --- | --- |
| `src/content/{en,fr,de,it}.json` | Main copy, navigation and interface labels |
| `src/content/details/` | Glossary, case summaries, biographies and contact text in each language |
| `src/content/people.json` | Names, roles, profile links, portraits, contacts and publication IDs |
| `src/content/publications.json` | Catalogue, years, author lists, work packages, DOI and open versions |
| `src/content/publication-details.json` | Publication status labels and short records |
| `src/content/research-stories.json` | Full research articles in four languages |
| `src/content/research-media.json` | Figure filenames, credits, licenses and links to the papers |
| `src/content/research.json`, `src/content/sources.json` | Editorial sources and project references |
| `src/assets/` | Logos, icons, photographs, web fonts, illustrations and paper figures |
| `src/assets/manifest.json` | Asset origins and credits, kept outside the public build |
| `src/style.css`, `src/app.js` | Layout, navigation, filters, motion and email copying |
| `scripts/build.mjs` | HTML templates, URL handling, site metadata and BibTeX export |
| `scripts/check.mjs`, `scripts/preview.mjs` | Local checks and preview server |
| `dist/` | Ready-to-serve pages, assets and `assets/p4-publications.bib` |

Keep publication IDs stable. When adding a paper, update the relevant team lists, supply the translated text and rebuild. The filters and bibliography use the catalogue automatically. Local checks cover translations, files, anchors, portraits, figures and bibliography. External websites are outside these tests.

## Credits and reuse

The layout adapts the CIRCULA website. The university and funding body retain their institutional identities. Paper figures are credited in the articles. Keep the source and license links with them. The processor illustrations are conceptual. The colour hover effect on Romain de Laage's portrait is an approximation of the supplied monochrome photograph.

Gellix is credited to Martin Vácha. Check that the group's webfont license covers the new host. To use system fonts instead, remove the four Gellix font-face rules in `src/style.css`, the font preload links in `scripts/build.mjs` and the files in `src/assets/fonts/`, then rebuild. Keep the original credits for photographs, logos and publication material. The Fortress repository requires a GitLab sign-in.
