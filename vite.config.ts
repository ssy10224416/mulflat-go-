import {loadEnv} from 'vite';
import {defineConfig} from 'vitest/config';
import react from '@vitejs/plugin-react';
import {ProxyAgent} from 'undici';

const BAIDU_TOKEN_URL='https://aip.baidubce.com/oauth/2.0/token';
const BAIDU_ANIMAL_URL='https://aip.baidubce.com/rest/2.0/image-classify/v1/animal';
const BAIDU_PLANT_URL='https://aip.baidubce.com/rest/2.0/image-classify/v1/plant';
let tokenCache:{value:string;expiresAt:number}|null=null;

const sendJson=(res:any,status:number,payload:unknown)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(payload))};
const readBody=(req:any)=>new Promise<string>((resolve,reject)=>{let body='';req.on('data',(chunk:Uint8Array|string)=>{body+=typeof chunk==='string'?chunk:new TextDecoder().decode(chunk);if(body.length>7_000_000)reject(new Error('请求图片过大'))});req.on('end',()=>resolve(body));req.on('error',reject)});
const createBaiduProxy=(env:Record<string,string>,mode:string)=>{
 const systemEnv=((globalThis as unknown as {process?:{env?:Record<string,string|undefined>}}).process?.env??{});
 const proxyUrl=systemEnv.HTTPS_PROXY??systemEnv.https_proxy??systemEnv.ALL_PROXY??systemEnv.all_proxy;
 const dispatcher=proxyUrl?new ProxyAgent({uri:proxyUrl,requestTls:{rejectUnauthorized:mode!=='development'}}):undefined;
 const baiduFetch=(url:string,init:RequestInit)=>fetch(url,{...init,...(dispatcher?{dispatcher}: {})} as RequestInit&{dispatcher?:unknown});
 const getBaiduToken=async()=>{
  const apiKey=env.BAIDU_API_KEY;const secretKey=env.BAIDU_SECRET_KEY;
  if(!apiKey||!secretKey)throw new Error('未配置 BAIDU_API_KEY 或 BAIDU_SECRET_KEY');
  if(tokenCache&&tokenCache.expiresAt>Date.now()+60_000)return tokenCache.value;
  const query=new URLSearchParams({grant_type:'client_credentials',client_id:apiKey,client_secret:secretKey});
  const response=await baiduFetch(`${BAIDU_TOKEN_URL}?${query}`,{});const payload=await response.json() as {access_token?:string;expires_in?:number;error_description?:string};
  if(!response.ok||!payload.access_token)throw new Error(payload.error_description??'百度鉴权失败');
  tokenCache={value:payload.access_token,expiresAt:Date.now()+(payload.expires_in??2_592_000)*1000};return tokenCache.value;
 };
 const handleRecognition=(endpoint:string,errorMessage:string)=>async(req:any,res:any,next:any)=>{if(req.method!=='POST'){next();return}try{const input=JSON.parse(await readBody(req)) as {image?:string};const image=input.image?.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/,'');if(!image)throw new Error('缺少图片数据');if(image.length>4_000_000)throw new Error('图片 Base64 超过百度接口限制');const token=await getBaiduToken();const form=new URLSearchParams({image,top_num:'6'});const response=await baiduFetch(`${endpoint}?access_token=${encodeURIComponent(token)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:form});const payload=await response.json();if(!response.ok||payload.error_code)throw new Error(payload.error_msg??errorMessage);sendJson(res,200,payload)}catch(error){sendJson(res,503,{error:error instanceof Error?error.message:'百度识别服务不可用'})}};
 return {name:'baidu-recognition-proxy',configureServer(server:any){server.middlewares.use('/api/baidu-animal',handleRecognition(BAIDU_ANIMAL_URL,'百度动物识别失败'));server.middlewares.use('/api/baidu-plant',handleRecognition(BAIDU_PLANT_URL,'百度植物识别失败'))}};
};

export default defineConfig(({mode})=>{const env=loadEnv(mode,'.','');return {plugins:[react(),createBaiduProxy(env,mode)],test:{environment:'jsdom',setupFiles:'./src/test-setup.ts'}}});
