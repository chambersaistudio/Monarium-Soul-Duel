// One finger owns steering; other fingers can hold Run or use the HUD.
export class Thumbstick {
  constructor() { this.reset(); }
  reset() {
    this.id = null;
    this.x = this.y = this.offsetX = this.offsetY = 0;
  }
  begin(id, x, y, bounds) {
    if (this.id !== null) return false;
    this.id = id;
    this.centerX = bounds.left + bounds.width / 2;
    this.centerY = bounds.top + bounds.height / 2;
    this.radius = Math.max(1, Math.min(bounds.width, bounds.height) * .27);
    this.move(id, x, y);
    return true;
  }
  move(id, x, y) {
    if (this.id === null || id !== this.id) return false;
    const dx = x - this.centerX, dy = y - this.centerY;
    const distance = Math.hypot(dx, dy);
    const scale = Math.min(1, this.radius / (distance || 1));
    this.offsetX = dx * scale;
    this.offsetY = dy * scale;
    // Keep the approved walking speed and gait, regardless of thumb pressure.
    const active = distance > Math.max(6, this.radius * .18);
    this.x = active ? dx / distance : 0;
    this.y = active ? dy / distance : 0;
    return true;
  }
  end(id) {
    if (this.id === null || id !== this.id) return false;
    this.reset();
    return true;
  }
}
