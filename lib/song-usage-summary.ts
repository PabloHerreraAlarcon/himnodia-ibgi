type Usage = {filteredPerformed:number;performed:number;performedDates:Date[]};

export function summarizeSongUsage(songs:Usage[]) {
  let totalPerformances=0,uniqueSongs=0,unconfirmed=0,intervalCount=0,intervalSum=0;
  for(const song of songs) {
    totalPerformances+=song.filteredPerformed;
    if(song.filteredPerformed>0) uniqueSongs++;
    if(song.performed===0) unconfirmed++;
    // Never reorder the memoized input owned by the explorer.
    const dates=song.performedDates.map(date=>date.getTime()).sort((a,b)=>a-b);
    for(let i=1;i<dates.length;i++) {
      intervalSum+=Math.round((dates[i]-dates[i-1])/86_400_000);
      intervalCount++;
    }
  }
  return {totalPerformances,uniqueSongs,unconfirmed,averageInterval:intervalCount?Math.round(intervalSum/intervalCount):null};
}
