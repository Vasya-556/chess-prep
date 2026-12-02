import styles from "./Button.module.css";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text: string
}

function Button({ text, ...buttonProps}: ButtonProps) {
  return (
    <button 
    className={styles.container}
    {...buttonProps}
    >
      {text}
    </button>
  )
}

export default Button