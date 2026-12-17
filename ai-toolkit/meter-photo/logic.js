'use strict';
globalThis.MeterCheck = (() => {
  const states = {unreadable:'Не читается',unbound:'Не привязано',confirmed:'Подтверждено',na:'Тариф неприменим'};
  const decimal = s => /^(?:\d{1,15})(?:[,.]\d{1,6})?$/.test(s) ? s.replace('.', ',') : '';
  function validate(o, hasImage){
    if (!Object.hasOwn(states, o.state)) throw Error('Выберите решение.');
    if (!o.objectCode || !o.tariff) throw Error('Укажите код объекта и тариф.');
    if (o.estimate && (!decimal(o.estimate) || !o.basis)) throw Error('Для расчёта нужны число и основание.');
    if (o.state === 'na' && o.estimate) throw Error('Для неприменимого тарифа расчёт не записывается.');
    if (o.state === 'confirmed' && !(hasImage && o.deviceCode && o.date && o.source && decimal(o.fact) && o.binding && o.digits))
      throw Error('Для факта нужны фото, прибор, дата, источник, число и обе отметки сверки.');
    if (o.state !== 'confirmed' && o.fact) throw Error('Очистите поле факта: для этого решения оно должно быть пустым.');
    return [o.objectCode,o.deviceCode,o.tariff,o.date,o.source,states[o.state],decimal(o.fact),decimal(o.estimate),o.estimate ? o.basis : ''];
  }
  function csv(rows){
    const headers=['Объект','Прибор','Тариф','Дата съёмки','Источник','Статус','Факт','Расчёт','Основание расчёта'];
    const cell = s => '"'+(/^[\s]*[=+@-]|^[\t\r\n]/u.test(s)?"'"+s:s).replaceAll('"','""')+'"';
    return '\ufeff'+[headers,...rows].map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n';
  }
  function getStats(d){
    let high=0,min=255,max=0;
    for(let i=0;i<d.length;i+=4){
      if(d[i]>=250&&d[i+1]>=250&&d[i+2]>=250) high++;
      const l=luma(d[i],d[i+1],d[i+2]);min=Math.min(min,l);max=Math.max(max,l);
    }
    return {pct:100*high/(d.length/4),min,max};
  }
  function luma(r,g,b){return Math.round(.2126*r+.7152*g+.0722*b);}
  return {validate,csv,getStats,luma};
})();