import type {Context} from "@netlify/functions";
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
export default async(req:Request,_context:Context)=>{
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const apiKey=Netlify.env.get("A2E_API_KEY");const base=(Netlify.env.get("A2E_BASE_URL")||"https://video.a2e.ai").replace(/\/$/,"");
 const supabaseUrl=Netlify.env.get("SUPABASE_URL");const serviceKey=Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!apiKey||!supabaseUrl||!serviceKey)return json({error:"Server configuration missing. Set A2E_API_KEY, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Netlify."},503);
 const auth=req.headers.get("authorization")||"";if(!auth.startsWith("Bearer "))return json({error:"Authentication required"},401);
 const token=auth.slice(7);const verify=await fetch(`${supabaseUrl}/auth/v1/user`,{headers:{apikey:serviceKey,Authorization:`Bearer ${token}`}});
 if(!verify.ok)return json({error:"Invalid session"},401);const user=await verify.json();
 let body:any;try{body=await req.json()}catch{return json({error:"Invalid JSON"},400)}
 const tool=String(body.tool||"");const prompt=String(body.prompt||"").trim();if(!tool||!prompt||prompt.length>8000)return json({error:"A valid tool and prompt (max 8000 chars) are required"},400);
 let routes:Record<string,string>={};try{routes=JSON.parse(Netlify.env.get("A2E_TOOL_ROUTES")||"{}")}catch{return json({error:"A2E_TOOL_ROUTES must be valid JSON"},500)}
 const path=routes[tool];if(!path||!path.startsWith("/"))return json({error:`The ${tool} API route is not configured yet. Add its exact documented path to A2E_TOOL_ROUTES.`},501);
 const upstream=await fetch(`${base}${path}`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${apiKey}`},body:JSON.stringify(body.parameters||{prompt})});
 const raw=await upstream.text();let data:any;try{data=JSON.parse(raw)}catch{data={message:raw.slice(0,1000)}}
 if(!upstream.ok)return json({error:data.message||data.error||"A2E request failed",upstream_status:upstream.status},upstream.status>=500?502:400);
 return json({ok:true,task_id:data.task_id||data.id||data.data?.task_id||null,status:data.status||data.data?.status||"submitted",result:data,user_id:user.id});
};
