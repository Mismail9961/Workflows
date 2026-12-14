// Runs before paint so a saved theme never flashes. Without a saved choice the system setting applies via CSS.
const SCRIPT = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.classList.add(t)}catch(e){}`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
