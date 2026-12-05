// Read-only representations of source. A cue labels a sentence, never implies an execution order.
const SourceDesigns = (() => {
  const cues = [
    ['Condición explícita', /^(?:si\s|cuando\s|salvo\s)/iu],
    ['Ilustración', /^(?:por ejemplo|sup[oó]n|imagina)\b/iu],
    ['Contraste', /^(?:en cambio|a diferencia|por el contrario)\b/iu],
    ['Advertencia', /^(?:cuidado|confusi[oó]n frecuente|error frecuente)\b/iu],
    ['Comprobación', /^(?:comprueba|verifica|observa)\b/iu],
  ];
  function inspect(text) {
    const sentences = [];
    let start = 0;
    let inCode = false;
    function append(end) {
      const body = text.slice(start,end).trim();
      if(body) sentences.push({body,cue:cues.find(([,rx])=>rx.test(body.replace(/^\*+/u,'')))?.[0]});
      start = end;
    }
    for(let i=0;i<text.length;i++){
      if(text[i]==='`') inCode=!inCode;
      if(!inCode && /[.!?\n]/u.test(text[i]) && (i===text.length-1||/\s/u.test(text[i+1]))) append(i+1);
    }
    append(text.length);
    const literals=[...new Set([...text.matchAll(/`([^`\n]+)`/gu)].map(match=>match[0]))];
    const evidence=sentences.find(sentence=>sentence.cue)||sentences[0];
    return {sentences,literals,evidence};
  }
  function tables(records, anchor) {
    const byAnchor = new Map();
    const groups = new Map();
    for(const row of records){
      const block = row.section + '/' + row.block;
      if(!groups.has(block)) groups.set(block,[]);
      for(const line of row.text.split('\n')){
        const tokens=line.trim().match(/^\|(.*)\|$/u);
        const cells=tokens && !tokens[1].includes('\\|') ? tokens[1].split('|').map(cell=>cell.trim()):null;
        groups.get(block).push({cells,anchor:anchor(row)});
      }
    }
    for(const lines of groups.values()){
      for(let i=0;i+2<lines.length;i++){
        const head=lines[i].cells;
        const separator=lines[i+1].cells;
        if(!head||!separator||head.length<2||separator.length!==head.length||!separator.every(s=>/^:?-{3,}:?$/u.test(s))) continue;
        let end=i+2;
        while(lines[end]?.cells) end++;
        const body=lines.slice(i+2,end);
        if(!body.length||body.some(line=>line.cells.length!==head.length)) continue;
        const table={head,body};
        for(const line of lines.slice(i,end)) byAnchor.set(line.anchor,table);
        i=end-1;
      }
    }
    return byAnchor;
  }
  return {inspect,tables};
})();
if(typeof module!=='undefined') module.exports=SourceDesigns;
