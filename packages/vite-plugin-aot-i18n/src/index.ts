import type { Plugin, UserConfig } from 'vite';
import babel from '@rollup/plugin-babel';
import type { LocaleShortCode } from './locales';

export interface PluginOptions {
  locales: LocaleShortCode[];
  defaultLocale: LocaleShortCode;
  translationsDir: string;
}

export default function vitePluginReactAotI18n(options: PluginOptions): Plugin {
  return {
    name: 'vite-plugin-react-aot-i18n',
    enforce: 'pre',
    config(): UserConfig {
      return {
        plugins: [
          babel({
            babelHelpers: 'bundled',
            extensions: ['.js', '.jsx', '.ts', '.tsx'],
            plugins: [
              // Connects your independent Babel module by string name
              ['babel-plugin-react-aot-i18n', options]
            ]
          })
        ]
      };
    }
  };
}
