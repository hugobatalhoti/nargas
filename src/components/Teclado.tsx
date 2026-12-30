/** Teclado de mentira do mockup, só para ver quanto espaço sobra na tela. */
export function Teclado({ numeros }: { numeros: boolean }) {
  const linhas = numeros ? ['123', '456', '789', ',0⌫'] : ['qwertyuiop', 'asdfghjkl', '⇧zxcvbnm⌫']
  return (
    <div className="surge flex h-[336px] flex-col gap-3 bg-[#2b2b2e] px-1 pt-3 text-white">
      {linhas.map((l) => (
        <div key={l} className="flex justify-center gap-1">
          {[...l].map((t) => <span key={t} className={`grid h-11 place-items-center rounded-lg bg-[#6b6b70] text-xl ${numeros ? 'w-28' : 'w-8'}`}>{t}</span>)}
        </div>
      ))}
      {!numeros && <div className="flex gap-1"><span className="grid h-11 w-24 place-items-center rounded-lg bg-[#47474b]">123</span><span className="grid h-11 flex-1 place-items-center rounded-lg bg-[#6b6b70]">espaço</span><span className="grid h-11 w-24 place-items-center rounded-lg bg-[#47474b]">ok</span></div>}
    </div>
  )
}
