import styles from "./Board.module.css";
import {
  useState,
  useRef,
  useMemo,
  useEffect,
} from "react"
import { appConfig } from "../../configs";
import { chessTypes } from "../../types";
import { 
  chessEngine,
  chessHistory,
 } from "../../utils";
import chessAiWorker from "../../workers/chessAi.worker?worker";
import { 
  messageStore,
  gameStateStore,
 } from "../../stores";
import * as chessData from "../../data/index";

function Board() {
  const [side, setSide] = useState<"white" | "black">("white");
  const [opening, setOpening] = useState<keyof typeof chessData>("english");

  const [mode, setMode] = useState<"ai" | "training" | "practice">("ai");
  const [currentTurn, setCurrentTurn] = useState<"white" | "black">("white");
  const [selectedSquare, setSelectedSquare] = useState<{row: number, col: number} | null>(null);
  const [selectedLegalMoves, setSelectedLegalMoves] = useState<chessTypes.Move[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const initialBoard = useMemo(() => chessEngine.generateBoard(), []);
  const [activeLineIndex, setActiveLineIndex] = useState<number>(0);
  const [historyBoard, setHistoryBoard] = useState<chessTypes.Piece[][]>(initialBoard);
  const [boardFlip, setBoardFlip] = useState<"white" | "black">(side);
  const [depth, setDepth] = useState<number>(1);

  const chessAiWorkerRef = useRef<Worker | null>(null);
  const message = messageStore();
  const gameState = gameStateStore();

  const board = gameState.board;
  const gameStatus = gameState.gameStatus;
  const promotion = gameState.promotion;
  const enPassantTarget = gameState.enPassantTarget;
  const castlingRights = gameState.castlingRights;

  const initialGameState = useMemo<chessTypes.GameState>(() => ({
    board: initialBoard,
    gameStatus: null,
    enPassantTarget: null,
    promotion,
    castlingRights: {
      whiteKingMoved: false,
      blackKingMoved: false,
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    }
  }), [initialBoard, promotion]);
  const [history, setHistory] = useState<chessTypes.HistoryLine[]>(() => {
    const moveSet = chessHistory.PGNParser(chessData[opening], initialGameState);
    
    return chessHistory.buildHistory(moveSet, initialGameState);
  });
  const getHistoryState = (lineIndex: number, positionIndex: number) => {
    let currentState = { ...initialGameState };

    for (const move of history[lineIndex].moves.slice(0, positionIndex)) {
      const result = chessEngine.applyMove(currentState, move);

      currentState = {
        ...currentState,
        board: result.board,
        enPassantTarget: result.enPassantTarget,
        castlingRights: result.castlingRights,
      }

    }
    return currentState;
  }

  const displayBoard = (board: chessTypes.Piece[][]) => {
    const result = [];
    for (let i = boardFlip === "white" ? 0 : board.length - 1; 
      boardFlip === "white" ? i < board.length : i >= 0;
      boardFlip === "white" ? i++ : i--) {
      const row = board[i]; 
      result.push(<div 
        key={`Row-${Math.abs(8 - i)}`}
        style={{"display": "inline-flex",
          "width": "30px", 
          "height": "30px",
          "verticalAlign": "middle", 
          "justifyContent": "center",
          "alignItems": "center",
        }}
      >{Math.abs(8 - i)}</div>);
      for (let j = boardFlip === "white" ? 0 : board.length - 1;
        boardFlip === "white" ? j < row.length : j >= 0; 
        boardFlip === "white" ? j++ : j--) {
        let isSelected = selectedSquare?.row === i && selectedSquare?.col === j;
        let isLegalDestination = selectedLegalMoves.some((move) => {
          return move.to[0] === i && move.to[1] === j;
        })

        if (mode !== "ai") {
          isLegalDestination = false;
        }

        if (mode !== "ai" && mode !== "practice") {
          isSelected = false;
        }

        result.push(<div
          key={`${i}-${j}`}
          onClick={() => handleSquareClick(i, j)}
          style={{"display": "inline-flex", 
            "verticalAlign": "middle", 
            "backgroundColor": isSelected ? "yellow" : isLegalDestination ? "blue" : ((i+j)%2 === 0 ? "red" : "green"), 
            "width": "50px", 
            "height": "50px",
            "justifyContent": "center",
            "alignItems": "center",
            "border": "1px solid black",
          }}>{
          board[i][j].type === "none"
            ? ""
            : <img
              src={`${appConfig.isProd ? "" : "chess-prep/"}assets/${board[i][j].color}_${board[i][j].type}.svg`}
              // src={"chess-prep/assets/" + board[i][j].color + "_" + board[i][j].type + ".svg"}
              width="30px"
              height="30px"
            />
        }</div>);
      }
      result.push(<br key={`row-${i}`}/>);
    }
    result.push(<div
      key={"Empty file"}
      style={{"display": "inline-flex",
        "width": "30px", 
        "height": "30px",
        "verticalAlign": "middle", 
        "justifyContent": "center",
        "alignItems": "center",
      }}
    ></div>);
    for (let i = boardFlip === "white" ? 0 : board.length - 1; 
      boardFlip === "white" ? i < board.length : i >= 0;
      boardFlip === "white" ? i++ : i--) {
      const abc = "abcdefgh";
      result.push(<div
        key={`File-${abc[i]}`}
        style={{"display": "inline-flex",
          "width": "50px", 
          "height": "30px",
          "verticalAlign": "middle", 
          "justifyContent": "center",
          "alignItems": "center",
        }}
      >{abc[i]}</div>)
    }
    return result;
  }

  const handleSquareClick = (row: number, col: number) => {
    if (currentTurn !== side){
      return;
    }

    if (mode === "practice") {
      const expectedMove = history[activeLineIndex]?.moves[historyIndex];

      if (!expectedMove) {
        return;
      }

      if (selectedSquare === null) {
        if (expectedMove.from[0] !== row || expectedMove.from[1] !== col) {
          return;
        }

        setSelectedSquare({row, col});
        setSelectedLegalMoves([expectedMove]);
      }
      else {
        if (expectedMove.to[0] === row && expectedMove.to[1] === col) {
          executeMove(expectedMove);
          setHistoryIndex(curr => curr + 1);
        }
        else {
          setSelectedSquare(null);
          setSelectedLegalMoves([]);
        }
      }

      return;
    }

    const selectedPiece: chessTypes.Piece = board[row][col];
    
    if (selectedSquare !== null){
      const move = selectedLegalMoves.find((move) => {
        return move.to[0] === row && move.to[1] === col
      });

      if (move !== undefined) {
        executeMove(move);
      }
      else if (selectedPiece.type !== "none" && selectedPiece.color === currentTurn){
        setSelectedSquare({row, col});
        setSelectedLegalMoves(() => chessEngine.getLegalMoves(gameState, row, col));
      }
      else {
        setSelectedSquare(null);
        setSelectedLegalMoves([]);
      }
    }
    else {
      if (selectedPiece.type === "none") {
        return;
      }
  
      if (selectedPiece.color !== currentTurn){
        return;
      }
  
      setSelectedSquare({row, col});
      setSelectedLegalMoves(() => chessEngine.getLegalMoves(gameState, row, col));
    }
  }

  const executeMove = (move: chessTypes.Move) => {
    const [fromRow, fromCol] = move.from;
    const [toRow, toCol] = move.to;

    if (board[fromRow][fromCol].color !== currentTurn || board[fromRow][fromCol].type === "none"){
      return;
    }
    
    const legalMoves = chessEngine.getLegalMoves(gameState, fromRow, fromCol);

    const requestedMove = legalMoves.find((m) => {
      return m.from[0] === fromRow && m.from[1] === fromCol && m.to[0] === toRow && m.to[1] === toCol;
    })

    if (requestedMove === undefined) {
      return;
    }

    const { newBoard, newEnPassantTarget, newCastlingRights } = chessEngine.applyMove(gameState, requestedMove);

    gameState.setBoard(newBoard);
    gameState.setEnPassantTarget(newEnPassantTarget);
    gameState.setCastlingRights(newCastlingRights);

    const status = chessEngine.getGameStatus({...gameState, board: newBoard, enPassantTarget: newEnPassantTarget, castlingRights: newCastlingRights}, currentTurn === "white" ? "black" : "white");
    
    setCurrentTurn(currentTurn === "white" ? "black" : "white");
    setSelectedSquare(null);
    setSelectedLegalMoves([]);

    gameState.setGameStatus(status);
  }

  const advanceOpponentMove = () => {
    const expectedMove = history[activeLineIndex].moves[historyIndex];

    if (!expectedMove) {
      return;
    }

    executeMove(expectedMove);

    setHistoryIndex(curr => curr + 1);
  }

  const handleRestart = (e?: React.BaseSyntheticEvent) => {
    e?.preventDefault();

    gameState.setBoard(chessEngine.generateBoard());
    setCurrentTurn("white");
    gameState.setGameStatus(null);
    setSelectedSquare(null);
    setSelectedLegalMoves([]);
    gameState.setPromotion("queen");

    gameState.setEnPassantTarget(null);
    gameState.setCastlingRights({
      whiteKingMoved: false,
      blackKingMoved: false,
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    });

    setActiveLineIndex(0);
    setHistoryIndex(0);
    setHistoryBoard(initialBoard);
  }

  const startNextLine = () => {
    const nextLineIndex = activeLineIndex + 1;

    if (nextLineIndex >= history.length) {
      return;
    }

    handleRestart();
    setActiveLineIndex(nextLineIndex);
  }

  const getHistoryPosition = (history: chessTypes.HistoryLine[], initialBoard: chessTypes.Piece[][], lineIndex: number, positionIndex: number) => {
    let position: chessTypes.Piece[][];

    if (positionIndex === 0) {
      position = initialBoard;
    }
    else {
      position = history[lineIndex].afterBoards[positionIndex - 1];
    }

    return position
  }

  const handleGoPrevious = (e? :React.BaseSyntheticEvent) => {
    e?.preventDefault();

    if (historyIndex > 0) {
      const position = getHistoryPosition(history, initialBoard, activeLineIndex, historyIndex - 1);
      
      setHistoryIndex(curr => curr - 1);

      setHistoryBoard(position);
    }
  }

  const handleGoNext = (e? :React.BaseSyntheticEvent) => {
    e?.preventDefault();

    if (historyIndex < history[activeLineIndex].moves.length) {
      const position = getHistoryPosition(history, initialBoard, activeLineIndex, historyIndex + 1);

      setHistoryIndex(curr => curr + 1);

      setHistoryBoard(position);
    }
  }

  const getAvailableVatiations = (history: chessTypes.HistoryLine[], activeLineIndex: number, historyLineIndex: number): { lineIndex: number, move: chessTypes.Move}[] => {
    const activeLine = history[activeLineIndex];
    const result: { lineIndex: number, move: chessTypes.Move}[] = [];

    if (!activeLine.moves[historyLineIndex]) {
      return result;
    }

    for (let i = 0; i < history.length; i++) {
      const line = history[i];
      let isMovesSame = true;

      if (line === activeLine) {
        continue;
      }

      if (!line.moves[historyLineIndex]) {
        continue;
      }

      for (let j = 0; j < historyLineIndex; j++) {
        const move = line.moves[j];

        if (move.from[0] !== activeLine.moves[j].from[0]
          || move.from[1] !== activeLine.moves[j].from[1]
          || move.to[0] !== activeLine.moves[j].to[0]
          || move.to[1] !== activeLine.moves[j].to[1]
        ){
          isMovesSame = false;
          break;
        }
      }

      if (!isMovesSame) {
        continue;
      }

      if (line.moves[historyLineIndex].from[0] !== activeLine.moves[historyLineIndex].from[0]
        || line.moves[historyLineIndex].from[1] !== activeLine.moves[historyLineIndex].from[1]
        || line.moves[historyLineIndex].to[0] !== activeLine.moves[historyLineIndex].to[0]
        || line.moves[historyLineIndex].to[1] !== activeLine.moves[historyLineIndex].to[1]
      ) {
        const variationMove = line.moves[historyLineIndex];

        const alreadyAdded = result.some(({ move }) => {
          return move.from[0] === variationMove.from[0]
          && move.from[1] === variationMove.from[1]
          && move.to[0] === variationMove.to[0]
          && move.to[1] === variationMove.to[1]
        })
        
        if (!alreadyAdded) {
          result.push({ lineIndex: i, move: line.moves[historyLineIndex]});
        }
      }
    }

    return result;
  }

  const handleSelectLine = (history: chessTypes.HistoryLine[], initialBoard: chessTypes.Piece[][] , activeLineIndex: number, selectedLineIndex: number, historyIndex: number) => {
    if (selectedLineIndex === activeLineIndex){
      return;
    }

    if (selectedLineIndex < 0 || selectedLineIndex >= history.length) {
      return;
    }

    const selectedLine = history[selectedLineIndex];
    const activeLine = history[activeLineIndex];

    const firstDifferenceIndex = activeLine.moves.slice(0, historyIndex + 1).findIndex((move, index) => {
        return move.from[0] !== selectedLine.moves[index]?.from[0]
        || move.from[1] !== selectedLine.moves[index]?.from[1]
        || move.to[0] !== selectedLine.moves[index]?.to[0]
        || move.to[1] !== selectedLine.moves[index]?.to[1]
      }
    )

    if (firstDifferenceIndex === - 1) {
      return;
    }

    setActiveLineIndex(selectedLineIndex);
    setHistoryIndex(firstDifferenceIndex);

    const position = getHistoryPosition(history, initialBoard, selectedLineIndex, firstDifferenceIndex);

    setHistoryBoard(position);
  }

  const handleFlipBoard = (e? : React.BaseSyntheticEvent) => {
    e?.preventDefault();

    setBoardFlip(boardFlip === "white" ? "black" : "white");    
  }

  const aiMove = () => {
    if (gameStatus === "checkmate" || gameStatus === "stalemate") {
      return;
    }

    if (currentTurn === side) {
      return;
    }

    const worker = chessAiWorkerRef.current;

    if (worker === null) {
      return;
    }

    worker.onmessage = (event) => {
      if (event.data.bestMove) {
        executeMove(event.data.bestMove);
      }
    }

    worker.onerror = (event) => {
      message.setText(event.message)
    }

    const workerState: chessTypes.GameState = {
      board,
      gameStatus,
      enPassantTarget,
      promotion,
      castlingRights,
    }

    worker.postMessage({
      depth, state: workerState, currentTurn
    })
  }

  useEffect(() => {
    chessAiWorkerRef.current = new chessAiWorker();

    return () => {
      if (chessAiWorkerRef.current !== null) {
        chessAiWorkerRef.current.terminate();
        chessAiWorkerRef.current = null;
      }
    }
  }, []);
  
  useEffect(() => {
    if (mode === "practice") {
      if (historyIndex >= history[activeLineIndex].moves.length) {
        startNextLine();
        return;
      }

      if (currentTurn !== side ) {
        advanceOpponentMove();
      }
    }

    if (currentTurn !== side) {
      if (mode === "ai") {
        aiMove();
      }
    }
  }, [currentTurn, gameStatus, side, mode, activeLineIndex, historyIndex]);

  useEffect(() => {
    const handleKeyDown = (e :KeyboardEvent) => {
      if (e.code === "ArrowLeft") {
        handleGoPrevious();
        return;
      }

      if (e.code === "ArrowRight") {
        handleGoNext();
        return;
      }

      const variations = getAvailableVatiations(history, activeLineIndex, historyIndex);
      const variationIndexes = [
        activeLineIndex,
        ...variations.map(v => {
          return v.lineIndex;
        })
      ]

      variationIndexes.sort((a, b) => {
        return a - b;
      });

      const currentIndex = variationIndexes.indexOf(activeLineIndex);

      if (e.code === "ArrowUp") {
        handleSelectLine(history, initialBoard, activeLineIndex, variationIndexes[currentIndex + 1], historyIndex);
        return;
      }

      if (e.code === "ArrowDown") {
        handleSelectLine(history, initialBoard, activeLineIndex, variationIndexes[currentIndex -1], historyIndex);
        return;
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    }
  }, [handleGoPrevious, handleGoNext]);

  useEffect(() => {
    setHistory(() => {
      const moveSet = chessHistory.PGNParser(chessData[opening], initialGameState);
    
      return chessHistory.buildHistory(moveSet, initialGameState);  
    });
  }, [opening])

  return (
    <div className={styles.container}>
      <div>
        <div>
          <h2>Choose a side</h2>
          <label htmlFor="white-side">White</label>
          <input 
            type="radio"
            id="white-side"
            name="side"
            defaultChecked={true}
            onChange={() => {
              setSide("white");
              handleRestart();
              setOpening("english");
              setBoardFlip("white");
            }}
          />
          <label htmlFor="black-side">Black</label>
          <input 
            type="radio"
            id="black-side"
            name="side"
            onChange={() => {
              setSide("black");
              handleRestart();
              setOpening("acceleratedDragon");
              setBoardFlip("black");
            }}
          />
        </div>
        <div>
          <h2>Choose an opening</h2>
          {
            side === "white"
              ?
              <select 
                name="opening"
                onChange={(e) => {
                  setOpening(e.target.value as keyof typeof chessData);
                  handleRestart();
                }}
                >
                <option value="english">English Opening</option>
                <option value="italian">Italian Game</option>
                <option value="jobavaLondon">Jobava London</option>
                <option value="kingsGambit">King's Gambit</option>
                <option value="london">London System</option>
                <option value="queensGambit">Queen's Gambit</option>
                <option value="ruyLopez">Ruy Lopez</option>
                <option value="scotch">Scotch Game</option>
                <option value="vienna">Vienna Game</option>
              </select>
              :
              <select 
                name="opening"
                onChange={(e) => {
                  setOpening(e.target.value as keyof typeof chessData);
                  handleRestart();
                }}
                >
                <option value="acceleratedDragon">Accelerated Dragon</option>
                <option value="caroKann">Caro-Kann Defense</option>
                <option value="dutch">Dutch Defense</option>
                <option value="frenchDefense">French Defense</option>
                <option value="grunfeld">Grünfeld Defense</option>
                <option value="kingsIndian">King's Indian Defense</option>
                <option value="nimzoIndian">Nimzo-Indian Defense</option>
                <option value="openGame">Open Game</option>
                <option value="pirc">Pirc Defense</option>
                <option value="queensGambitAccepted">Queen's Gambit Accepted</option>
                <option value="queensGambitDeclined">Queen's Gambit Declined</option>
                <option value="scandinavian">Scandinavian Defense</option>
                <option value="sicilianDragon">Sicilian Dragon</option>
                <option value="najdorf">Sicilian Najdorf</option>
                <option value="slav">Slav Defense</option> 
              </select>
          }
        </div>
      </div>
      <div>
        <h2>Pick a mode: </h2>
        <label htmlFor="mode-ai">VS AI</label>
        <input 
          type="radio"
          id="mode-ai"
          name="mode"
          defaultChecked={true}
          onChange={() => {
            setMode("ai")
            handleRestart();
          }}
        />
        <label htmlFor="mode-training">Training</label>
        <input 
          type="radio"
          id="mode-training"
          name="mode"
          onChange={() => {
            setMode("training");
            handleRestart();
          }}
        />
        <label htmlFor="mode-practice">Practice</label>
        <input 
          type="radio"
          id="mode-practice"
          name="mode"
          onChange={() => {
            setMode("practice");
            handleRestart();
          }}
        />
        <button onClick={handleRestart}>Restart</button>
        <button onClick={handleFlipBoard}>Flip board</button>
          <div>
            <p>Turn: {currentTurn}</p>
            <p>Game status: {gameStatus === null ? "Game" : gameStatus}</p>
          </div>
      </div>
      {
        mode === "ai"
        ? 
        <>
          <div>
            <label>Depth</label>
            <input 
              type="range"
              min={1}
              max={5}
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
            ></input>
          </div>
          <div className={styles.board}>
            {displayBoard(board)}
          </div>
          <div>
            <h2>Choose a promotion pawn</h2>
            <label htmlFor="promotion-queen">Queen</label>
            <input 
              type="radio"
              id="promotion-queen"
              name="promotion"
              checked={promotion === "queen"}
              onChange={() => gameState.setPromotion("queen")}
            />
            <br/>
            <label htmlFor="promotion-rook">Rook</label>
            <input 
              type="radio"
              id="promotion-rook"
              name="promotion"
              checked={promotion === "rook"}
              onChange={() => gameState.setPromotion("rook")}
            />
            <br/>
            <label htmlFor="promotion-bishop">Bishop</label>
            <input 
              type="radio"
              id="promotion-bishop"
              name="promotion"
              checked={promotion === "bishop"}
              onChange={() => gameState.setPromotion("bishop")}
            />
            <br/>
            <label htmlFor="promotion-knight">Knight</label>
            <input 
              type="radio"
              id="promotion-knight"
              name="promotion"
              checked={promotion === "knight"}
              onChange={() => gameState.setPromotion("knight")}
            />
          </div>
        </> 
        :
        <>
          {
            mode === "training" 
            ?
            <div>
              <button onClick={handleGoNext}>Next</button>
              <button onClick={handleGoPrevious}>Previous</button>
              <select
                name="variations"
                value={activeLineIndex}
                onChange={(e) => handleSelectLine(history, initialBoard, activeLineIndex, Number(e.target.value), historyIndex)}>
                {(() => {
                  const currentMove = history[activeLineIndex].moves[historyIndex];

                  const currentPosition = getHistoryState(activeLineIndex, historyIndex);
                  
                  const variations = getAvailableVatiations(history, activeLineIndex, historyIndex);

                  return (
                    <>
                      <option value={activeLineIndex}>
                        {
                          currentMove
                            ? chessHistory.moveToNotation(currentMove, null, currentPosition)
                            : "End of line"
                        }
                      </option>
                      {
                        variations.map(variation => {
                          const positionState = getHistoryState(variation.lineIndex, historyIndex);
                          
                          return (
                            <option key={variation.lineIndex} value={variation.lineIndex}>
                              {chessHistory.moveToNotation(variation.move, null, positionState)}
                            </option>
                          );
                        })
                      }
                    </>
                  )
                })()}
              </select>
            </div> 
            : <></>
          }
          <div className={styles.board}>
            {displayBoard(mode === "practice" ? board : historyBoard)}
          </div>
        </>
      }
    </div>
  )
}

export default Board
