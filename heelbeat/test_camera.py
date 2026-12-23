from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('shutil').which('chromium'))
 page=b.new_page(viewport={"width":360,"height":640})
 page.set_default_timeout(8000)
 page.on('pageerror',lambda err:print('ERROR',err))
 page.set_content(open('assets/index.html').read())
 page.evaluate("""()=>{
 const c=document.createElement('canvas');c.width=300;c.height=240
 const g=c.getContext('2d')
 window.paint=(m,light=0,j=0)=>{
 g.fillStyle='rgb('+[80+light,80+light,80+light]+')';g.fillRect(0,0,300,240)
 for(const k of [1,2]){
 g.fillStyle='rgb('+[190+light,190+light,190+light]+')'
 g.beginPath();g.ellipse((k===1?75:225)+j,104-(m&k?19:0),26,40,0,0,7);g.fill()
 }}
 paint(0);window.timer=setInterval(()=>g.fillRect(0,0,1,1),40)
 Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>c.captureStream(30)}})
 }""")
 page.click('#start')
 page.click('text=后摄识别')
 page.click('text=点选脚跟')
 r=page.locator('video').bounding_box()
 for x in [.25,.75]:page.mouse.click(r['x']+x*r['width'],r['y']+.6*r['height'])
 page.get_by_role('button',name='快速开始').click();print(page.evaluate('[mode,boxes]'))
 page.wait_for_function('mode==="test"')
 for args,expected in [('0,25',0),('0,0,3',0),('1',1),('2',2),('3',3)]:
  page.evaluate('paint('+args+')')
  page.wait_for_timeout(300)
  res=page.evaluate('[+raised[0]+2*raised[1],progress]')
  print(args,res,flush=True)
  assert res[0]==expected
 page.locator('#choices button').first.click()
 page.wait_for_function("mode==='play'")
 page.evaluate("paint(0)")
 page.wait_for_timeout(2200)
 print(page.evaluate("[mode,raised,document.querySelector('#flash').innerText]"))
 page.wait_for_function('performance.now()>t0-100')
 page.evaluate('paint(1)')
 page.wait_for_timeout(420)
 print(page.evaluate("[hits,index,document.querySelector('#grade').textContent]"))
 assert page.evaluate('hits===1')
