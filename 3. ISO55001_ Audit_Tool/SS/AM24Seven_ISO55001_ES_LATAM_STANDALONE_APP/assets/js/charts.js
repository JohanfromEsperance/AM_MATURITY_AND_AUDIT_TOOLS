
window.ChartTools={
 radar(canvas,labels,values,title){
  const ctx=canvas.getContext("2d"), w=canvas.width=820, h=520, cx=w/2, cy=h/2+20, r=180, n=labels.length;
  ctx.clearRect(0,0,w,h);ctx.font="16px Arial";ctx.fillStyle="#00796b";ctx.fillText(title,24,34);
  ctx.strokeStyle="#d7e5e8";ctx.fillStyle="#607086";
  for(let level=1;level<=5;level++){ctx.beginPath();for(let i=0;i<n;i++){let a=-Math.PI/2+i*2*Math.PI/n;let rr=r*level/5;let x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(i==0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.stroke();ctx.fillText(level,cx+5,cy-r*level/5)}
  ctx.strokeStyle="#9ab";for(let i=0;i<n;i++){let a=-Math.PI/2+i*2*Math.PI/n;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.stroke();ctx.fillStyle="#142337";ctx.fillText(labels[i],cx+Math.cos(a)*(r+45)-45,cy+Math.sin(a)*(r+45))}
  ctx.beginPath();values.forEach((v,i)=>{let a=-Math.PI/2+i*2*Math.PI/n;let rr=r*(v||0)/5;let x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;if(i==0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.closePath();ctx.fillStyle="rgba(0,121,107,.22)";ctx.strokeStyle="#00796b";ctx.lineWidth=3;ctx.fill();ctx.stroke();
 }
};
