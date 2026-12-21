// trava o scroll da página (html.locked) enquanto alguma sobreposição opaca está aberta;
// cada uma tem seu nome, então fechar uma não destrava a outra
const owners = new Set<string>()

export function setLocked(owner: string, on: boolean): void {
  if (on) owners.add(owner)
  else owners.delete(owner)
  document.documentElement.classList.toggle('locked', owners.size > 0)
}
