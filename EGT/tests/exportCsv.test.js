/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

describe('exportCsv', () => {
  let setupState;

  beforeAll(async () => {
    const vueSrc = fs.readFileSync(path.resolve(__dirname, '../vue.global.prod.js'), 'utf8');
    const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

    // Evaluate Vue
    eval(vueSrc);

    // Extract setup function
    const scriptContent = html.match(/createApp\(({[\s\S]+?})\)\.mount\('#app'\);/)[1];

    const componentStr = `(function() { const {createApp,ref,computed,onMounted,watch} = Vue; return ${scriptContent}; })()`;
    const componentDef = eval(componentStr);

    // Polyfills
    window.matchMedia = () => ({ matches: false });
    window.URL.createObjectURL = jest.fn(() => 'blob:test-url');
    window.URL.revokeObjectURL = jest.fn();

    // We can call setup directly!
    setupState = componentDef.setup();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should not export if result is missing', () => {
    setupState.result.value = null;
    setupState.exportCsv();
    expect(window.URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('should create and click a link with correctly formatted CSV', () => {
    setupState.strategy.value = { strategyName: 'TestStrategy' };
    setupState.result.value = {
      metrics: [
        {
          label: 'Test,Metric',
          realStr: '1,234.5',
          distMean: 100.1234,
          distStd: 10.1234,
          p: 0.0512,
          pctStr: '95%'
        }
      ]
    };

    const dateSpy = jest.spyOn(Date, 'now').mockReturnValue(1234567890);
    const originalCreateElement = document.createElement.bind(document);
    const createElementSpy = jest.spyOn(document, 'createElement');

    let mockAnchor = {
      click: jest.fn(),
      href: '',
      download: ''
    };

    createElementSpy.mockImplementation((tagName) => {
      if (tagName === 'a') return mockAnchor;
      return originalCreateElement(tagName);
    });

    // Mock Blob constructor
    const originalBlob = global.Blob;
    let blobContent;
    global.Blob = class Blob {
      constructor(content, options) {
        blobContent = content;
      }
    };

    setupState.exportCsv();

    expect(window.URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(mockAnchor.click).toHaveBeenCalledTimes(1);
    expect(mockAnchor.download).toBe('egt_TestStrategy_1234567890.csv');
    expect(mockAnchor.href).toBe('blob:test-url');
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('blob:test-url');

    expect(blobContent).toBeDefined();
    const csvStr = blobContent[0];
    const lines = csvStr.split('\n');
    expect(lines.length).toBe(2);
    expect(lines[0]).toBe('metric,real,random_mean,random_std,p_value,percentile');
    expect(lines[1]).toBe('Test Metric,1234.5,100.1234,10.1234,0.0512,95');

    global.Blob = originalBlob;
    createElementSpy.mockRestore();
    dateSpy.mockRestore();
  });
});
