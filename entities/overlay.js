// draws the UI on top of the game: hearts, score, and the game over screen
 class Overlay {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
    }

    draw(lives, score, highScores = []) {
        this.drawHearts(lives);
        this.drawScore(score);
        if (lives <= 0) {
            this.drawGameOver(score, highScores);
        }
    }

    // display lives(<3 hearts) of player
    drawHearts(lives) {
        this.ctx.fillStyle = "white";
        for (let i = 0; i < lives; i++) {
            const size = 20;
            const x = this.canvas.width - 70 - (i * 30);
            const y = this.canvas.height - 70;
            this.ctx.beginPath();
            // heart shape made out of 4 bezier curves
            this.ctx.moveTo(x, y + size / 3);
            this.ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size / 4);
            this.ctx.bezierCurveTo(x - size / 2, y + size / 2, x, y + size, x, y + size);
            this.ctx.bezierCurveTo(x, y + size, x + size / 2, y + size / 2, x + size / 2, y + size / 4);
            this.ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 4);
            this.ctx.fill();
        }
    }

    // displays the score
    drawScore(score) {
        this.ctx.save();
        this.ctx.strokeStyle = "white";
        this.ctx.textAlign = "left";
        this.ctx.font = "30px Arial";
        this.ctx.strokeText(`Score: ${score}`, 50, this.canvas.height - 50);
        this.ctx.restore();
    }

    // losing overlay - displays scores - top 5 using localstorage
    drawGameOver(score, highScores) {
        this.ctx.save();
        this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)"; // overlay
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = "white";
        this.ctx.textAlign = "center";
        this.ctx.font = "50px Arial";
        this.ctx.fillText("GAME OVER", this.canvas.width / 2, this.canvas.height / 2 - 100);
        this.ctx.font = "30px Arial";
        this.ctx.fillText(`Score: ${score}`, this.canvas.width / 2, this.canvas.height / 2 - 50);

        this.ctx.font = "24px Arial";
        this.ctx.fillText("High Scores:", this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.font = "20px Arial";
        highScores.forEach((s, index) => {
            this.ctx.fillText(`${index + 1}. ${s}`, this.canvas.width / 2, this.canvas.height / 2 + 30 + (index * 25));
        });

        this.ctx.fillStyle = "white";
        this.ctx.font = "16px Arial";
        this.ctx.fillText("Press R to restart", this.canvas.width / 2, this.canvas.height / 2 + 180);
        this.ctx.restore();
    }
}