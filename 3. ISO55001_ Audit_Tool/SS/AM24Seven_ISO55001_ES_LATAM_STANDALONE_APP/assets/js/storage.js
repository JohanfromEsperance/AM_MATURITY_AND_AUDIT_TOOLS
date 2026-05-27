
window.Store={
 key:"am24seven_iso55001_es_latam_v1",
 get(){return JSON.parse(localStorage.getItem(this.key)||"{}")},
 set(s){localStorage.setItem(this.key,JSON.stringify(s))},
 names(){return Object.keys(JSON.parse(localStorage.getItem(this.key+"_saved")||"{}"))},
 saveNamed(name,state){let all=JSON.parse(localStorage.getItem(this.key+"_saved")||"{}");all[name]=state;localStorage.setItem(this.key+"_saved",JSON.stringify(all))},
 loadNamed(name){let all=JSON.parse(localStorage.getItem(this.key+"_saved")||"{}");return all[name]||null}
};
