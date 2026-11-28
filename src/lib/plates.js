import {colors,number} from './portfolio'
import {projects} from '../data'
const cache=new Map()
export function plate(i){
  if(cache.has(i))return cache.get(i)
  const p=projects[i],c=document.createElement('canvas');c.width=640;c.height=432
  const g=c.getContext('2d');g.fillStyle=colors[i % colors.length];g.fillRect(0,0,640,432)
  g.strokeStyle='#16181852';g.lineWidth=2
  for(let j=0;j<18;j++){
    g.beginPath();g.ellipse(420+Math.sin(i)*50,174,26+j*12,116,Math.PI*j/53+i,0,Math.PI*2);g.stroke()
  }
  g.fillStyle='#1a1917';g.font='16px Arial';g.fillText('ABHAY  /  '+number(i),30,39)
  const words=p.title.split(' ');g.font='italic 54px Georgia'
  const tail=words.pop();if(words.length)g.fillText(words.join(' '),27,337,585);g.fillText(tail,27,392,585)
  const url=c.toDataURL();cache.set(i,url);return url
}
