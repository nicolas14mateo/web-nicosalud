import {chromium} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {HeartPulse} from 'lucide-react'

const portrait=readFileSync('public/Nico.png').toString('base64')
const logo=renderToStaticMarkup(createElement(HeartPulse,{size:60,color:'#00796d'}))
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
try{
 const page=await browser.newPage({viewport:{width:1200,height:630}})
 await page.setContent(`<!doctype html><html lang="es"><meta charset="utf-8"><style>
 body{margin:0;background:linear-gradient(115deg,#f1fbf9,#b6eddf);color:#113551;font:32px Arial,sans-serif}
 main{padding:70px 72px;min-height:630px;box-sizing:border-box}
 header{display:flex;align-items:center;gap:16px;font-size:46px;font-weight:bold;letter-spacing:-2px}
 h1{font-size:73px;line-height:1.06;letter-spacing:-4px;margin:68px 0 56px}
 span{color:#00796d}
 footer{font-weight:bold;font-size:28px}
 img{position:absolute;right:60px;bottom:0;width:452px;border-radius:240px 240px 0 0;border:10px solid white;border-bottom:none}
 </style><main><header>${logo}Nico Salud</header>
 <h1>Cotiza y compara<br>planes de Isapre<br><span>en Chile</span></h1>
 <footer>nicosalud.cl</footer></main><img src="data:image/png;base64,${portrait}"></html>`)
 await page.locator('img').evaluate(el=>el.decode())
 await page.screenshot({path:'public/nico-salud-og.png'})
}finally{await browser.close()}
