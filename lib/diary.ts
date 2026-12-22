export function now(){return new Date(Date.now()+19800000).toISOString().slice(0,16)}
export function day(n=0){return new Date(Date.now()+19800000+n*86400000).toISOString().slice(0,10)}
export const dateLabel=(d:string)=>new Date(d+'T12:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})
export const slots=['Breakfast','Lunch','Snack','Dinner']
export const contexts=['Fasting','Before meal','After meal','Bedtime','Other']
export const food=[
['Idli & chutney','South','rice, urad dal, coconut',30],
['Dal & rice thali','All','rice, dal, beans, carrot',55],
['Roasted chana','All','chickpeas',15],
['Roti & palak paneer','North','wheat, spinach, paneer, milk',65],
['Vegetable poha','West','rice flakes, peas, peanuts',25],
['Shukto & rice','Bengal','bitter gourd, potato, rice, mustard, milk',40],
['Cucumber chaat','All','cucumber, lemon, tomato',15],
['Moong dal khichdi','All','rice, moong dal, peas',35],
['Chire & doi','Bengal','rice flakes, curd, milk',30],
['Sambar rice','South','rice, toor dal, pumpkin, tamarind',40],
['Masala chaas','West','curd, milk, cumin',20],
['Jowar bhakri & dal','West','sorghum, dal, tomato',45],
['Besan chilla','North','chickpea flour, tomato, onion',25],
['Rajma chawal','North','kidney beans, rice, tomato',45],
['Guava wedges','All','guava',20],
['Macher jhol & rice','Bengal','fish, mustard, potato, rice',75],
['Ragi dosa','South','ragi, urad dal',25],
['Fish curry & rice','South','fish, coconut, rice',80],
['Sprout chaat','All','mung beans, cucumber, lemon',20],
['Lau ghonto & roti','Bengal','bottle gourd, wheat, cumin',35],
['Dalia upma','All','wheat, peas, carrot',20],
['Matki usal & bhakri','West','moth beans, sorghum',40],
['Plain curd','All','milk, curd',15],
['Avial with rice','South','coconut, curd, milk, carrot, rice',50]
] as [string,string,string,number][]
export function choices(p:any,i:number){
 const terms=(s:string)=>s.toLowerCase().split(',').map(a=>a.trim()).filter(Boolean)
 const match=(f:any,t:string)=>f.join(' ').toLowerCase().includes(t)
 const score=(f:any)=>(p.region===f[1]?4:0)+terms(p.pantry).filter(t=>match(f,t)).length*5
 return food.map((f,j)=>j).filter(j=>j%4===i&&food[j][3]<=Number(p.budget)&&!(p.diet==='Vegetarian'&&match(food[j],'fish'))&&!terms(p.exclude).some(t=>match(food[j],t))).sort((a,b)=>score(food[b])-score(food[a]))
}
export function seed(demo=true):any{
 const profile={anchor:day(),name:demo?'Ananya Sen':'Guest',age:demo?'54':'',city:demo?'Kolkata':'',type:'Type 2',region:'Mixed',diet:'Vegetarian',budget:90,exclude:'',pantry:'',contact:demo?'Riya':'',phone:'',plan:'',language:'English',visit:'',threshold:3}
 const readings=demo?[124,140,132,115,126,134,118,108,128,142,121,136,112,124].map((v,i)=>({value:v,time:day(i-13)+'T07:15',context:'Fasting',note:''})).filter(x=>x.time<=now()):[]
 const meds=demo?['Metformin 500 mg','Vitamin D3','Atorvastatin 10 mg'].map((name,i)=>({name,id:'rx'+i,time:['08:00','13:00','20:00'][i],count:[18,3,10][i],units:1,status:''})):[]
 return {profile,readings,meds,log:demo?{[day()+'rx0']:'Taken'}:{},meals:{},eaten:{},documents:[],notes:[],access:{Family:demo,Doctor:demo},events:[],demo}
}
export const links=[
['ICMR • Type 2 diabetes guidance','https://www.icmr.gov.in/icmrobject/custom_data/pdf/resource-guidelines/ICMR_GuidelinesType2diabetes2018_0.pdf','Regional staples, pulses and vegetable combinations inspired the meal collection. Portions require individual review.'],
['ICMR–NIN • Dietary Guidelines for Indians, 2024','https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf','Food variety informed the planner. Ingredients are abbreviated and prices are fictional rupee estimates. No dish is allergy-certified.'],
['CDC • Monitoring blood sugar','https://www.cdc.gov/diabetes/diabetes-testing/monitoring-blood-sugar.html','Record timing, food and context. Several factors affect glucose. A pattern cannot establish what caused a reading.'],
['CDC • Diabetes meal planning','https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html','Agree portions and carbohydrate targets with a dietitian. This diary does not calculate insulin, prescribe food or change treatment.'],
['ABDM • Health information sharing','https://abdm.gov.in/strapicms/uploads/HIP_HIU_Guidelines_f85df336ec.pdf','Consent inspired the role previews. No ABHA connection, verified clinician accounts or compliance certification.'],
['India • Emergency Response Support System','https://112.gov.in/','Use 112 for emergencies in India. The app never calls or sends messages automatically.']]
export function calendar(meds:any[]){
 const format=(d:Date)=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//GlycoSaathi//Daily reminders//EN']
 for(const m of meds){
 const dt=new Date(day()+'T'+m.time+':00+05:30')
 if(dt.getTime()<Date.now())dt.setUTCDate(dt.getUTCDate()+1)
 lines.push('BEGIN:VEVENT','UID:'+m.id+'@glycosaathi','DTSTAMP:'+format(new Date()),'DTSTART:'+format(dt),'DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:Review your GlycoSaathi schedule','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Review your schedule','END:VALARM','END:VEVENT')
 }
 return [...lines,'END:VCALENDAR',''].join('\r\n')
}
