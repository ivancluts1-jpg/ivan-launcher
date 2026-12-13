import asyncio, json
from playwright.async_api import async_playwright
INIT = """
(()=>{ let ea; Object.defineProperty(window,'EmpowerArms',{configurable:true, get(){return ea;}, set(v){ const orig=v.arm;
  v.arm=function(a,o){ (window.__arms=window.__arms||[]).push(JSON.parse(JSON.stringify(o))); return orig.apply(this,arguments); }; ea=v; }}); })();
"""
async def main():
    out={}
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        for g in ['bomb-dash','lawn-rush','sky-spire']:
            pg=await b.new_page(); await pg.add_init_script(INIT)
            await pg.goto(f'http://localhost:8766/games/{g}/index.html'); await pg.wait_for_timeout(6000)
            out[g]=await pg.evaluate("window.__arms||[]"); print(g,len(out[g]))
            await pg.close()
        await b.close()
    json.dump(out,open('/home/claude/armposes.json','w'))
asyncio.run(main())
