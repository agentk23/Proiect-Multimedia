
// the player's ship: movement, shooting, and getting hit
 class Player {
  constructor(canvas) {
    this.canvas = canvas;
    // starts in the middle of the screen
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.ctx = canvas.getContext("2d");
    this.size = playerSize;
    this.color = playerColor;
    this.velocity = {
      x: 0,
      y: 0,
    }
    this.rotation = 0;
    this.bullets = [];
    this.lastShotTime = 0; // used to limit fire rate
    this.flickerEndTime = 0; // while now < this, player is invincible and flickers
  }
  // starts the invincibility/flicker window after getting hit
  startFlicker() {
    this.flickerEndTime = Date.now() + 2000;
  }
  draw() {
    this.bullets.forEach(bullet => bullet.draw(this.ctx));

    // skip drawing the ship every other 100ms while flickering, to make it blink
    if (Date.now() < this.flickerEndTime && Math.floor(Date.now() / 100) % 2 === 0) {
      return;
    }

    // draw the ship as a simple triangle pointing in the direction it's facing
    this.ctx.save();
    this.ctx.translate(this.x, this.y);
    this.ctx.rotate(this.rotation);
    this.ctx.beginPath();
    this.ctx.strokeStyle = this.color;
    this.ctx.moveTo(this.size, 0);
    this.ctx.lineTo(-this.size * 0.5, -this.size * 0.5);
    this.ctx.lineTo(-this.size * 0.5, this.size * 0.5);
    this.ctx.closePath();
    this.ctx.stroke();
    this.ctx.restore();
  }
  // fires a bullet, capped at 3 on screen and once every 200ms
  shoot(){
    if (this.bullets.length < 3 && Date.now() - this.lastShotTime > 200) {
      this.bullets.push(new Rocket(this));
      this.lastShotTime = Date.now();
    }
  }
  update() {
    // apply friction so the ship slows down instead of drifting forever
    this.velocity.x *= friction;
    this.velocity.y *= friction;
    this.x += this.velocity.x;
    this.y += this.velocity.y;

    // update bullets and drop the ones that flew off screen
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      this.bullets[i].update();
      if (this.bullets[i].markedForDeletion) {
        this.bullets.splice(i, 1);
      }
    }
  }
  log() {
    console.log(this.x, this.y);
  }
}
