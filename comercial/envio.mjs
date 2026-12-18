import {message,fields} from './agregado.mjs'
export async function deliver(data,request=fetch){
 message(data)
 const [name,phone,email,cidade,veiculo,regiao,disponibilidade]=fields.map(k=>data[k].trim())
 const payload={service_id:'service_u85e306',template_id:'template_oai71jg',user_id:'b7Xi1jtL1c1eJQcHc',template_params:{name,phone,email,cidade,veiculo,regiao,disponibilidade}}

 const response=await request('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)})
 return response.status===200&&(await response.text()).trim()==='OK'?202:502
}
