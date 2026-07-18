export type BaiduAnimalResult={name:string;score?:number};
export type BaiduAnimalResponse={result?:BaiduAnimalResult[];error_code?:number;error_msg?:string};

export async function requestBaiduRecognition(image:string,kind:'animal'|'plant'){
 const response=await fetch(`/api/baidu-${kind}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image})});
 const payload=await response.json() as BaiduAnimalResponse&{error?:string};
 if(!response.ok)throw new Error(payload.error??payload.error_msg??'百度识别服务不可用');
 return payload;
}

export const requestBaiduAnimal=(image:string)=>requestBaiduRecognition(image,'animal');
