import { create } from "zustand";
import type { chessTypes } from "../types";
import { generateBoard } from "../utils/chessEngine";

type GameStateStore = {
    board: chessTypes.Piece[][],
    setBoard: (board: chessTypes.Piece[][]) => void,

    gameStatus: "check" | "checkmate" | "stalemate" | null,
    setGameStatus: (status: "check" | "checkmate" | "stalemate" | null) => void,

    promotion: "queen" | "rook" | "bishop" | "knight",
    setPromotion: (promotion: "queen" | "rook" | "bishop" | "knight") => void,

    enPassantTarget: [number, number] | null,
    setEnPassantTarget: (target: [number, number] | null) => void,

    castlingRights: {
        whiteKingMoved: boolean,
        blackKingMoved: boolean,
        whiteKingSide: boolean,
        whiteQueenSide: boolean,
        blackKingSide: boolean,
        blackQueenSide: boolean,
    },
    setCastlingRights: (rights: GameStateStore["castlingRights"]) => void,
}

const gameStateStore = create<GameStateStore>((set) => ({
    board: generateBoard(),
    setBoard: (board) => {set({ board: board})},

    gameStatus: null,
    setGameStatus: (gameStatus) => {set({ gameStatus: gameStatus})},

    promotion: "queen",
    setPromotion: (promotion) => {set({ promotion: promotion})},

    enPassantTarget: null,
    setEnPassantTarget: (enPassantTarget) => {set({ enPassantTarget: enPassantTarget})},

    castlingRights: {
        whiteKingMoved: false,
        blackKingMoved: false,
        whiteKingSide: true,
        whiteQueenSide: true,
        blackKingSide: true,
        blackQueenSide: true,
    },
    setCastlingRights: (rights) => {set({ castlingRights: rights })},
}));

export {
    gameStateStore
}