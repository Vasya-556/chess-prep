import Board from "../../components/board/Board";
import styles from "./Home.module.css";
import { messageStore } from "../../stores";
import { useState } from "react";
import Button from "../../components/button/Button";

function Home() {
  const message = messageStore();
  const [isHowToUse, setIsHowToUse] = useState<boolean>(false);

  return (
    <div className={styles.container}>
      <div className={styles.errorMessage}>
        {
          message.text !== ""
          ? <div>
            <h1>{message.text}</h1>
          </div>
          : <></>
        }
      </div>
      <div className={styles.howToUse}>
        <Button onClick={() => setIsHowToUse(curr => !curr)} text="How to use"/>
        {
          isHowToUse ?
          <div>
            <h2>Choose a side</h2>
            <p>Click on white/black(initially white).</p>

            <h2>Choose a mode to play</h2>
            <p>You can play against ai or train your opening knowledge.</p>

            <h2>VS AI</h2>
            <p>You can play against simple ai, you can also select depth.</p>

            <h2>Training</h2>
            <h3>Choose an opening</h3>
            <p>Select one of the opening from list.</p>
            <p>You can explore all moves inside chosen opening.</p>

            <h2>Practice</h2>
            <h3>Choose an opening</h3>
            <p>Select one of the opening from list.</p>
            <p>You will begin with following the initial line</p>
            <p>then after openings ends you will move back and follow the next line.</p>
          </div>
          : <></>
        }
      </div>
      <Board/>
    </div>
  )
}

export default Home;