import Board from "../../components/board/Board";
import styles from "./Home.module.css";
import { messageStore } from "../../stores";

function Home() {
  const message = messageStore();

  return (
    <div className={styles.container}>
      <div>
        {
          message.text !== ""
          ? <div>
            <p>{message.text}</p>
          </div>
          : <></>
        }
      </div>
      <div>
        <Board/>
      </div>
    </div>
  )
}

export default Home;