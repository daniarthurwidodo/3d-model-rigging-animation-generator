import { theme, type ThemeConfig } from 'antd'

const INK = '#18181b'
const PAPER = '#f4f4f5'
const WHITE = '#ffffff'
/** Only the Regular font files are bundled. A heavier weight would be faked by the browser. */
const REGULAR_WEIGHT = 400

/** Keep these surface colors in step with the variables in css/app.css. */
export function buildTheme(isDark: boolean): ThemeConfig {
  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: isDark ? PAPER : INK,
      colorTextLightSolid: isDark ? INK : WHITE,
      colorBgElevated: isDark ? INK : WHITE,
      fontFamily: "'Asap', system-ui, sans-serif",
      fontWeightStrong: REGULAR_WEIGHT,
      borderRadius: 8,
    },
    components: {
      Tabs: {
        colorBorderSecondary: 'transparent',
        horizontalMargin: '0',
        horizontalItemPadding: '6px 0',
      },
      Button: { fontWeight: REGULAR_WEIGHT, primaryShadow: 'none', defaultShadow: 'none' },
    },
  }
}
