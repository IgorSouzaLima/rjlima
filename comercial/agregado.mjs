export const fields=['Nome','WhatsApp','E-mail','Cidade e UF','Veículo','Região de atuação','Disponibilidade']
export const recipient='igor@rjlimatransportes.com.br'
export function message(data){
 const values=fields.map(k=>data[k]?.trim())
 if(values.some(v=>!v||v.length>85||/[\r\n\0]/.test(v))||!/^\S+@\S+\.\S+$/.test(values[2])||!/^\d{10,13}$/.test(values[1].replace(/\D/g,'')))throw Error('Dados inválidos')
 const subject='Agregados – '+values[0]+' – '+values[4]+' – '+values[3]
 const text=fields.map((k,i)=>k+': '+values[i]).join('\n')
 return {subject,text,to:[recipient]}
}
export const draft=m=>'mailto:'+recipient+'?subject='+encodeURIComponent(m.subject)+'&body='+encodeURIComponent(m.text)
