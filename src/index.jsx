import { createElement } from "./vdom.js";
import { render } from "./dom.js";

/* minimal app with manual state */
let count = 0;

function App() {
  return (
    <div id="app">
      <h1>Mini VDOM — Counter</h1>
      <p>Count: {count}</p>
      <button onClick={() => { count++; rerender(); }}>Increment</button>
      <button onClick={() => { count = 0; rerender(); }}>Reset</button>
    </div>
  );
}

function rerender() {
  const root = document.getElementById("root");
  render(<App />, root);
}

document.addEventListener("DOMContentLoaded", () => {
  rerender();
});
