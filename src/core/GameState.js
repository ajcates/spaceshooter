export const GameStates = {
    PLAYING: 'playing',
    BOSS_BATTLE: 'boss_battle',
    GAME_OVER: 'game_over',
    VICTORY: 'victory',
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

    isBossBattle() {
        return this.currentState === GameStates.BOSS_BATTLE;
    }

    isVictory() {
        return this.currentState === GameStates.VICTORY;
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
