 class Asteroid {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        // random starting position anywhere on screen
        // TODO create safezone for player when spawning asteroids
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        // random drift direction and speed
        this.velocity = {
            x: (Math.random() - 0.5) * 2,
            y: (Math.random() - 0.5) * 2
        };
        this.hp = Math.floor(Math.random() * 4) + 1;  // asteroid hp
        this.size = this.hp * 15; // hp big, circle big
        this.color = `hsl(${360 - this.hp * 30}, 100%, 50%)`;
    }

    // draws the asteroid as a circle with its remaining hp printed in the middle
    draw() {
        this.ctx.moveTo(this.x, this.y);
        this.ctx.beginPath();
        this.ctx.strokeStyle = this.color;
        this.ctx.textBaseline = "middle";
        this.ctx.textAlign = "center";
        this.ctx.font = `${this.size}px Arial`;
        this.ctx.fillStyle = this.color;
        this.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        this.ctx.fillText(this.hp, this.x, this.y)
        this.ctx.stroke();
        this.ctx.closePath();
    }

    // collisions for asteroids
    update(speedMultiplier = 1) {
        // left, right collision
        if (this.x + this.size > this.canvas.width) {
            this.x = this.canvas.width - this.size;
            this.velocity.x *= -1;
        } else if (this.x - this.size < 0) {
            this.x = this.size;
            this.velocity.x *= -1;
        }

        // top/bottom collision
        if (this.y + this.size > this.canvas.height) {
            this.y = this.canvas.height - this.size;
            this.velocity.y *= -1;
        } else if (this.y - this.size < 0) {
            this.y = this.size;
            this.velocity.y *= -1;
        }
        this.x += this.velocity.x * speedMultiplier;
        this.y += this.velocity.y * speedMultiplier;

        this.draw();
    }

    // used to decrease the hp and size of an asteroid
    hit() {
        this.hp--;
        this.size = this.hp * 15;
        this.color = `hsl(${360 - this.hp * 30}, 100%, 50%)`;
    }

    // asteroid on asteroid action (collision)
    resolveCollision(other) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const dist = Math.hypot(dx, dy);
        const minDist = this.size + other.size;
        if (dist === 0 || dist >= minDist) return; // not actually touching

        const nx = dx / dist;
        const ny = dy / dist;
        const totalSize = this.size + other.size;

        // push the pair apart so they stop overlapping
        const overlap = minDist - dist;
        this.x -= nx * overlap * (other.size / totalSize);
        this.y -= ny * overlap * (other.size / totalSize);
        other.x += nx * overlap * (this.size / totalSize);
        other.y += ny * overlap * (this.size / totalSize);

        // elastic collision along the normal, using size as mass
        const thisVelN = this.velocity.x * nx + this.velocity.y * ny;
        const otherVelN = other.velocity.x * nx + other.velocity.y * ny;
        const thisNewVelN = ((this.size - other.size) * thisVelN + 2 * other.size * otherVelN) / totalSize;
        const otherNewVelN = ((other.size - this.size) * otherVelN + 2 * this.size * thisVelN) / totalSize;

        this.velocity.x += (thisNewVelN - thisVelN) * nx;
        this.velocity.y += (thisNewVelN - thisVelN) * ny;
        other.velocity.x += (otherNewVelN - otherVelN) * nx;
        other.velocity.y += (otherNewVelN - otherVelN) * ny;
    }
}