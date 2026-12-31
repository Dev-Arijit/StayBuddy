export default function Table({ headers, children }) {
  return (
    <div className="tableWrap panel" tabIndex={0} role="region" aria-label={headers.join(", ")}>
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
