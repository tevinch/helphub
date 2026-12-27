# Copy an article’s images with Eleventy installed in a subdirectory

Run the build from the directory that owns the content. The CLI, dependencies, configuration, layouts and package metadata can all stay in the tools folder. Eleventy can then check the source path against the site root and copy a referenced image next to the output page, even when its permalink changes the directory.

## Run it

With Node 24, run these commands from this example directory. Include the hidden [site/.one.nosync](site/.one.nosync) directory when copying the example.

```sh
npm --prefix site/.one.nosync ci --ignore-scripts
npm --prefix site/.one.nosync run build
node verify.mjs
```

Open `site/_site/weather/wind/index.html`. The arrow comes from [blog/post/arrow.svg](site/blog/post/arrow.svg). The unused image alongside it stays out of the output. The title combines the article title with “Field guide” from the package, and the stylesheet is copied separately to the root of the output.

## Paths that matter

The [build script](site/.one.nosync/package.json) starts in the package directory. npm puts the local CLI on the script’s path, so the script can change directories before launching it.

```sh
cd .. && eleventy --input=. --config=.one.nosync/config.mjs --output=_site
```

The [configuration](site/.one.nosync/config.mjs) uses paths relative to the new input for includes, and paths relative to the working directory for [passthrough copy](https://www.11ty.dev/docs/copy/). Its image glob covers only public article images. Extend the glob for your own asset types. Keep the source check enabled and choose the narrowest root containing the site’s public sources.

A config that infers its layout directory from the name of the working directory will need an explicit includes path. Check paths for shared templates, static folders, file reads and watch exclusions too. Here the config reads its adjacent package by URL and exposes only the site metadata as `site`. The reserved `pkg` value belongs to the project root. If you use a shared preset, make those adjustments where the preset registers its paths and data. The sample uses a small standalone config.

## Checks

[The test](verify.mjs) builds in a fresh directory, checks the rendered title, asset URL, stylesheet and exact image bytes, changes the image, then builds again. It also checks that the unused image never appears and the article source stays intact.

The lockfile pins `@11ty/eleventy@4.0.0-alpha.13`. I also checked the layout and copied files with Eleventy 3.2.0 and `@awesome.me/buildawesome@4.0.0-alpha.13` using the latter’s `buildawesome` executable. These checks cover a static build.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
