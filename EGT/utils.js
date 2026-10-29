function makeHistogram(values,realValue,nBins){
const min=Math.min(...values,realValue);
const max=Math.max(...values,realValue);
const range=max-min||1;
const binSize=range/nBins;
const bins=Array(nBins).fill(0).map((_,i)=>({min:min+i*binSize,max:min+(i+1)*binSize,count:0,label:'',containsReal:false}));
for(const v of values){
const idx=Math.min(nBins-1,Math.floor((v-min)/binSize));
bins[idx].count++;
}
for(let i=0;i<bins.length;i++){
const mid=(bins[i].min+bins[i].max)/2;
bins[i].label=Math.abs(mid)>=1000?(mid/1000).toFixed(1)+'k':mid.toFixed(2);
if(realValue>=bins[i].min&&realValue<bins[i].max)bins[i].containsReal=true;
}
const maxCount=Math.max(1,...bins.map(b=>b.count));
return{bins,maxCount};
}
if (typeof module !== 'undefined' && module.exports) { module.exports = { makeHistogram }; }
