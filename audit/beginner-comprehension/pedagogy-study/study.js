// This wrapper uses the unchanged V4 source and card renderers in the study arm.
(() => {
 const data=JSON.parse($('study-data').textContent);
 const material=data.anchors.map(anchor=>rows.find(row=>key(row)===anchor));
 if(material.some(row=>!row)) throw new Error('Study material anchor missing');
 put(document.head,'style','','[hidden]{display:none!important} #study{max-width:1040px;margin:auto;padding:1rem;overflow-wrap:anywhere} #study fieldset{border:1px solid var(--line);margin:1rem 0;padding:1rem;min-width:0} #study label.answer{display:flex;align-items:center;gap:.6rem;min-height:44px} #study input[type=radio]{min-height:auto;width:18px;height:18px;flex-shrink:0} #study section{max-width:100%} #study input[type=text],#study select{max-width:100%}');
 const oldMain=document.querySelector('main');
 for(const id of ['header','main','footer']) document.querySelector(id).hidden=true;
 const app=put(document.body,'div');
 app.id='study';
 app.setAttribute('role','main');
 put(app,'h1','','Piloto de lectura y transferencia · PyArcana');
 const alert=put(app,'p','');
 alert.setAttribute('role','status');
 const setup=put(app,'form');
 put(setup,'p','','Usa el código que te entregó la persona facilitadora. Participar es voluntario. El archivo funciona sin conexión y solo descarga tus respuestas cuando tú lo indiques. No escribas nombres ni datos personales.');
 const token=put(put(setup,'label','','Código de sesión '),'input');
 token.id='study-code';
 token.type='text';
 token.required=true;
 token.autocomplete='off';
 const phase=put(put(setup,'label','','Momento '),'select');
 phase.id='study-phase';
 put(phase,'option','','Primera sesión').value='immediate';
 put(phase,'option','','Seguimiento').value='delayed';
 put(setup,'button','','Comenzar').type='submit';
 const panel=put(app,'section','');
 panel.hidden=true;
 const heading=put(panel,'h2');
 heading.tabIndex=-1;
 const intro=put(panel,'p');
 const read=put(panel,'div');
 const controls=put(read,'div','row');
 const backward=put(controls,'button','','Anterior');
 const forward=put(controls,'button','','Siguiente');
 const finish=put(controls,'button','','Pasar a resolver');
 const content=put(read,'section');
 const original=oldMain.querySelector('.source');
 const gallery=$('gallery');
 const profile=$('profile');
 content.append(original,profile,gallery,$('recall-dialog'));
 const tasks=put(panel,'form');
 tasks.hidden=true;
 const download=put(panel,'button','','Descargar respuestas');
 download.hidden=true;
 let assignment, position=0, started=0, assessed=0, record, studySeconds=null;
 const visits=new Set();
 let interactions=0;
 gallery.addEventListener('click',()=>{interactions++});
 function showMaterial(){
  state.filtered=material;
  state.position=position;
  render();
  const row=material[position];
  const table=sourceTables.get(key(row));
  original.querySelector('.study-table')?.remove();
  if(table){
   const base=put(original,'div','study-table');
   sourceTable(base,table,row);
  }
  const treatment=assignment.arm==='V';
  gallery.hidden=!treatment;
  if(!treatment) profile.hidden=true;
  // The editorial radios are irrelevant to a participant's study task.
  for(const label of gallery.querySelectorAll('.top')) label.querySelector('input').hidden=true;
  backward.disabled=position===0;
  forward.disabled=position===material.length-1;
  visits.add(key(row));
  intro.textContent=`Material ${position+1} de ${material.length}. Lee el pasaje. Puedes volver a los anteriores antes de empezar las preguntas.`;
 }
 function beginAssessment(){
  studySeconds=started?Math.round((performance.now()-started)/1000):null;
  read.hidden=true;
  tasks.hidden=false;
  heading.textContent='Resuelve cinco casos nuevos';
  intro.textContent='Responde sin consultar el material, herramientas ni ayuda. Puedes marcar «Prefiero omitir». No recibirás la clave al exportar.';
  assessed=performance.now();
  const form=assignment.phase==='immediate'?assignment.form:({A:'B',B:'A'})[assignment.form];
  for(const [index,item] of data.forms[form].entries()){
   const field=put(tasks,'fieldset');
   put(field,'legend','',`${index+1}. ${item.prompt}`);
   for(const [value,option] of [...item.options, 'Prefiero omitir'].entries()){
    const label=put(field,'label','answer');
    const input=put(label,'input');
    input.type='radio';
    input.name=item.id;
    input.value=String(value);
    input.required=true;
    put(label,'span','',option);
   }
  }
  put(tasks,'button','','Cerrar respuestas').type='submit';
  heading.focus();
 }
 setup.addEventListener('submit',event=>{
  event.preventDefault();
  const match=/^([A-F0-9]{10})-([TV])-([AB])$/.exec(token.value.trim().toUpperCase());
  if(!match){ alert.textContent='Código inválido. Pide a la persona facilitadora el código de esta sesión.'; token.focus(); return; }
  assignment={id:match[1],arm:match[2],form:match[3],phase:phase.value};
  setup.hidden=true;
  panel.hidden=false;
  alert.textContent='';
  if(assignment.phase==='delayed') beginAssessment();
  else{
   started=performance.now();
   heading.textContent='Lee el material';
   showMaterial();
   heading.focus();
  }
 });
 backward.addEventListener('click',()=>{position--;showMaterial()});
 forward.addEventListener('click',()=>{position++;showMaterial()});
 finish.addEventListener('click',beginAssessment);
 tasks.addEventListener('submit',event=>{
  event.preventDefault();
  const form=assignment.phase==='immediate'?assignment.form:({A:'B',B:'A'})[assignment.form];
  const submitted=new FormData(tasks);
  const answers=Object.fromEntries(data.forms[form].map(item=>[item.id,Number(submitted.get(item.id))]));
  record={version:1,id:assignment.id,phase:assignment.phase,form,answers,
    endedAt:new Date().toISOString(),assessmentSeconds:Math.round((performance.now()-assessed)/1000),
    studySeconds,visited:visits.size,interactions};
  tasks.hidden=true;
  download.hidden=false;
  heading.textContent='Respuestas cerradas';
  intro.textContent='Descarga el archivo y entrégalo a la persona facilitadora. Puedes volver a descargarlo si lo necesitas.';
  download.focus();
 });
 download.addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
  const link=put(app,'a');
  link.href=url;
  link.download=`pyarcana-${record.id}-${record.phase}.json`;
  link.click();
  setTimeout(()=>{URL.revokeObjectURL(url);link.remove()},2000);
 });
})();
