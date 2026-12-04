# Wilting Flower - a web app game for friends to kill time

Two players share a room code. One sets a word; the other guesses letters.
Each wrong guess drops an orchard flower. After six misses, the plant wilts.

## Architectural decisions
- Python FastAPI backend + React/Typescript frontend
- Custom UI components live in `frontend/src/components/` (OrchardPlant art slots in `frontend/src/assets/flower/`)
- English UI for now

