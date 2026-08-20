
// the bullets the player shoots, called Rocket here
class Rocket {
    constructor(player) {
        this.player = player;
        this.rotation = player.rotation;
        // spawn the bullet right at the tip of the ship
        this.x = player.x + Math.cos(player.rotation) * player.size;
        this.y = player.y + Math.sin(player.rotation) * player.size;
        // fires in the direction the player is facing
        this.velocity = {
            x: Math.cos(player.rotation) * bulletSpeed,
            y: Math.sin(player.rotation) * bulletSpeed
        };
        this.size = bulletSize;
        this.color = "white";
        this.markedForDeletion = false; // deleted once it's offscreen
    }

    // rocket blueprint
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.size, 0);
        ctx.lineTo(-this.size, -this.size / 2);
        ctx.lineTo(-this.size / 2, 0);
        ctx.lineTo(-this.size, this.size / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        // mark for removal once it flies off screen
        if (this.x < 0 || this.x > this.player.canvas.width ||
            this.y < 0 || this.y > this.player.canvas.height) {
            this.markedForDeletion = true;
        }
    }

}