import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=process.argv[2]||'.expo/design-export';
const screens={
 welcome:'Aptekachi',welcome_2:'Boshlash',login:'Hisobingizga kiring',register:'Hisob yarating',
 'profile-setup':'Yoshingiz',home:'Xizmatlar',medicines:'Dorilarim',calendar:'Dori kalendari',
 notifications:'Bildirishnomalar',profile:'Profil',scanner:'QR kodni skanerlang',chat:'Aptekachi AI',
 history:'Qabul tarixi',pharmacies:'Yaqin dorixonalar',family:'Oila a’zolari',health:'Salomatlik',
 settings:'Sozlamalar',help:'Yordam',interactions:'O‘zaro ta’sir','add-medicine':'Dori qo‘shish',
 'forgot-password':'Parolni tiklash','medicine/1':'Paratsetamol 500mg',
};
for(const[route,label]of Object.entries(screens)){
 const html=fs.readFileSync(root+'/'+route+'.html','utf8');
 assert.ok(html.includes(label),route+': screen content missing');
 assert.ok(!html.includes('Expo Starter'),route+': starter navigation rendered');
}
for(const route of ['home','medicines','calendar','notifications','profile']){
 const html=fs.readFileSync(root+'/'+route+'.html','utf8');
 for(const label of ['Bosh sahifa','Dorilar','Kalendar','Bildirishlar','Profil']) assert.ok(html.includes('aria-label="'+label+'"'),route+': missing tab '+label);
}
console.log('Verified '+Object.keys(screens).length+' screen exports and all five tabs.');
