(() => {
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const entrance='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.remove('waiting');
      entrance.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -14px'}) : null;
  for(const board of document.querySelectorAll('.rico-dot-path')){
    const points=board.dataset.points.split(' ').map(value=>value.split(',').map(Number));
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    board.append(canvas);
    const context=canvas.getContext('2d');
    const buttons=points.map(([x,y],i)=>{
      const dot=document.createElement('button');
      dot.className='rico-dot-point';dot.type='button';dot.dataset.dot=i;
      dot.style.left=x+'%';dot.style.top=y+'%';
      dot.setAttribute('aria-label',board.dataset.pointLabel+' '+(i+1));dot.setAttribute('aria-pressed','false');
      board.append(dot);return dot;
    });
    const status=document.createElement('span');
    status.className='rico-dot-status';
    status.setAttribute('role','status');
    board.append(status);
    const made=new Set();
    let selected=null,drag=null,suppressClick=false;
    const pos=i=>[points[i][0]*board.clientWidth/100,points[i][1]*board.clientHeight/100];

    function segment(vertices,i){
      const from=vertices[i],to=vertices[i+1];
      const previous=vertices[Math.max(0,i-1)],following=vertices[Math.min(vertices.length-1,i+2)];
      const incoming=from.map((value,axis)=>value+(to[axis]-previous[axis])/6);
      const outgoing=to.map((value,axis)=>value-(following[axis]-from[axis])/6);
      context.bezierCurveTo(...incoming,...outgoing,...to);
    }
    function draw(){
      const w=board.clientWidth,h=board.clientHeight,ratio=devicePixelRatio||1;
      if(!w||!h)return;
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      }
      context.setTransform(ratio,0,0,ratio,0,0);
      context.clearRect(0,0,w,h);
      const vertices=points.map((_,i)=>pos(i));
      context.lineCap='round';
      context.lineJoin='round';
      context.beginPath();
      context.moveTo(...vertices[0]);
      for(let i=0;i<vertices.length-1;i++)segment(vertices,i);
      context.lineWidth=1.3;
      context.setLineDash([1,4.5]);
      context.strokeStyle='#93aac7';
      context.stroke();
      context.lineWidth=1.7;
      context.setLineDash([]);
      context.strokeStyle='#2862ae';
      context.beginPath();
      for(let i=0;i<vertices.length-1;i++){
        if(!made.has(i))continue;
        if(!made.has(i-1))context.moveTo(...vertices[i]);
        segment(vertices,i);
      }
      context.stroke();
      if(drag?.end){
        context.beginPath();
        if(drag.target!==null){
          const edge=Math.min(drag.i,drag.target);
          context.moveTo(...vertices[edge]);segment(vertices,edge);
        }else{
          const from=vertices[drag.i];
          const previous=vertices[drag.i>0?drag.i-1:drag.i+1];
          const length=Math.hypot(drag.end[0]-from[0],drag.end[1]-from[1]);
          const tangent=from.map((value,axis)=>value-previous[axis]);
          const ratio=Math.min(1,length/(Math.hypot(...tangent)||1));
          const first=from.map((value,axis)=>value+tangent[axis]*ratio*.35);
          const second=drag.end.map((value,axis)=>value+(from[axis]-value)*.26);
          context.moveTo(...from);context.bezierCurveTo(...first,...second,...drag.end);
        }
        context.stroke();
      }
    }
    function select(index){
      selected=index;
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    }
    function connect(from,to){
      if(to===null||Math.abs(from-to)!==1)return false;
      made.add(Math.min(from,to));
      status.textContent=made.size+' / '+(points.length-1)+' '+board.dataset.connectionLabel;
      board.dataset.connections=made.size;
      buttons[from].dataset.connected='';buttons[to].dataset.connected='';
      draw();return true;
    }
    function dotAt(event){
      const button=document.elementFromPoint(event.clientX,event.clientY)?.closest('.rico-dot-point');
      return button&&board.contains(button)?Number(button.dataset.dot):null;
    }
    buttons.forEach((button,i)=>{
      button.addEventListener('click',event=>{
        if(suppressClick&&event.detail>0)return;
        if(selected===i){select(null);return;}
        if(selected!==null&&connect(selected,i)){select(null);return;}
        select(i);
      });
      button.addEventListener('pointerdown',event=>{
        if(!event.isPrimary||event.button!==0)return;
        drag={i,pointer:event.pointerId,x:event.clientX,y:event.clientY,target:null,end:null};
        button.setPointerCapture(event.pointerId);
      });
      button.addEventListener('pointermove',event=>{
        if(drag?.pointer!==event.pointerId)return;
        if(!drag.end&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6)return;
        const rect=board.getBoundingClientRect();
        const hovered=dotAt(event);
        drag.target=hovered!==null&&Math.abs(i-hovered)===1?hovered:null;
        drag.end=drag.target===null
          ?[Math.max(0,Math.min(rect.width,event.clientX-rect.x)),Math.max(0,Math.min(rect.height,event.clientY-rect.y))]
          :pos(drag.target);
        draw();
      });
      button.addEventListener('pointerup',event=>{
        if(drag?.pointer!==event.pointerId)return;
        if(drag.end){
          connect(i,dotAt(event));select(null);
          suppressClick=true;setTimeout(()=>{suppressClick=false;},0);
        }
        drag=null;draw();
      });
      button.addEventListener('pointercancel',()=>{drag=null;draw();});
    });
    board.addEventListener('keydown',event=>{if(event.key==='Escape')select(null);});
    new ResizeObserver(draw).observe(board);
    if(entrance&&board.closest('section')?.id!=='rico-hero-voorstel'&&motion.matches){
      board.classList.add('waiting');
      entrance.observe(board);
    }
  }
})();
