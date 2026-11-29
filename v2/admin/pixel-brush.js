export function canvasPoint(event,canvas){const r=canvas.getBoundingClientRect();return {x:Math.max(0,Math.min(canvas.width,(event.clientX-r.left)*canvas.width/r.width)),y:Math.max(0,Math.min(canvas.height,(event.clientY-r.top)*canvas.height/r.height))};}
export function brushStroke(ctx,from,to,{tool,size,color}){
 if(!['erase','paint'].includes(tool)||!Number.isFinite(size)||size<1||size>100)return;
 ctx.save();ctx.globalCompositeOperation=tool==='erase'?'destination-out':'source-over';ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=size;ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.beginPath();ctx.arc(to.x,to.y,size/2,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function framePatch(draft){const pixels={},restore=[];for(const [frame,value]of Object.entries(draft.overrides)){if(value===null)restore.push(Number(frame));else pixels[frame]=value;}return {revision:draft.revision,disabled:[...draft.disabled],pixels,restore};}
