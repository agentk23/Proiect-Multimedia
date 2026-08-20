// main game class, holds all the state and runs the game loop
class Game {
    constructor(){
        this.asteroids = [];
        this.isAlive = false; 
        this.score = 0;
        this.maxLives = 3;
        this.lives = this.maxLives;
        this.lastLifeMilestone = 0; 
        this.startTimestamp = Date.now();
        this.nextSpawnTime = 0;
        this.canvas = document.querySelector("canvas");
        this.canvas.height = window.innerHeight;
        this.canvas.width = window.innerWidth;
        this.ctx = this.canvas.getContext("2d");
        this.player = new Player(this.canvas);
        this.controls = new PlayerControls(this.player);
        this.overlay = new Overlay(this.canvas);

        // press R to restart once you're dead
        document.addEventListener('keydown', (e) => {
            if (this.lives <= 0 && e.code === 'KeyR') {
                this.startGame();
            }
        });

        // stop scrolling
        window.onscroll = () => {
            window.scrollTo(0, 0);
        }

    }
    // time tracker - used for difficulty and asteroid velocity
    getGameDuration(){
        return Date.now() - this.startTimestamp;
    }
    // softReset - when the player collides with an asteroid
    startGame(softReset = false){
        if(!this.isAlive || softReset){
            if (!softReset) {
                // full start: fill up the asteroid field from scratch
                this.asteroids = [];
                while(this.asteroids.length < maxAsteroids){
                    this.spawnAsteroid();
                }
                this.nextSpawnTime = Date.now() + 2000;
            }
            // put the player back in the middle, standing still
            this.player.x = this.canvas.width / 2;
            this.player.y = this.canvas.height / 2;
            this.player.velocity = {x: 0, y: 0};
            this.player.rotation = 0;
            this.player.bullets = [];

            if(!softReset){
                // reset everything for a brand new game
                this.isAlive = true;
                this.score = 0;
                this.lives = this.maxLives;
                this.lastLifeMilestone = 0;
                this.level = 1;
                this.startTimestamp = Date.now();
            }
        }else{
            console.error("Game is already running");
        }
    }
    // clears the canvas and redraws everything for this frame
    draw(){
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for(let i = 0; i < this.asteroids.length; i++){
            this.asteroids[i].draw();
        }
        this.player.draw();
        this.overlay.draw(this.lives, this.score, this.highScores);
    }
    // called every frame from the animation loop in the entry file
    update(){
        if(this.isAlive){
            this.controls.update();
            this.player.update();
            // spawn a batch of new asteroids once it's time and we're below the cap
            if (this.asteroids.length < maxAsteroids && Date.now() > this.nextSpawnTime) {
                let spawnCount = Math.floor(Math.random() * (maxAsteroids - this.asteroids.length)) + 1;
                for (let i = 0; i < spawnCount; i++) {
                    this.spawnAsteroid();
                }
                this.nextSpawnTime = Date.now() + Math.random() * 2000 + 1000;
            }

            // asteroids get faster the longer the run goes, up to the max multiplier
            const rampProgress = Math.min(this.getGameDuration() / asteroidSpeedRampTime, 1);
            const speedMultiplier = 1 + rampProgress * (asteroidMaxSpeedMultiplier - 1);
            this.asteroids.forEach(asteroid => {
                asteroid.update(speedMultiplier);
            });
            this.resolveAsteroidCollisions();
            // check if the player touched an asteroid (skip while flickering/invincible)
            for (let asteroid of this.asteroids) {
                let dist = Math.hypot(this.player.x - asteroid.x, this.player.y - asteroid.y);
                if (dist < this.player.size + asteroid.size && Date.now() > this.player.flickerEndTime) {
                    this.lives--;
                    if (this.lives <= 0) {
                        this.isAlive = false;
                        this.saveHighScore();
                    } else {
                        // lost a life but not dead yet, respawn player in the middle with invincibility
                        this.startGame(true);
                        this.player.startFlicker();
                    }
                    return;
                }
            }
            // check bullet vs asteroid hits
            this.player.bullets.forEach(bullet => {
                this.asteroids.forEach(asteroid => {
                    let dist = Math.hypot(bullet.x - asteroid.x, bullet.y - asteroid.y);
                    if (dist < bullet.size + asteroid.size && !bullet.markedForDeletion) {
                        bullet.markedForDeletion = true;
                        if (asteroid.hp > 0) {
                            asteroid.hit();
                            if (asteroid.hp <= 0) {
                                this.score += 100;
                                this.checkLifeMilestone();
                            }
                        }
                    }
                });
            });
            // remove asteroids that got destroyed
            this.asteroids = this.asteroids.filter(asteroid => asteroid.hp > 0);
            this.draw();
        } else if (this.lives <= 0) {
            // keep drawing the game over screen even though the game stopped updating
            this.draw();
        }
    }

    // gives back a life every scoreToHealPlayer (2000) points, capped at maxLives
    checkLifeMilestone() {
        const milestone = Math.floor(this.score / scoreToHealPlayer);
        if (milestone > this.lastLifeMilestone) {
            this.lastLifeMilestone = milestone;
            if (this.lives < this.maxLives) {
                this.lives++;
            }
        }
    }

    
    spawnAsteroid() {
        let asteroid;
        let attempts = 0;
        do {
            asteroid = new Asteroid(this.canvas);
            attempts++;
        } while (
            attempts < 10 &&
            (this.asteroids.some(other => Math.hypot(asteroid.x - other.x, asteroid.y - other.y) < asteroid.size + other.size) ||
            Math.hypot(asteroid.x - this.player.x, asteroid.y - this.player.y) < asteroid.size + this.player.size + safeSpawnDistance)
        );
        this.asteroids.push(asteroid);
    }

    // checks every asteroid pair for collisions so they bounce off each other
    resolveAsteroidCollisions() {
        for (let i = 0; i < this.asteroids.length; i++) {
            for (let j = i + 1; j < this.asteroids.length; j++) {
                this.asteroids[i].resolveCollision(this.asteroids[j]);
            }
        }
    }

    // get and set scores from local storage
    saveHighScore() {
        let highScores = this.getHighScores();
        highScores.push(this.score);
        highScores.sort((a, b) => b - a);
        if (highScores.length > 5) highScores.length = 5;
        localStorage.setItem('asteroidoo_highscores', JSON.stringify(highScores));
        this.highScores = highScores;
    }

    getHighScores() {
        return JSON.parse(localStorage.getItem('asteroidoo_highscores')) || [];
    }
}