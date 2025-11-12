import { Game } from './core/Game.js';
import { DebugConsole } from './systems/DebugConsole.js';

// Initialize debug console first (captures all errors)
const debugConsole = new DebugConsole();

// Initialize game when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('game-container');
    const game = new Game(container);
    game.start();

    // Test the debug console
    console.log('Game initialization complete');
});
