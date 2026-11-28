import {count} from './portfolio'

// The portrait is a hard stop at zero. Input beyond either end is discarded.
export const clampTravel=t=>Math.max(0,Math.min(count,t))
export function journey(t){
  const p=clampTravel(t)
  const u=Math.min(1,p)
  const blend=u*u*(3-2*u)
  return {blend,work:blend>=.5,index:Math.max(0,Math.min(count-1,Math.round(p-1))),flight:p-1}
}
export const destination=(work,index)=>work?clampTravel(index+1):0
