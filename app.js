const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",2600)}
$$("nav button").forEach(b=>b.onclick=()=>{$$("nav button").forEach(x=>x.classList.toggle("active",x===b));$$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+b.dataset.tab))});
function download(name,text,type="application/json"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function readFile(input,cb){const f=input.files[0];if(!f)return;f.text().then(cb)}

const L=window.CourseLogic,KEY="course-planner-bd-v1",DAYS=["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"];
let state=JSON.parse(localStorage.getItem(KEY)||"null")||{courses:structuredClone(L.SEED),prevCredits:60,prevCGPA:3.4,targetCGPA:3.5};
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
$("#fGrade").innerHTML=Object.keys(L.GRADE_POINTS).map(g=>`<option>${g}</option>`).join("");$("#fDay").innerHTML=DAYS.map(d=>`<option>${d}</option>`).join("");
$("#prevCredits").value=state.prevCredits;$("#prevCGPA").value=state.prevCGPA;$("#targetCGPA").value=state.targetCGPA;
function render(){const sem=L.semesterGPA(state.courses),load=L.creditLoad(state.courses);
const fc=L.forecastCGPA(Number(state.prevCredits)||0,Number(state.prevCGPA)||0,state.courses);
$("#stats").innerHTML=[["Active courses",state.courses.filter(c=>!c.done).length],["Semester credits",sem.credits],["Expected semester GPA",sem.gpa.toFixed(2)],["Forecast CGPA",fc.toFixed(2)]].map(x=>`<div class="card"><div class="label">${x[0]}</div><div class="stat">${x[1]}</div></div>`).join("");
const need=L.gradeNeeded(Number(state.prevCredits)||0,Number(state.prevCGPA)||0,state.courses,Number(state.targetCGPA)||0);
$("#forecast").innerHTML=`<p>Credit load: <span class="badge ${load.level==="ok"?"ok":load.level==="warn"?"warn":"bad"}">${load.credits} credits</span> ${esc(load.status)}</p>`+
(need?`<p>To reach CGPA <b>${Number(state.targetCGPA).toFixed(2)}</b> you need a semester GPA of <b>${need.neededGPA.toFixed(2)}</b> — ${need.alreadyThere?"already secured even with low grades.":need.possible?"achievable, plan your grades above.":"above 4.00, so lower the target or spread it over more semesters."}</p>`:"");
const cl=L.findClashes(state.courses);$("#clashes").innerHTML=cl.length?cl.map(c=>`<p><span class="badge bad">Clash</span> <b>${esc(c.a)}</b> overlaps <b>${esc(c.b)}</b> on ${esc(c.day)}</p>`).join(""):'<p class="muted">No time clashes. 🎉</p>';
const pr=L.missingPrereqs(state.courses);$("#prereqs").innerHTML=pr.length?pr.map(p=>`<p><span class="badge ${p.status==="missing"?"bad":"warn"}">${p.status}</span> <b>${esc(p.code)}</b> needs ${esc(p.needs)} first</p>`).join(""):'<p class="muted">All prerequisites satisfied.</p>';
const rows=L.searchCourses(state.courses,$("#search").value);
$("#courseTable").innerHTML=`<table><tr><th>Course</th><th>Credit</th><th>Grade</th><th>When</th><th></th></tr>${rows.map(c=>`<tr><td><b>${esc(c.code)}</b> ${esc(c.title)} ${c.done?'<span class="badge ok">completed</span>':""}<br><span class="muted small">${esc(c.teacher||"")}${c.prereq?" · prereq "+esc(c.prereq):""}</span></td><td>${c.credit}</td><td>${esc(c.grade)} (${L.GRADE_POINTS[c.grade]})</td><td>${esc(c.day)}<br>${esc(c.start)}–${esc(c.end)}</td><td><button class="secondary" data-edit="${c.id}">Edit</button> <button class="danger" data-del="${c.id}">Delete</button></td></tr>`).join("")}</table>`;
$$("[data-edit]").forEach(b=>b.onclick=()=>{const c=state.courses.find(x=>x.id===b.dataset.edit);$("#fId").value=c.id;$("#fCode").value=c.code;$("#fTitle").value=c.title;$("#fCredit").value=c.credit;$("#fGrade").value=c.grade;$("#fDay").value=c.day;$("#fStart").value=c.start;$("#fEnd").value=c.end;$("#fTeacher").value=c.teacher||"";$("#fPrereq").value=c.prereq||"";$("#fDone").checked=c.done;$("#formTitle").textContent="Edit: "+c.code});
$$("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("Delete this course?")){state.courses=state.courses.filter(x=>x.id!==b.dataset.del);save();render()}});
const sched=L.weeklySchedule(state.courses);
$("#routine").innerHTML=DAYS.map(d=>`<h4>${d}</h4>${sched[d].length?sched[d].map(c=>`<p><span class="badge">${esc(c.start)}–${esc(c.end)}</span> <b>${esc(c.code)}</b> ${esc(c.title)}</p>`).join(""):'<p class="muted small">No classes</p>'}`).join("")}
$("#courseForm").onsubmit=e=>{e.preventDefault();const c={id:$("#fId").value||"c"+Date.now(),code:$("#fCode").value.trim(),title:$("#fTitle").value.trim(),credit:Number($("#fCredit").value),grade:$("#fGrade").value,day:$("#fDay").value,start:$("#fStart").value,end:$("#fEnd").value,teacher:$("#fTeacher").value.trim(),prereq:$("#fPrereq").value.trim(),done:$("#fDone").checked};
const errs=L.validateCourse(c);if(errs.length){$("#formError").textContent=errs.join(". ");return}$("#formError").textContent="";
const i=state.courses.findIndex(x=>x.id===c.id);i>=0?state.courses[i]=c:state.courses.push(c);save();e.target.reset();$("#fId").value="";$("#formTitle").textContent="Add course";render();toast("Course saved.")};
$("#resetForm").onclick=()=>{$("#courseForm").reset();$("#fId").value=""};
["prevCredits","prevCGPA","targetCGPA"].forEach(id=>$("#"+id).oninput=e=>{state[id]=Number(e.target.value);save();render()});
$("#search").oninput=render;
$("#exportBtn").onclick=()=>download("course-plan.json",JSON.stringify(state,null,2));
$("#importFile").onchange=e=>readFile(e.target,t=>{try{state=JSON.parse(t);save();location.reload()}catch{toast("Invalid plan file.")}});
render();
