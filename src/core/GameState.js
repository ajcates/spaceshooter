export const GameStates = {
    PLAYING: 'playing',
    GAME_OVER: 'game_over',
    PAUSED: 'paused'
};

export class GameStateManager {
    constructor() {
        this.currentState = GameStates.PLAYING;
        this.score = 0;
        this.listeners = [];
    }

    setState(newState) {
        const oldState = this.currentState;
        this.currentState = newState;

        console.log(`Game state changed: ${oldState} -> ${newState}`);

        this.notifyListeners(oldState, newState);
    }

    getState() {
        return this.currentState;
    }

    isPlaying() {
        return this.currentState === GameStates.PLAYING;
    }

    isGameOver() {
        return this.currentState === GameStates.GAME_OVER;
    }

    isPaused() {
        return this.currentState === GameStates.PAUSED;
    }

    addScore(points) {
        this.score += points;
    }

    getScore() {
        return this.score;
    }

    reset() {
        this.currentState = GameStates.PLAYING;
        this.score = 0;
        console.log('Game state reset');
    }

    addListener(callback) {
        this.listeners.push(callback);
    }

    removeListener(callback) {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
            this.listeners.splice(index, 1);
        }
    }

    notifyListeners(oldState, newState) {
        this.listeners.forEach(callback => {
            callback(oldState, newState);
        });
    }
}
