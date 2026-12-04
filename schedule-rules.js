(function(root){
  function parseLocalDate(value){
    const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value||''));
    if(!match)return null;
    const date=new Date(Number(match[1]),Number(match[2])-1,Number(match[3]));
    return date.getFullYear()===Number(match[1])&&date.getMonth()===Number(match[2])-1&&date.getDate()===Number(match[3])?date:null;
  }

  function buildPlayingDates(startDate,endDate,playDays){
    const start=parseLocalDate(startDate),end=parseLocalDate(endDate);
    if(!start||!end||start>end)throw new RangeError('Rentang tanggal jadwal tidak valid.');
    const allowedDays=new Set((Array.isArray(playDays)?playDays:[]).filter(day=>Number.isInteger(day)&&day>=0&&day<=6));
    const dates=[];
    for(const date=new Date(start);date<=end;date.setDate(date.getDate()+1)){
      if(allowedDays.has(date.getDay()))dates.push(new Date(date));
    }
    return dates;
  }

  function scheduledDateAtOffset(dateValue,minuteOffset){
    const date=parseLocalDate(dateValue);
    if(!date||!Number.isFinite(minuteOffset))throw new RangeError('Tanggal atau waktu jadwal tidak valid.');
    date.setDate(date.getDate()+Math.floor(minuteOffset/1440));
    return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
  }

  function scheduleIntervalsOverlap(dateA,timeA,durationA,dateB,timeB,durationB){
    const startA=parseLocalDate(dateA),startB=parseLocalDate(dateB);
    const timePattern=/^([01]\d|2[0-3]):[0-5]\d$/;
    if(!startA||!startB||!timePattern.test(String(timeA||''))||!timePattern.test(String(timeB||'')))return false;
    const [hoursA,minutesA]=timeA.split(':').map(Number),[hoursB,minutesB]=timeB.split(':').map(Number);
    const timestampA=startA.getTime()+(hoursA*60+minutesA)*60000;
    const timestampB=startB.getTime()+(hoursB*60+minutesB)*60000;
    return timestampA<timestampB+durationB*60000&&timestampB<timestampA+durationA*60000;
  }

  function isScheduleLocked(match,completed){
    if(match?.status==='live')return true;
    if(typeof match?.scheduleLocked==='boolean')return match.scheduleLocked;
    return Boolean(completed)||match?.status==='completed';
  }

  function partitionScheduleMatches(matches,completionCheck){
    const lockedMatches=[],reschedulableMatches=[];
    for(const match of matches){
      (isScheduleLocked(match,completionCheck?.(match))?lockedMatches:reschedulableMatches).push(match);
    }
    return {lockedMatches,reschedulableMatches};
  }

  function findAvailableCourt(match,date,start,duration,courtCount,lockedMatches){
    const overlapping=(lockedMatches||[]).filter(locked=>locked?.date&&locked.start&&
      scheduleIntervalsOverlap(date,start,duration,locked.date,locked.start,duration));
    const players=new Set([match?.p1,match?.p2].filter(Boolean));
    if(overlapping.some(locked=>[locked.p1,locked.p2].some(player=>player&&players.has(player))))return 0;
    for(let court=1;court<=courtCount;court++){
      if(!overlapping.some(locked=>Number(locked.court)===court))return court;
    }
    return 0;
  }

  const rules={buildPlayingDates,scheduledDateAtOffset,scheduleIntervalsOverlap,isScheduleLocked,partitionScheduleMatches,findAvailableCourt};
  root.Liga678ScheduleRules=rules;
  if(typeof module==='object'&&module.exports)module.exports=rules;
})(globalThis);
