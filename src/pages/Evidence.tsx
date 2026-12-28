import {useState} from 'react'
import audit from '../evaluationAudit.json'
import Methods from '../components/Methods'

import EvaluationComparison from '../components/EvaluationComparison'

const tile='rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8'
const btn='inline-block rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-40'
export default function Evidence({presenting=false}:{presenting?:boolean}){
 const [hi,toggle]=useState(false)
 const [tour,setTour]=useState(presenting)
 const [step,go]=useState(0)
 const t=(en:string,hindi:string)=>hi?hindi:en
 const chapters=[
  [t('Can we inspect a patch prediction?','पैच का अनुमान कैसे समझें?'),<>
   <p>{t('Compare two learned representations of a tissue patch, examine which regions influence each output and count errors against held-out labels.','ऊतक पैच की दो विशेषताओं को जोड़ें, प्रभावशाली क्षेत्र देखें और परीक्षण लेबल से त्रुटियाँ गिनें।')}</p>
   <div className="my-6 grid items-center gap-3 text-center text-sm font-bold sm:grid-cols-3">
    <div className="rounded-xl bg-sky-50 p-5">RGB 50 × 50 → 224 × 224<br/>ImageNet normalization</div>
    <div className="space-y-2 text-teal-900">{['EfficientNet-B3 · 1,536','Swin-Tiny · 768'].map(v=><div key={v} className="rounded-xl bg-teal-100 p-4">{v}</div>)}</div>
    <div className="rounded-xl bg-sky-50 p-5">2,304 → 512 → 256 → 2<br/>Softmax<br/>IDC− / IDC+</div>
   </div>
   <p className="break-all font-mono text-xs text-slate-500">SHA-256 · {t('original research checkpoint','मूल शोध चेकपॉइंट')}<br/>{audit.original.version}</p>
  </>],
  [t('Two test cohorts within the original split','मूल परीक्षण के दो वर्ग'),<>
   <p>{t('Read each row against the reference label. These saved counts describe patches, not people.','हर पंक्ति का आधार संदर्भ वर्ग है। ये पैच की गिनतियाँ हैं।')}</p>
   <div className="mt-6 grid gap-6 sm:grid-cols-2">{audit.original.matrix.map((row,i)=>{
     const correct=row[i],errors=row[1-i],total=correct+errors
     return <div key={i}><strong>IDC{i?'+':'−'} · {total.toLocaleString('en-US')} {t('patches','पैच')}</strong>
     <div className="my-3 h-4 overflow-hidden rounded-full bg-amber-400"><div className="h-full bg-teal-700" style={{width:100*correct/total+'%'}}/></div>
     <span className="text-teal-800">{correct.toLocaleString('en-US')} {t('correct','सही')}</span> · {errors.toLocaleString('en-US')} {i?t('missed positives','छूटे पॉज़िटिव'):t('false positives','गलत पॉज़िटिव')}</div>
   })}</div>
  </>],
  [t('Seven attribution methods','सात व्याख्या विधियाँ'),<Methods key="seven" hi={hi}/>],
  [t('Patch evaluations','पैच मूल्यांकन'),<EvaluationComparison key="evaluations" hi={hi}/>],
  [t('From prototype to validation','प्रोटोटाइप से सत्यापन तक'),<>
   <p>React + TypeScript → FastAPI → PyTorch · SQLite · ReportLab</p>
   <p className="my-4">{t('Administrators manage accounts. Researchers assign saved cases. Pathologists record reviews. Authorized reviewers have read access to assignments. Audit events track actions.','प्रशासक खाते संभालते हैं। शोधकर्ता केस सौंपते हैं। पैथोलॉजिस्ट समीक्षा दर्ज करते हैं। अधिकृत समीक्षक सौंपे गए केस पढ़ते हैं।')}</p>
   <p className="mb-5">{t('Next steps include patient-disjoint evaluation of the integration checkpoint, independent calibration, external site testing and prospective review. Patient diagnosis and whole-slide inference remain disabled.','अगले चरण में रोगी के अनुसार विभाजन की जाँच, स्वतंत्र अंशांकन, बाहरी परीक्षण और भावी समीक्षा शामिल हैं। रोगी निदान और पूरी स्लाइड पर अनुमान बंद हैं।')}</p>
  </>]
 ] as const
 return <main lang={hi?'hi':'en'} className="mx-auto max-w-5xl space-y-5 p-4 leading-7 text-slate-700 sm:p-8">
  <header className="rounded-3xl bg-[#102e46] p-6 text-white sm:p-9">
   <nav className="flex flex-wrap items-center justify-between gap-3 text-sm"><strong className="text-teal-200">MediSahayak / PATHOLOGY</strong>
    <button className="rounded-lg border border-white/50 px-3 py-1" onClick={()=>toggle(!hi)}>{hi?'English':'हिंदी'}</button></nav>
   <h1 className="my-4 text-3xl font-black sm:text-5xl">{tour?t('Inside the hybrid model','हाइब्रिड मॉडल'):t('Explainable breast pathology AI','स्तन पैथोलॉजी में व्याख्यायोग्य एआई')}</h1>
   <p>{t('EfficientNet-B3 + Swin-Tiny · Original research model','EfficientNet-B3 + Swin-Tiny · मूल शोध मॉडल')}</p>
   <p className="mt-2 text-sm text-teal-100">{t('Precomputed results · No live inference on this page · Research only · No patient diagnosis','सहेजे गए परिणाम · लाइव अनुमान नहीं · केवल शोध हेतु · रोगी निदान नहीं')}</p>
   <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/20 pt-5 sm:grid-cols-4">{[
     [audit.original.count.toLocaleString('en-US'),t('Test patches','परीक्षण पैच')],
     [(audit.original.scores.accuracy*100).toFixed(2)+'%',t('Accuracy','सटीकता')],
     [audit.original.scores.roc_auc.toFixed(6),'ROC-AUC'],
     ['0 / 42',t('Test groups in training','प्रशिक्षण में परीक्षण समूह')]
   ].map(([value,label])=><div key={label}><strong className="block text-2xl text-teal-200">{value}</strong><span className="text-sm">{label}</span></div>)}</div>
   <div className="mt-6 flex flex-wrap items-center gap-4"><button className="rounded-xl bg-teal-200 px-4 py-2 font-bold text-slate-950" onClick={()=>{setTour(!tour);go(0)}}>{tour?t('All results','सभी परिणाम'):t('Start presentation','प्रस्तुति शुरू करें')} →</button><span>Alok Kumar · @alok2646</span></div>
  </header>
  {tour&&<nav className="flex items-center justify-between"><button className={btn} disabled={!step} onClick={()=>go(step-1)}>{t('Back','पीछे')}</button>{step+1} / {chapters.length}<button className={btn} onClick={()=>go((step+1)%chapters.length)}>{step===4?t('Restart','फिर शुरू'):t('Next','आगे')}</button></nav>}
  {chapters.map(([title,body],i)=>(!tour||step===i)&&<section key={i} className={tile}><h2 className="mb-4 text-2xl font-bold text-slate-900">{title}</h2>{body}</section>)}
 </main>
}
