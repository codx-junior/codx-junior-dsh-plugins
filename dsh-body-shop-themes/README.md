# Body Shop themes

![Body Shop themes social card](../docs/social/body-shop-themes.png)

Adds six colour themes from the DSH Body Shop studies, some with a type shift, plus a **Body Shop** page in Settings.

## Use it

Open **Settings → Body Shop** and pick **Native**, **DSH Boy**, **DSH/OS**, **Cockpit**, **Riot**, or **Starry Night**. Picking one applies it immediately and saves the choice for every browser connected to this Host. Each theme is a token layer over the built-in appearance. Because a theme needs its own light or dark scheme for native controls and dark-only styles, selecting it temporarily sets Appearance to that scheme and remembers the previous **Light / Dark / System** setting. **Follow DSH appearance** removes the theme and returns to your plain appearance, restoring that remembered setting unless Appearance was changed in the meantime.

The picker is in Settings, not in the built-in Appearance cards. Changing **Light**, **Dark**, or **System** under Appearance while a Body Shop theme is active changes the plain appearance underneath the theme; it does not remove the theme. Use **Follow DSH appearance** to leave the theme. The plugin is implemented as a theme token layer (`ctx.theme.overrideTokens`) rather than a registered third-party theme id, so it stays applied while the built-in theme settles its own settings. When it starts with a saved theme and finds a different plain scheme, it recaptures that scheme for the next restore.

## Screenshots

<img src="../docs/screenshots/body-shop-themes.png" alt="Body Shop theme picker in Settings" width="720">

*The Body Shop theme picker under Settings.*

<img src="../docs/screenshots/body-shop-studies.png" alt="DSH Body Shop design studies" width="900">

*The Body Shop design studies. The plugin implements their colour and type
layers; the layout prototypes are not part of the plugin.*

## What changes

Each theme overrides the Web GUI's semantic colour tokens; DSH Boy, DSH/OS, Cockpit, and Starry Night also set font-family tokens. It changes colour, contrast, and (for those four) type. It does not rearrange the layout into a handheld, desktop, cockpit, zine, or painting; those bodies are structural prototypes and require a different extension point.

Changing an Appearance font setting while a Body Shop theme is active does not switch the theme off; the token layer persists. For the four themes above, the theme's type tokens continue to take precedence over the user font setting while it is active.

## Turn it off

Disable **Body Shop themes** in **Plugins**. While the plugin is disabled, your last choice is retained but not applied, and the built-in appearance is used.
