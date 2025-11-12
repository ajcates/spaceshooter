# Space Shooter - Development Roadmap

## Project Vision
A mobile web game built with Pixi.js featuring top-down bullet hell gameplay with procedurally generated graphics and stunning visual effects.

## Design Decisions
- **Target**: Minimal MVP (Phases 1-3)
- **Orientation**: Portrait only
- **Controls**: Touch-to-move (ship follows finger) with tap/auto-shoot
- **Progression**: Session-only (arcade style, no persistence)

---

## MVP PHASES (Priority)

### Phase 1: Project Foundation
- [ ] Set up project structure and dependencies (Pixi.js, live-server)
- [ ] Create basic HTML canvas setup (portrait orientation)
- [ ] Implement game loop and delta time handling
- [ ] Set up module system for loose coupling
- [ ] Create viewport system optimized for portrait mobile screens

### Phase 2: Core Game Systems
- [ ] Player ship entity with procedural graphics
- [ ] Touch-to-move input system (ship follows finger position)
- [ ] Smooth movement with mobile touch events
- [ ] Collision detection system
- [ ] Simple game state management (playing, game over, restart)

### Phase 3: Combat Mechanics
- [ ] Bullet/projectile system with pooling
- [ ] Auto-shoot or tap-to-shoot mechanics
- [ ] Enemy entity base class
- [ ] Simple enemy spawning system
- [ ] Basic enemy AI (move down, simple patterns)
- [ ] Health and damage system
- [ ] Basic wave management and score display
- [ ] Game over condition and restart

---

## POST-MVP PHASES (Future Enhancement)

### Phase 4: Bullet Hell Features
- [ ] Multiple bullet patterns (spiral, spread, aimed, etc.)
- [ ] Difficulty scaling system
- [ ] Enemy variety with unique attack patterns
- [ ] Boss encounters
- [ ] Power-ups and weapon upgrades
- [ ] Scoring system

### Phase 5: Visual Effects
- [ ] Particle system foundation
- [ ] Explosion effects
- [ ] Bullet trails and glow effects
- [ ] Screen shake and impact feedback
- [ ] Background effects (stars, nebula)
- [ ] UI effects and transitions
- [ ] Death animations

### Phase 6: Audio & Polish
- [ ] Sound effects system
- [ ] Background music
- [ ] Mobile performance optimization
- [ ] Touch control refinement
- [ ] Menu system and improved UI

### Phase 7: Game Content
- [ ] Multiple levels/stages
- [ ] Enemy variety and behaviors
- [ ] Boss designs
- [ ] Difficulty modes

### Phase 8: Final Polish & Testing
- [ ] Mobile device testing (various screen sizes)
- [ ] Performance profiling and optimization
- [ ] Balance tuning
- [ ] Bug fixes
- [ ] Final visual polish
- [ ] Deployment preparation

## Technical Priorities
- Maintain loose coupling between systems
- Keep modules highly cohesive
- Use modern ES features throughout
- Optimize for mobile performance
- Procedural graphics only - no image assets
