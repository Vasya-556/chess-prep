import { chessMinMax } from "../utils";
import { chessTypes } from "../types";

const aiMove = (depth: number, state: chessTypes.GameState, currentTurn: "white" | "black" )=> {
    return chessMinMax.evaluatePossibleMoves(depth, state, currentTurn);
};

self.addEventListener("message", (event) => {
    const data = event.data;

    const result = aiMove(data.depth, data.state, data.currentTurn);
    postMessage(result);
});