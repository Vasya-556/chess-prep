import styles from "./Select.module.css";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string, label:string}[],
}

function Select({options, ...selectProps}: SelectProps) {
  return (
    <div className={styles.container}>
      <select {...selectProps}>
        {options.map((op) => {
          return <option
            key={op.value}
            value={op.value}
          >
            {op.label}
          </option>
        })}
      </select>
    </div>
  )
}

export default Select
