window.__ModuleLoader__.load({
  id: '@local/dsh-body-shop-themes',
  factory(require) {
    'use strict'

    const React = require('react')
    const h = React.createElement
    const useSyncExternalStore = React.useSyncExternalStore

    const NS = 'bodyShopThemes'
    const SETTINGS_NAMESPACE = 'body-shop-themes'

    const FONT_SERIF = 'Baskerville, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif'
    const FONT_MONO = '"Courier New", "Lucida Console", "Liberation Mono", monospace'
    const FONT_OS = '"DejaVu Sans", "Segoe UI", system-ui, sans-serif'
    const FONT_OS_MONO = '"DejaVu Sans Mono", "Liberation Mono", "Courier New", monospace'
    const FONT_FLIGHT = '"Liberation Sans Narrow", "Arial Narrow", "Helvetica Neue", Arial, sans-serif'

    const EN = {
      nav: 'Body Shop',
      heading: 'Choose a theme',
      intro: 'Six themes from the DSH Body Shop studies. Each changes the palette; some also change the type. The layout stays DSH.',
      groupLabel: 'Theme',
      followTitle: 'Follow DSH appearance',
      followDesc: 'Use your built-in light, dark or system setting.',
      inUse: 'In use',
      applying: 'Applying…',
      loading: 'Loading themes…',
      unavailable: 'Theme settings are not available in this profile.',
      readOnly: 'Theme settings are read-only here.',
      saveError: 'The theme could not be saved. Try again.',
      footnote: 'Some themes also set their type. Each theme sets the Light or Dark scheme it needs; Follow DSH appearance removes the theme and returns to your plain appearance. Changing Appearance sets that plain appearance underneath. Settings are shared by browsers signed in to this Host.',
      'tagline.native': 'Bone-white baseline',
      'tagline.boy': 'Dot-matrix greens',
      'tagline.os': 'Teal workspace',
      'tagline.cockpit': 'Amber flight deck',
      'tagline.riot': 'Safety orange and newsprint',
      'tagline.starry': 'Gold on midnight blue',
    }

    const ES = {
      nav: 'Body Shop',
      heading: 'Elige un tema',
      intro: 'Seis temas de los estudios DSH Body Shop. Cada uno cambia la paleta; algunos también la tipografía. El diseño sigue siendo DSH.',
      groupLabel: 'Tema',
      followTitle: 'Seguir la apariencia de DSH',
      followDesc: 'Usa tu ajuste integrado de claro, oscuro o sistema.',
      inUse: 'En uso',
      applying: 'Aplicando…',
      loading: 'Cargando temas…',
      unavailable: 'La configuración de temas no está disponible en este perfil.',
      readOnly: 'La configuración de temas es de solo lectura aquí.',
      saveError: 'No se pudo guardar el tema. Inténtalo de nuevo.',
      footnote: 'Algunos temas también aplican su tipografía. Cada tema ajusta el esquema Claro u Oscuro que necesita; Seguir la apariencia de DSH elimina el tema y vuelve a tu apariencia simple. Cambiar Apariencia ajusta esa apariencia simple debajo. La configuración se comparte entre los navegadores conectados a este Host.',
      'tagline.native': 'Base hueso',
      'tagline.boy': 'Verdes de matriz de puntos',
      'tagline.os': 'Escritorio turquesa',
      'tagline.cockpit': 'Cabina ámbar',
      'tagline.riot': 'Naranja de seguridad y papel prensa',
      'tagline.starry': 'Oro sobre azul medianoche',
    }

    const ZH = {
      nav: 'Body Shop',
      heading: '选择主题',
      intro: '来自 DSH Body Shop 研究的六套主题。每套都会更改配色，部分还会更改字体；布局仍保持 DSH 原样。',
      groupLabel: '主题',
      followTitle: '跟随 DSH 外观',
      followDesc: '使用内置的浅色、深色或跟随系统设置。',
      inUse: '使用中',
      applying: '正在应用…',
      loading: '正在加载主题…',
      unavailable: '此配置文件中无法使用主题设置。',
      readOnly: '此处主题设置为只读。',
      saveError: '无法保存主题，请重试。',
      footnote: '部分主题还会应用其字体。每套主题会设置所需的浅色或深色方案；“跟随 DSH 外观”会移除主题并回到普通外观。更改“外观”会设置主题下方的普通外观。设置会与此 Host 上已登录的浏览器共享。',
      'tagline.native': '骨白基准',
      'tagline.boy': '点阵绿',
      'tagline.os': '青绿桌面',
      'tagline.cockpit': '琥珀驾驶舱',
      'tagline.riot': '安全橙与新闻纸',
      'tagline.starry': '午夜蓝上的金色',
    }

    /* theme-data:start */

    const alpha = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`
    const blend = (color, base, percent) => `color-mix(in srgb, ${color} ${percent}%, ${base})`

    const PALETTES = {
      native: {
        scheme: 'light',
        base: '#F7F3EB', layer1: '#FFFDF8', layer2: '#EFE9DE', layer3: '#E4DCCE', overlay: '#FBF8F2',
        ink: '#22251F', ink2: '#5C6053', ink3: '#66695C', inverse: '#FCFAF2',
        lines: ['rgba(34,37,31,.07)', 'rgba(34,37,31,.12)', 'rgba(34,37,31,.17)', 'rgba(34,37,31,.24)'],
        action: '#22251F', actionHover: '#3A3D33', actionInk: '#FCFAF2',
        accent: '#73815B', accentHover: '#87966E', accentInk: '#0F1109', link: '#566342',
        success: '#5E7B43', error: '#B04A3E', warning: '#B98426', warningLabel: '#A36E19', done: '#6B5BA8',
        sidebar: '#F0EADF', sidebarHover: '#E9E2D6', sidebarActive: '#E4DDCE',
        card: '#FDFAF3', cardHover: '#F7F2E7',
        code: '#F4EFE5', codeBanner: '#EFE9DD', codeInline: '#F1EBDF',
        scroll: '#D3C9B6', scrollHover: '#C3B8A2',
        toastBg: '#22251F', toastInk: '#FCFAF2', toastAction: '#D8C178',
        tooltipBg: '#2A2C25', tooltipInk: '#FCFAF2', tooltipKey: '#484A3F',
        focus: '#73815B',
      },
      boy: {
        scheme: 'light',
        base: '#9BBC0F', layer1: '#8BAC0F', layer2: '#A4C01A', layer3: '#B3D12D', overlay: '#B6D23A',
        ink: '#0F380F', ink2: '#1A3F14', ink3: '#183D12', inverse: '#E4F7A0',
        lines: ['rgba(15,56,15,.22)', 'rgba(15,56,15,.34)', 'rgba(15,56,15,.46)', 'rgba(15,56,15,.6)'],
        action: '#0F380F', actionHover: '#285B17', actionInk: '#E4F7A0',
        accent: '#0F380F', accentHover: '#285B17', accentInk: '#E4F7A0',
        success: '#17551F', error: '#8E2F24', warning: '#6A4D02', warningLabel: '#5C4300', done: '#424E75',
        sidebar: '#8BAC0F', sidebarHover: '#9BB917', sidebarActive: '#C8E05A',
        card: '#A6C41B', cardHover: '#B3D128',
        code: '#A4C01A', codeBanner: '#8BAC0F', codeInline: '#8BAC0F',
        scroll: '#5C7B17', scrollHover: '#405E1C',
        toastBg: '#0F380F', toastInk: '#E4F7A0', toastAction: '#C9E364',
        tooltipBg: '#0F380F', tooltipInk: '#E4F7A0', tooltipKey: '#2B4D1B',
        focus: '#4D3D91', switchThumb: '#E4F7A0',
        fonts: { text: FONT_MONO, code: FONT_MONO, terminal: FONT_MONO },
      },
      os: {
        scheme: 'dark',
        base: '#14191F', layer1: '#1B2229', layer2: '#222C35', layer3: '#2C3944', overlay: '#222C35',
        ink: '#E8EFF3', ink2: '#9EADB9', ink3: '#8799A6', inverse: '#07110D',
        action: '#4BE0A0', actionHover: '#72EDBB', actionInk: '#041E14',
        accent: '#4BE0A0', accentHover: '#72EDBB', accentInk: '#041E14',
        success: '#7DE4A8', error: '#FF7A8A', warning: '#FFCC6F', warningLabel: '#FFCC6F', done: '#A99CFF',
        sidebar: '#0E1418', sidebarHover: '#141D22', sidebarActive: 'rgba(75,224,160,.16)',
        card: '#1A222A', cardHover: '#212B34',
        code: '#10161B', codeBanner: '#151D24', codeInline: '#1C252D',
        scroll: '#33424D', scrollHover: '#455865',
        toastBg: '#222C35', toastInk: '#E8EFF3', toastAction: '#6FE7C5',
        tooltipBg: '#0B0F12', tooltipInk: '#E8EFF3', tooltipKey: '#27303A',
        focus: '#7FF0C0', switchThumb: '#9EADB9',
        fonts: { text: FONT_OS, code: FONT_OS_MONO, terminal: FONT_OS_MONO },
      },
      cockpit: {
        scheme: 'dark',
        base: '#07110E', layer1: '#0B1814', layer2: '#10221B', layer3: '#173027', overlay: '#0E1D18',
        ink: '#D7F2E0', ink2: '#8FB3A0', ink3: '#759382', inverse: '#06100C',
        lines: ['rgba(156,199,178,.12)', 'rgba(156,199,178,.19)', 'rgba(156,199,178,.27)', 'rgba(156,199,178,.37)'],
        action: '#FFB454', actionHover: '#FFC578', actionInk: '#1E1403',
        accent: '#FFB454', accentHover: '#FFC578', accentInk: '#1E1403',
        success: '#6FE7A8', error: '#FF7466', warning: '#FFB454', warningLabel: '#FFB454', done: '#6FB7D9',
        sidebar: '#0A1512', sidebarHover: '#0F1E18', sidebarActive: 'rgba(255,180,84,.14)',
        card: '#0D1B16', cardHover: '#12231C',
        code: '#0A1511', codeBanner: '#0E1A15', codeInline: '#11221A',
        scroll: '#2A4237', scrollHover: '#365244',
        toastBg: '#12231C', toastInk: '#D7F2E0', toastAction: '#FFB454',
        tooltipBg: '#050C09', tooltipInk: '#D7F2E0', tooltipKey: '#1B2F26',
        focus: '#FFB454',
        fonts: { text: FONT_FLIGHT, code: FONT_MONO, terminal: FONT_MONO },
      },
      riot: {
        scheme: 'light',
        base: '#F3EDDF', layer1: '#FBF6E9', layer2: '#E5DBC4', layer3: '#D2C5A8', overlay: '#F5EDDB',
        ink: '#0E0D0B', ink2: '#4F483B', ink3: '#665D49', inverse: '#FFF9EC',
        lines: ['rgba(11,11,10,.14)', 'rgba(11,11,10,.24)', 'rgba(11,11,10,.34)', 'rgba(11,11,10,.48)'],
        action: '#0B0B0A', actionHover: '#2B2721', actionInk: '#FFF9EC',
        accent: '#FF3D00', accentHover: '#FF5A1F', accentInk: '#120800', link: '#902900',
        success: '#187A4B', error: '#C62115', warning: '#B36B00', warningLabel: '#8E5400', done: '#7138B8',
        sidebar: '#F2FF3A', sidebarHover: '#E9FB2E', sidebarActive: '#FFE2A8',
        card: '#FBF6EA', cardHover: '#F4EBD7',
        code: '#EFE7D6', codeBanner: '#E5DAC3', codeInline: '#E7DDC8',
        scroll: '#B9AA8D', scrollHover: '#A09075',
        toastBg: '#0B0B0A', toastInk: '#FFF9EC', toastAction: '#F2FF3A',
        tooltipBg: '#0B0B0A', tooltipInk: '#FFF9EC', tooltipKey: '#3A3429',
        focus: '#FF3D00',
      },
      starry: {
        scheme: 'dark',
        base: '#0A1B3D', layer1: '#10264E', layer2: '#173262', layer3: '#214075', overlay: '#132A57',
        ink: '#F5EBC4', ink2: '#B7C5DC', ink3: '#8DA2C1', inverse: '#071229',
        lines: ['rgba(245,235,196,.10)', 'rgba(245,235,196,.17)', 'rgba(245,235,196,.26)', 'rgba(245,235,196,.36)'],
        action: '#F2C14E', actionHover: '#F8D57A', actionInk: '#1B1408',
        accent: '#F2C14E', accentHover: '#F8D57A', accentInk: '#1B1408',
        success: '#91D68E', error: '#F27770', warning: '#F2C14E', warningLabel: '#F2C14E', done: '#C8A0FF',
        sidebar: '#091735', sidebarHover: '#0C1E42', sidebarActive: 'rgba(242,193,78,.15)',
        card: '#10264E', cardHover: '#16305E',
        code: '#081633', codeBanner: '#0D2147', codeInline: '#132B56',
        scroll: '#365480', scrollHover: '#48679A',
        toastBg: '#132A57', toastInk: '#F5EBC4', toastAction: '#F2C14E',
        tooltipBg: '#050F27', tooltipInk: '#F5EBC4', tooltipKey: '#1C365F',
        focus: '#F2C14E', switchThumb: '#B7C5DC',
        fonts: { text: FONT_SERIF, code: FONT_MONO, terminal: FONT_MONO },
      },
    }

    /** Turn a semantic Body Shop palette into the DSH alias tokens the UI consumes. */
    function buildTokens(p) {
      const light = p.scheme === 'light'
      const line = p.lines ?? [
        alpha(p.ink, light ? 7 : 9),
        alpha(p.ink, light ? 12 : 15),
        alpha(p.ink, light ? 17 : 22),
        alpha(p.ink, light ? 24 : 31),
      ]
      const hover = alpha(p.ink, light ? 6 : 8)
      const active = alpha(p.ink, light ? 11 : 14)
      const accentSoft = alpha(p.accent, light ? 12 : 16)
      const successSoft = alpha(p.success, light ? 12 : 16)
      const errorSoft = alpha(p.error, light ? 12 : 16)
      const warningSoft = alpha(p.warning, light ? 14 : 16)
      const menu = p.menu ?? alpha(p.overlay, light ? 88 : 82)
      const menuHeader = p.menuHeader ?? alpha(p.layer1, light ? 94 : 92)
      const hovercardBg = light ? p.ink : p.layer3
      const hovercardInk = light ? p.inverse : p.ink
      const hovercardInk2 = light ? blend(p.inverse, p.ink, 74) : p.ink2
      const hovercardInk3 = light ? blend(p.inverse, p.ink, 52) : p.ink3
      const bubble = p.bubble ?? blend(p.accent, p.base, light ? 16 : 20)

      const tokens = {
        '--dsw-focus-ring-color': p.focus,
        '--dsw-alias-bg-base': p.base,
        '--dsw-alias-bg-layer-1': p.layer1,
        '--dsw-alias-bg-layer-2': p.layer2,
        '--dsw-alias-bg-layer-3': p.layer3,
        '--dsw-alias-bg-overlay': p.overlay,
        '--dsw-alias-bg-document-preview': p.card,
        '--dsw-alias-bg-document-selection': alpha(p.accent, 38),
        '--dsw-alias-bg-module-platform': p.layer2,
        '--dsw-alias-bg-multi-select': p.cardHover,
        '--dsw-alias-bg-skeleton': alpha(p.ink, light ? 5 : 7),
        '--dsw-alias-bg-mask-drop': alpha(p.base, 70),

        '--dsw-alias-border-l1': line[0],
        '--dsw-alias-border-l2': line[1],
        '--dsw-alias-border-l3': line[2],
        '--dsw-alias-border-l4': line[3],
        '--dsw-alias-border-l2-darkmode-thin': line[0],
        '--dsw-alias-border-selected': p.accent,
        '--dsw-alias-appearance-selected-fill': p.cardHover,
        '--dsw-alias-appearance-selected-border': line[2],

        '--dsw-alias-label-caption': p.ink3,
        '--dsw-alias-label-deep-diving': blend(p.accent, p.ink, 70),
        '--dsw-alias-label-deep-diving-shimmer': blend(p.accent, p.layer1, light ? 22 : 35),
        '--dsw-alias-label-dimmed': p.ink3,
        '--dsw-alias-label-document-preview': p.ink2,
        '--dsw-alias-label-on-color': p.accentInk,
        '--dsw-alias-label-primary': p.ink,
        '--dsw-alias-label-primary-bluish': p.ink,
        '--dsw-alias-label-primary-dimmed': p.ink,
        '--dsw-alias-label-primary-foreground': p.actionInk,
        '--dsw-alias-label-primary-inverted': p.inverse,
        '--dsw-alias-label-secondary': p.ink2,
        '--dsw-alias-label-shimmer': alpha(p.ink, light ? 30 : 45),
        '--dsw-alias-label-tertiary': p.ink3,

        '--dsw-alias-brand-primary': p.action,
        '--dsw-alias-brand-primary-invert': p.inverse,
        '--dsw-alias-brand-primary-new-colorprimary-new-color': p.accent,
        '--dsw-alias-brand-text': p.ink,
        '--dsw-alias-link': p.link ?? p.accent,

        '--dsw-alias-button-contrast-fill': p.ink,
        '--dsw-alias-button-elevated-fill': p.card,
        '--dsw-alias-button-floating-fill': p.card,
        '--dsw-alias-button-floating-hover': p.cardHover,
        '--dsw-alias-button-ghost-active-border': line[2],
        '--dsw-alias-button-ghost-active-fill': hover,
        '--dsw-alias-button-ghost-active-hover': active,
        '--dsw-alias-button-info-fill': p.accent,
        '--dsw-alias-button-info-hover': p.accentHover,
        '--dsw-alias-button-primary-dimmed': blend(p.action, p.base, light ? 18 : 25),
        '--dsw-alias-button-primary-fill': p.action,
        '--dsw-alias-button-primary-hover': p.actionHover,

        '--dsw-alias-card-fill': p.card,
        '--dsw-alias-card-fill-hover': p.cardHover,
        '--dsw-alias-card-tile-fill': alpha('#ffffff', light ? 50 : 5),
        '--dsw-alias-chart-messages': p.accent,
        '--dsw-alias-chart-system': p.ink3,
        '--dsw-alias-chart-tools': p.done,

        '--dsw-alias-code-diff-added': successSoft,
        '--dsw-alias-code-diff-deleted': errorSoft,
        '--dsw-alias-file-diff-added-bg': blend(p.success, p.layer1, light ? 10 : 16),
        '--dsw-alias-file-diff-added-gutter': blend(p.success, p.layer1, light ? 6 : 10),
        '--dsw-alias-file-diff-added-marker': p.success,
        '--dsw-alias-file-diff-deleted-bg': blend(p.error, p.layer1, light ? 10 : 16),
        '--dsw-alias-file-diff-deleted-gutter': blend(p.error, p.layer1, light ? 6 : 10),
        '--dsw-alias-file-diff-deleted-marker': p.error,

        '--dsw-alias-hovercard-bg': hovercardBg,
        '--dsw-alias-hovercard-label-primary': hovercardInk,
        '--dsw-alias-hovercard-label-secondary': hovercardInk2,
        '--dsw-alias-hovercard-label-tertiary': hovercardInk3,
        '--dsw-alias-hovercard-state-done': p.done,
        '--dsw-alias-hovercard-state-error': p.error,

        '--dsw-alias-illustration-background': p.layer2,
        '--dsw-alias-illustration-backing': line[2],
        '--dsw-alias-illustration-detail': p.ink3,
        '--dsw-alias-illustration-inset': p.layer3,
        '--dsw-alias-illustration-shadow': p.layer3,
        '--dsw-alias-illustration-surface': p.layer1,

        '--dsw-alias-interactive-bg-active': active,
        '--dsw-alias-interactive-bg-hover-accent': alpha(p.accent, light ? 13 : 20),
        '--dsw-alias-interactive-bg-hover-danger': alpha(p.error, light ? 6 : 12),
        '--dsw-alias-interactive-bg-hover-solid': p.cardHover,
        '--dsw-alias-interactive-bg-hover': hover,

        '--dsw-alias-json-tree-hover': hover,
        '--dsw-alias-json-tree-icon': p.ink2,
        '--dsw-alias-json-tree-keyword': p.accent,
        '--dsw-alias-json-tree-number': p.accentHover,
        '--dsw-alias-json-tree-property': p.success,
        '--dsw-alias-json-tree-punctuation': p.ink,
        '--dsw-alias-json-tree-string': p.warning,

        '--dsw-alias-markdown-citation': p.layer2,
        '--dsw-alias-markdown-code-block': p.code,
        '--dsw-alias-markdown-code-block-banner': p.codeBanner,
        '--dsw-alias-markdown-code-segment-selected': p.layer1,
        '--dsw-alias-markdown-code-segment-unselected': p.code,
        '--dsw-alias-markdown-inline-code': p.codeInline,
        '--dsw-alias-markdown-placeholder': p.layer2,
        '--dsw-alias-markdown-tag': p.layer2,

        '--dsw-alias-menu-icon': p.ink2,
        '--dsw-menu-surface-fill': menu,
        '--dsw-alias-menu-group-header-fill': menuHeader,
        '--dsw-alias-turn-trigger-bg': p.code,
        '--dsw-alias-turn-trigger-bg-hover': hover,

        '--dsw-alias-scrollbar-bg-l1': p.scroll,
        '--dsw-alias-scrollbar-bg-l2': p.scroll,
        '--dsw-alias-scrollbar-hover-l1': p.scrollHover,
        '--dsw-alias-scrollbar-hover-l2': p.scrollHover,

        '--dsw-alias-state-business-primary': p.accent,
        '--dsw-alias-state-business-tertiary': accentSoft,
        '--dsw-alias-state-done-primary': p.done,
        '--dsw-alias-state-error-primary': p.error,
        '--dsw-alias-state-error-secondary': p.error,
        '--dsw-alias-state-idle-primary': line[2],
        '--dsw-alias-state-success-primary': p.success,
        '--dsw-alias-state-success-secondary': p.success,
        '--dsw-alias-state-success-tertiary': successSoft,
        '--dsw-alias-state-warn-label': p.warningLabel,
        '--dsw-alias-state-warn-primary': p.warning,
        '--dsw-alias-state-warn-secondary': p.warning,
        '--dsw-alias-state-warn-tertiary': warningSoft,

        '--dsw-alias-switch-thumb': p.switchThumb ?? (light ? p.layer1 : p.ink3),
        '--dsw-alias-toast-action': p.toastAction,
        '--dsw-alias-toast-bg': p.toastBg,
        '--dsw-alias-toast-label': p.toastInk,
        '--dsw-alias-tooltip-bg': p.tooltipBg,
        '--dsw-alias-tooltip-key-bg': p.tooltipKey,
        '--dsw-alias-tooltip-label': p.tooltipInk,
        '--dsw-alias-trajectory-accent': p.accent,

        '--dsw-specific-bubble': bubble,
        '--dsw-specific-bubble-highlight': alpha(p.accent, light ? 22 : 30),
        '--dsw-specific-file-upload-track': alpha(p.ink, light ? 8 : 12),
        '--dsw-specific-guide-hero': p.layer2,
        '--dsw-specific-input-major': p.card,
        '--dsw-specific-login-input': p.layer2,
        '--dsw-specific-menu': menu,
        '--dsw-specific-selector': p.layer2,
        '--dsw-specific-sidebar-fill': p.sidebar,
        '--dsw-specific-sidebar-nav-item-active': p.sidebarActive,
        '--dsw-specific-sidebar-nav-item-active-accent': accentSoft,
        '--dsw-specific-sidebar-right-flash': p.accent,
        '--dsw-specific-tip': p.layer2,
      }

      if (p.fonts?.text) tokens['--dsh-font-family-text'] = p.fonts.text
      if (p.fonts?.code) tokens['--dsh-font-family-code'] = p.fonts.code
      if (p.fonts?.terminal) tokens['--dsh-font-family-terminal'] = p.fonts.terminal

      return tokens
    }

    const THEMES = [
      { key: 'native', name: 'Native', taglineKey: 'tagline.native', palette: PALETTES.native },
      { key: 'boy', name: 'DSH Boy', taglineKey: 'tagline.boy', palette: PALETTES.boy },
      { key: 'os', name: 'DSH/OS', taglineKey: 'tagline.os', palette: PALETTES.os },
      { key: 'cockpit', name: 'Cockpit', taglineKey: 'tagline.cockpit', palette: PALETTES.cockpit },
      { key: 'riot', name: 'Riot', taglineKey: 'tagline.riot', palette: PALETTES.riot },
      { key: 'starry', name: 'Starry Night', taglineKey: 'tagline.starry', palette: PALETTES.starry },
    ].map(theme => ({ ...theme, scheme: theme.palette.scheme, tokens: buildTokens(theme.palette) }))

    /* theme-data:end */

    const BUILTIN_PREFERENCES = new Set(['light', 'dark', 'system'])
    const BODY_SHOP_LAYER = 'body-shop-themes:layer'

    /** Stack the theme as a token layer; the built-in theme decides light/dark colour-scheme semantics. */
    function overrideLayerFor(theme) {
      const layer = {}
      for (const [name, value] of Object.entries(theme.tokens)) {
        layer[name] = { light: value, dark: value }
      }
      return layer
    }

    /** Keep the selected Body Shop theme in sync with the saved picker. */
    function createManager(ctx, form, themes) {
      const byKey = new Map(themes.map(theme => [theme.key, theme]))
      const listeners = new Set()
      let busy = false
      let error = null
      let disposed = false
      let layerCleanup = null
      let activeKey = null
      let activeScheme = null
      let primed = false

      function readForm() {
        const snapshot = form.getSnapshot()
        const value = snapshot.status === 'ready' && snapshot.value ? snapshot.value : undefined
        const selection = value && typeof value.selection === 'string'
          ? value.selection
          : 'off'
        const fallback = value && BUILTIN_PREFERENCES.has(value.fallback)
          ? value.fallback
          : 'system'
        return { snapshot, selection, fallback }
      }

      function readState() {
        const { snapshot: formSnapshot, selection } = readForm()
        return {
          status: formSnapshot.status,
          writable: formSnapshot.writable,
          selection: formSnapshot.status === 'ready' ? selection : null,
          busy,
          error,
        }
      }

      let state = readState()

      function publish() {
        if (disposed) return
        const next = readState()
        if (next.status === state.status && next.writable === state.writable
          && next.selection === state.selection && next.busy === state.busy && next.error === state.error) return
        state = next
        for (const listener of listeners) listener()
      }

      function removeLayer() {
        const cleanup = layerCleanup
        layerCleanup = null
        activeKey = null
        activeScheme = null
        if (cleanup !== null) {
          try { cleanup() } catch (_error) { /* the layer is already gone */ }
        }
      }

      function applyCustom(theme) {
        if (disposed) return
        try {
          if (activeKey !== theme.key || layerCleanup === null) {
            const previous = layerCleanup
            layerCleanup = ctx.theme.overrideTokens(BODY_SHOP_LAYER, overrideLayerFor(theme))
            activeKey = theme.key
            activeScheme = theme.scheme
            if (previous !== null) {
              try { previous() } catch (_error) { /* replacing the layer invalidates its disposer */ }
            }
          }
          activeKey = theme.key
          activeScheme = theme.scheme
          if (ctx.theme.getTheme().preference !== theme.scheme) {
            ctx.theme.setTheme(theme.scheme)
          }
        } catch (_error) {
          error = 'save-error'
        }
      }

      function restoreAppearance(fallback, oldScheme) {
        if (oldScheme !== null && ctx.theme.getTheme().preference === oldScheme) {
          try { ctx.theme.setTheme(fallback) } catch (_error) { error = 'save-error' }
        }
      }

      function applySelection(selection, fallback) {
        if (selection === 'off') {
          if (activeKey !== null) {
            const oldScheme = activeScheme
            removeLayer()
            restoreAppearance(fallback, oldScheme)
          }
          return
        }
        const theme = byKey.get(selection)
        if (theme !== undefined) applyCustom(theme)
      }

      function captureFallback(theme, fallback) {
        const current = ctx.theme.getTheme().preference
        if (!BUILTIN_PREFERENCES.has(current) || current === theme.scheme || current === fallback) return
        Promise.resolve()
          .then(() => form.mutate([{ op: 'set', path: ['fallback'], value: current }]))
          .then(ok => { if (!ok) error = 'save-error' })
          .catch(() => { error = 'save-error' })
          .finally(() => { if (!disposed) publish() })
      }

      function applyFromForm({ recapture = false } = {}) {
        const { snapshot, selection, fallback } = readForm()
        const theme = selection !== 'off' ? byKey.get(selection) : undefined
        if (recapture && theme !== undefined && snapshot.writable) captureFallback(theme, fallback)
        applySelection(selection, fallback)
      }

      function onFormChange() {
        if (disposed) return
        const { snapshot } = readForm()
        if (!busy && snapshot.status === 'ready') {
          if (!primed) {
            primed = true
            applyFromForm({ recapture: true })
          } else {
            applyFromForm()
          }
        }
        publish()
      }

      async function choose(selection) {
        if (busy || disposed) return
        const { snapshot, selection: current, fallback: storedFallback } = readForm()
        if (snapshot.status !== 'ready' || !snapshot.writable) return
        if (current === selection) {
          error = null
          applySelection(selection, storedFallback)
          publish()
          return
        }
        const ops = [{ op: 'set', path: ['selection'], value: selection }]
        if (selection !== 'off' && current === 'off') {
          const currentPreference = ctx.theme.getTheme().preference
          const capturedFallback = BUILTIN_PREFERENCES.has(currentPreference) ? currentPreference : storedFallback
          if (capturedFallback !== storedFallback) {
            ops.push({ op: 'set', path: ['fallback'], value: capturedFallback })
          }
        }
        busy = true
        error = null
        publish()
        // Put the theme's scheme on the wire before the selection write's settings
        // refetch can return. If the write is refused, roll the temporary change back.
        if (selection !== 'off') applySelection(selection, storedFallback)
        let ok = false
        try { ok = await form.mutate(ops) } catch (_error) { ok = false }
        if (ok) {
          const fresh = readForm()
          applySelection(selection, fresh.fallback)
        } else {
          error = 'save-error'
          applySelection(current, storedFallback)
        }
        busy = false
        publish()
      }

      function start() {
        const { snapshot } = readForm()
        if (snapshot.status === 'ready') {
          primed = true
          applyFromForm({ recapture: true })
        }
        publish()
      }

      function dispose() {
        if (disposed) return
        const { fallback } = readForm()
        const oldScheme = activeScheme
        disposed = true
        removeLayer()
        if (oldScheme !== null && ctx.theme.getTheme().preference === oldScheme) {
          try { ctx.theme.setTheme(fallback) } catch (_error) { /* best effort during teardown */ }
        }
        listeners.clear()
      }

      return {
        getSnapshot() { return state },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        choose,
        start,
        onFormChange,
        dispose,
      }
    }

    const CSS = `
.dshbs-section { display: flex; flex-direction: column; gap: 18px; max-width: 720px; color: var(--dsw-alias-label-primary); }
.dshbs-heading { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dshbs-intro { margin: 6px 0 0; font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-tertiary); }
.dshbs-line { display: flex; align-items: center; gap: 8px; min-height: 18px; margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.dshbs-error { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
.dshbs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
.dshbs-card { position: relative; display: flex; flex-direction: column; gap: 9px; min-width: 0; padding: 10px; border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l2)); border-radius: var(--dsw-radius-xl, 16px); background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); cursor: pointer; transition: border-color .16s ease, background-color .16s ease; }
.dshbs-card--follow { grid-column: 1 / -1; flex-direction: row; align-items: center; gap: 12px; }
.dshbs-card:is(.is-selected) { border-color: var(--dsw-alias-border-selected); background: var(--dsw-alias-appearance-selected-fill, var(--dsw-alias-bg-module-platform)); }
.dshbs-card:not(.is-selected):has(.dshbs-card__input:not(:disabled):not([aria-disabled="true"])):hover { background: var(--dsw-alias-interactive-bg-hover); }
.dshbs-card:has(.dshbs-card__input:focus-visible) { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }
.dshbs-card__input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.dshbs-card__input:focus-visible { outline: none; }
.dshbs-card__input[aria-disabled="true"] { cursor: progress; }
.dshbs-card__input:disabled { cursor: default; }
.dshbs-card:has(.dshbs-card__input:disabled),
.dshbs-card:has(.dshbs-card__input[aria-disabled="true"]) { opacity: .62; }
.dshbs-card__copy { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; min-width: 0; flex: 1; }
.dshbs-card__name { flex: 1; min-width: 0; font-size: 13px; line-height: 18px; font-weight: 600; }
.dshbs-card__tag { flex-basis: 100%; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dshbs-card__badge { flex: none; padding: 2px 7px; border-radius: 999px; background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-label-on-color); font-size: 11px; line-height: 15px; white-space: nowrap; }
.dshbs-preview { display: flex; flex-direction: column; gap: 4px; height: 82px; min-width: 0; padding: 6px; overflow: hidden; border: 1px solid; border-radius: 8px; }
.dshbs-preview--follow { flex: 0 0 86px; height: 54px; min-height: 54px; padding: 0; background: linear-gradient(90deg, #F5F0E7 0 50%, #0C1020 50% 100%); }
.dshbs-preview__chrome { display: flex; align-items: center; gap: 3px; flex: none; height: 8px; padding: 0 2px; border: 1px solid; border-radius: 3px; }
.dshbs-preview__chrome i { display: block; width: 3px; height: 3px; border-radius: 50%; opacity: .7; }
.dshbs-preview__body { display: flex; flex: 1; gap: 4px; min-height: 0; }
.dshbs-preview__side { display: flex; flex: 0 0 18%; flex-direction: column; gap: 3px; padding: 4px 3px; border: 1px solid; border-radius: 3px; }
.dshbs-preview__side i { display: block; height: 3px; border-radius: 2px; opacity: .6; }
.dshbs-preview__side i:first-child { width: 70%; opacity: .95; }
.dshbs-preview__chat { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }
.dshbs-preview__bubble { display: block; width: 56%; height: 10px; margin-left: auto; border-radius: 5px; }
.dshbs-preview__line { display: block; height: 3px; border-radius: 2px; opacity: .5; }
.dshbs-preview__line--short { width: 52%; }
.dshbs-preview__composer { display: block; height: 10px; margin-top: auto; border: 1px solid; border-radius: 3px; }
.dshbs-preview--follow::after { content: ""; display: block; width: 50%; height: 100%; background: transparent; }
.dshbs-footnote { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
@media (max-width: 480px) {
  .dshbs-grid { grid-template-columns: 1fr; }
  .dshbs-preview { height: 76px; }
  .dshbs-card--follow .dshbs-preview { height: 48px; min-height: 48px; flex-basis: 76px; }
}
`

    function ThemePreview({ theme }) {
      const p = theme.palette
      const light = p.scheme === 'light'
      const line2 = p.lines?.[1] ?? alpha(p.ink, light ? 12 : 15)
      return h('span', {
        className: 'dshbs-preview', 'aria-hidden': true,
        style: { background: p.base, borderColor: line2, color: p.ink },
      },
        h('span', { className: 'dshbs-preview__chrome', style: { background: p.layer1, borderColor: line2 } },
          h('i', { style: { background: p.action } }),
          h('i', { style: { background: p.ink3 } }),
          h('i', { style: { background: p.ink3 } }),
        ),
        h('span', { className: 'dshbs-preview__body' },
          h('span', { className: 'dshbs-preview__side', style: { background: p.sidebar, borderColor: line2 } },
            h('i', { style: { background: p.action } }),
            h('i', { style: { background: p.ink3 } }),
            h('i', { style: { background: p.ink3 } }),
          ),
          h('span', { className: 'dshbs-preview__chat' },
            h('span', { className: 'dshbs-preview__bubble', style: { background: p.accent } }),
            h('span', { className: 'dshbs-preview__line', style: { background: p.ink3 } }),
            h('span', { className: 'dshbs-preview__line dshbs-preview__line--short', style: { background: p.ink3 } }),
            h('span', { className: 'dshbs-preview__composer', style: { background: p.layer1, borderColor: line2 } }),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'theme', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en: EN, es: ES, zh: ZH }), 'body-shop: dictionaries')

        const form = ctx.configForms.get(SETTINGS_NAMESPACE)

        // Third-party theme ids are not durable in ui-theme: the built-in theme
        // service adopts its saved Light/Dark/System value whenever it refetches.
        // Keep the layer independent of that preference and set the matching scheme
        // explicitly; the saved fallback restores the user's previous appearance.
        // Do not react to theme/change preferences: those can be echoes of a theme's
        // own scheme write and can arrive before this plugin's selection in another
        // browser. Follow DSH appearance is the explicit exit.
        const manager = createManager(ctx, form, THEMES)

        ctx.effect(() => {
          const offForm = form.subscribe(() => { manager.onFormChange() })
          manager.start()
          return () => {
            offForm()
            manager.dispose()
          }
        }, 'body-shop: selection')

        function BodyShopSection({ t: translate }) {
          const headingId = React.useId()
          const radioName = `dsh-body-shop-theme-${headingId}`
          const state = useSyncExternalStore(manager.subscribe, manager.getSnapshot, manager.getSnapshot)
          const inactive = state.status !== 'ready' || !state.writable
          const busy = state.busy
          const selected = state.selection

          function radio(key, checked, label) {
            return h('input', {
              type: 'radio',
              name: radioName,
              value: key,
              checked,
              disabled: inactive,
              className: 'dshbs-card__input',
              'aria-label': label,
              'aria-disabled': inactive || busy ? 'true' : undefined,
              onClick: (event) => { if (busy) event.preventDefault() },
              onKeyDown: (event) => {
                if (busy && [' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
                  event.preventDefault()
                }
              },
              onChange: () => { if (!busy) void manager.choose(key) },
            })
          }

          const cards = []
          cards.push(h('label', {
            key: 'off',
            className: `dshbs-card dshbs-card--follow${selected === 'off' ? ' is-selected' : ''}`,
          },
            radio('off', selected === 'off', translate('followTitle')),
            h('span', { className: 'dshbs-preview dshbs-preview--follow', 'aria-hidden': true }),
            h('span', { className: 'dshbs-card__copy' },
              h('span', { className: 'dshbs-card__name' }, translate('followTitle')),
              selected === 'off' ? h('span', { className: 'dshbs-card__badge' }, translate('inUse')) : null,
              h('span', { className: 'dshbs-card__tag' }, translate('followDesc')),
            ),
          ))

          for (const theme of THEMES) {
            const isSelected = selected === theme.key
            cards.push(h('label', {
              key: theme.key,
              className: `dshbs-card${isSelected ? ' is-selected' : ''}`,
            },
              radio(theme.key, isSelected, `${theme.name} — ${translate(theme.taglineKey)}`),
              h(ThemePreview, { theme }),
              h('span', { className: 'dshbs-card__copy' },
                h('span', { className: 'dshbs-card__name' }, theme.name),
                isSelected ? h('span', { className: 'dshbs-card__badge' }, translate('inUse')) : null,
                h('span', { className: 'dshbs-card__tag' }, translate(theme.taglineKey)),
              ),
            ))
          }

          let line = null
          if (state.status === 'loading') line = translate('loading')
          else if (state.status === 'unavailable') line = translate('unavailable')
          else if (!state.writable) line = translate('readOnly')
          else if (state.busy) line = translate('applying')

          return h('section', { className: 'dshbs-section', 'aria-labelledby': headingId },
            h('style', null, CSS),
            h('div', null,
              h('h2', { className: 'dshbs-heading', id: headingId }, translate('heading')),
              h('p', { className: 'dshbs-intro' }, translate('intro')),
            ),
            line === null ? null : h('p', { className: 'dshbs-line', role: 'status' }, line),
            state.error === 'save-error' ? h('p', { className: 'dshbs-error', role: 'alert' }, translate('saveError')) : null,
            h('div', { className: 'dshbs-grid', role: 'radiogroup', 'aria-label': translate('groupLabel') }, cards),
            h('p', { className: 'dshbs-footnote' }, translate('footnote')),
          )
        }

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'body-shop',
          order: 30,
          label: () => ctx.locale.bind(NS)('nav'),
          locale: NS,
        }, BodyShopSection))

        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: 'body-shop',
        }, ({ size = 16 }) => h('svg', {
          width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true, focusable: 'false',
        },
          h('rect', { x: 1.5, y: 1.5, width: 5, height: 5, rx: 1.2, fill: 'currentColor' }),
          h('rect', { x: 9.5, y: 1.5, width: 5, height: 5, rx: 1.2, fill: 'currentColor', opacity: 0.45 }),
          h('rect', { x: 1.5, y: 9.5, width: 5, height: 5, rx: 1.2, fill: 'currentColor', opacity: 0.45 }),
          h('rect', { x: 9.5, y: 9.5, width: 5, height: 5, rx: 1.2, fill: 'currentColor' }),
        )))
      },
    }
  },
})
