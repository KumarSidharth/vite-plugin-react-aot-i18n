import { describe, expect, it } from 'vitest';
import { transformSync } from '@babel/core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import babelCompiler from './index';

describe('babelCompiler', () => {
  it('replaces translation calls using values from a locale file', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'babel-plugin-aot-i18n-'));
    const localeFile = path.join(tempDir, 'en.json');

    fs.writeFileSync(localeFile, JSON.stringify({ welcome_message: 'Hello from locale file' }));

    const result = transformSync(
      `import t from 'babel-plugin-react-aot-i18n'; const message = t('welcome_message');`,
      {
        filename: 'example.tsx',
        babelrc: false,
        parserOpts: { sourceType: 'module' },
        plugins: [[babelCompiler, { translationsDir: localeFile, defaultLocale: 'en' }]]
      }
    );

    expect(result?.code).toContain('Hello from locale file');
  });
});
