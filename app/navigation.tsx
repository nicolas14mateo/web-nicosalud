'use client'

import {Menu, X} from 'lucide-react'
import {useEffect, useRef, useState} from 'react'

export default function Navigation(){
 const [open,setOpen]=useState(false)
 const button=useRef<HTMLButtonElement>(null)
 const nav=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(!open)return
  const controller=new AbortController()
  const options={signal:controller.signal}
  function outside(event:Event){
   const target=event.target as Node
   if(!nav.current?.contains(target)&&!button.current?.contains(target))setOpen(false)
  }
  document.addEventListener('pointerdown',outside,options)
  document.addEventListener('focusin',outside,options)
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape'){
    setOpen(false)
    button.current?.focus()
   }
  },options)
  window.matchMedia('(max-width:900px)').addEventListener('change',()=>setOpen(false),options)
  return ()=>controller.abort()
 },[open])
 return <>
  <button ref={button} type="button" className="menuToggle" aria-expanded={open}
   aria-controls="navigation" aria-label={open?'Cerrar menú':'Abrir menú'} onClick={()=>setOpen(!open)}>
   {open?<X/>:<Menu/>}
  </button>
  <nav ref={nav} id="navigation" aria-label="Principal" onClick={()=>setOpen(false)}>
   <a href="#isapres">Isapres</a>
   <a href="#comparar">Qué comparar</a>
   <a href="#proceso">Cómo funciona</a>
   <a href="#preguntas">Preguntas</a>
  </nav>
 </>
}
