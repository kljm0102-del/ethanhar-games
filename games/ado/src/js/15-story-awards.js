const __module14=(()=>{
const {HERO_STORIES,STORY_RECORDS,HIDDEN_DISCOVERY}=__module5;
const {descentCampaign,campaignLength}=__module3;

function hasStoryRecords(archive){
 return STORY_RECORDS.every(({id})=>archive.storyRecords?.includes(id));
}

function storyEnding(run){
 if(!run.story||!descentCampaign(run)||run.screen!=='won')return null;
 const story=HERO_STORIES[run.heroId];
 if(run.difficulty==='forbidden'&&run.story.hidden){
  return {title:story.hidden.title,paragraphs:[HIDDEN_DISCOVERY,...story.hidden.paragraphs]};
 }
 return campaignLength(run.difficulty)===18?story.surface:story.deep;
}

function awardStoryRecords(archive,run){
 if(!storyEnding(run))return [];
 const records=campaignLength(run.difficulty)===18?STORY_RECORDS.slice(0,1):STORY_RECORDS;
 archive.storyRecords??=[];
 const added=records.filter(({id})=>!archive.storyRecords.includes(id));
 archive.storyRecords.push(...added.map(({id})=>id));
 return added.map(({title})=>`기록 회수: ${title}`);
}

return {hasStoryRecords,storyEnding,awardStoryRecords};
})();
