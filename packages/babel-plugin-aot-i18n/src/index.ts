import fs from 'node:fs';
import path from 'node:path';
import { NodePath, PluginObj, types as tTypes } from '@babel/core';

interface BabelPluginOptions {
  translationsDir?: string;
  defaultLocale?: string;
}

function loadTranslations(translationsPath: string, locale: string): Record<string, string> {
  const localeFile = path.extname(translationsPath).toLowerCase() === '.json'
    ? translationsPath
    : path.join(translationsPath, `${locale}.json`);

  if (!fs.existsSync(localeFile)) {
    return {};
  }

  const content = fs.readFileSync(localeFile, 'utf8');
  const parsed = JSON.parse(content) as Record<string, unknown>;

  return Object.fromEntries(
    Object.entries(parsed).filter(([, value]) => typeof value === 'string')
  ) as Record<string, string>;
}

export default function babelCompiler(
  { types: t }: { types: typeof tTypes },
  options: BabelPluginOptions = {}
): PluginObj {
  const translationsDir = options.translationsDir ?? process.cwd();
  const defaultLocale = options.defaultLocale ?? 'en';
  const translations = loadTranslations(translationsDir, defaultLocale);

  return {
    name: 'babel-plugin-react-aot-i18n',
    visitor: {
      CallExpression(path: NodePath<tTypes.CallExpression>) {
        const callee = path.node.callee;
        if (!t.isIdentifier(callee, { name: 't' })) return;

        const [keyArg] = path.node.arguments;
        if (!t.isStringLiteral(keyArg)) return;

        const translationKey = keyArg.value;
        const resultText = translations[translationKey];

        if (resultText) {
          path.replaceWith(t.stringLiteral(resultText));
        }
      },
      ImportDeclaration(path: NodePath<tTypes.ImportDeclaration>) {
        // Strips the import of the macro out of the file layout entirely
        if (path.node.source.value === 'babel-plugin-react-aot-i18n') {
          path.remove();
        }
      }
    }
  };
}
