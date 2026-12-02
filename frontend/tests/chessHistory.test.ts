import { 
    describe, 
    it,
    expect,
    beforeEach,
 } from "vitest";

import { chessHistory, chessEngine } from "../src/utils";
import { chessTypes } from "../src/types";
import { acceleratedDragon } from "../src/data/";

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
    it("convertColumnToFile", async () => {
        const res1 = chessHistory.convertColumnToFile(0);
        const res2 = chessHistory.convertColumnToFile(1);
        const res3 = chessHistory.convertColumnToFile(2);

        expect(res1).toBe("a");
        expect(res2).toBe("b");
        expect(res3).toBe("c");
    });

    it("convertRowToRank", async () => {
        const res1 = chessHistory.convertRowToRank(0);
        const res2 = chessHistory.convertRowToRank(1);
        const res3 = chessHistory.convertRowToRank(2);

        expect(res1).toBe(8);
        expect(res2).toBe(7);
        expect(res3).toBe(6);
    });

    it("moveToNotation", async () => {
        const move: chessTypes.Move = {
            from: [6, 0],
            to: [5, 0]
        };

        const notation = chessHistory.moveToNotation(move, null, state);

        expect(notation).toBe("a3");
    });

    it("notationToMove", async () => {
        const notation = "a3";

        const move: chessTypes.Move = {
            from: [6, 0],
            to: [5, 0]
        };

        const result = chessHistory.notationToMove(notation, "white", state);

        expect(result.move).toEqual(move);
    });

    it("PGNParser", async () => {
        const moves = chessHistory.PGNParser(acceleratedDragon, state);

        expect(moves.length).toBeGreaterThan(0);

        moves.map(line => {
            line.map(move => {
                expect(move.from).toBeDefined();
                expect(move.to).toBeDefined();
            });
        });
    });

    it("buildHistory", async () => {
        const move1: chessTypes.Move = {
            from: [6, 0],
            to: [5, 0],
        };

        const move2: chessTypes.Move = {
            from: [1, 0],
            to: [2, 0],
        };

        const moveSet: chessTypes.Move[][] = [[move1, move2]];

        const history = chessHistory.buildHistory(moveSet, state);

        expect(history).toHaveLength(1);
        expect(history[0].moves).toEqual(moveSet[0]);
        expect(history[0].afterBoards).toHaveLength(2);

        expect(history[0].afterBoards[0][5][0]).toEqual({
            type: "pawn",
            color: "white",
        });

        expect(history[0].afterBoards[1][2][0]).toEqual({
            type: "pawn",
            color: "black",
        });
    });
});

describe("negative", () => {
    it("convertColumnToFile", async () => {
        const res = chessHistory.convertColumnToFile(10);

        expect(res).toBe(undefined);
    });
});