import { defineMiddleware } from 'astro:middleware'
import { edit } from './portfolio/edit.mjs'
import css from './portfolio/site.css?raw'
import client from './portfolio/filter.js?raw'

export const onRequest=defineMiddleware(async ({url},next)=>{
 const response=await next()
 if(response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response
 const headers=new Headers(response.headers)
 headers.delete('content-length')
 return new Response(edit(await response.text(),url.pathname,css,client),{headers,status:response.status})
})
