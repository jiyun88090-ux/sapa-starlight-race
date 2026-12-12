// 2026-11-30 명렬 기준. 각 항목은 [끝번호, 결번]입니다.
const CLASS_ROSTER = {
 '1-1': [23, [1]],
 '1-2': [23, [8, 20]],
 '1-3': [23, [7, 8]],
 '1-4': [22, []],
 '1-5': [28, [5]],
 '1-6': [29, [13, 26]],
 '1-7': [27, []],
 '2-1': [24, [18]],
 '2-2': [25, [21]],
 '2-3': [25, [14]],
 '2-4': [24, []],
 '2-5': [24, []],
 '2-6': [24, []],
 '2-7': [24, []],
};

export function isRosterStudent({grade, classroom, number}) {
 const roster = CLASS_ROSTER[`${grade}-${classroom}`];
 return Boolean(roster && Number.isInteger(number) && number >= 1 && number <= roster[0] && !roster[1].includes(number));
}

export function mountClassRoster(onChange){
 const panel=document.createElement('section');panel.id='classRosterPanel';panel.className='class-roster-panel';
 panel.innerHTML='<h3>우리 반, 함께 달려요!</h3><p>참여할 1·2학년 반을 체크하세요.</p><div class="class-actions"><button type="button" data-check="yes">전체 참여</button><button type="button" data-check="no">전체 해제</button></div><div class="grade-columns"></div><div class="class-summary" aria-live="polite"></div><small>끝번호는 2026. 11. 30. 명렬 기준이며, 결번은 자동으로 제외됩니다.</small>';
 const rows=[];
 for(let grade=1;grade<=2;grade++){
  const group=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=grade+'학년';group.append(legend);
  for(let classroom=1;classroom<=7;classroom++){
   const row=document.createElement('div');row.className='class-entry';
   const label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span');check.type='checkbox';check.setAttribute('aria-label',grade+'학년 '+classroom+'반 참여');name.textContent=grade+'학년 '+classroom+'반';label.append(check,name);
   const count=document.createElement('input');count.type='number';count.value=CLASS_ROSTER[`${grade}-${classroom}`][0];count.readOnly=true;count.setAttribute('aria-label',grade+'학년 '+classroom+'반 끝번호');
   const unit=document.createElement('span');unit.textContent='번';row.append(label,count,unit);group.append(row);
   rows.push({grade,classroom,row,check});check.onchange=()=>notify();
  }
  panel.querySelector('.grade-columns').append(group);
 }
 function students(){
  const all=[];
  for(const {grade,classroom,check} of rows){
   if(!check.checked)continue;
   const [lastNumber,missing]=CLASS_ROSTER[`${grade}-${classroom}`];
   for(let number=1;number<=lastNumber;number++){
    if(!missing.includes(number))all.push({id:grade+String(classroom)+String(number).padStart(2,'0'),grade,classroom,number});
   }
  }
  return all;
 }
 function sync(){
  for(const r of rows)r.row.classList.toggle('selected',r.check.checked);
  const pool=students();
  panel.querySelector('.class-summary').textContent='참여 '+rows.filter(r=>r.check.checked).length+'개 반 · 전체 '+pool.length+'명 · 경주 캐릭터 '+ (new Set(pool.map(student=>student.number)).size) +'명';
 }
 function notify(){sync();onChange();}
 panel.querySelectorAll('[data-check]').forEach(button=>button.onclick=()=>{rows.forEach(r=>r.check.checked=button.dataset.check==='yes');notify();});
 function validate(){
  const selected=rows.filter(r=>r.check.checked);if(!selected.length)return '참여할 반을 하나 이상 체크해 주세요.';
  if(students().length<3)return '참여하는 학생은 총 3명 이상이어야 합니다.';
  if(students().length>1200)return '전체 참가 인원은 1,200명까지 입력할 수 있습니다.';
  return '';
 }
 function restore(saved){if(Array.isArray(saved))for(const r of rows){const item=saved.find(x=>x.grade===r.grade&&x.classroom===r.classroom);if(item)r.check.checked=item.enabled===true;}sync();}
 sync();return {panel,students,validate,restore,serialize:()=>rows.map(r=>({grade:r.grade,classroom:r.classroom,enabled:r.check.checked})),selectedCount:()=>rows.filter(r=>r.check.checked).length};
}
