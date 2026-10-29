const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('IndicatorCalibrator - showToast', () => {
  let dom;
  let window;
  let document;
  let vueApp;

  beforeEach((done) => {
    jest.useFakeTimers();

    const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

    // We only need the inline script content. Remove the <script src="vue.global.prod.js"> to prevent jsdom loading errors
    const htmlWithoutExternalVue = html.replace(/<script src="vue\.global\.prod\.js"><\/script>/, '');

    // Load JSDOM and execute scripts
    dom = new JSDOM(htmlWithoutExternalVue, {
      runScripts: 'dangerously'
    });

    window = dom.window;
    document = window.document;

    // Define Vue on window manually by running the vue code
    const vueCode = fs.readFileSync(path.resolve(__dirname, '../vue.global.prod.js'), 'utf8');
    dom.window.eval(vueCode);

    // Give it a moment to initialize the DOM and Vue
    setTimeout(() => {
        // The inline script in the html will have run, but without Vue defined it might have failed.
        // We evaluate it again explicitly.
        const scripts = Array.from(document.querySelectorAll('script'));
        const inlineScript = scripts.find(s => s.textContent.includes('createApp('));
        if (inlineScript) {
            // Replace the app mount to something we can catch if it wasn't caught initially
            let code = inlineScript.textContent;
            try {
                dom.window.eval(code);
            } catch (e) {
                console.error("Eval error", e);
            }
        }

        // The app might take a tick to be fully reactive
        window.setTimeout(() => {
            vueApp = window.__VUE_APP__;
            done();
        }, 10);
    }, 10);

    jest.advanceTimersByTime(20);
  });

  afterEach(() => {
    jest.useRealTimers();
    if (vueApp && vueApp.unmount) {
        vueApp.unmount();
    }
  });

  test('showToast sets message and visibility correctly', () => {
    expect(vueApp).toBeDefined();

    // Initial state
    expect(vueApp.toastVisible).toBe(false);
    expect(vueApp.toastMessage).toBe('');

    // Call showToast
    const testMessage = 'Calibration successful!';
    vueApp.showToast(testMessage);

    // Verify immediate state change
    expect(vueApp.toastMessage).toBe(testMessage);
    expect(vueApp.toastVisible).toBe(true);

    // Advance time by 2199ms (just before timeout)
    jest.advanceTimersByTime(2199);
    expect(vueApp.toastVisible).toBe(true); // Should still be visible

    // Advance time to trigger timeout
    jest.advanceTimersByTime(1);
    expect(vueApp.toastVisible).toBe(false); // Should now be hidden
  });

  test('consecutive showToast calls reset the timer', () => {
    const msg1 = 'First Message';
    const msg2 = 'Second Message';

    vueApp.showToast(msg1);
    expect(vueApp.toastMessage).toBe(msg1);
    expect(vueApp.toastVisible).toBe(true);

    // Advance time by 1000ms
    jest.advanceTimersByTime(1000);
    expect(vueApp.toastVisible).toBe(true);

    // Call showToast again before the first one hides
    vueApp.showToast(msg2);
    expect(vueApp.toastMessage).toBe(msg2);
    expect(vueApp.toastVisible).toBe(true);

    // Advance time by another 1500ms
    // If timer wasn't cleared, total time would be 2500ms > 2200ms and it would hide early
    jest.advanceTimersByTime(1500);
    expect(vueApp.toastVisible).toBe(true); // Still visible because timer was reset

    // Advance the remaining 700ms to hit 2200ms for the second call
    jest.advanceTimersByTime(700);
    expect(vueApp.toastVisible).toBe(false); // Now it should hide
  });
});
