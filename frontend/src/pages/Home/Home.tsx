import Board from "../../components/board/Board";
import styles from "./Home.module.css";
import { messageStore } from "../../stores";
import { useState } from "react";

function Home() {
  const message = messageStore();
  const [isHowToUse, setIsHowToUse] = useState<boolean>(false);

  return (
    <div className={styles.container}>
      <div className={styles.errorMessage}>
        {
          message.text !== ""
          ? <div>
            <p>{message.text}</p>
          </div>
          : <></>
        }
      </div>
      <div className={styles.howToUse}>
        <button onClick={() => setIsHowToUse(curr => !curr)}>How to use</button>
        {
          isHowToUse ?
          <div>
            <h2>Choose a side</h2>
            <p>Click on white/black(initially white).</p>

            <h2>Choose a mode to play</h2>
            <p>You can play against ai or train your opening knowledge.</p>

            <h2>VS AI</h2>
            <p>You can play against simple ai, you can also select depth at what it calculates moves.</p>

            <h2>Training</h2>
            <h3>Choose an opening</h3>
            <p>Select one of the opening from list.</p>
            <p>You can explore all moves inside chosen opening.</p>

            <h2>Practice</h2>
            <h3>Choose an opening</h3>
            <p>Select one of the opening from list.</p>
            <p>You will begin with following the initial line, then after openings ends you will move back and follow the next line(if openings contains variations).</p>
          </div>
          : <></>
        }
      </div>
      <Board/>
    </div>
  )
}

export default Home;