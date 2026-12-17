import styles from "./charts.module.css";

// The same numbers as the chart, readable without hovering or seeing colour
export default function DataTable({ caption, columns, rows }) {
  return (
    <details className={styles.tableToggle}>
      <summary>Show as a table</summary>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>{row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
