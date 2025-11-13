export function ExamplesView() {
  return (
    <div className="examples-box">
      <h3 style={{ color: "#d97642", marginBottom: "15px" }}>
        Ejemplos de Gramáticas
      </h3>

      <div className="example-item">
        <div className="example-title">Tipo 3 - Lenguaje a*b:</div>
        <div className="example-content">
          N: S<br />
          T: a, b<br />
          P: S → a S | b<br />
          Inicial: S
        </div>
      </div>

      <div className="example-item">
        <div className="example-title">Tipo 2 - Palíndromos:</div>
        <div className="example-content">
          N: S<br />
          T: a, b<br />
          P: S → a S a | b S b | a | b | ε<br />
          Inicial: S
        </div>
      </div>

      <div className="example-item">
        <div className="example-title">Tipo 2 - Expresiones aritméticas:</div>
        <div className="example-content">
          N: E, T, F<br />
          T: +, *, (, ), id
          <br />
          P: E → E + T | T, T → T * F | F, F → ( E ) | id
          <br />
          Inicial: E
        </div>
      </div>
    </div>
  );
}
