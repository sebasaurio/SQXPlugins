// Test how browser would serialize #app.innerHTML and compile it
const fs = require('fs');
const path = require('path');
console.log('__dirname:', __dirname);

const vueCode = fs.readFileSync(path.join(__dirname, 'vue.global.prod.js'), 'utf8');

// Simple DOM mock
function El(tag) {
  const attrs = [];
  const children = [];
  return {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    _attrs: attrs,
    _children: children,
    setAttribute(name, value) {
      const existing = attrs.find(a => a[0] === name);
      if (existing) existing[1] = value;
      else attrs.push([name, value]);
    },
    appendChild(child) {
      children.push(child);
      child.parentNode = this;
      return child;
    },
    get innerHTML() {
      return children.map(c => {
        if (c.nodeType === 3) return c.data;
        if (c.nodeType === 8) return '<!--' + c.data + '-->';
        const as = c._attrs.map(([k,v]) => ' ' + k + '="' + String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;') + '"').join('');
        return '<' + c.tagName.toLowerCase() + as + '>' + c.innerHTML + '</' + c.tagName.toLowerCase() + '>';
      }).join('');
    }
  };
}

function parseHTMLToList(html) {
  let i = 0;
  const list = [];
  function skipWs() { while (i < html.length && /\s/.test(html[i])) i++; }
  function parse() {
    while (i < html.length) {
      skipWs();
      if (i >= html.length) return;
      if (html[i] !== '<') {
        const next = html.indexOf('<', i);
        const text = html.substring(i, next < 0 ? html.length : next);
        if (text.trim()) list.push({nodeType: 3, data: text, parentNode: null});
        i = next < 0 ? html.length : next;
        continue;
      }
      if (html.substr(i, 4) === '<!--') {
        const end = html.indexOf('-->', i + 4);
        list.push({nodeType: 8, data: html.substring(i + 4, end), parentNode: null});
        i = end + 3;
      } else if (html[i + 1] === '/') {
        i = html.indexOf('>', i) + 1;
        return;
      } else {
        const tagMatch = html.substring(i).match(/^<(\w+)/);
        if (!tagMatch) { i++; continue; }
        const tagName = tagMatch[1].toLowerCase();
        const tagEnd = html.indexOf('>', i);
        const tagContent = html.substring(i + 1 + tagName.length, tagEnd);
        i = tagEnd + 1;
        const el = El(tagName);
        const attrRe = /\s+([\w@:-]+)(?:="([^"]*)"|'([^']*)'|([^\s>]+))?/g;
        let am;
        while ((am = attrRe.exec(tagContent)) !== null) {
          el.setAttribute(am[1], am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] !== undefined ? am[4] : '')));
        }
        if (['br','hr','img','input','meta','link'].includes(tagName) || tagContent.endsWith('/')) {
          list.push(el);
        } else {
          parse();
          list.push(el);
        }
      }
    }
  }
  parse();
  return list;
}

global.window = global;
global.document = {
  createEvent: () => {},
  createElement: El,
  createElementNS: (ns, tag) => El(tag),
  createDocumentFragment: () => El('div'),
  createTextNode: (text) => ({nodeType: 3, data: text, parentNode: null}),
  createComment: (text) => ({nodeType: 8, data: text, parentNode: null}),
  querySelector: (sel) => {
    if (sel === '#app') {
      const app = El('div');
      app.setAttribute('id', 'app');
      const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
      const start = html.indexOf('<div id="app">') + '<div id="app">'.length;
      const end = html.indexOf('</div>\n<script>', start);
      app._children = parseHTMLToList(html.substring(start, end));
      return app;
    }
    return null;
  },
  addEventListener: () => {},
  removeEventListener: () => {},
};
global.navigator = { userAgent: 'node' };
global.Element = function() {};
global.HTMLElement = function() {};
global.Node = function() {};
eval(vueCode);

const app = document.querySelector('#app');
const template = app.innerHTML;

console.log('Template length:', template.length);
console.log('=== First 600 chars (browser-serialized) ===');
console.log(template.substring(0, 600));

try {
  Vue.compile(template, {mode:'function',hoistStatic:false});
  console.log('\n✅ COMPILES OK!');
} catch(e) {
  console.log('\n❌ FAILS:', e.message);
  // Find what character causes the issue
  let lo = 0, hi = template.length;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    try { Vue.compile(template.substring(0, mid), {mode:'function',hoistStatic:false}); lo = mid; }
    catch(err) { hi = mid; }
  }
  console.log('Last OK:', lo, 'First FAIL:', hi);
  console.log('Around failure:', JSON.stringify(template.substring(Math.max(0,lo-150), hi+50)));
}