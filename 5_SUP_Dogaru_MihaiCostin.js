// entry point, creates the game and kicks things off
let game = new Game();
game.startGame();

// game loop, keeps calling itself every frame via requestAnimationFrame
function animate(){
    game.update();
    requestAnimationFrame(animate);
}
animate();