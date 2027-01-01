import type { MatchAnalysisResult } from '../types/poketing';

export async function resultPng(result:MatchAnalysisResult){
 const {species,syncRate}=result.topMatch;
 const response = await fetch(species.artworkUrl, {mode:'cors'});
 if (!response.ok) throw new Error('Artwork HTTP '+response.status);
 const blob = await response.blob();
 const img = new Image();
 const url = URL.createObjectURL(blob);
 try {
   img.src = url;
   await Promise.all([img.decode(), document.fonts.ready]);
 } finally {
   URL.revokeObjectURL(url);
 }
 const canvas=document.createElement('canvas');
 canvas.width=1080; canvas.height=1350;
 const ctx=canvas.getContext('2d')!;
 ctx.scale(3,3);
 const ink='#F1EFF7',muted='#9A95AD',pink='#FF5C8A';
 function rect(x:number,y:number,w:number,h:number,c:string){
   ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
 }
 function print(t:string,x:number,y:number,size=12,c=ink,max=328){
   ctx.font=size+'px Galmuri11,monospace';ctx.fillStyle=c;ctx.fillText(t,x,y,max);
 }
 rect(0,0,360,450,'#121118');rect(4,4,352,442,'#504b63');rect(6,6,350,440,'#1D1B26');
 rect(10,10,340,28,'#4C3F91');
 print('RESULT_NO'+String(species.id).padStart(3,'0')+'.DAT',18,29);
 print('_  □  ×',298,29);
 rect(14,46,332,176,'#504b63');rect(14,46,330,174,'#121118');rect(16,48,328,172,'#DCE2D8');
 for(let i=20;i<344;i+=8)for(let j=52;j<220;j+=8)rect(i,j,1,1,'#b9c3b9');
 ctx.imageSmoothingEnabled = true;
 ctx.imageSmoothingQuality = 'high';
 ctx.drawImage(img,116,70,128,128);
 print(species.koName,16,256,24);print(syncRate+'%',244,260,36,pink);
 print(result.impressionSummary.summaryBadge,16,277,12,muted);
 result.radarAxes.slice(0,3).forEach(({label,score},i)=>{
   const y=290+i*22;
   print(label,16,y+10,11,ink,70);
   for(let j=0;j<24;j++)rect(92+9*j,y,7,10,j<Math.round(score*.24)?ink:'#504b63');
   print(String(Math.round(score)),316,y+10);
 });
 result.rationaleSentences.forEach((t,i)=>print(t,16,377+i*22));
 print('POKETING   /   NO.'+species.id,16,431,11,muted);
 return canvas.toDataURL('image/png');
}