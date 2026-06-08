import Overlay from "./Overlay";

/** The overlay builder for the wrong pixels panel.
 * @description Shows world coordinates of pixels that don't match their template.
 * @class WindowWrongPixels
 * @since 0.93.0
 * @see {@link Overlay} for examples
 */
export default class WindowWrongPixels extends Overlay {

  /** Constructor for the wrong pixels window
   * @param {*} executor - The executing class (WindowMain)
   * @since 0.93.0
   * @see {@link Overlay#constructor}
   */
  constructor(executor) {
    super(executor.name, executor.version);
    this.window = null;
    this.windowID = 'bm-window-wrong-pixels';
    this.windowParent = document.body;
    this.templateManager = executor.apiManager?.templateManager;
  }

  /** Spawns the wrong pixels window, or closes it if already open.
   * @since 0.93.0
   */
  buildWindow() {

    if (document.querySelector(`#${this.windowID}`)) {
      document.querySelector(`#${this.windowID}`).remove();
      return;
    }

    this.window = this.addDiv({'id': this.windowID, 'class': 'bm-window'})
      .addDragbar()
        .addButton({
          'class': 'bm-button-circle',
          'textContent': '▼',
          'aria-label': 'Minimize window "Wrong Pixels"',
          'data-button-status': 'expanded'
        }, (instance, button) => {
          button.onclick = () => instance.handleMinimization(button);
          button.ontouchend = () => { button.click(); };
        }).buildElement()
        .addDiv().buildElement()
      .buildElement()
      .addDiv({'class': 'bm-window-content'})
        .addDiv({'class': 'bm-container'})
          .addHeader(2, {'textContent': 'Wrong Pixels'}).buildElement()
        .buildElement()
        .addHr().buildElement()
        .addDiv({'class': 'bm-container'})
          .addSpan({'id': 'bm-wrong-pixels-count', 'textContent': '—'}).buildElement()
        .buildElement()
        .addDiv({'class': 'bm-container bm-scrollable', 'id': 'bm-wrong-pixels-list'}, (instance, div) => {
          div.style.maxHeight = '200px';
          div.style.fontSize = 'small';
        })
        .buildElement()
        .addDiv({'class': 'bm-container bm-flex-between'})
          .addButton({'textContent': 'Copy All'}, (instance, button) => {
            button.onclick = () => this.#copyAll(button);
          }).buildElement()
          .addButton({'textContent': 'Clear'}, (instance, button) => {
            button.onclick = () => this.#clearAll();
          }).buildElement()
        .buildElement()
      .buildElement()
    .buildElement().buildOverlay(this.windowParent);

    this.handleDrag(`#${this.windowID}.bm-window`, `#${this.windowID} .bm-dragbar`);
    this.refresh();
  }

  /** Rebuilds the coordinate list from the current wrongPixelsByTile map.
   * Safe to call even when the window is closed.
   * @since 0.93.0
   */
  refresh() {
    const list = document.querySelector('#bm-wrong-pixels-list');
    const countEl = document.querySelector('#bm-wrong-pixels-count');
    if (!list || !countEl) return;

    const wrongPixelsByTile = this.templateManager?.wrongPixelsByTile;

    if (!wrongPixelsByTile || wrongPixelsByTile.size === 0) {
      countEl.textContent = 'No wrong pixels detected yet.';
      list.textContent = '';
      return;
    }

    let total = 0;
    let tileCount = 0;
    const fragment = document.createDocumentFragment();

    for (const [, pixels] of wrongPixelsByTile) {
      if (!pixels || pixels.length === 0) continue;
      tileCount++;
      total += pixels.length;
      for (const { x, y } of pixels) {
        const row = document.createElement('div');
        row.textContent = `${x}, ${y}`;
        fragment.appendChild(row);
      }
    }

    list.textContent = '';

    if (total === 0) {
      countEl.textContent = 'No wrong pixels detected yet.';
      return;
    }

    list.appendChild(fragment);
    countEl.textContent = `${total} wrong pixel${total !== 1 ? 's' : ''} across ${tileCount} tile${tileCount !== 1 ? 's' : ''}`;
  }

  /** Copies all wrong pixel coordinates to the clipboard as "x, y" lines.
   * @param {HTMLButtonElement} button - The button that triggered this action
   * @since 0.93.0
   */
  #copyAll(button) {
    const wrongPixelsByTile = this.templateManager?.wrongPixelsByTile;
    if (!wrongPixelsByTile) return;

    const lines = [];
    for (const pixels of wrongPixelsByTile.values()) {
      if (!pixels) continue;
      for (const { x, y } of pixels) {
        lines.push(`${x}, ${y}`);
      }
    }

    if (lines.length === 0) return;

    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      const original = button.textContent;
      button.textContent = 'Copied!';
      setTimeout(() => { button.textContent = original; }, 1500);
    });
  }

  /** Clears all stored wrong pixels and refreshes the panel.
   * @since 0.93.0
   */
  #clearAll() {
    if (this.templateManager?.wrongPixelsByTile) {
      this.templateManager.wrongPixelsByTile.clear();
    }
    this.refresh();
  }
}
