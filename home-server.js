(function(){
  'use strict';
  var form=document.getElementById('server-power-form');
  var output=document.getElementById('server-power-output');
  if(!form||!output)return;
  var fmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  form.addEventListener('submit',function(event){
    event.preventDefault();
    var w=form.elements.watts.valueAsNumber,h=form.elements.hours.valueAsNumber,t=form.elements.rubles.valueAsNumber;
    if(!Number.isFinite(w)||!Number.isFinite(h)||w<0||w>10000||h<0||h>24)return;
    var kwh=w*h*30/1000;
    var result=fmt.format(kwh)+' кВт·ч за 30 дней';
    if(Number.isFinite(t)&&t>=0&&t<=10000)result+=' · '+fmt.format(kwh*t)+' ₽';
    output.textContent=result;
  });
  form.hidden=false;
})();
