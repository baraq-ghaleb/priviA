# PrivAI

A static, responsive website for the PrivAI healthcare research project. All images, fonts and scripts load locally. The site runs without a build step, a backend or a ChatGPT account.

## Publish on GitHub Pages

1. Extract this ZIP. Create a GitHub repository, for example `privai`. With GitHub Free, choose a public repository.
2. Upload the extracted files to the root of the `main` branch. You should see `index.html`, `style.css`, `site.js` and the `assets` folder together at the top level. Include the hidden `.nojekyll` file if available. The `source-images` folder is optional.
3. Commit the files. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, select **Deploy from a branch**. Choose **main** and **/(root)**, then click **Save**.
5. Once deployment finishes, open the link shown in **Settings → Pages**. For a repository called `privai`, the usual address is `https://YOUR-USERNAME.github.io/privai/`.

Before publishing, check that the visible contact address and university project wording are ready for public use. The GitHub Pages copy does not inherit the private preview’s sign-in requirement.

[GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Preview locally

Open `index.html` in your browser. For a local web server, run the following command in the extracted directory with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [the local site](http://127.0.0.1:8000/). Press Ctrl+C to stop the server.

## Edit the website

| File or folder | Contents |
| --- | --- |
| `index.html` | Page text, navigation, inline SVG icons, form and privacy notice |
| `style.css` | Desktop and mobile layouts, colours, typography and animations |
| `site.js` | Menus, use cases, walkthroughs and email draft generation |
| `assets/` | SVG logo, three WebP images, Inter and DM Sans fonts and their licences |
| `source-images/` | Original AI-generated PNG artwork for future edits. The website only loads the optimised WebP copies. |

The demo and pilot buttons open a draft in the visitor’s email app or let them copy the draft. Visitors send it themselves. To change the recipient, replace `B.Ghaleb@napier.ac.uk` in both `index.html` and `site.js`.

Keep the asset paths relative so the same files work at a domain root and under a project path. Preserve the font licences in `assets/OFL.txt` and `assets/DM-Sans-OFL.txt`.
