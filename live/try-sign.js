// Only for the preview: a pretend sign-in for a made-up student, Maya. Nothing is read from or saved to the real One Path Away.
try{sessionStorage.setItem('opaNoIntro','1');localStorage.setItem('opaProfile:try-u1','p1');localStorage.setItem('opaMoved','1')}catch(e){}
window.supabase={createClient(){const user={id:'try-u1',email:'maya@example.com'},LISTS={opa_profiles:[{id:'p1',username:'maya',created_at:'2026-01-01'}]},ok=d=>Promise.resolve({data:d,error:null});
const list=t=>{const x=new Proxy(function(){},{get:(_,k)=>k==='then'?(a,b)=>ok(LISTS[t]||[]).then(a,b):()=>x});return x};
return{auth:{onAuthStateChange(){return{data:{subscription:{unsubscribe(){}}}}},getSession:()=>ok({session:{user}}),signOut:()=>ok(null)},
from:t=>({select:()=>list(t),insert(r){if(t==='practice_results')for(const x of [r].flat())parent.postMessage({tryRow:{section:x.section,level:x.level,score:x.score,of:x.out_of}},location.origin);return ok(null)},upsert:()=>ok(null),update:()=>list(t),delete:()=>list(t)}),
rpc:n=>ok(n==='opa_is_member'?true:n==='opa_is_teacher'?false:n==='opa_room_on'?true:{ok:false})}}};
