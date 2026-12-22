import "server-only";
import {createSupabaseAdminClient} from "@/lib/supabase/admin";
import {z} from "zod";

// Outside the user-writable prefix so a clip cannot be replaced after pricing.
// Only receives a database-issued job id and the bytes already validated by E6.
export const deliveryPath = (id:string) => "motion-delivery/"+z.uuid().parse(id)+".mp4";

export async function motionDeliveryUrl(id:string, video:Blob) {
  const storage=createSupabaseAdminClient().storage.from("assets");
  const path=deliveryPath(id);
  const upload=await storage.upload(path,video,{contentType:"video/mp4",cacheControl:"0",upsert:false});
  if(upload.error) throw Error("Não foi possível preparar o trecho para envio.");
  const signed=await storage.createSignedUrl(path,3600);
  if(!signed.data?.signedUrl?.startsWith("https://")) throw Error("Não foi possível assinar o vídeo.");
  return signed.data.signedUrl;
}
