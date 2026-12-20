// Keyboard + mouse input. Keys are tracked as a set; discrete presses are
// queued as actions the main loop drains once per frame. Mouse drag steers,
// wheel trims throttle, clicks are reported in canvas coordinates.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.actions = [];
    this.drag = null;      // {x,y} while mouse held
    this.mouse = { x: 640, y: 400 };
    this.wheel = 0;
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.actions.push(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 800 };
    };
    canvas.addEventListener('pointerdown', (e) => {
      this.mouse = pos(e); this.drag = { ...this.mouse };
      this.actions.push('Click');
    });
    canvas.addEventListener('pointermove', (e) => { this.mouse = pos(e); });
    window.addEventListener('pointerup', () => { this.drag = null; });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault(); this.wheel += Math.sign(e.deltaY);
    }, { passive: false });
  }
  down(...codes) { return codes.some((c) => this.keys.has(c)); }
  drain() { const a = this.actions; this.actions = []; return a; }
  // Steering axes in [-1,1]: keys win, else mouse-drag offset from centre.
  axes() {
    let roll = 0, pitch = 0;
    if (this.down('ArrowLeft', 'KeyA')) roll -= 1;
    if (this.down('ArrowRight', 'KeyD')) roll += 1;
    if (this.down('ArrowUp', 'KeyW')) pitch += 1;    // pull up / climb
    if (this.down('ArrowDown', 'KeyS')) pitch -= 1;  // push down / dive
    if (!roll && !pitch && this.drag) {
      roll = Math.max(-1, Math.min(1, (this.mouse.x - 640) / 260));
      pitch = Math.max(-1, Math.min(1, (420 - this.mouse.y) / 220));
    }
    return { roll, pitch };
  }
}
