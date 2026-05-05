if (typeof CustomEvent === 'undefined') {
  globalThis.CustomEvent = class CustomEvent extends Event {
    constructor(type, options = {}) {
      super(type, options);
      this.detail = options.detail;
    }
  };
}

import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

// Hack to polyfill node:util styleText
import util from 'node:util';
if (!util.styleText) {
  util.styleText = (style, text) => text;
}

import('./node_modules/vite/bin/vite.js');
