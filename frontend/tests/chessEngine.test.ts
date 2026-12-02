import { 
    describe, 
    it,
    expect,
    beforeEach,
 } from "vitest";

import { chessEngine } from "../src/utils";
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
    it("isInsideBoard", async () => {
        const res = chessEngine.isInsideBoard(0, 0);
        expect(res).toBe(true);
    });

    it("getPiece", async () => {
        const piece: chessTypes.Piece = {
            type: "king",
            color: "black",
        }

        const blackKing = chessEngine.getPiece(board, 0, 4);

        expect(blackKing).toEqual(piece);
    });

    it("slidingMoves", async () => {
        const piece: chessTypes.Piece = {
            type: "rook",
            color: "white",
        }

        board[0][0] = piece;
        const ROOK_DIRECTIONS = [
            [-1, 0], [1, 0], [0, -1], [0, 1],
        ];

        const moves = chessEngine.slidingMoves(board, 0, 0, piece, ROOK_DIRECTIONS);

        expect(moves[0].from).toBeDefined();
    });

    it("stepMoves", async () => {
        const piece: chessTypes.Piece = {
            type: "king",
            color: "white",
        }

        board[0][0] = piece;
        
        const KING_OFFESTS = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],          [0, 1],
            [1, -1], [1, 0], [1, 1],
        ];

        const moves = chessEngine.stepMoves(board, 0, 0, piece, KING_OFFESTS);

        expect(moves[0].from).toBeDefined();
    });

    it("pawnMoves", async () => {
        const piece: chessTypes.Piece = {
            type: "pawn",
            color: "black",
        }

        const moves = chessEngine.pawnMoves(board, 1, 0, piece, null);
        
        expect(moves[0].from).toBeDefined();
    });

    it("findKing", async () => {
        const blackKing = chessEngine.findKing(board, "black");

        expect(blackKing).toEqual([0, 4]);
    });

    it("isSquareAttacked attacked", async () => {
        board[0][0] = {
            type: "queen",
            color: "white",
        }
        const isSquareAttacked = chessEngine.isSquareAttacked(board, 0, 1, "white");

        expect(isSquareAttacked).toBe(true);
    });

    it("isSquareAttacked not attacked", async () => {
        const isSquareAttacked = chessEngine.isSquareAttacked(board, 0, 1, "white");

        expect(isSquareAttacked).toBe(false);
    });

    it("getLegalMoves", async () => {
        const moves = chessEngine.getLegalMoves(state, 1, 1);

        moves.map(move => {
            expect(move.from).toBeDefined();
            expect(move.to).toBeDefined();
        });
    });

    it("isInCheck in check", async () => {
        board[7][3] = {
            type: "queen",
            color: "black",
        }
        
        const isInCheck = chessEngine.isInCheck(board, "white");

        expect(isInCheck).toBe(true);
    });

    it("isInCheck not in check", async () => {
        const isInCheck = chessEngine.isInCheck(board, "white");

        expect(isInCheck).toBe(false);
    });

    it("hasLegalMoves", async () => {
        const moves = chessEngine.hasLegalMoves(state, "white");

        expect(moves).toBe(true);
    });

    it("getGameStatus game", async () => {
        const status = chessEngine.getGameStatus(state, "white");

        expect(status).toBe(null);
    });

    it("getGameStatus check", async () => {
        board[7][3] = {
            type: "queen",
            color: "black",
        }
        const status = chessEngine.getGameStatus(state, "white");

        expect(status).toBe("check");
    });

    it("getGameStatus chekmate", async () => {
        board[7][3] = {
            type: "queen",
            color: "black",
        }
        board[7][5] = {
            type: "queen",
            color: "black",
        }
        const status = chessEngine.getGameStatus(state, "white");

        expect(status).toBe("checkmate");
    });

    it("getGameStatus stalemate", async () => {
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                board[i][j] = {
                    type: "none",
                    color: "black"
                }
            }
        }

        board[0][0] = {
            type: "king",
            color: "black",
        }

        board[7][7] = {
            type: "king",
            color: "white",
        }

        board[6][1] = {
            type: "rook",
            color: "black",
        }

        board[1][6] = {
            type: "rook",
            color: "black",
        }

        const status = chessEngine.getGameStatus(state, "white");

        expect(status).toBe("stalemate");
    });

    it("applyMove", async () => {
        const move: chessTypes.Move = {
            from: [6, 6],
            to: [6, 5],
        }
        chessEngine.applyMove(state, move)
        const pawn = chessEngine.getPiece(board, 6, 5);
        const piece: chessTypes.Piece = {
            type: "pawn",
            color: "white",
        }

        expect(pawn).toEqual(piece);
    });

    it("canCastle queen side", async () => {
        const emptyPiece: chessTypes.Piece = {
            type: "none",
            color: "black",
        }
        board[7][1] = emptyPiece;
        board[7][2] = emptyPiece;
        board[7][3] = emptyPiece;
        const result = chessEngine.canCastle(board, "white", "queen", state.castlingRights);

        expect(result).toBe(true);
    });

    it("canCastle king side", async () => {
        const emptyPiece: chessTypes.Piece = {
            type: "none",
            color: "black",
        }
        board[7][5] = emptyPiece;
        board[7][6] = emptyPiece;
        const result = chessEngine.canCastle(board, "white", "king", state.castlingRights);

        expect(result).toBe(true);
    });

    it("getCastlingMoves", async () => {
        const emptyPiece: chessTypes.Piece = {
            type: "none",
            color: "black",
        }
        board[7][5] = emptyPiece;
        board[7][6] = emptyPiece;

        const moves = chessEngine.getCastlingMoves(board, "white", state.castlingRights);

        moves.map(move => {
            expect(move.from).toBeDefined();
            expect(move.to).toBeDefined();
        });
    });

    it("updateCastlingMoves king move", async () => {
        board[7][5] = {
            type: "none",
            color: "black",
        }
        const move: chessTypes.Move = {
            from: [7, 4],
            to: [7, 5],
        }

        const movingPiece: chessTypes.Piece = {
            type: "king",
            color: "white",
        }

        const capturedPiece: chessTypes.Piece = {
            type: "none",
            color: "black",
        }

        const result = chessEngine.updateCastlingMoves(move, movingPiece, capturedPiece, state.castlingRights);

        expect(result.whiteKingMoved).toBe(true);
        expect(result.whiteKingSide).toBe(false);
        expect(result.whiteQueenSide).toBe(false);
    });
    
    it("updateCastlingMoves normal move", async () => {
        const move: chessTypes.Move = {
            from: [6, 4],
            to: [6, 5],
        }

        const movingPiece: chessTypes.Piece = {
            type: "pawn",
            color: "white",
        }

        const capturedPiece: chessTypes.Piece = {
            type: "none",
            color: "black",
        }

        const result = chessEngine.updateCastlingMoves(move, movingPiece, capturedPiece, state.castlingRights);

        expect(result.whiteKingMoved).toBe(false);
        expect(result.whiteKingSide).toBe(true);
        expect(result.whiteQueenSide).toBe(true);
    });
});

describe("negative", () => {
    it("isInsideBoard", async () => {
        const res = chessEngine.isInsideBoard(8, 8);
        expect(res).toBe(false);
    });

    it("getPiece", async () => {
        board[0][4] = {
            type: "none",
            color: "black",
        }
        const blackKing = chessEngine.getPiece(board, 0, 4);
        
        const emptyPiece: chessTypes.Piece = {
            type: "none",
            color: "black",
        }
        expect(blackKing).toEqual(emptyPiece);
    });

    it("findKing", async () => {
        board[0][4] = {
            type: "bishop",
            color: "black",
        };

        expect(() => chessEngine.findKing(board, "black")).toThrow();
    });

    it("getLegalMoves", async () => {
        const moves = chessEngine.getLegalMoves(state, 5, 5);

        expect(moves).toEqual([]);
    });
});