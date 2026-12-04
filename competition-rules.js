(function(root){
  function bestOf(value){
    const parsed=Number(value);
    return [3,5,7].includes(parsed)?parsed:5;
  }

  function compareRatio(aWon,aLost,bWon,bLost){
    const aInfinite=aLost===0&&aWon>0,bInfinite=bLost===0&&bWon>0;
    if(aInfinite||bInfinite)return aInfinite===bInfinite?0:aInfinite?1:-1;
    if(aLost===0){aWon=0;aLost=1}
    if(bLost===0){bWon=0;bLost=1}
    return aWon*bLost-bWon*aLost;
  }

  function compareStandings(a,b){
    return b.points-a.points||
      compareRatio(b.setsw,b.setsl,a.setsw,a.setsl)||
      compareRatio(b.ptw,b.ptl,a.ptw,a.ptl)||
      b.setdiff-a.setdiff||b.ptdiff-a.ptdiff||
      b.wins-a.wins||b.setsw-a.setsw||b.ptw-a.ptw||
      String(a.name||'').localeCompare(String(b.name||''),undefined,{numeric:true,sensitivity:'base'})||
      String(a.id||'').localeCompare(String(b.id||''),undefined,{numeric:true,sensitivity:'base'});
  }

  function formatRatio(won,lost){
    if(lost===0)return won>0?'∞':'—';
    return new Intl.NumberFormat('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2}).format(won/lost);
  }

  function validateMatchScores(sets,bestOfValue,{requireWinner=false}={}){
    const limit=bestOf(bestOfValue),targetWins=Math.ceil(limit/2);
    if(!Array.isArray(sets)||sets.length===0)return {valid:false,message:'Masukkan skor minimal satu set.'};
    if(sets.length>limit)return {valid:false,message:`Maksimal ${limit} set untuk format best of ${limit}.`};

    let winsA=0,winsB=0;
    for(let index=0;index<sets.length;index++){
      const {a,b}=sets[index]||{};
      if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<0||a===b)
        return {valid:false,message:'Skor set harus berupa bilangan bulat, lengkap, dan tidak boleh seri.'};
      if(Math.max(a,b)<11||Math.abs(a-b)<2)
        return {valid:false,message:'Set harus mencapai minimal 11 poin dan unggul 2.'};

      if(a>b)winsA++;
      else winsB++;
      if(winsA===targetWins||winsB===targetWins){
        if(index!==sets.length-1)
          return {valid:false,message:'Tidak boleh memasukkan set setelah pertandingan dimenangkan.'};
        break;
      }
    }

    const winner=winsA===targetWins?'a':winsB===targetWins?'b':'';
    if(requireWinner&&!winner)return {valid:false,message:`Skor belum menghasilkan pemenang ${targetWins} set.`};
    return {valid:true,winner,winsA,winsB};
  }

  const rules={bestOf,compareRatio,compareStandings,formatRatio,validateMatchScores};
  root.Liga678Rules=rules;
  if(typeof module==='object'&&module.exports)module.exports=rules;
})(globalThis);
