
// handles player input 
// TODO: add touchscreen controls
 class PlayerControls {
    constructor(player) {
        this.player = player;
        // tracks which keys are currently held down
        this.keys = {
            'ArrowUp': false,
            'ArrowDown': false,
            'ArrowLeft': false,
            'ArrowRight': false,
            'KeyZ': false, // left rotation
            'KeyC': false, // right rotation
            'KeyX': false // shoot
        };

        document.addEventListener('keydown', this._onKeyDown.bind(this));
        document.addEventListener('keyup', this._onKeyUp.bind(this));
    }

    _onKeyDown(event) {
        this.keys[event.code] = true;
    }

    _onKeyUp(event) {
        this.keys[event.code] = false;
    }

    // reads the held keys and moves/rotates/shoots the player accordingly
    update() {
        if (this.keys['ArrowLeft']) {
            this.player.velocity.x -= accelerationSpeed;
        }
        if (this.keys['ArrowRight']) {
            this.player.velocity.x += accelerationSpeed;
        }
        if (this.keys['ArrowUp']) {
            this.player.velocity.y -= accelerationSpeed;
        }
        if (this.keys['ArrowDown']) {
            this.player.velocity.y += accelerationSpeed;
        }
        if (this.keys['KeyZ']) {
            this.player.rotation -= rotationSpeed;
        }
        if (this.keys['KeyC']) {
            this.player.rotation += rotationSpeed;
        }
        if (this.keys['KeyX']) {
            this.player.shoot();
        }

        this.player.update();
    }

}