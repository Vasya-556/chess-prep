import { 
    describe, 
    it,
    expect,
    beforeEach,
 } from "vitest";

import { chessMinMax, chessEngine } from "../src/utils";
import { chessTypes } from "../src/types";

let board: chessTypes.Piece[][];
let state: chessTypes.GameState;

beforeEach(() => {
    board = chessEngine.generateBoard();

    state = {
        board,
        gameStatus: null,
        enPassantTarget: null,
        promotion: "queen",
        castlingRights: {
            whiteKingMoved: false,
            blackKingMoved: false,
            whiteKingSide: true,
            whiteQueenSide: true,
            blackKingSide: true,
            blackQueenSide: true,
        },
    }
});

describe("positive", () => {
    it("evaluateBoardMaterial", async () => {
        const result = chessMinMax.evaluateBoardMaterial(board);

        expect(result).toBe(0);
    });

    it("scanTheBoard", async () => {
        const result = chessMinMax.scanTheBoard(board);

        expect(result.whitePieces).toHaveLength(16);
    });

    it("evaluatePossibleMoves depth 0", async () => {
        const result = chessMinMax.evaluatePossibleMoves(0, state, "white");

        expect(result.score).toBe(0);
        expect(result.bestMove).toBeNull();
    });

    it("evaluatePossibleMoves depth 1", async () => {
        const result = chessMinMax.evaluatePossibleMoves(1, state, "white");

        expect(result.score).toBeTypeOf("number");
        expect(result.bestMove).not.toBeNull();
    });

    it("evaluatePossibleMoves depth 2", async () => {
        const result = chessMinMax.evaluatePossibleMoves(2, state, "white");

        expect(result.score).toBeTypeOf("number");
        expect(result.bestMove).not.toBeNull();
    });
});