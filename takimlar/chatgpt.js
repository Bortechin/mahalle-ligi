export default {
  ad: 'İki Taşspor',
  tezahurat: 'İki taş, bir kale, gazozlar mahalleye!',
  taktik: 'Topa ilk yetişecek olan basar, biri kaleyi kollar. Ters kanada kaçıp kalecinin açık bıraktığı köşeye sert vururuz.',
  oyna(d) {
    const a=d.biz, e=d.onlar, b=d.top, m=d.hafiza;
    const H=Math.hypot;
    const C=(v,l,h)=>Math.max(l,Math.min(h,v));
    const D=(p,q)=>H(p.x-q.x,p.y-q.y);
    const G=p=>H(p.x+18,p.y);
    const B=p=>D(p,b);
    const V=p=>4.06+1.74*p.nefes;
    const min=(arr,f)=>arr.reduce((p,q)=>
      !p||f(q)<f(p)?q:p,null);
    const out=a.map(p=>({
      id:p.id,x:p.x,y:p.y,hiz:0,vur:null
    }));
    const get=p=>out.find(r=>r.id===p.id);
    const stop=d.durum!=='oyun', car=d.durum==='araba';
    const own=d.kullanan==='biz';
    const hold=b.elde&&b.kimde==='biz';
    const block=stop?(!own&&!car):(b.elde&&b.kimde==='onlar');
    const late=!d.altinGol&&d.skor[0]<d.skor[1]&&d.sure<12;
    const keeper=a.find(p=>p.kaleci)||min(a,G);
    const opp=min(e,B), heat=opp?B(opp):40;
    const v=H(b.vx,b.vy), plastic=b.tur==='plastik';
    const can=min(a.filter(p=>p.vurabilir),B);
    const hit=!car&&!block&&can&&
      (B(can)<.95||stop||hold)?can:null;

    if(Math.abs(b.y)>.85) m.kanat=b.y>0?-1:1;
    const s=m.kanat||1;

    function go(p,x,y,h=1) {
      if(block&&stop&&d.durum!=='penalti'){
        let dx=x-b.x,dy=y-b.y,l=H(dx,dy);
        if(l<2.75){
          if(l<.01){dx=-1;dy=0;l=1;}
          x=b.x+2.75*dx/l;
          y=b.y+2.75*dy/l;
        }
      }
      const c=d.araba;
      if(car&&c&&(p.x-c.x)*Math.sign(c.vx)>-1.8){
        let side=p.y>=c.y?1:-1;
        if(Math.abs(c.y+side*2.3)>6.7) side=-side;
        y=c.y+side*Math.max(2.3,side*(y-c.y));
        if(Math.abs(p.x-c.x)<3.5) x=p.x;
      }
      const r=get(p);
      r.x=C(x,-17.96,17.85);
      r.y=C(y,-6.8,6.8);
      r.hiz=Math.min(h,1.65*D(r,p));
    }

    if(d.durum==='penalti'){
      if(own&&hit){
        const k=e.find(p=>p.kaleci)||min(e,p=>H(18-p.x,p.y));
        const y=k?k.y+.16*k.vy:0;
        const w=Math.abs(y)>.09?-Math.sign(y):
          (Math.floor(d.sure*10)%2?1:-1);
        get(hit).vur={
          x:18,y:w*(plastic?.83:1.13),guc:1,hava:0
        };
      }else if(!own){
        let y=b.vx<-1?b.y+b.vy*(-18-b.x)/b.vx:0;
        go(keeper,-18,C(y,-1.42,1.42));
        get(keeper).x=-18;
      }
      return out;
    }

    // Topun yuvarlanmasını ve duvardan sekmesini öngör.
    const path=[];
    for(let j=0;j<=38;j++){
      const t=j/10;
      const u=stop||b.elde?0:Math.min(t,v/2.1);
      const f=u*(1-1.05*u/(v+.001));
      let x=b.x+b.vx*f, y=b.y+b.vy*f;
      while(Math.abs(y)>7)
        y=Math.sign(y)*(7-.8*(Math.abs(y)-7));
      path.push({
        x:C(x,-18,18),y,z:b.z+b.vz*t-4.9*t*t,t
      });
      if(Math.abs(x)>18) break;
    }

    // Her oyuncunun topa ilk yetişebileceği noktayı bul.
    function race(p){
      let r,q;
      for(q of path){
        const u=Math.min(.12,q.t);
        r=H(q.x-p.x-u*p.vx,q.y-p.y-u*p.vy)
          -V(p)*(q.t-.55*u);
        if(r<.72&&q.z<(p.kaleci?1.8:1.1)) break;
      }
      return {p,q,t:q.t+(r-.72)/V(p)};
    }

    const en=min(e.map(race),r=>r.t);
    const et=en?en.t:10;
    const kg=race(keeper), solo=a.length===1;
    let g=keeper;
    if(solo){
      if(hit||(own&&stop)||(!block&&kg.t<et+.09)) g=null;
    }else if(late&&d.sure<7&&b.x>0) g=null;

    let i=min(a.filter(p=>p!==g).map(race),
      r=>r.t-(r.p.id===m.basan?.095:0));
    if(g&&!block&&G(kg.q)<3.72&&
       (!i||kg.t<i.t+.09)&&kg.t<et+.36) i=kg;

    const on=hit||(hold?keeper:stop&&own?min(a,B):null);
    const r=on||(i&&i.p);
    if(r) m.basan=r.id;
    let q=on||stop||!i?b:i.q;
    if(!on&&!stop&&i&&r!==g&&en&&et<i.t-.15){
      q=et<.18?path[Math.min(2,path.length-1)]:en.q;
    }
    const win=on||(!block&&
      (b.kimde==='biz'||(i&&i.t<et-.05)));

    // Kaleci açı kapatır, şutta topun çizgisini takip eder.
    if(g&&g!==r){
      const dx=b.x+18;
      let u=C(dx*.2+.25,.55,1.55);
      let y=b.y*u/Math.max(.45,dx);
      if(!stop&&b.vx<-2.4){
        const slope=b.vy/b.vx;
        if(Math.abs(b.y-slope*dx)<2.25){
          u=C(g.x+18,.4,1.6);
          y=b.y+slope*(u-dx);
        }
      }
      go(g,-18+u,C(y,-1.47,1.47));
    }

    if(r){
      if(block){
        const l=Math.max(G(b),.1);
        go(r,b.x-2.8*(18+b.x)/l,b.y-2.8*b.y/l);
      }else go(r,q.x,q.y);
    }

    // Bir emniyet oyuncusu, bir ters kanat.
    let free=a.filter(p=>p!==g&&p!==r);
    const x=q.x,y=q.y;
    if(free.length>1||(free.length&&!win&&x<-3)){
      const p=min(free,t=>t.x);
      free=free.filter(t=>t!==p);
      const z=min(e.filter(t=>t!==opp&&!t.kaleci),G);
      if(z&&z.x<Math.min(x-1,-4)&&!late){
        go(p,Math.max(-15,z.x-1.35),z.y*.72,.95);
      }else if(!win){
        go(p,C(x-2.9,-15,-1),y*.54);
      }else{
        go(p,C(x-5.4,-10,6),-s*(x<0?3.8:1.9),.82);
      }
    }
    if(free.length){
      const p=min(free,t=>-t.x);
      go(p,win?C(x+8,2,14):C(x+4,-6,10),
         s*(x>7?1.85:3.2),win?.94:.79);
      for(const j of free){
        if(j!==p) go(j,C(x+9,-8,11),s*4.5,.9);
      }
    }
    if(!hit) return out;

    function kick(x,y,guc){
      const cmd=get(hit);
      cmd.hiz=0;
      cmd.vur={x,y,guc:C(guc,0,1),hava:0};
      return out;
    }

    // Rakiplerin hareketini hesaba katarak pas ve şut
    // çizgisindeki en dar geçişi ölç.
    function lane(x,y,speed,shot=false){
      const l=H(x-b.x,y-b.y)||.001;
      const dx=(x-b.x)/l,dy=(y-b.y)/l;
      let margin=5;
      for(const p of e){
        let X=p.x-b.x,Y=p.y-b.y;
        let u=X*dx+Y*dy;
        if(u<-.12) continue;
        const t=Math.min(l,u)/Math.max(2,speed-.07*l);
        const k=C(t,0,.14);
        X+=p.vx*k;
        Y+=p.vy*k;
        u=C(X*dx+Y*dy,0,l);
        const reach=shot?(p.kaleci?.95:2.15):.9*V(p);
        const gap=H(X-u*dx,Y-u*dy)
          -(p.kaleci?.85:.68)-reach*Math.max(0,t-.13);
        margin=Math.min(margin,gap);
      }
      return margin;
    }

    // Mesafe ve top türüne göre güvenli şut hedefi.
    const X=18-b.x,R=H(X,b.y);
    const edge=C(1.46-(plastic?.089:.046)*R*R/
      Math.max(.6,X),.26,1.22);
    let aim=0,best=-20;
    for(const k of [0,s,-s,.56*s,-.56*s]){
      const y=k*edge;
      const score=Math.min(1.25,lane(18,y,17.5,true))
        -Math.abs(k)*(.07+.012*R);
      if(score>best){aim=y;best=score;}
    }
    const angle=X>.48*Math.abs(b.y)-.55;
    const press=heat<1.65&&(opp.x>b.x-.65||b.x<-5);
    const must=stop||hold||press||v>8.5||
      (hit===keeper&&!solo&&G(hit)<3.8);
    const fire=()=>kick(18,aim,best>.9&&R<15?.88:1);

    if(angle&&(
      (R<(plastic?15:22)&&best>.58)||
      (R<(plastic?8:11)&&best>.14)||
      (R<6.7&&best>-.47)||
      (R<4.1&&best>-.93)||
      (late&&d.sure<3&&best>-.95)
    )) return fire();

    // Arkadaşın koşu yoluna, rakibin erişemeyeceği pas.
    let pass=null,value=-100;
    for(const p of a){
      if(p===hit||p===g||p.x<b.x-6) continue;
      const w=get(p),l=B(p);
      const h=Math.min(.15,l/18);
      const dx=w.x-p.x,dy=w.y-p.y;
      for(const lead of [0,Math.min(.29*l,3.7)]){
        const f=Math.min(1,lead/Math.max(1,H(dx,dy)));
        const x=C(p.x+p.vx*h+dx*f,-16.5,16.4);
        const y=C(p.y+p.vy*h+dy*f,-6.15,6.15);
        const len=H(x-b.x,y-b.y);
        const gain=R-H(18-x,y);
        if(len<2||gain<-2.6) continue;
        if(b.x<7&&x<b.x-.6) continue;
        const power=C(.22+.036*len,.34,.98);
        const clear=lane(x,y,4+13.5*power);
        if(clear<-.08) continue;
        const score=gain+1.15*Math.min(2,clear)
          -.065*len-.12*Math.abs(y)+.15*lead
          +(x>11&&Math.abs(y)<3?1.5:0);
        if(score>value){
          value=score;
          pass=[x,y,power];
        }
      }
    }
    if(pass&&(value>4.3||(must&&value>-.65)||
       (!angle&&value>-1.2))) return kick(...pass);

    const corner=d.korner[0]%3===2;
    if(angle&&(
      (R<8.1&&must)||
      (R<12.7&&must&&best>-.85)||
      (R<10&&corner&&best>-.95)||
      (R<5.2&&best>-1.1)||
      (solo&&R<26&&best>.35)||
      (late&&R<17&&best>-.8)
    )) return fire();

    // Açık koridor varsa sür, sıkışınca boşluğa çıkar.
    const cut=X<3&&Math.abs(b.y)>1.65;
    const long=must&&!cut&&!solo&&
      (b.x<-4||(heat<1.15&&b.x<3));
    const L=long?15:must?5.4:2.55;
    const dir=Math.atan2(-b.y,(cut?14:18)-b.x);
    let tx=C(b.x+3,-16,16),ty=0,high=-100;
    for(const z of [0,.38,-.38,.76,-.76,1.13,-1.13]){
      const t=dir+z;
      const x=C(b.x+L*Math.cos(t),-16.5,16.9);
      const y=C(b.y+L*Math.sin(t),-6.12,6.12);
      const l=H(x-b.x,y-b.y);
      if(l<.75||(!cut&&x<b.x-.2)) continue;
      const clear=lane(x,y,long?16:must?6.2:V(hit));
      const gain=R-H(18-x,y);
      const score=gain*(long?.47:.92)
        +Math.min(2.3,clear)*(long?1.7:2.1)
        -.12*Math.abs(y)-.16*Math.abs(z)
        -(Math.abs(y)>5.8?.45:0);
      if(score>high){
        high=score;
        tx=x;
        ty=y;
      }
    }

    if(must){
      if(long) return kick(tx,ty,.94);
      if(cut) return kick(tx,ty,.37);
      return kick(tx,ty,press?.2:.085);
    }
    go(hit,tx,ty,heat<3.2?1:.91);
    return out;
  },
};
