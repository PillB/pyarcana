const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {chromium}=require('playwright')

async function run(){
 const browser=await chromium.launch(process.env.PW_CHROMIUM_PATH?{executablePath:process.env.PW_CHROMIUM_PATH}:{})
 try{
  for(const [arm,phase,width] of [['T','immediate',320],['V','immediate',390],['V','delayed',320],['T','delayed',1363]]){
   const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true})
   const problems=[]
   page.on('pageerror',error=>problems.push(error.message))
   page.on('request',request=>{if(!request.url().startsWith('file:')) problems.push(request.url())})
   await page.goto(pathToFileURL(path.join(__dirname,'pilot.html')).href)
   await page.getByLabel('Código de sesión').fill('BAD')
   await page.getByRole('button',{name:'Comenzar'}).click()
   assert.match(await page.getByRole('status').last().innerText(),/inválido/)
   await page.getByLabel('Código de sesión').fill(`AABBCCAABB-${arm}-A`)
   await page.getByLabel('Momento').selectOption(phase)
   await page.getByRole('button',{name:'Comenzar'}).click()
   if(phase==='immediate'){
    assert.equal(await page.locator('#gallery').isVisible(),arm==='V')
    for(let i=0;i<4;i++) await page.getByRole('button',{name:'Siguiente',exact:true}).click()
    assert.equal(await page.locator('.study-table tbody tr').count(),5)
    await page.getByRole('button',{name:'Pasar a resolver'}).click()
   }
   assert.equal(await page.locator('#gallery').isVisible(),false)
   assert.equal(await page.locator('#original').isVisible(),false)
   assert.equal(await page.locator('fieldset:visible').count(),5)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   assert.match(await page.locator('fieldset legend').first().innerText(),phase==='immediate'?/007/:/005/)
   await page.getByRole('button',{name:'Cerrar respuestas'}).click()
   assert.equal(await page.getByRole('button',{name:'Descargar respuestas'}).isVisible(),false)
   for(const choice of await page.getByLabel('Prefiero omitir',{exact:true}).all()) await choice.check()
   await page.getByRole('button',{name:'Cerrar respuestas'}).click()
   const pending=page.waitForEvent('download')
   await page.getByRole('button',{name:'Descargar respuestas'}).click()
   const response=JSON.parse(await fs.readFile(await (await pending).path(),'utf8'))
   assert.equal(response.phase,phase)
   assert.equal(response.form,phase==='immediate'?'A':'B')
   assert.equal(response.visited,phase==='immediate'?5:0)
   assert.equal('arm' in response,false)
   assert.deepEqual(Object.values(response.answers),[4,4,4,4,4])
   assert.deepEqual(problems,[])
   await page.close()
   console.log(`PASS ${arm} ${phase} ${width}px: material separation, form, completeness, blinded offline export`)
  }
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
