(function(root){
const GRADE_POINTS={"A+":4.0,"A":3.75,"A-":3.5,"B+":3.25,"B":3.0,"B-":2.75,"C+":2.5,"C":2.25,"D":2.0,"F":0.0};
const SEED=[
{id:"c1",code:"CSE 231",title:"Data Structures",credit:3,grade:"A",day:"Sunday",start:"10:00",end:"11:30",teacher:"",prereq:"CSE 111",done:false},
{id:"c2",code:"CSE 241",title:"Database Management Systems",credit:3,grade:"A-",day:"Monday",start:"11:30",end:"13:00",teacher:"",prereq:"CSE 231",done:false},
{id:"c3",code:"MAT 221",title:"Linear Algebra",credit:3,grade:"B+",day:"Tuesday",start:"10:00",end:"11:30",teacher:"",prereq:"",done:false},
{id:"c4",code:"ENG 211",title:"Technical Writing",credit:2,grade:"A",day:"Wednesday",start:"13:00",end:"14:30",teacher:"",prereq:"",done:false},
{id:"c5",code:"CSE 111",title:"Structured Programming Language",credit:3,grade:"A+",day:"Sunday",start:"08:30",end:"10:00",teacher:"",prereq:"",done:true}];
function toMinutes(t){const m=/^(\d{1,2}):(\d{2})$/.exec(t||"");return m?Number(m[1])*60+Number(m[2]):null}
function validateCourse(c){const e=[];if(!c.code||!c.code.trim())e.push("Course code is required");if(!c.title||!c.title.trim())e.push("Title is required");if(!(c.credit>0&&c.credit<=6))e.push("Credit must be between 0.5 and 6");if(!(c.grade in GRADE_POINTS))e.push("Pick a valid expected grade");const s=toMinutes(c.start),en=toMinutes(c.end);if(s===null||en===null||en<=s)e.push("End time must be after start time");return e}
function semesterGPA(courses){const active=courses.filter(c=>!c.done);const credits=active.reduce((s,c)=>s+c.credit,0);if(!credits)return{gpa:0,credits:0,points:0};
const points=active.reduce((s,c)=>s+c.credit*GRADE_POINTS[c.grade],0);return{gpa:Math.round(points/credits*100)/100,credits,points:Math.round(points*100)/100}}
function forecastCGPA(prevCredits,prevCGPA,courses){const sem=semesterGPA(courses);const total=prevCredits+sem.credits;if(!total)return 0;
return Math.round(((prevCredits*prevCGPA+sem.points)/total)*100)/100}
function findClashes(courses){const active=courses.filter(c=>!c.done);const out=[];for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){const a=active[i],b=active[j];
if(a.day===b.day&&toMinutes(a.start)<toMinutes(b.end)&&toMinutes(b.start)<toMinutes(a.end))out.push({a:a.code,b:b.code,day:a.day})}return out}
function creditLoad(courses){const {credits}=semesterGPA(courses);if(credits===0)return{credits,status:"No active courses",level:"ok"};if(credits<9)return{credits,status:"Light load — room for one more course",level:"warn"};
if(credits<=18)return{credits,status:"Normal full-time load",level:"ok"};if(credits<=21)return{credits,status:"Heavy load — check your university limit",level:"warn"};return{credits,status:"Overload — most universities cap near 21 credits",level:"bad"}}
function missingPrereqs(courses){const done=new Set(courses.filter(c=>c.done).map(c=>c.code.trim().toUpperCase()));const active=new Set(courses.filter(c=>!c.done).map(c=>c.code.trim().toUpperCase()));
return courses.filter(c=>!c.done&&c.prereq&&c.prereq.trim()).map(c=>{const need=c.prereq.trim().toUpperCase();return{code:c.code,needs:c.prereq,status:done.has(need)?"completed":active.has(need)?"taking-same-semester":"missing"}}).filter(x=>x.status!=="completed")}
function weeklySchedule(courses){const days=["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"];const out={};days.forEach(d=>out[d]=[]);
courses.filter(c=>!c.done).forEach(c=>{if(out[c.day])out[c.day].push(c)});days.forEach(d=>out[d].sort((a,b)=>toMinutes(a.start)-toMinutes(b.start)));return out}
function gradeNeeded(prevCredits,prevCGPA,courses,targetCGPA){const sem=semesterGPA(courses);if(!sem.credits)return null;const neededPoints=targetCGPA*(prevCredits+sem.credits)-prevCredits*prevCGPA;
const neededGPA=Math.round(neededPoints/sem.credits*100)/100;return{neededGPA,possible:neededGPA<=4.0,alreadyThere:neededGPA<=0}}
function searchCourses(courses,query=""){const q=query.trim().toLowerCase();if(!q)return courses;return courses.filter(c=>(c.code+" "+c.title+" "+(c.teacher||"")).toLowerCase().includes(q))}
const api={GRADE_POINTS,SEED,validateCourse,semesterGPA,forecastCGPA,findClashes,creditLoad,missingPrereqs,weeklySchedule,gradeNeeded,searchCourses,toMinutes};
if(typeof module!=="undefined")module.exports=api;root.CourseLogic=api;
})(typeof window!=="undefined"?window:globalThis);
